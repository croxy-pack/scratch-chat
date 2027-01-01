const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomInt, randomUUID } = require("node:crypto");
const { Client, ID, Query, Storage, TablesDB } = require("node-appwrite");
const { InputFile } = require("node-appwrite/file");
const { WebSocketServer, WebSocket } = require("ws");

const requiredEnv = [
  "APPWRITE_ENDPOINT",
  "APPWRITE_PROJECT_ID",
  "APPWRITE_DATABASE_ID",
  "APPWRITE_TABLE_ID",
  "APPWRITE_BUCKET_ID",
  "APPWRITE_API_KEY",
];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length) throw new Error(`Missing required environment variables: ${missingEnv.join(", ")}`);

const appwriteConfig = {
  endpoint: process.env.APPWRITE_ENDPOINT.replace(/\/+$/, ""),
  projectId: process.env.APPWRITE_PROJECT_ID,
  databaseId: process.env.APPWRITE_DATABASE_ID,
  tableId: process.env.APPWRITE_TABLE_ID,
  bucketId: process.env.APPWRITE_BUCKET_ID,
};
const appwriteClient = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId)
  .setKey(process.env.APPWRITE_API_KEY);
const tables = new TablesDB(appwriteClient);
const storage = new Storage(appwriteClient);

const publicDir = path.join(__dirname, "public");
const colors = new Set(["red", "blue", "yellow", "green", "black", "white"]);
const clients = new Map();
const sessions = new Map();
const messageMutationQueues = new Map();
const blockedNamesRowId = "system-blocked-names";
const mainRoom = {
  id: "main",
  name: "メイン部屋",
  pendingEntrants: 0,
};
const privateRooms = new Map(["sub1", "sub2", "sub3"].map((id, index) => [id, {
  id,
  name: `サブ部屋${index + 1}`,
  code: "",
  messages: [],
  resetTimeout: null,
  pendingEntrants: 0,
}]));
const roomPasswordAttempts = new Map();
let adminResumeToken = null;
let blockedNamesCache = null;
let lockOwnerId = null;
let maintenanceMode = false;
let mediaPostingPermissions = { image: true, video: true };
let subRoomsEnabled = true;
let pinnedMessageId = null;
let pendingSystemReset = null;
let systemResetInProgress = false;
let systemResetGeneration = 0;
let activeStorageCreates = 0;
const retentionMs = 72 * 60 * 60 * 1000;
const keepAliveIntervalMs = 24 * 60 * 60 * 1000;
const runtimeSampleIntervalMs = 5000;
const systemResetCountdownMs = 10_000;
const privateRoomDurationMs = 30 * 60 * 1000;
const polls = new Map();
const maxActivePolls = 5;
const maxUploadSize = 50 * 1024 * 1024;
const pageSize = 100;
const pendingUploadTokens = new Map();
const forbiddenWords = [
  "死ね", "しね", "死んで", "しんで", "殺す", "ころす", "くたばれ", "消えろ",
  "ばか", "バカ", "アホ", "きもい", "キモい", "ゴミ", "ブス",
  "sex", "セックス", "エッチ", "えっち", "エロ", "ポルノ", "オナニー", "自慰", "性行為", "性交",
  "野獣", "淫夢", "810", "114514", "inmking",
];
const normalizedForbiddenWords = forbiddenWords.map((word) => word.normalize("NFKC").toLocaleLowerCase("ja"));
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};
const aiCrawlerPattern = /(?:GPTBot|ChatGPT-User|ClaudeBot|anthropic-ai|PerplexityBot|Google-Extended|CCBot|Bytespider|Meta-ExternalAgent|YouBot)/i;

function setSecurityHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https: data: blob:; media-src 'self' https: blob:; connect-src 'self' ws: wss: https:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
}

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

function readUploadBody(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxUploadSize) {
        tooLarge = true;
        chunks.length = 0;
      } else if (!tooLarge) {
        chunks.push(chunk);
      }
    });
    request.on("end", () => {
      if (tooLarge) {
        const error = new Error("ファイルは50MB以下にしてください。");
        error.status = 413;
        reject(error);
      } else {
        resolve(Buffer.concat(chunks, size));
      }
    });
    request.on("error", reject);
    request.on("aborted", () => reject(new Error("アップロードが中断されました。")));
  });
}

async function handleUploadRequest(request, response, pathname) {
  if (request.method === "POST" && pathname === "/api/upload") {
    const uploadGeneration = systemResetGeneration;
    if (systemResetInProgress) {
      sendJson(response, 503, { message: "初期化中のためアップロードできません。" });
      request.resume();
      return;
    }
    const contentType = (request.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
    if (!/^(image|video)\/[a-z0-9.+-]+$/.test(contentType)) {
      sendJson(response, 415, { message: "画像または動画をアップロードしてください。" });
      request.resume();
      return;
    }

    let fileName;
    try {
      fileName = decodeURIComponent(request.headers["x-upload-filename"] || "upload");
    } catch {
      sendJson(response, 400, { message: "ファイル名が無効です。" });
      request.resume();
      return;
    }
    fileName = path.basename(fileName.replace(/\\/g, "/"))
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .slice(0, 255) || "upload";

    const contentLength = Number(request.headers["content-length"]);
    if (Number.isFinite(contentLength) && contentLength > maxUploadSize) {
      sendJson(response, 413, { message: "ファイルは50MB以下にしてください。" });
      request.resume();
      return;
    }

    try {
      const buffer = await readUploadBody(request);
      if (!buffer.length) {
        sendJson(response, 400, { message: "ファイルが空です。" });
        return;
      }
      if (systemResetInProgress || uploadGeneration !== systemResetGeneration) {
        sendJson(response, 503, { message: "初期化中のためアップロードできません。" });
        return;
      }
      let file;
      activeStorageCreates += 1;
      try {
        file = await storage.createFile({
          bucketId: appwriteConfig.bucketId,
          fileId: ID.unique(),
          file: InputFile.fromBuffer(buffer, fileName),
          permissions: ['read("any")'],
        });
      } finally {
        activeStorageCreates -= 1;
      }
      if (systemResetInProgress || uploadGeneration !== systemResetGeneration) {
        await deleteFileIfPresent(file.$id);
        sendJson(response, 503, { message: "初期化中のためアップロードを中止しました。" });
        return;
      }
      const cleanupToken = randomUUID();
      pendingUploadTokens.set(file.$id, cleanupToken);
      sendJson(response, 201, {
        fileId: file.$id,
        fileName: file.name,
        fileMime: file.mimeType || contentType,
        cleanupToken,
      });
    } catch (error) {
      const statusCode = error.status === 413 ? 413 : error.code ? 502 : 500;
      console.error("Appwrite file upload failed:", error);
      sendJson(response, statusCode, { message: error.message || "アップロードに失敗しました。" });
    }
    return;
  }

  const deleteMatch = pathname.match(/^\/api\/upload\/([A-Za-z0-9._-]+)$/);
  if (request.method === "DELETE" && deleteMatch) {
    const fileId = deleteMatch[1];
    const cleanupToken = request.headers["x-upload-token"];
    if (!cleanupToken || pendingUploadTokens.get(fileId) !== cleanupToken) {
      sendJson(response, 404, { message: "削除可能なアップロードが見つかりません。" });
      request.resume();
      return;
    }
    try {
      await storage.deleteFile({ bucketId: appwriteConfig.bucketId, fileId });
      pendingUploadTokens.delete(fileId);
      sendJson(response, 200, { ok: true });
    } catch (error) {
      console.error("Could not remove unattached Appwrite file:", error);
      sendJson(response, error.code === 404 ? 404 : 502, {
        message: error.message || "アップロード済みファイルを削除できませんでした。",
      });
    }
    return;
  }

  sendJson(response, request.method === "POST" || request.method === "DELETE" ? 404 : 405, {
    message: "アップロードAPIのリクエストが無効です。",
  });
  request.resume();
}

const server = http.createServer((request, response) => {
  setSecurityHeaders(response);
  const userAgent = request.headers["user-agent"] || "";
  if (aiCrawlerPattern.test(userAgent)) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }).end("Forbidden");
    return;
  }
  const pathname = new URL(request.url, "http://localhost").pathname;
  if (pathname === "/api/upload" || pathname.startsWith("/api/upload/")) {
    void handleUploadRequest(request, response, pathname);
    return;
  }
  if (pathname === "/scratch-profile-check") {
    if (request.method !== "GET") {
      sendJson(response, 405, { message: "このプロフィール確認はGETのみ対応しています。" });
      request.resume();
      return;
    }
    const query = new URL(request.url, "http://localhost").searchParams.get("q")?.trim() || "";
    if (query.length < 2 || query.length > 20 || !/^[A-Za-z0-9_-]+$/.test(query)) {
      sendJson(response, 400, { message: "Scratchユーザー名を2〜20文字で入力してください。" });
      return;
    }
    const profileUrl = `https://scratch.mit.edu/users/${encodeURIComponent(query)}/`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    void fetch(profileUrl, {
      headers: { Accept: "text/html" },
      signal: controller.signal,
    }).then(async (upstream) => {
      if (upstream.status === 404) {
        sendJson(response, 200, { users: [] });
        return;
      }
      if (!upstream.ok) {
        console.error(`Scratch profile check returned HTTP ${upstream.status}.`);
        sendJson(response, 502, { message: "Scratchのプロフィールを確認できませんでした。" });
        return;
      }
      const html = await upstream.text();
      const profileModel = html.match(/Scratch\.INIT_DATA\.PROFILE\s*=\s*\{\s*model\s*:\s*\{([\s\S]*?)\}\s*,/)?.[1];
      const username = profileModel?.match(/\busername\s*:\s*(['"])([A-Za-z0-9_-]{1,20})\1/)?.[2];
      const thumbnail = profileModel?.match(/\bthumbnail_url\s*:\s*(['"])(\/\/cdn2\.scratch\.mit\.edu\/[^'"]+|https:\/\/cdn2\.scratch\.mit\.edu\/[^'"]+)\1/)?.[2];
      if (!username || !thumbnail) {
        console.error("Scratch profile page did not contain the expected profile data.");
        sendJson(response, 502, { message: "Scratchのプロフィール情報を読み取れませんでした。" });
        return;
      }
      sendJson(response, 200, {
        users: [{
          username,
          avatar: thumbnail.startsWith("//") ? `https:${thumbnail}` : thumbnail,
        }],
      });
    }).catch((error) => {
      if (error.name === "AbortError") {
        sendJson(response, 504, { message: "Scratchのプロフィール確認がタイムアウトしました。" });
        return;
      }
      console.error("Scratch profile check failed:", error);
      sendJson(response, 502, { message: "Scratchのプロフィールを確認できませんでした。" });
    }).finally(() => clearTimeout(timeout));
    return;
  }
  if (request.method === "GET" && pathname === "/ping") {
    response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end("OK");
    return;
  }
  if (request.method === "GET" && pathname === "/robots.txt") {
    response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }).end("User-agent: *\nDisallow: /\n");
    return;
  }
  const file = pathname === "/" ? "index.html" : path.basename(pathname);
  const filePath = path.join(publicDir, file);

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404).end("Not found");
      return;
    }
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(content);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 12 * 1024 * 1024 });

const heartbeat = setInterval(() => {
  for (const socket of wss.clients) {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "heartbeat" }));
    }
  }
}, 15000);

wss.on("close", () => clearInterval(heartbeat));

function broadcast(data, except) {
  const packet = JSON.stringify(data);
  for (const [socket, client] of clients) {
    if (client.joined && socket !== except && socket.readyState === WebSocket.OPEN) socket.send(packet);
  }
}

function broadcastToRoom(roomId, data, except) {
  const packet = JSON.stringify(data);
  for (const [socket, client] of clients) {
    if (client.joined && client.roomId === roomId &&
        socket !== except && socket.readyState === WebSocket.OPEN) socket.send(packet);
  }
}

function createRoomPassword() {
  return String(randomInt(0, 10_000)).padStart(4, "0");
}

function getRoom(roomId) {
  return roomId === "main" ? mainRoom : privateRooms.get(roomId);
}

function isRoomOccupied(roomId) {
  const room = getRoom(roomId);
  return Boolean(room?.pendingEntrants ||
    [...clients.values()].some((client) => client.joined && client.roomId === roomId));
}

function resetRoomIfEmpty(roomId) {
  const room = getRoom(roomId);
  if (!room || isRoomOccupied(roomId)) return;
  clearTimeout(room.resetTimeout);
  room.resetTimeout = null;
  if (roomId !== "main") {
    room.code = "";
    room.messages = [];
  }
}

function getRoomMessages(roomId) {
  return roomId === "main"
    ? getRecentMessages()
    : Promise.resolve((privateRooms.get(roomId)?.messages || []).map(publicPrivateRoomMessage));
}

function publicPrivateRoomMessage(message) {
  const { _reactions, ...visibleMessage } = message;
  return { ...visibleMessage, reactions: getReactionCounts(_reactions) };
}

function reserveRoomEntry(socket, client, roomId, password) {
  const room = getRoom(roomId);
  if (!room) {
    sendError(socket, "移動先の部屋が見つかりません。");
    return null;
  }

  if (roomId === "main") {
    room.pendingEntrants += 1;
    return { room, created: false };
  }
  if (!subRoomsEnabled) {
    sendError(socket, "サブ部屋は管理者によって無効になっています。");
    return null;
  }

  const created = !isRoomOccupied(roomId);
  if (created) {
    room.code = createRoomPassword();
  } else if (room.code !== password) {
    let message = "この部屋に入るにはパスワードが必要です。";
    let invalid = false;
    if (password !== undefined) {
      const now = Date.now();
      let attempts = roomPasswordAttempts.get(client.remoteAddress);
      if (!attempts || now - attempts.windowStartedAt >= 60_000) {
        attempts = { count: 0, windowStartedAt: now, blockedUntil: 0 };
        roomPasswordAttempts.set(client.remoteAddress, attempts);
      }
      if (now < attempts.blockedUntil) {
        message = "パスワード入力に失敗したため、少し待ってから再試行してください。";
      } else {
        attempts.count += 1;
        if (attempts.count >= 5) attempts.blockedUntil = now + 60_000;
        message = "パスワードが違います。";
        invalid = true;
      }
    }
    socket.send(JSON.stringify({
      type: "room-password-required",
      roomId,
      roomName: room.name,
      resumeToken: client.resumeToken,
      invalid,
      message,
    }));
    return null;
  }

  room.pendingEntrants += 1;
  if (password !== undefined) roomPasswordAttempts.delete(client.remoteAddress);
  return { room, created };
}

async function enterRoom(client, socket, roomId, password, reason) {
  if (roomId === client.roomId) return;
  if (lockOwnerId && lockOwnerId !== client.id) {
    sendError(socket, "ロック中は部屋を移動できません。");
    return;
  }

  const reservation = reserveRoomEntry(socket, client, roomId, password);
  if (!reservation) return;
  const { room, created } = reservation;
  try {
    const mainMessages = roomId === "main" ? await getRecentMessages() : undefined;
    await switchClientRoom(client, socket, roomId, reason, mainMessages, created ? room.code : null);
  } finally {
    room.pendingEntrants -= 1;
    resetRoomIfEmpty(roomId);
  }
}

async function switchClientRoom(client, socket, roomId, reason, mainMessages, roomPassword = null) {
  const room = getRoom(roomId);
  if (!room) throw new Error("移動先の部屋が見つかりません。");
  const previousRoomId = client.roomId;
  if (previousRoomId === roomId) return;

  const messages = roomId === "main"
    ? (mainMessages || await getRecentMessages())
    : room.messages.map(publicPrivateRoomMessage);
  broadcastToRoom(previousRoomId, { type: "peer-left", id: client.id }, socket);
  client.roomId = roomId;
  const session = sessions.get(client.resumeToken);
  if (session) session.roomId = roomId;
  socket.send(JSON.stringify({
    type: "room-changed",
    roomId,
    roomName: room?.name || "メイン部屋",
    reason,
    messages,
    roomPassword,
    peers: [...clients.values()]
      .filter((peer) => peer.joined && peer !== client && peer.roomId === roomId)
      .map(({ id }) => id),
    lockedBy: lockOwnerId,
    maintenanceMode,
    mediaPostingPermissions,
    subRoomsEnabled,
    pinnedMessageId: roomId === "main" ? pinnedMessageId : null,
  }));
  broadcastToRoom(roomId, { type: "peer-joined", id: client.id }, socket);
  resetRoomIfEmpty(previousRoomId);
}

async function expirePrivateRoom(roomId) {
  const room = privateRooms.get(roomId);
  if (!room) return;
  const scheduledTimeout = room.resetTimeout;
  let mainMessages;
  try {
    mainMessages = await getRecentMessages();
  } catch (error) {
    console.error(`Could not load main-room messages while resetting ${room.name}:`, error);
    if (room.resetTimeout === scheduledTimeout) {
      room.resetTimeout = setTimeout(() => void expirePrivateRoom(roomId), 5000);
    }
    return;
  }

  if (room.resetTimeout !== scheduledTimeout) return;
  room.resetTimeout = null;
  room.messages = [];
  const members = [...clients.entries()].filter(([, client]) => (
    client.joined && client.roomId === roomId
  ));
  for (const [socket, client] of members) {
    if (socket.readyState === WebSocket.OPEN) {
      await switchClientRoom(client, socket, "main", "timeout", mainMessages);
    }
  }
  resetRoomIfEmpty("main");
}

function startPrivateRoomTimer(room) {
  if (room.resetTimeout) return;
  room.resetTimeout = setTimeout(() => void expirePrivateRoom(room.id), privateRoomDurationMs);
}

async function setSubRoomsEnabled(enabled) {
  if (subRoomsEnabled === enabled) {
    broadcast({ type: "subrooms-setting", enabled });
    return;
  }

  let mainMessages;
  if (!enabled) mainMessages = await getRecentMessages();
  subRoomsEnabled = enabled;

  if (!enabled) {
    for (const room of privateRooms.values()) {
      clearTimeout(room.resetTimeout);
      room.resetTimeout = null;
      room.code = "";
      room.messages = [];
    }
    const members = [...clients.entries()].filter(([, client]) => (
      client.joined && privateRooms.has(client.roomId)
    ));
    for (const [socket, client] of members) {
      if (socket.readyState === WebSocket.OPEN) {
        await switchClientRoom(client, socket, "main", "disabled", mainMessages);
      }
    }
  }
  broadcast({ type: "subrooms-setting", enabled });
}

function sendError(socket, message) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: "error", message }));
  }
}

function disconnectBlockedUser(socket, client) {
  if (client.resumeToken) sessions.delete(client.resumeToken);
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: "user-blocked" }));
    socket.close(4003, "Blocked chat username");
  }
}

function getActivePolls() {
  return [...polls.values()].filter((poll) => poll.active);
}

function serializePoll(poll) {
  const optionCounts = poll.options.map((_, index) => (
    [...poll.votes.values()].filter((optionIndex) => optionIndex === index).length
  ));
  return {
    id: poll.id,
    title: poll.title,
    options: poll.options.map((label, index) => ({ label, votes: optionCounts[index] })),
    totalVotes: poll.votes.size,
  };
}

function enableAdmin(client, socket) {
  const session = sessions.get(client.resumeToken);
  if (!session) {
    sendError(socket, "管理者セッションを確認できません。ページを再読み込みしてから再試行してください。");
    return;
  }

  const activeAdmin = [...clients].find(([adminSocket, adminClient]) => (
    adminSocket.readyState === WebSocket.OPEN && adminClient.isAdmin
  ));
  if (activeAdmin && activeAdmin[0] !== socket) {
    sendError(socket, "別の接続で管理者が有効です。管理者の設定から停止するか、その接続を閉じてから再試行してください。");
    return;
  }

  for (const [token, savedSession] of sessions) {
    if (token !== client.resumeToken && savedSession.isAdmin) savedSession.isAdmin = false;
  }
  adminResumeToken = client.resumeToken;
  client.isAdmin = true;
  session.isAdmin = true;
  socket.send(JSON.stringify({ type: "admin-enabled" }));
}

function containsForbiddenWord(text) {
  const normalizedText = text.normalize("NFKC").toLocaleLowerCase("ja");
  return normalizedForbiddenWords.some((word) => normalizedText.includes(word));
}

function parseMessageMetadata(value) {
  if (!value) return { replyTo: null, reactions: { star: [], heart: [] } };
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch (error) {
    console.error("Invalid message metadata JSON:", error);
    return { replyTo: null, reactions: { star: [], heart: [] } };
  }
  if (parsed?._chatMeta === 1) {
    const reactions = parsed.reactions || {};
    return {
      replyTo: parsed.replyTo || null,
      reactions: {
        star: Array.isArray(reactions.star) ? [...new Set(reactions.star.filter((id) => typeof id === "string"))] : [],
        heart: Array.isArray(reactions.heart) ? [...new Set(reactions.heart.filter((id) => typeof id === "string"))] : [],
      },
    };
  }
  return { replyTo: parsed, reactions: { star: [], heart: [] } };
}

function serializeMessageMetadata(replyTo, reactions) {
  const normalizedReactions = {
    star: [...new Set(reactions.star)],
    heart: [...new Set(reactions.heart)],
  };
  if (!replyTo && normalizedReactions.star.length === 0 && normalizedReactions.heart.length === 0) return "";
  return JSON.stringify({ _chatMeta: 1, replyTo, reactions: normalizedReactions });
}

function getReactionCounts(reactions) {
  return { star: reactions.star.length, heart: reactions.heart.length };
}

async function withMessageMutationLock(messageId, operation) {
  const previous = messageMutationQueues.get(messageId) || Promise.resolve();
  const current = previous.catch(() => {}).then(operation);
  messageMutationQueues.set(messageId, current);
  try {
    return await current;
  } finally {
    if (messageMutationQueues.get(messageId) === current) messageMutationQueues.delete(messageId);
  }
}

function rowToMessage(row) {
  const { replyTo, reactions } = parseMessageMetadata(row.replyTo);
  const message = {
    id: row.$id,
    authorId: row.senderId,
    name: row.name,
    color: row.color,
    text: row.text || "",
    replyTo,
    reactions: getReactionCounts(reactions),
  };
  if (row.fileId) {
    message.attachment = {
      fileId: row.fileId,
      name: row.fileName,
      mime: row.fileMime,
      url: `${appwriteConfig.endpoint}/storage/buckets/${encodeURIComponent(appwriteConfig.bucketId)}/files/${encodeURIComponent(row.fileId)}/view?project=${encodeURIComponent(appwriteConfig.projectId)}`,
    };
  }
  return message;
}

async function listRows(queries = []) {
  const rows = [];
  for (let offset = 0; ; offset += pageSize) {
    const result = await tables.listRows({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      queries: [...queries, Query.limit(pageSize), Query.offset(offset)],
      total: false,
    });
    rows.push(...result.rows);
    if (result.rows.length < pageSize) {
      return rows.filter((row) => row.$id !== blockedNamesRowId);
    }
  }
}

function normalizeChatName(name) {
  return name.normalize("NFKC").trim().toLocaleLowerCase("ja");
}

async function getBlockedNames() {
  if (blockedNamesCache) return [...blockedNamesCache];
  let row;
  try {
    row = await tables.getRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      rowId: blockedNamesRowId,
    });
  } catch (error) {
    if (isNotFound(error)) {
      blockedNamesCache = [];
      return [];
    }
    throw error;
  }
  let names;
  try {
    names = JSON.parse(row.text);
  } catch (error) {
    throw new Error("保存されたブロックユーザー一覧を読み取れません。", { cause: error });
  }
  if (!Array.isArray(names) || names.some((name) => (
    typeof name !== "string" || !name.trim() || name.length > 24
  ))) {
    throw new Error("保存されたブロックユーザー一覧の形式が正しくありません。");
  }
  blockedNamesCache = names;
  return [...blockedNamesCache];
}

async function saveBlockedNames(names) {
  const serializedNames = JSON.stringify(names);
  try {
    await updateRow(blockedNamesRowId, { text: serializedNames });
  } catch (error) {
    if (!isNotFound(error)) throw error;
    await tables.createRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      rowId: blockedNamesRowId,
      data: {
        senderId: blockedNamesRowId,
        name: "System",
        color: "white",
        text: serializedNames,
        replyTo: "",
        fileId: "",
        fileName: "",
        fileMime: "",
      },
    });
  }
  blockedNamesCache = [...names];
}

async function isBlockedChatName(name) {
  const normalizedName = normalizeChatName(name);
  const names = await getBlockedNames();
  return names.some((blockedName) => normalizeChatName(blockedName) === normalizedName);
}

async function readCgroupValue(paths) {
  for (const filePath of paths) {
    try {
      return (await fs.promises.readFile(filePath, "utf8")).trim();
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ENOTDIR") throw error;
    }
  }
  return null;
}

async function readRuntimeResources() {
  const [
    memoryCurrentText,
    memoryLimitText,
    cpuMaxText,
    cpuStatText,
    cpuUsageNanosText,
    cpuQuotaText,
    cpuPeriodText,
  ] = await Promise.all([
    readCgroupValue(["/sys/fs/cgroup/memory.current", "/sys/fs/cgroup/memory/memory.usage_in_bytes"]),
    readCgroupValue(["/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/memory/memory.limit_in_bytes"]),
    readCgroupValue(["/sys/fs/cgroup/cpu.max"]),
    readCgroupValue(["/sys/fs/cgroup/cpu.stat"]),
    readCgroupValue(["/sys/fs/cgroup/cpuacct/cpuacct.usage", "/sys/fs/cgroup/cpu,cpuacct/cpuacct.usage"]),
    readCgroupValue(["/sys/fs/cgroup/cpu/cpu.cfs_quota_us", "/sys/fs/cgroup/cpu,cpuacct/cpu.cfs_quota_us"]),
    readCgroupValue(["/sys/fs/cgroup/cpu/cpu.cfs_period_us", "/sys/fs/cgroup/cpu,cpuacct/cpu.cfs_period_us"]),
  ]);

  const memoryCurrent = Number(memoryCurrentText);
  const rawMemoryLimit = Number(memoryLimitText);
  const memoryLimit = memoryLimitText && memoryLimitText !== "max" &&
    Number.isFinite(rawMemoryLimit) && rawMemoryLimit > 0 && rawMemoryLimit < Number.MAX_SAFE_INTEGER
    ? rawMemoryLimit
    : null;

  let cpuQuotaCores = null;
  if (cpuMaxText) {
    const [quotaText, periodText] = cpuMaxText.split(/\s+/);
    const quota = Number(quotaText);
    const period = Number(periodText);
    if (quotaText !== "max" && quota > 0 && period > 0) cpuQuotaCores = quota / period;
  } else {
    const quota = Number(cpuQuotaText);
    const period = Number(cpuPeriodText);
    if (quota > 0 && period > 0) cpuQuotaCores = quota / period;
  }

  let cpuUsageMicros = cpuUsageNanosText === null ? null : Number(cpuUsageNanosText) / 1000;
  if (cpuStatText) {
    const usageLine = cpuStatText.split("\n").find((line) => line.startsWith("usage_usec "));
    cpuUsageMicros = usageLine ? Number(usageLine.split(/\s+/)[1]) : null;
  }

  return {
    memoryUsedBytes: Number.isFinite(memoryCurrent) && memoryCurrent >= 0 ? memoryCurrent : null,
    memoryLimitBytes: memoryLimit,
    cpuUsageMicros: Number.isFinite(cpuUsageMicros) && cpuUsageMicros >= 0 ? cpuUsageMicros : null,
    cpuQuotaCores,
  };
}

let previousCpuSample = null;
let latestRuntimeResources = null;
let runtimeCpuPercent = null;
let runtimeResourceSampledAt = null;
let runtimeSampleRunning = false;

async function sampleRuntimeResources() {
  if (runtimeSampleRunning) return;
  runtimeSampleRunning = true;
  try {
    const current = await readRuntimeResources();
    latestRuntimeResources = current;
    const sampledAt = process.hrtime.bigint();
    if (previousCpuSample && current.cpuUsageMicros !== null && current.cpuQuotaCores) {
      const elapsedMicros = Number(sampledAt - previousCpuSample.sampledAt) / 1000;
      const usedMicros = current.cpuUsageMicros - previousCpuSample.usageMicros;
      if (elapsedMicros > 0 && usedMicros >= 0) {
        runtimeCpuPercent = Math.min(100, Math.max(0, usedMicros / elapsedMicros / current.cpuQuotaCores * 100));
      }
    }
    if (current.cpuUsageMicros !== null) {
      previousCpuSample = { usageMicros: current.cpuUsageMicros, sampledAt };
    }
    runtimeResourceSampledAt = new Date().toISOString();
    return current;
  } finally {
    runtimeSampleRunning = false;
  }
}

async function getRuntimeCapacity() {
  const sampledResources = await sampleRuntimeResources();
  const resources = sampledResources || latestRuntimeResources;
  const memoryPercent = resources?.memoryUsedBytes !== null && resources?.memoryLimitBytes
    ? Math.min(100, resources.memoryUsedBytes / resources.memoryLimitBytes * 100)
    : null;
  const cpuPercent = runtimeCpuPercent;
  const headroom = cpuPercent !== null && memoryPercent !== null
    ? Math.max(0, Math.round(100 - Math.max(cpuPercent, memoryPercent)))
    : null;
  const processMemory = process.memoryUsage();
  const subRoomClients = [...clients.values()].filter((client) => (
    client.joined && privateRooms.has(client.roomId)
  ));
  const subRoomMessages = [...privateRooms.values()].flatMap((room) => room.messages);
  const subRoomDataBytes = Buffer.byteLength(JSON.stringify(subRoomMessages), "utf8");
  return {
    type: "runtime-capacity",
    headroom,
    sampledAt: runtimeResourceSampledAt,
    cpu: {
      usagePercent: cpuPercent,
      quotaCores: resources?.cpuQuotaCores ?? null,
    },
    memory: {
      usedBytes: resources?.memoryUsedBytes ?? null,
      limitBytes: resources?.memoryLimitBytes ?? null,
      usagePercent: memoryPercent,
      processRssBytes: processMemory.rss,
    },
    connectedClients: [...clients.values()].filter((client) => client.joined).length,
    subRooms: {
      enabled: subRoomsEnabled,
      activeRooms: new Set(subRoomClients.map((client) => client.roomId)).size,
      connectedClients: subRoomClients.length,
      messageCount: subRoomMessages.length,
      estimatedDataBytes: subRoomDataBytes,
      memoryLimitBytes: resources?.memoryLimitBytes ?? null,
    },
  };
}

async function getRecentMessages() {
  const cutoff = new Date(Date.now() - retentionMs).toISOString();
  const rows = await listRows([
    Query.greaterThanEqual("$createdAt", cutoff),
    Query.orderAsc("$createdAt"),
  ]);
  return rows.map(rowToMessage);
}

function isNotFound(error) {
  return error && (error.code === 404 || error.status === 404);
}

function isAppwriteUnavailable(error) {
  const statusCode = Number(error?.code ?? error?.status);
  return statusCode === 429 || statusCode >= 500 ||
    /(?:suspend|paused|inactive|resume).{0,40}project|project.{0,40}(?:suspend|paused|inactive|resume)/i.test(error?.message || "");
}

async function deleteFileIfPresent(fileId) {
  if (!fileId) return;
  try {
    await storage.deleteFile({ bucketId: appwriteConfig.bucketId, fileId });
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
}

let cleanupRunning = false;
let keepAliveRunning = false;
let lastKeepAliveAt = 0;
let pendingKeepAliveRowId = null;
async function deleteExpiredMessages() {
  if (cleanupRunning) return;
  cleanupRunning = true;
  try {
    const cutoff = new Date(Date.now() - retentionMs).toISOString();
    while (true) {
      const result = await tables.listRows({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.tableId,
        queries: [
          Query.notEqual("senderId", blockedNamesRowId),
          Query.lessThanEqual("$createdAt", cutoff),
          Query.orderAsc("$createdAt"),
          Query.limit(1),
        ],
        total: false,
      });
      const row = result.rows[0];
      if (!row) break;
      await deleteFileIfPresent(row.fileId);
      await tables.deleteRow({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.tableId,
        rowId: row.$id,
      });
      if (pinnedMessageId === row.$id) {
        pinnedMessageId = null;
        broadcastToRoom("main", { type: "pinned-message", id: null });
      }
    }
  } catch (error) {
    console.error("Expired-message cleanup failed:", error);
  } finally {
    cleanupRunning = false;
  }
}

async function keepAppwriteAlive() {
  if (keepAliveRunning) return;
  keepAliveRunning = true;
  try {
    if (pendingKeepAliveRowId) {
      await tables.deleteRow({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.tableId,
        rowId: pendingKeepAliveRowId,
      });
      pendingKeepAliveRowId = null;
    }
    if (Date.now() - lastKeepAliveAt < keepAliveIntervalMs) return;

    const row = await tables.createRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      rowId: ID.unique(),
      data: {
        senderId: "system_keepalive",
        name: "System",
        color: "white",
        text: "ping",
        replyTo: "",
        fileId: "",
        fileName: "",
        fileMime: "",
      },
    });
    lastKeepAliveAt = Date.now();
    pendingKeepAliveRowId = row.$id;
    await tables.deleteRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      rowId: row.$id,
    });
    pendingKeepAliveRowId = null;
  } catch (error) {
    console.error("Appwrite keep-alive write failed:", error);
  } finally {
    keepAliveRunning = false;
  }
}

function updateRow(rowId, data) {
  return tables.updateRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tableId,
    rowId,
    data,
  });
}

async function renameMessages(authorId, name) {
  const rows = await listRows();
  const senderById = new Map(rows.map((row) => [row.$id, row.senderId]));
  for (const row of rows) {
    let update;
    if (row.senderId === authorId) update = { name };
    if (row.replyTo) {
      const metadata = parseMessageMetadata(row.replyTo);
      const replyTo = metadata.replyTo;
      if (replyTo) {
        if (senderById.get(replyTo.id) === authorId && replyTo.name !== name) {
          update = {
            ...update,
            replyTo: serializeMessageMetadata({ ...replyTo, name }, metadata.reactions),
          };
        }
      }
    }
    if (update) await updateRow(row.$id, update);
  }
}

async function recolorMessages(authorId, color) {
  const rows = await listRows([Query.equal("senderId", authorId)]);
  for (const row of rows) await updateRow(row.$id, { color });
}

async function createMessage(data, client) {
  const text = typeof data.text === "string" ? data.text.trim().slice(0, 4000) : "";
  let fileId = "";
  let fileName = "";
  let fileMime = "";
  if (data.fileId !== undefined || data.fileName !== undefined || data.fileMime !== undefined) {
    if (typeof data.fileId !== "string" || !data.fileId ||
        typeof data.fileName !== "string" || typeof data.fileMime !== "string" ||
        !/^(image|video)\/[a-zA-Z0-9.+-]+$/.test(data.fileMime)) {
      throw new Error("画像・動画のアップロード情報が無効です。");
    }
    const file = await storage.getFile({ bucketId: appwriteConfig.bucketId, fileId: data.fileId });
    if (!/^(image|video)\//.test(file.mimeType) || file.sizeOriginal > maxUploadSize) {
      throw new Error("画像・動画は対応形式の50MB以下にしてください。");
    }
    const mediaType = file.mimeType.startsWith("image/") ? "image" : "video";
    if (!mediaPostingPermissions[mediaType]) {
      throw new Error(`${mediaType === "image" ? "画像" : "動画"}の投稿は許可されていません。`);
    }
    fileId = file.$id;
    fileName = file.name.slice(0, 255);
    fileMime = file.mimeType;
  }
  if (!text && !fileId) throw new Error("メッセージか画像・動画を入力してください。");

  let replyTo;
  if (typeof data.replyTo === "string") {
    try {
      const row = await tables.getRow({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.tableId,
        rowId: data.replyTo,
      });
      if (Date.now() - new Date(row.$createdAt).getTime() < retentionMs) replyTo = rowToMessage(row);
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  }
  const replySnapshot = replyTo ? {
    id: replyTo.id,
    authorId: replyTo.authorId,
    name: replyTo.name,
    text: replyTo.text || replyTo.attachment?.name || "",
  } : null;
  const row = await tables.createRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tableId,
    rowId: ID.unique(),
    data: {
      senderId: client.id,
      name: client.name,
      color: client.color,
      text,
      replyTo: replySnapshot ? JSON.stringify(replySnapshot) : "",
      fileId,
      fileName,
      fileMime,
    },
  });
  return rowToMessage(row);
}

function createPrivateRoomMessage(data, client) {
  const text = typeof data.text === "string" ? data.text.trim().slice(0, 4000) : "";
  if (!text) throw new Error("サブ部屋ではテキストを入力してください。");
  if (data.fileId !== undefined || data.fileName !== undefined || data.fileMime !== undefined) {
    throw new Error("サブ部屋では画像・動画を投稿できません。");
  }
  const room = privateRooms.get(client.roomId);
  if (!room) throw new Error("サブ部屋が見つかりません。");
  const reply = typeof data.replyTo === "string"
    ? room.messages.find((message) => message.id === data.replyTo)
    : null;
  const message = {
    id: randomUUID(),
    authorId: client.id,
    name: client.name,
    color: client.color,
    text,
    replyTo: reply ? {
      id: reply.id,
      authorId: reply.authorId,
      name: reply.name,
      text: reply.text,
    } : null,
    _reactions: { star: [], heart: [] },
  };
  startPrivateRoomTimer(room);
  room.messages.push(message);
  return message;
}

async function toggleMessageReaction(client, messageId, reactionType) {
  return withMessageMutationLock(messageId, async () => {
    if (client.roomId === "main") {
      let row;
      try {
        row = await tables.getRow({
          databaseId: appwriteConfig.databaseId,
          tableId: appwriteConfig.tableId,
          rowId: messageId,
        });
      } catch (error) {
        if (isNotFound(error)) throw new Error("メッセージが見つかりません。");
        throw error;
      }
      if (row.senderId === "system_keepalive") throw new Error("このメッセージにはリアクションできません。");
      const metadata = parseMessageMetadata(row.replyTo);
      const voters = metadata.reactions[reactionType];
      const voterIndex = voters.indexOf(client.id);
      if (voterIndex === -1) voters.push(client.id);
      else voters.splice(voterIndex, 1);
      await updateRow(messageId, {
        replyTo: serializeMessageMetadata(metadata.replyTo, metadata.reactions),
      });
      return { id: messageId, reactions: getReactionCounts(metadata.reactions) };
    }

    const room = privateRooms.get(client.roomId);
    const message = room?.messages.find((candidate) => candidate.id === messageId);
    if (!message) throw new Error("メッセージが見つかりません。");
    const voters = message._reactions[reactionType];
    const voterIndex = voters.indexOf(client.id);
    if (voterIndex === -1) voters.push(client.id);
    else voters.splice(voterIndex, 1);
    message.reactions = getReactionCounts(message._reactions);
    return { id: messageId, reactions: message.reactions };
  });
}

async function editMessageText(client, messageId, text) {
  const normalizedText = typeof text === "string" ? text.trim().slice(0, 4000) : "";
  if (!normalizedText) throw new Error("編集後のメッセージを入力してください。");
  if (containsForbiddenWord(normalizedText)) {
    throw new Error("禁止ワードが含まれているため保存できません。");
  }
  return withMessageMutationLock(messageId, async () => {
    if (client.roomId === "main") {
      let row;
      try {
        row = await tables.getRow({
          databaseId: appwriteConfig.databaseId,
          tableId: appwriteConfig.tableId,
          rowId: messageId,
        });
      } catch (error) {
        if (isNotFound(error)) throw new Error("メッセージが見つかりません。");
        throw error;
      }
      if (row.senderId === "system_keepalive" || (!row.fileId && !row.text)) {
        throw new Error("このメッセージは編集できません。");
      }
      if (row.senderId !== client.id && !client.isAdmin) {
        throw new Error("投稿者または管理者だけが編集できます。");
      }
      await updateRow(messageId, { text: normalizedText });
      return { id: messageId, text: normalizedText };
    }

    const room = privateRooms.get(client.roomId);
    const message = room?.messages.find((candidate) => candidate.id === messageId);
    if (!message) throw new Error("メッセージが見つかりません。");
    if (message.authorId !== client.id && !client.isAdmin) {
      throw new Error("投稿者または管理者だけが編集できます。");
    }
    message.text = normalizedText;
    return { id: messageId, text: normalizedText };
  });
}

async function deleteMessage(messageId, client) {
  let row;
  try {
    row = await tables.getRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      rowId: messageId,
    });
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
  if (row.senderId !== client.id && !client.isAdmin) return false;
  await deleteFileIfPresent(row.fileId);
  await tables.deleteRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.tableId,
    rowId: messageId,
  });
  return true;
}

async function deleteAllMessages(client) {
  const rows = await listRows();
  for (const row of rows) {
    await deleteFileIfPresent(row.fileId);
    await tables.deleteRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.tableId,
      rowId: row.$id,
    });
    broadcastToRoom("main", { type: "delete", id: row.$id });
    if (pinnedMessageId === row.$id) {
      pinnedMessageId = null;
      broadcastToRoom("main", { type: "pinned-message", id: null });
    }
  }
  pinnedMessageId = null;
  broadcastToRoom("main", { type: "messages-cleared", authorId: client.id });
}

async function deleteAllStoredFiles() {
  const fileIds = [];
  for (let offset = 0; ; offset += pageSize) {
    const result = await storage.listFiles({
      bucketId: appwriteConfig.bucketId,
      queries: [Query.limit(pageSize), Query.offset(offset)],
      total: false,
    });
    fileIds.push(...result.files.map((file) => file.$id));
    if (result.files.length < pageSize) break;
  }
  for (const fileId of fileIds) await deleteFileIfPresent(fileId);
  pendingUploadTokens.clear();
}

function cancelPendingSystemReset() {
  if (!pendingSystemReset) return false;
  clearTimeout(pendingSystemReset.timeout);
  clearInterval(pendingSystemReset.interval);
  const { adminSocket } = pendingSystemReset;
  pendingSystemReset = null;
  if (adminSocket.readyState === WebSocket.OPEN) {
    adminSocket.send(JSON.stringify({ type: "system-reset-cancelled" }));
  }
  return true;
}

async function executeSystemReset(reset) {
  if (pendingSystemReset !== reset || reset.adminSocket.readyState !== WebSocket.OPEN ||
      !reset.adminClient.isAdmin) return;
  pendingSystemReset = null;
  clearInterval(reset.interval);
  systemResetInProgress = true;
  systemResetGeneration += 1;
  try {
    await Promise.all([...clients.values()].map((client) => client.messageQueue));
    while (activeStorageCreates > 0) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    await deleteAllMessages(reset.adminClient);
    await saveBlockedNames([]);
    await deleteAllStoredFiles();
    polls.clear();
    for (const room of privateRooms.values()) {
      clearTimeout(room.resetTimeout);
      room.resetTimeout = null;
      room.code = "";
      room.messages = [];
    }
    subRoomsEnabled = true;
    lockOwnerId = null;
    maintenanceMode = false;
    reset.adminClient.pinNextMessage = false;
    for (const [token, session] of sessions) {
      if (!session.isAdmin) sessions.delete(token);
    }
    if (reset.adminSocket.readyState === WebSocket.OPEN) {
      reset.adminSocket.send(JSON.stringify({ type: "lock", lockedBy: null }));
      reset.adminSocket.send(JSON.stringify({ type: "maintenance-mode", enabled: false }));
      reset.adminSocket.send(JSON.stringify({ type: "pin-next-state", enabled: false }));
      reset.adminSocket.send(JSON.stringify({ type: "subrooms-setting", enabled: true }));
      if (privateRooms.has(reset.adminClient.roomId)) {
        await switchClientRoom(reset.adminClient, reset.adminSocket, "main", "reset", []);
      }
    }
    for (const [socket] of clients) {
      if (socket === reset.adminSocket) continue;
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "system-reset-disconnected" }));
        socket.close(4001, "Site reset");
      }
    }
    if (reset.adminSocket.readyState === WebSocket.OPEN) {
      reset.adminSocket.send(JSON.stringify({ type: "system-reset-complete" }));
    }
  } catch (error) {
    console.error("System reset failed:", error);
    if (reset.adminSocket.readyState === WebSocket.OPEN) {
      reset.adminSocket.send(JSON.stringify({
        type: "system-reset-failed",
        message: error.message || "初期化に失敗しました。一部のデータが削除されている可能性があります。",
      }));
    }
  } finally {
    systemResetInProgress = false;
  }
}

function scheduleSystemReset(socket, client) {
  if (pendingSystemReset || systemResetInProgress) {
    sendError(socket, "初期化処理はすでに進行中です。");
    return;
  }
  const reset = {
    adminSocket: socket,
    adminClient: client,
    executeAt: Date.now() + systemResetCountdownMs,
    timeout: null,
    interval: null,
  };
  pendingSystemReset = reset;
  socket.send(JSON.stringify({ type: "system-reset-countdown", secondsLeft: 10 }));
  reset.interval = setInterval(() => {
    if (pendingSystemReset !== reset || socket.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({
      type: "system-reset-countdown",
      secondsLeft: Math.max(0, Math.ceil((reset.executeAt - Date.now()) / 1000)),
    }));
  }, 1000);
  reset.timeout = setTimeout(() => {
    void executeSystemReset(reset);
  }, systemResetCountdownMs);
}

wss.on("connection", (socket, request) => {
  const client = {
    id: randomUUID(),
    name: "ゲスト",
    color: "white",
    isAdmin: false,
    joined: false,
    roomId: "main",
    remoteAddress: request.socket.remoteAddress || "unknown",
  };
  clients.set(socket, client);

  let messageQueue = Promise.resolve();
  client.messageQueue = messageQueue;
  socket.on("message", (raw) => {
    messageQueue = messageQueue.then(() => processMessage(raw)).catch((error) => {
      console.error("WebSocket request failed:", error);
      sendError(socket, "処理に失敗しました。");
    });
    client.messageQueue = messageQueue;
  });

  async function processMessage(raw) {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch {
      sendError(socket, "不正なメッセージです。");
      return;
    }
    if (!data || typeof data !== "object") {
      sendError(socket, "不正なメッセージです。");
      return;
    }
    if (systemResetInProgress && data.type !== "join") {
      sendError(socket, "初期化中のため操作できません。");
      return;
    }

    try {
      if (data.type === "join") {
        if (client.joined) return;
        const session = typeof data.resumeToken === "string" ? sessions.get(data.resumeToken) : null;
        if (systemResetInProgress && !session?.isAdmin) {
          socket.send(JSON.stringify({ type: "system-reset-disconnected" }));
          socket.close(4001, "Site reset in progress");
          return;
        }
        if (session) {
          client.id = session.id;
          client.isAdmin = session.isAdmin === true;
          client.resumeToken = data.resumeToken;
          client.roomId = subRoomsEnabled && privateRooms.has(session.roomId) ? session.roomId : "main";
          session.roomId = client.roomId;
          if (client.isAdmin) adminResumeToken ??= client.resumeToken;
        } else {
          client.id = randomUUID();
          client.isAdmin = false;
          client.resumeToken = randomUUID();
          sessions.set(client.resumeToken, { id: client.id, isAdmin: false, roomId: "main" });
        }
        client.name = typeof data.name === "string" ? data.name.trim().slice(0, 24) || "ゲスト" : "ゲスト";
        client.color = colors.has(data.color) ? data.color : "white";
        if (!client.isAdmin && await isBlockedChatName(client.name)) {
          disconnectBlockedUser(socket, client);
          return;
        }
        const reservation = reserveRoomEntry(socket, client, client.roomId, data.password);
        if (!reservation) return;
        let messages;
        try {
          messages = await getRoomMessages(client.roomId);
        } catch (error) {
          reservation.room.pendingEntrants -= 1;
          resetRoomIfEmpty(client.roomId);
          throw error;
        }
        reservation.room.pendingEntrants -= 1;
        client.joined = true;
        socket.send(JSON.stringify({
          type: "welcome",
          id: client.id,
          resumeToken: client.resumeToken,
          isAdmin: client.isAdmin,
          roomId: client.roomId,
          roomName: reservation.room.name,
          messages,
          roomPassword: reservation.created ? reservation.room.code : null,
          pinnedMessageId: client.roomId === "main" ? pinnedMessageId : null,
          lockedBy: lockOwnerId,
          maintenanceMode,
          mediaPostingPermissions,
          subRoomsEnabled,
          peers: [...clients.values()]
            .filter((peer) => peer.joined && peer !== client && peer.roomId === client.roomId)
            .map(({ id }) => id),
        }));
        broadcastToRoom(client.roomId, { type: "peer-joined", id: client.id }, socket);
        return;
      }

      if (!client.joined) {
        sendError(socket, "先にチャットへ参加してください。");
        return;
      }

      if (!client.isAdmin && await isBlockedChatName(client.name)) {
        disconnectBlockedUser(socket, client);
        return;
      }

      if (data.type === "blocked-users-request") {
        if (!client.isAdmin) {
          sendError(socket, "ブロック設定は管理者だけが操作できます。");
          return;
        }
        socket.send(JSON.stringify({ type: "blocked-users", names: await getBlockedNames() }));
        return;
      }

      if (data.type === "block-user-add") {
        if (!client.isAdmin) {
          sendError(socket, "ブロック設定は管理者だけが操作できます。");
          return;
        }
        const name = typeof data.name === "string" ? data.name.trim() : "";
        if (!name || name.length > 24) {
          sendError(socket, "チャットユーザー名を1〜24文字で入力してください。");
          return;
        }
        const names = await getBlockedNames();
        const normalizedName = normalizeChatName(name);
        if (names.some((blockedName) => normalizeChatName(blockedName) === normalizedName)) {
          socket.send(JSON.stringify({ type: "blocked-users", names }));
          return;
        }
        if (names.length >= 100) {
          sendError(socket, "ブロックできるユーザーは100人までです。");
          return;
        }
        const updatedNames = [...names, name];
        await saveBlockedNames(updatedNames);
        for (const [blockedSocket, blockedClient] of clients) {
          if (blockedClient.joined && !blockedClient.isAdmin &&
              normalizeChatName(blockedClient.name) === normalizedName) {
            disconnectBlockedUser(blockedSocket, blockedClient);
          }
        }
        socket.send(JSON.stringify({ type: "blocked-users", names: updatedNames }));
        return;
      }

      if (data.type === "block-user-remove") {
        if (!client.isAdmin) {
          sendError(socket, "ブロック設定は管理者だけが操作できます。");
          return;
        }
        const name = typeof data.name === "string" ? data.name.trim() : "";
        if (!name || name.length > 24) {
          sendError(socket, "チャットユーザー名が正しくありません。");
          return;
        }
        const normalizedName = normalizeChatName(name);
        const updatedNames = (await getBlockedNames()).filter(
          (blockedName) => normalizeChatName(blockedName) !== normalizedName,
        );
        await saveBlockedNames(updatedNames);
        socket.send(JSON.stringify({ type: "blocked-users", names: updatedNames }));
        return;
      }

      if (data.type === "room-enter") {
        if ((data.roomId !== "main" && !privateRooms.has(data.roomId)) ||
            (data.password !== undefined && typeof data.password !== "string")) {
          sendError(socket, "部屋またはパスワードが無効です。");
          return;
        }
        await enterRoom(client, socket, data.roomId, data.password, "command");
        return;
      }

      if (data.type === "lock-toggle") {
        if (!client.isAdmin) {
          sendError(socket, "ロックモードは管理者メニューから操作してください。");
          return;
        }
        lockOwnerId = lockOwnerId === null ? client.id : null;
        broadcast({ type: "lock", lockedBy: lockOwnerId });
        return;
      }

      if (data.type === "admin-disable") {
        const session = sessions.get(client.resumeToken);
        if (!session || !client.isAdmin || !session.isAdmin) return;
        if (pendingSystemReset?.adminSocket === socket) cancelPendingSystemReset();
        client.isAdmin = false;
        session.isAdmin = false;
        if (adminResumeToken === client.resumeToken) adminResumeToken = null;
        if (lockOwnerId === client.id) {
          lockOwnerId = null;
          broadcast({ type: "lock", lockedBy: null });
        }
        socket.send(JSON.stringify({ type: "admin-disabled" }));
        return;
      }

      if (data.type === "maintenance-toggle") {
        if (!client.isAdmin) {
          sendError(socket, "メンテナンスモードは管理者だけが切り替えられます。");
          return;
        }
        maintenanceMode = !maintenanceMode;
        broadcast({ type: "maintenance-mode", enabled: maintenanceMode });
        return;
      }

      if (data.type === "media-permissions") {
        if (!client.isAdmin) {
          sendError(socket, "コンテンツの許可は管理者だけが変更できます。");
          return;
        }
        if (typeof data.image !== "boolean" || typeof data.video !== "boolean") {
          sendError(socket, "画像と動画の許可設定が無効です。");
          return;
        }
        mediaPostingPermissions = { image: data.image, video: data.video };
        broadcast({ type: "media-permissions", permissions: mediaPostingPermissions });
        return;
      }

      if (data.type === "subrooms-toggle") {
        if (!client.isAdmin) {
          sendError(socket, "サブ部屋の許可設定は管理者だけが変更できます。");
          return;
        }
        if (typeof data.enabled !== "boolean") {
          sendError(socket, "サブ部屋の許可設定が無効です。");
          return;
        }
        await setSubRoomsEnabled(data.enabled);
        return;
      }

      if (data.type === "runtime-capacity-request") {
        if (!client.isAdmin) {
          sendError(socket, "サイト稼働状況は管理者だけが確認できます。");
          return;
        }
        socket.send(JSON.stringify(await getRuntimeCapacity()));
        return;
      }

      if (data.type === "system-reset-start") {
        if (!client.isAdmin) {
          sendError(socket, "初期化を実行できるのは管理者だけです。");
          return;
        }
        scheduleSystemReset(socket, client);
        return;
      }

      if (data.type === "system-reset-cancel") {
        if (!client.isAdmin) {
          sendError(socket, "初期化を中止できるのは管理者だけです。");
          return;
        }
        if (!pendingSystemReset || pendingSystemReset.adminSocket !== socket) {
          sendError(socket, "中止できる初期化はありません。");
          return;
        }
        cancelPendingSystemReset();
        return;
      }

      if (data.type === "poll-create") {
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋ではアンケートを使用できません。");
          return;
        }
        const title = typeof data.title === "string" ? data.title.trim().slice(0, 80) : "";
        const options = Array.isArray(data.options)
          ? data.options.map((option) => typeof option === "string" ? option.trim().slice(0, 40) : "")
          : [];
        if (!title || options.length !== 3 || options.some((option) => !option)) {
          sendError(socket, "アンケート名と選択肢3つを入力してください。");
          return;
        }
        if (getActivePolls().length >= maxActivePolls) {
          sendError(socket, "同時開催できるアンケートは5件までです。");
          return;
        }
        if ([title, ...options].some((value) => containsForbiddenWord(value))) {
          sendError(socket, "アンケートに禁止ワードが含まれています。");
          return;
        }
        const poll = {
          id: randomUUID(),
          creatorId: client.id,
          title,
          options,
          active: true,
          votes: new Map(),
        };
        polls.set(poll.id, poll);
        socket.send(JSON.stringify({ type: "poll-created", poll: serializePoll(poll) }));
        return;
      }

      if (data.type === "poll-list") {
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋ではアンケートを使用できません。");
          return;
        }
        socket.send(JSON.stringify({
          type: "poll-list",
          polls: getActivePolls().map(serializePoll),
        }));
        return;
      }

      if (data.type === "poll-my-votes") {
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋ではアンケートを使用できません。");
          return;
        }
        const myPolls = [...polls.values()]
          .filter((poll) => poll.creatorId === client.id)
          .map(serializePoll);
        socket.send(JSON.stringify({ type: "poll-my-votes", polls: myPolls }));
        return;
      }

      if (data.type === "poll-delete") {
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋ではアンケートを使用できません。");
          return;
        }
        const poll = typeof data.pollId === "string" ? polls.get(data.pollId) : null;
        if (!poll) {
          sendError(socket, "アンケートが見つかりません。");
          return;
        }
        if (poll.creatorId !== client.id) {
          sendError(socket, "アンケートを削除できるのは作成者だけです。");
          return;
        }
        poll.active = false;
        polls.delete(poll.id);
        socket.send(JSON.stringify({ type: "poll-deleted", pollId: poll.id }));
        return;
      }

      if (data.type === "poll-vote") {
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋ではアンケートを使用できません。");
          return;
        }
        const poll = typeof data.pollId === "string" ? polls.get(data.pollId) : null;
        if (!poll?.active) {
          sendError(socket, "アンケートが見つかりません。");
          return;
        }
        if (!Number.isInteger(data.optionIndex) || data.optionIndex < 0 || data.optionIndex >= poll.options.length) {
          sendError(socket, "選択肢番号が正しくありません。");
          return;
        }
        poll.votes.set(client.id, data.optionIndex);
        socket.send(JSON.stringify({
          type: "poll-voted",
          title: poll.title,
          optionLabel: poll.options[data.optionIndex],
        }));
        return;
      }

      if (data.type === "delete-all-messages") {
        if (!client.isAdmin) {
          sendError(socket, "全てのメッセージを削除できるのは管理者だけです。");
          return;
        }
        await deleteAllMessages(client);
        for (const room of privateRooms.values()) {
          clearTimeout(room.resetTimeout);
          room.resetTimeout = null;
          room.messages = [];
          broadcastToRoom(room.id, { type: "messages-cleared", authorId: client.id });
        }
        return;
      }

      if (data.type === "pin-next") {
        if (!client.isAdmin) {
          sendError(socket, "ピン留めは管理者だけ使用できます。");
          return;
        }
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋ではピン留めを使用できません。");
          return;
        }
        client.pinNextMessage = data.enabled === true;
        socket.send(JSON.stringify({ type: "pin-next-state", enabled: client.pinNextMessage }));
        return;
      }

      if (data.type === "color") {
        if (!colors.has(data.color)) {
          sendError(socket, "色を選択してください。");
          return;
        }
        if (client.roomId === "main") {
          await recolorMessages(client.id, data.color);
        } else {
          const room = privateRooms.get(client.roomId);
          for (const message of room.messages) {
            if (message.authorId === client.id) message.color = data.color;
          }
        }
        client.color = data.color;
        broadcastToRoom(client.roomId, { type: "color", authorId: client.id, color: client.color });
        return;
      }

      if (data.type === "rename") {
        const name = typeof data.name === "string" ? data.name.trim().slice(0, 24) : "";
        if (!name) {
          sendError(socket, "ユーザー名を入力してください。");
          return;
        }
        if (!client.isAdmin && await isBlockedChatName(name)) {
          disconnectBlockedUser(socket, client);
          return;
        }
        if (client.roomId === "main") {
          await renameMessages(client.id, name);
        } else {
          const room = privateRooms.get(client.roomId);
          for (const message of room.messages) {
            if (message.authorId === client.id) message.name = name;
            if (message.replyTo?.authorId === client.id) message.replyTo.name = name;
          }
        }
        client.name = name;
        broadcastToRoom(client.roomId, { type: "name", authorId: client.id, name });
        return;
      }

      if (data.type === "message") {
        const roomCommand = typeof data.text === "string" && data.text.trim().match(/^:([0-3])$/);
        if (roomCommand && data.fileId === undefined &&
            data.fileName === undefined && data.fileMime === undefined) {
          const roomId = roomCommand[1] === "0" ? "main" : `sub${roomCommand[1]}`;
          await enterRoom(client, socket, roomId, undefined, "command");
          return;
        }
        if (typeof data.text === "string" && data.text.trim() === ":/1" &&
            data.fileId === undefined && data.fileName === undefined && data.fileMime === undefined) {
          enableAdmin(client, socket);
          return;
        }
        if (typeof data.text === "string" && containsForbiddenWord(data.text)) {
          sendError(socket, "禁止ワードが含まれているため送信できません。");
          return;
        }
        if (client.roomId !== "main" &&
            (data.fileId !== undefined || data.fileName !== undefined || data.fileMime !== undefined)) {
          sendError(socket, "サブ部屋では画像・動画を投稿できません。");
          return;
        }
        const message = client.roomId === "main"
          ? await createMessage(data, client)
          : createPrivateRoomMessage(data, client);
        pendingUploadTokens.delete(message.attachment?.fileId);
        if (client.pinNextMessage) {
          client.pinNextMessage = false;
          pinnedMessageId = message.id;
          message.isPinned = true;
        }
        const visibleMessage = client.roomId === "main" ? message : publicPrivateRoomMessage(message);
        broadcastToRoom(client.roomId, { type: "message", message: visibleMessage });
        if (message.isPinned) broadcastToRoom(client.roomId, { type: "pinned-message", id: pinnedMessageId });
        return;
      }

      if (data.type === "message-reaction") {
        if (typeof data.id !== "string" || !["star", "heart"].includes(data.reaction)) {
          sendError(socket, "リアクションの指定が正しくありません。");
          return;
        }
        const result = await toggleMessageReaction(client, data.id, data.reaction);
        broadcastToRoom(client.roomId, { type: "reaction-update", ...result });
        return;
      }

      if (data.type === "message-edit") {
        if (typeof data.id !== "string" || typeof data.text !== "string") {
          sendError(socket, "編集内容が正しくありません。");
          return;
        }
        const result = await editMessageText(client, data.id, data.text);
        broadcastToRoom(client.roomId, { type: "message-edited", ...result });
        return;
      }

      if (data.type === "delete") {
        if (client.roomId !== "main") {
          const room = privateRooms.get(client.roomId);
          const index = room.messages.findIndex((message) => message.id === data.id);
          if (index >= 0 && (room.messages[index].authorId === client.id || client.isAdmin)) {
            room.messages.splice(index, 1);
            broadcastToRoom(client.roomId, { type: "delete", id: data.id });
          }
          return;
        }
        if (typeof data.id === "string" && await deleteMessage(data.id, client)) {
          broadcastToRoom(client.roomId, { type: "delete", id: data.id });
          if (pinnedMessageId === data.id) {
            pinnedMessageId = null;
            broadcastToRoom(client.roomId, { type: "pinned-message", id: null });
          }
        }
        return;
      }

      if (data.type === "signal" && typeof data.to === "string") {
        if (client.roomId !== "main") {
          sendError(socket, "サブ部屋では画面共有を使用できません。");
          return;
        }
        const recipient = [...clients].find(([, peer]) => (
          peer.joined && peer.id === data.to && peer.roomId === client.roomId
        ))?.[0];
        if (recipient?.readyState === WebSocket.OPEN) {
          recipient.send(JSON.stringify({ type: "signal", from: client.id, signal: data.signal }));
        }
      }
    } catch (error) {
      console.error(`WebSocket ${data.type || "unknown"} request failed:`, error);
      if (data.type === "join" && isAppwriteUnavailable(error)) {
        sendError(socket, "Appwriteの応答を待っています。復旧後に自動で再接続します。");
        socket.close(1013, "Appwrite unavailable");
        return;
      }
      sendError(socket, error.message || "処理に失敗しました。");
    }
  }

  socket.on("close", () => {
    if (pendingSystemReset?.adminSocket === socket) cancelPendingSystemReset();
    clients.delete(socket);
    if (client.joined) {
      broadcastToRoom(client.roomId, { type: "peer-left", id: client.id });
      resetRoomIfEmpty(client.roomId);
    }
  });
});

void deleteExpiredMessages();
void keepAppwriteAlive();
void sampleRuntimeResources().catch((error) => {
  console.error("Runtime resource sampling failed:", error);
});
setInterval(() => {
  void sampleRuntimeResources().catch((error) => {
    console.error("Runtime resource sampling failed:", error);
  });
}, runtimeSampleIntervalMs);
setInterval(() => {
  void deleteExpiredMessages();
  void keepAppwriteAlive();
}, 60 * 60 * 1000);

const port = Number(process.env.PORT) || 3000;
server.listen(port, "0.0.0.0", () => console.log(`Chat is running at http://localhost:${port}`));
