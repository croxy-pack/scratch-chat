const status = document.querySelector("#status");
const participantCount = document.querySelector("#participant-count");
const roomLabel = document.querySelector("#room-label");
const scratchUserSearch = document.querySelector("#scratch-user-search");
const scratchUserSearchInput = document.querySelector("#scratch-user-search-input");
const scratchUserSearchResults = document.querySelector("#scratch-user-search-results");
const roomReturnMainButton = document.querySelector("#room-return-main");
const roomEntryDialog = document.querySelector("#room-entry-dialog");
const roomEntryTitle = document.querySelector("#room-entry-title");
const roomEntryForm = document.querySelector("#room-entry-form");
const roomEntryCloseButton = document.querySelector("#room-entry-close");
const roomEntryCode = document.querySelector("#room-entry-code");
const roomEntrySubmitButton = document.querySelector("#room-entry-submit");
const roomEntryError = document.querySelector("#room-entry-error");
const usageGuide = document.querySelector("#usage-guide");
const usageGuideOpenButton = document.querySelector("#usage-guide-open");
const usageGuideCloseButton = document.querySelector("#usage-guide-close");
const studyResetButton = document.querySelector("#study-reset");
const messagesEl = document.querySelector("#messages");
const textInput = document.querySelector("#text");
const fileInput = document.querySelector("#file");
const fileName = document.querySelector("#file-name");
const fileNameText = document.querySelector("#file-name-text");
const removeFileButton = document.querySelector("#remove-file");
const replyPreview = document.querySelector("#reply-preview");
const attachmentMenu = document.querySelector("#attachment-menu");
const attachmentMenuToggle = document.querySelector("#attachment-menu-toggle");
const pinNextButton = document.querySelector("#pin-next");
const pollMenuToggle = document.querySelector("#poll-menu-toggle");
const pollMenu = document.querySelector("#poll-menu");
const pollCreateButton = document.querySelector("#poll-create");
const pollViewButton = document.querySelector("#poll-view");
const pollDialog = document.querySelector("#poll-dialog");
const pollDialogTitle = document.querySelector("#poll-dialog-title");
const pollDialogContent = document.querySelector("#poll-dialog-content");
const pollDialogClose = document.querySelector("#poll-dialog-close");
const studyGate = document.querySelector("#study-gate");
const studyForm = document.querySelector("#study-form");
const studyQuestion = document.querySelector("#study-question");
const studyAnswer = document.querySelector("#study-answer");
const studyMessage = document.querySelector("#study-message");
const chatPanel = document.querySelector(".panel");
const adminSettings = document.querySelector("#admin-settings");
const adminSettingsToggle = document.querySelector("#admin-settings-toggle");
const contentPermissionsSidebar = document.querySelector("#content-permissions-sidebar");
const contentPermissionsCloseButton = document.querySelector("#content-permissions-close");
const contentPermissionsBackdrop = document.querySelector(".content-permissions-backdrop");
const contentPermissionsHome = document.querySelector("#content-permissions-home");
const contentPermissionsNavButton = document.querySelector("#content-permissions-nav");
const contentPermissionSettings = document.querySelector("#content-permission-settings");
const blockSettingsOpenButton = document.querySelector("#block-settings-open");
const blockSettings = document.querySelector("#block-settings");
const blockSettingsBackButton = document.querySelector("#block-settings-back");
const blockedUserForm = document.querySelector("#blocked-user-form");
const blockedUserNameInput = document.querySelector("#blocked-user-name");
const blockedUserSubmitButton = document.querySelector("#blocked-user-submit");
const blockedUsersEmpty = document.querySelector("#blocked-users-empty");
const blockedUsersList = document.querySelector("#blocked-users-list");
const bulkBlockingOpenButton = document.querySelector("#bulk-blocking-open");
const bulkBlockingSettings = document.querySelector("#bulk-blocking-settings");
const bulkBlockingBackButton = document.querySelector("#bulk-blocking-back");
const contentMediaOpenButton = document.querySelector("#content-media-open");
const contentMediaSettings = document.querySelector("#content-media-settings");
const contentMediaBackButton = document.querySelector("#content-media-back");
const contentPermissionsBackButton = document.querySelector("#content-permissions-back");
const runtimeCapacityOpenButton = document.querySelector("#runtime-capacity-open");
const runtimeCapacitySettings = document.querySelector("#runtime-capacity-settings");
const runtimeCapacityBackButton = document.querySelector("#runtime-capacity-back");
const runtimeCapacityRefreshButton = document.querySelector("#runtime-capacity-refresh");
const runtimeHeadroom = document.querySelector("#runtime-headroom");
const runtimeMeter = document.querySelector(".runtime-meter");
const runtimeMeterFill = document.querySelector("#runtime-meter-fill");
const runtimeCpuUsage = document.querySelector("#runtime-cpu-usage");
const runtimeCpuMeterFill = document.querySelector("#runtime-cpu-meter-fill");
const runtimeMemoryUsage = document.querySelector("#runtime-memory-usage");
const runtimeMemoryMeterFill = document.querySelector("#runtime-memory-meter-fill");
const runtimeConnectionCount = document.querySelector("#runtime-connection-count");
const runtimeSubRoomUsage = document.querySelector("#runtime-subroom-usage");
const runtimeSubRoomMeterFill = document.querySelector("#runtime-subroom-meter-fill");
const runtimeSubRoomDetail = document.querySelector("#runtime-subroom-detail");
const runtimeCapacityNote = document.querySelector("#runtime-capacity-note");
const runtimeCapacityError = document.querySelector("#runtime-capacity-error");
const systemResetOpenButton = document.querySelector("#system-reset-open");
const systemResetConfirmation = document.querySelector("#system-reset-confirmation");
const systemResetExecuteButton = document.querySelector("#system-reset-execute");
const systemResetConfirmCancelButton = document.querySelector("#system-reset-confirm-cancel");
const systemResetCountdown = document.querySelector("#system-reset-countdown");
const systemResetCountdownMessage = document.querySelector("#system-reset-countdown-message");
const systemResetCountdownCancelButton = document.querySelector("#system-reset-countdown-cancel");
const systemResetStatus = document.querySelector("#system-reset-status");
const allowViewerImages = document.querySelector("#allow-viewer-images");
const allowViewerVideos = document.querySelector("#allow-viewer-videos");
const mediaAttachmentOption = document.querySelector("#media-attachment-option");
const allowSubRooms = document.querySelector("#allow-subrooms");
const bulkLockToggle = document.querySelector("#bulk-lock-toggle");
const bulkMaintenanceToggle = document.querySelector("#bulk-maintenance-toggle");
const deleteAllMessagesButton = document.querySelector("#delete-all-messages");
const adminDisableButton = document.querySelector("#admin-disable");
const pinnedMessage = document.querySelector("#pinned-message");
const shareButton = document.querySelector("#share");
const colorSwatches = document.querySelectorAll(".color-swatch");
const displayName = document.querySelector("#display-name");

let scratchSearchTimer;
let scratchSearchController;

function closeScratchUserSearch() {
  clearTimeout(scratchSearchTimer);
  scratchSearchController?.abort();
  scratchUserSearchResults.hidden = true;
  scratchUserSearchInput.setAttribute("aria-expanded", "false");
}

function showScratchUserSearchMessage(message) {
  const paragraph = document.createElement("p");
  paragraph.className = "scratch-user-search-message";
  paragraph.setAttribute("role", "status");
  paragraph.textContent = message;
  scratchUserSearchResults.replaceChildren(paragraph);
  scratchUserSearchResults.hidden = false;
  scratchUserSearchInput.setAttribute("aria-expanded", "true");
}

function renderScratchUserSearchResults(users) {
  scratchUserSearchResults.replaceChildren();
  for (const user of users) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "scratch-user-search-option";
    option.setAttribute("role", "option");
    const avatar = document.createElement("img");
    avatar.src = user.avatar;
    avatar.alt = "";
    const name = document.createElement("span");
    name.textContent = user.username;
    option.append(avatar, name);
    option.addEventListener("click", () => {
      window.open(`https://scratch.mit.edu/users/${encodeURIComponent(user.username)}/`, "_blank", "noopener,noreferrer");
      closeScratchUserSearch();
      scratchUserSearchInput.value = "";
    });
    scratchUserSearchResults.append(option);
  }
  if (users.length === 0) {
    showScratchUserSearchMessage("ユーザーが見つかりませんでした");
    return;
  }
  scratchUserSearchResults.hidden = false;
  scratchUserSearchInput.setAttribute("aria-expanded", "true");
}

scratchUserSearchInput.addEventListener("input", () => {
  clearTimeout(scratchSearchTimer);
  scratchSearchController?.abort();
  const query = scratchUserSearchInput.value.trim();
  if (query.length < 2) {
    closeScratchUserSearch();
    return;
  }
  showScratchUserSearchMessage("検索中…");
  scratchSearchTimer = setTimeout(async () => {
    const controller = new AbortController();
    scratchSearchController = controller;
    try {
      const response = await fetch(`/scratch-profile-check?q=${encodeURIComponent(query)}`, { signal: controller.signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Scratchユーザーを検索できませんでした");
      if (scratchUserSearchInput.value.trim() === query) renderScratchUserSearchResults(result.users);
    } catch (error) {
      if (error.name === "AbortError" || scratchUserSearchInput.value.trim() !== query) return;
      showScratchUserSearchMessage(error.message || "Scratchユーザーを検索できませんでした");
    }
  }, 250);
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  if (!scratchUserSearch.contains(event.target)) closeScratchUserSearch();
});
scratchUserSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeScratchUserSearch();
});

const nameParts = ["あお", "ゆき", "はる", "そら", "もも"];
const displayNameStorageKey = "chat-display-name";
const generatedName = `匿名${nameParts[Math.floor(Math.random() * nameParts.length)]}#${Math.floor(1000 + Math.random() * 9000)}`;
const anonymousName = localStorage.getItem(displayNameStorageKey)?.trim().slice(0, 24) || generatedName;
localStorage.setItem(displayNameStorageKey, anonymousName);
displayName.value = anonymousName;

let myId;
let joined = false;
let isAdmin = false;
let roomId = "main";
let privateRoomEntryPending = false;
let passwordRequiredRoomId = null;
let passwordRequiredForJoin = false;
let pendingRoomPassword = "";
let resumeRoomId = sessionStorage.getItem("chat-room-id") || "main";
let roomPasswords = {};
try {
  const storedRoomPasswords = JSON.parse(sessionStorage.getItem("chat-room-passwords") || "{}");
  if (storedRoomPasswords && typeof storedRoomPasswords === "object" && !Array.isArray(storedRoomPasswords)) {
    roomPasswords = Object.fromEntries(Object.entries(storedRoomPasswords)
      .filter(([id, password]) => ["sub1", "sub2", "sub3"].includes(id) &&
        typeof password === "string" && /^\d{4}$/.test(password)));
  }
} catch {
  roomPasswords = {};
}
let socket;
let reconnectTimer;
let reconnectDelay = 1000;
let blockedByName = false;
let blockUserRequestPending = false;
let resumeToken = sessionStorage.getItem("chat-resume-token");
let pendingUploadedFileId;
let pendingUploadCleanupToken;
let pinNextArmed = false;
let pinRequestPending = false;
let deleteAllMessagesPending = false;
let pinnedMessageId = null;
let lockModeActive = false;
let interactionLocked = false;
let maintenanceModeActive = false;
let lockModeRequestPending = false;
let maintenanceModeRequestPending = false;
let subRoomsEnabled = true;
let subRoomsRequestPending = false;
let mediaPostingPermissions = { image: true, video: true };
let runtimeCapacityRequestPending = false;
let systemResetConfirmTimer;
let systemResetCountdownActive = false;
let systemResetRequestPending = false;
let systemResetCancelPending = false;
let resetDisconnected = false;
let currentName = anonymousName;
let joiningName = anonymousName;
let selectedColor = "white";
let replyToId = null;
let screenStream = null;
let studyCorrectAnswer = null;
const peers = new Map();
const pendingCandidates = new Map();

function openPollDialog(title) {
  pollDialogTitle.textContent = title;
  pollDialogContent.replaceChildren();
  pollDialog.hidden = false;
  pollDialog.focus();
}

function closePollDialog() {
  pollDialog.hidden = true;
}

function updateMediaPermissionControls() {
  allowViewerImages.checked = mediaPostingPermissions.image;
  allowViewerVideos.checked = mediaPostingPermissions.video;
  allowViewerImages.disabled = !isAdmin;
  allowViewerVideos.disabled = !isAdmin;

  const allowedTypes = [];
  if (mediaPostingPermissions.image) allowedTypes.push("image/*");
  if (mediaPostingPermissions.video) allowedTypes.push("video/*");
  fileInput.accept = allowedTypes.join(",");
  fileInput.disabled = roomId !== "main" || allowedTypes.length === 0;
  mediaAttachmentOption.classList.toggle("media-disabled", allowedTypes.length === 0);
  mediaAttachmentOption.title = allowedTypes.length
    ? "写真・動画を添付（圧縮前330MB以下、アップロード50MB以下）"
    : "現在、メディアの投稿は許可されていません。";

  const selectedFile = fileInput.files[0];
  if (selectedFile &&
      ((selectedFile.type.startsWith("image/") && !mediaPostingPermissions.image) ||
       (selectedFile.type.startsWith("video/") && !mediaPostingPermissions.video))) {
    clearSelectedFile();
  }
}

function setMediaPostingPermissions(permissions) {
  if (!permissions || typeof permissions.image !== "boolean" || typeof permissions.video !== "boolean") return;
  mediaPostingPermissions = { image: permissions.image, video: permissions.video };
  updateMediaPermissionControls();
}

function setSubRoomsEnabled(enabled) {
  subRoomsEnabled = enabled === true;
  allowSubRooms.checked = subRoomsEnabled;
  allowSubRooms.disabled = !isAdmin;
  if (!subRoomsEnabled) {
    for (const id of ["sub1", "sub2", "sub3"]) delete roomPasswords[id];
    sessionStorage.setItem("chat-room-passwords", JSON.stringify(roomPasswords));
  }
}

function updateRoomControls(name = roomId === "main" ? "メイン部屋" : `サブ部屋${roomId.slice(-1)}`) {
  roomLabel.textContent = name;
  const isMainRoom = roomId === "main";
  roomReturnMainButton.hidden = isMainRoom;
  attachmentMenuToggle.hidden = !isMainRoom;
  shareButton.hidden = !isMainRoom;
  document.querySelector("#screens").hidden = !isMainRoom;
  mediaAttachmentOption.hidden = !isMainRoom;
  if (!isMainRoom) {
    fileInput.disabled = true;
    closeAttachmentMenu();
    closePollDialog();
    clearSelectedFile();
    clearReply();
    if (screenStream) stopSharing();
  } else {
    updateMediaPermissionControls();
  }
}

function showRoomPassword(password) {
  status.textContent = `作成・パス ${password}`;
}

function openAdminSettingsSidebar() {
  if (!isAdmin) return;
  contentPermissionsHome.hidden = false;
  contentPermissionSettings.hidden = true;
  blockSettings.hidden = true;
  bulkBlockingSettings.hidden = true;
  contentMediaSettings.hidden = true;
  runtimeCapacitySettings.hidden = true;
  contentPermissionsSidebar.hidden = false;
}

function closeContentPermissions() {
  if (!systemResetConfirmation.hidden) closeSystemResetConfirmation();
  if (systemResetCountdownActive) cancelSystemResetCountdown();
  contentPermissionsSidebar.hidden = true;
}

function formatRuntimeBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(1)} ${units[unit]}`;
}

function renderRuntimeCapacity(packet) {
  const headroom = packet.headroom;
  const cpuPercent = packet.cpu?.usagePercent;
  const memoryPercent = packet.memory?.usagePercent;
  const validHeadroom = Number.isFinite(headroom) && headroom >= 0 && headroom <= 100;
  const validCpu = Number.isFinite(cpuPercent) && cpuPercent >= 0;
  const validMemory = Number.isFinite(memoryPercent) && memoryPercent >= 0;

  runtimeHeadroom.textContent = validHeadroom ? `${Math.round(headroom)}%` : "--";
  if (validHeadroom) {
    runtimeMeter.setAttribute("aria-valuenow", String(Math.round(headroom)));
    runtimeMeter.setAttribute("aria-valuetext", `${Math.round(headroom)}%の稼働余力`);
  } else {
    runtimeMeter.removeAttribute("aria-valuenow");
    runtimeMeter.setAttribute("aria-valuetext", "計測できません");
  }
  runtimeHeadroom.classList.toggle("runtime-headroom-low", validHeadroom && headroom <= 10);
  runtimeMeterFill.style.width = `${validHeadroom ? headroom : 0}%`;
  runtimeMeterFill.classList.toggle("runtime-meter-low", validHeadroom && headroom <= 10);

  runtimeCpuUsage.textContent = validCpu
    ? `${cpuPercent.toFixed(1)}%${Number.isFinite(packet.cpu.quotaCores) ? ` / ${packet.cpu.quotaCores.toFixed(2)} core` : ""}`
    : "計測できません";
  runtimeCpuMeterFill.style.width = `${validCpu ? Math.min(100, cpuPercent) : 0}%`;
  runtimeMemoryMeterFill.style.width = `${validMemory ? Math.min(100, memoryPercent) : 0}%`;
  runtimeMemoryUsage.textContent = validMemory
    ? `${formatRuntimeBytes(packet.memory.usedBytes)} / ${formatRuntimeBytes(packet.memory.limitBytes)} (${memoryPercent.toFixed(1)}%)`
    : Number.isFinite(packet.memory?.processRssBytes)
      ? `上限不明（プロセスRSS ${formatRuntimeBytes(packet.memory.processRssBytes)}）`
      : "計測できません";
  runtimeConnectionCount.textContent = `${packet.connectedClients} 接続`;
  const subRooms = packet.subRooms;
  const subRoomDataBytes = Number.isFinite(subRooms?.estimatedDataBytes)
    ? subRooms.estimatedDataBytes
    : null;
  const activeSubRoomPercent = Number.isFinite(subRooms?.activeRooms)
    ? Math.min(100, subRooms.activeRooms / 3 * 100)
    : 0;
  runtimeSubRoomUsage.textContent = subRooms
    ? `${subRooms.enabled ? "ON" : "OFF"}・${subRooms.activeRooms}/3 部屋`
    : "計測できません";
  runtimeSubRoomDetail.textContent = subRooms
    ? `${subRooms.connectedClients}人・${subRooms.messageCount}件・投稿データ約${formatRuntimeBytes(subRoomDataBytes ?? 0)}`
    : "";
  runtimeSubRoomMeterFill.style.width = `${activeSubRoomPercent}%`;

  if (validHeadroom) {
    runtimeCapacityNote.textContent =
      "余裕度はコンテナのCPU・メモリ使用率のうち高い方から算出した目安です。Render/Appwriteのプラン上限や外部サービスの状態は含みません。";
    runtimeCapacityError.hidden = true;
  } else {
    runtimeCapacityNote.textContent =
      "実行環境からCPUまたはメモリの上限を取得できないため、正確な余裕度を表示できません。表示可能な使用状況だけを示しています。";
    runtimeCapacityError.hidden = false;
    runtimeCapacityError.textContent = "稼働余力を算出できません";
  }
}

function requestRuntimeCapacity() {
  if (!isAdmin) return;
  runtimeCapacityError.hidden = true;
  if (!send({ type: "runtime-capacity-request" })) {
    runtimeCapacityRequestPending = false;
    runtimeCapacityError.textContent = "接続が切れているため稼働状況を取得できません";
    runtimeCapacityError.hidden = false;
  } else {
    runtimeCapacityRequestPending = true;
  }
}

function closeSystemResetConfirmation() {
  clearTimeout(systemResetConfirmTimer);
  systemResetConfirmTimer = undefined;
  systemResetConfirmation.hidden = true;
  systemResetExecuteButton.disabled = true;
}

function openSystemResetConfirmation() {
  if (!isAdmin || systemResetCountdownActive || systemResetRequestPending) return;
  systemResetStatus.hidden = true;
  systemResetConfirmation.hidden = false;
  systemResetExecuteButton.disabled = true;
  clearTimeout(systemResetConfirmTimer);
  systemResetConfirmTimer = setTimeout(() => {
    if (isAdmin && !systemResetConfirmation.hidden) systemResetExecuteButton.disabled = false;
  }, 1500);
}

function updateSystemResetCountdown(secondsLeft) {
  if (secondsLeft <= 0) {
    systemResetCountdownMessage.textContent = "初期化を実行しています…";
    systemResetCountdownCancelButton.disabled = true;
    return;
  }
  const number = document.createElement("strong");
  number.textContent = String(secondsLeft);
  systemResetCountdownMessage.replaceChildren("初期化まであと ", number, " 秒");
}

function requestSystemReset() {
  if (!isAdmin || systemResetExecuteButton.disabled) return;
  if (!send({ type: "system-reset-start" })) {
    systemResetStatus.textContent = "接続が切れているため初期化を開始できません";
    systemResetStatus.hidden = false;
    return;
  }
  closeSystemResetConfirmation();
  systemResetCountdown.hidden = false;
  systemResetCountdownActive = true;
  systemResetRequestPending = true;
  systemResetCancelPending = false;
  systemResetCountdownCancelButton.disabled = false;
  updateSystemResetCountdown(10);
}

function cancelSystemResetCountdown() {
  if (!systemResetCountdownActive || systemResetCancelPending || systemResetCountdownCancelButton.disabled) return;
  if (!send({ type: "system-reset-cancel" })) {
    systemResetStatus.textContent = "接続が切れているため初期化を中止できません";
    systemResetStatus.hidden = false;
    return;
  }
  systemResetRequestPending = true;
  systemResetCancelPending = true;
  systemResetCountdownCancelButton.disabled = true;
}

function renderPollResults(poll) {
  const card = document.createElement("div");
  card.className = "poll-card";
  const title = document.createElement("div");
  title.className = "poll-card-title";
  title.textContent = `${poll.title}（${poll.totalVotes}票）`;
  card.append(title);
  for (const option of poll.options) {
    const result = document.createElement("div");
    result.className = "poll-result";
    const label = document.createElement("div");
    label.className = "poll-result-label";
    const name = document.createElement("span");
    name.textContent = option.label;
    const votes = document.createElement("span");
    votes.textContent = `${option.votes}票`;
    label.append(name, votes);
    const bar = document.createElement("div");
    bar.className = "poll-result-bar";
    const fill = document.createElement("span");
    const percentage = poll.totalVotes ? Math.round(option.votes / poll.totalVotes * 100) : 0;
    fill.style.width = `${percentage}%`;
    bar.append(fill);
    result.append(label, bar);
    card.append(result);
  }
  return card;
}

function renderCreatedPollResults(polls) {
  openPollDialog("自分が作ったアンケート");
  if (!polls.length) {
    const empty = document.createElement("div");
    empty.className = "poll-card";
    empty.textContent = "作成したアンケートはありません。";
    pollDialogContent.append(empty);
    return;
  }
  for (const poll of polls) {
    const card = renderPollResults(poll);
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "poll-delete";
    deleteButton.textContent = "アンケートを削除";
    deleteButton.addEventListener("click", () => {
      if (!confirm("このアンケートを削除しますか？")) return;
      send({ type: "poll-delete", pollId: poll.id });
    });
    card.append(deleteButton);
    pollDialogContent.append(card);
  }
}

function renderActivePolls(polls) {
  openPollDialog("現在開催中のアンケート");
  if (!polls.length) {
    const empty = document.createElement("div");
    empty.className = "poll-card";
    empty.textContent = "現在開催中のアンケートはありません。";
    pollDialogContent.append(empty);
    return;
  }
  for (const poll of polls) {
    const card = document.createElement("div");
    card.className = "poll-card";
    const title = document.createElement("div");
    title.className = "poll-card-title";
    title.textContent = `${poll.title}（${poll.totalVotes}票）`;
    card.append(title);
    poll.options.forEach((option, index) => {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.className = "poll-choice";
      choice.textContent = `${option.label}（${option.votes}票）`;
      choice.addEventListener("click", () => {
        send({ type: "poll-vote", pollId: poll.id, optionIndex: index });
      });
      card.append(choice);
    });
    pollDialogContent.append(card);
  }
}

pollDialogClose.addEventListener("click", closePollDialog);
pollDialog.addEventListener("click", (event) => {
  if (event.target === pollDialog) closePollDialog();
});

function setConnectionStatus(state) {
  status.classList.remove("connecting", "reconnecting", "connected", "disconnected");
  status.classList.add(state);

  const labels = {
    connecting: "接続中",
    reconnecting: "再接続中",
    connected: "オンライン",
    disconnected: "オフライン",
  };

  status.textContent = labels[state];
}

function send(data) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return false;
  socket.send(JSON.stringify(data));
  return true;
}

function renderBlockedUsers(names) {
  blockedUsersList.replaceChildren();
  blockedUsersEmpty.hidden = names.length > 0;
  for (const name of names) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name;
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "blocked-user-remove";
    removeButton.textContent = "解除";
    removeButton.setAttribute("aria-label", `${name}のブロックを解除`);
    removeButton.addEventListener("click", () => {
      if (!send({ type: "block-user-remove", name })) {
        status.textContent = "接続が切れているためブロックを解除できません";
      }
    });
    item.append(label, removeButton);
    blockedUsersList.append(item);
  }
}

function saveRoomPassword(id, password) {
  if (!["sub1", "sub2", "sub3"].includes(id) ||
      typeof password !== "string" || !/^\d{4}$/.test(password)) return;
  roomPasswords[id] = password;
  sessionStorage.setItem("chat-room-passwords", JSON.stringify(roomPasswords));
}

function connect() {
  if (blockedByName) return;
  if (socket && socket.readyState !== WebSocket.CLOSED) return;

  clearTimeout(reconnectTimer);
  socket = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}`);
  const connection = socket;

  connection.addEventListener("open", () => {
    if (socket !== connection) return;

    reconnectDelay = 1000;
    setConnectionStatus("connecting");
    joiningName = currentName;
    send({
      type: "join",
      name: joiningName,
      color: selectedColor,
      resumeToken,
      password: roomPasswords[resumeRoomId],
    });
  });

  connection.addEventListener("close", () => {
    if (socket !== connection) return;

    joined = false;
    for (const id of peers.keys()) closePeer(id);
    knownPeerIds.clear();
    updateParticipantCount();

    if (resetDisconnected) {
      setConnectionStatus("disconnected");
      status.textContent = "初期化により接続が終了しました。再参加するにはページを再読み込みしてください。";
      return;
    }
    if (blockedByName) {
      setConnectionStatus("disconnected");
      status.textContent = "このチャットユーザー名はブロックされています";
      return;
    }
    setConnectionStatus("reconnecting");
    reconnectTimer = setTimeout(connect, reconnectDelay);
    reconnectDelay = Math.min(reconnectDelay * 2, 30000);
  });

  connection.addEventListener("error", () => {
    if (socket === connection) setConnectionStatus("disconnected");
  });

  connection.addEventListener("message", handleSocketMessage);
}

colorSwatches.forEach((swatch) => {
  swatch.addEventListener("click", () => {
    selectedColor = swatch.dataset.color;
    colorSwatches.forEach((option) => {
      option.setAttribute("aria-pressed", String(option === swatch));
    });
    send({ type: "color", color: selectedColor });
  });
});

displayName.addEventListener("change", () => {
  const name = displayName.value.trim().slice(0, 24);
  if (!name) {
    displayName.value = currentName;
    return;
  }
  displayName.value = name;
  if (name === currentName) return;
  if (!joined) {
    currentName = name;
    localStorage.setItem(displayNameStorageKey, name);
    return;
  }
  if (send({ type: "rename", name })) {
    currentName = name;
    localStorage.setItem(displayNameStorageKey, name);
  } else displayName.value = currentName;
});

async function handleSocketMessage({ data }) {
  const packet = JSON.parse(data);
  if (packet.type === "heartbeat") {
    send({ type: "heartbeat-ack" });
  } else if (packet.type === "user-blocked") {
    blockedByName = true;
    joined = false;
    resumeToken = null;
    sessionStorage.removeItem("chat-resume-token");
    clearTimeout(reconnectTimer);
    setConnectionStatus("disconnected");
    status.textContent = "このチャットユーザー名はブロックされています";
    if (socket?.readyState === WebSocket.OPEN) socket.close(4003, "Blocked chat username");
  } else if (packet.type === "blocked-users") {
    renderBlockedUsers(packet.names);
    if (blockUserRequestPending) {
      blockUserRequestPending = false;
      blockedUserSubmitButton.disabled = false;
      blockedUserNameInput.value = "";
    }
  } else if (packet.type === "welcome") {
    myId = packet.id;
    isAdmin = packet.isAdmin === true;
    roomId = packet.roomId || "main";
    resumeRoomId = roomId;
    sessionStorage.setItem("chat-room-id", roomId);
    if (pendingRoomPassword && passwordRequiredRoomId === roomId) {
      saveRoomPassword(roomId, pendingRoomPassword);
      pendingRoomPassword = "";
    }
    passwordRequiredRoomId = null;
    passwordRequiredForJoin = false;
    privateRoomEntryPending = false;
    roomEntryDialog.hidden = true;
    roomEntryCode.value = "";
    if (packet.roomPassword) saveRoomPassword(roomId, packet.roomPassword);
    updateRoomControls(packet.roomName);
    setMediaPostingPermissions(packet.mediaPostingPermissions);
    pinNextArmed = false;
    pinRequestPending = false;
    deleteAllMessagesPending = false;
    deleteAllMessagesButton.disabled = false;
    pinNextButton.hidden = !isAdmin;
    adminSettings.hidden = !isAdmin;
    updatePinNextButton();
    resumeToken = packet.resumeToken;
    sessionStorage.setItem("chat-resume-token", resumeToken);
    joined = true;
    setConnectionStatus("connected");
    updateLock(packet.lockedBy);
    updateMaintenanceMode(packet.maintenanceMode);
    packet.messages.forEach(renderMessage);
    pinnedMessageId = packet.pinnedMessageId || null;
    updatePinnedMessage();
    updateDeleteButtons();
    messagesEl.scrollTop = messagesEl.scrollHeight;
    if (currentName !== joiningName) send({ type: "rename", name: currentName });
    packet.peers.forEach((id) => knownPeerIds.add(id));
    updateParticipantCount();
    if (screenStream) packet.peers.forEach(startShare);
    if (packet.roomPassword) {
      showRoomPassword(packet.roomPassword);
    }
    setSubRoomsEnabled(packet.subRoomsEnabled);
  } else if (packet.type === "room-changed") {
    roomId = packet.roomId;
    resumeRoomId = roomId;
    sessionStorage.setItem("chat-room-id", roomId);
    for (const id of peers.keys()) closePeer(id);
    knownPeerIds.clear();
    packet.peers.forEach((id) => knownPeerIds.add(id));
    messagesEl.replaceChildren();
    packet.messages.forEach(renderMessage);
    clearReply();
    pinnedMessageId = packet.pinnedMessageId || null;
    updatePinnedMessage();
    updateRoomControls(packet.roomName);
    setSubRoomsEnabled(packet.subRoomsEnabled);
    updateLock(packet.lockedBy);
    updateMaintenanceMode(packet.maintenanceMode);
    updateDeleteButtons();
    updateParticipantCount();
    roomEntryDialog.hidden = true;
    roomEntryCode.value = "";
    roomEntryError.hidden = true;
    privateRoomEntryPending = false;
    status.textContent = packet.reason === "timeout"
      ? "サブ部屋の利用時間が終了したため、メイン部屋に戻りました"
      : roomId === "main" ? "メイン部屋に戻りました" : `${packet.roomName}に入りました`;
    if (packet.roomPassword) {
      saveRoomPassword(roomId, packet.roomPassword);
      pendingRoomPassword = "";
      showRoomPassword(packet.roomPassword);
    } else if (pendingRoomPassword && passwordRequiredRoomId === roomId) {
      saveRoomPassword(roomId, pendingRoomPassword);
      pendingRoomPassword = "";
    }
    passwordRequiredRoomId = null;
    passwordRequiredForJoin = false;
  } else if (packet.type === "room-password-required") {
    passwordRequiredRoomId = packet.roomId;
    passwordRequiredForJoin = !joined;
    if (typeof packet.resumeToken === "string") {
      resumeToken = packet.resumeToken;
      sessionStorage.setItem("chat-resume-token", resumeToken);
    }
    pendingRoomPassword = "";
    privateRoomEntryPending = false;
    roomEntrySubmitButton.disabled = false;
    roomEntryCode.value = "";
    roomEntryTitle.textContent = `${packet.roomName}のパスワード`;
    roomEntryError.textContent = packet.message;
    roomEntryError.hidden = false;
    roomEntryDialog.hidden = false;
    roomEntryCode.focus();
  } else if (packet.type === "color") {
    document.querySelectorAll(`.message[data-author-id="${CSS.escape(packet.authorId)}"] .bubble`)
      .forEach((bubble) => {
        bubble.classList.remove("red", "blue", "yellow", "green", "black", "white");
        bubble.classList.add(packet.color);
      });
  } else if (packet.type === "name") {
    document.querySelectorAll(`.message[data-author-id="${CSS.escape(packet.authorId)}"] .author`)
      .forEach((author) => { author.textContent = packet.name; });
    document.querySelectorAll(`.reply-quote[data-reply-author-id="${CSS.escape(packet.authorId)}"]`)
      .forEach((quote) => { quote.textContent = `↳ ${packet.name}: ${quote.dataset.replyText}`; });
    if (packet.authorId === myId) {
      currentName = packet.name;
      displayName.value = packet.name;
      localStorage.setItem(displayNameStorageKey, packet.name);
    }
    if (pinnedMessageId) updatePinnedMessage();
  } else if (packet.type === "message") {
    if (packet.message.authorId === myId && packet.message.attachment?.fileId === pendingUploadedFileId) {
      pendingUploadedFileId = null;
      pendingUploadCleanupToken = null;
    }
    if (packet.message.authorId === myId && packet.message.isPinned) {
      pinNextArmed = false;
      pinRequestPending = false;
      updatePinNextButton();
    }
    renderMessage(packet.message);
    if (packet.message.isPinned) updatePinnedMessage(packet.message.id);
  } else if (packet.type === "reaction-update") {
    updateMessageReactions(packet.id, packet.reactions);
  } else if (packet.type === "message-edited") {
    applyMessageTextEdit(packet.id, packet.text);
  } else if (packet.type === "delete") {
    document.querySelector(`[data-message-id="${CSS.escape(packet.id)}"]`)?.remove();
    if (pinnedMessageId === packet.id) updatePinnedMessage(null);
  } else if (packet.type === "messages-cleared") {
    messagesEl.replaceChildren();
    updatePinnedMessage(null);
    deleteAllMessagesPending = false;
    deleteAllMessagesButton.disabled = false;
    if (packet.authorId === myId) status.textContent = "全てのメッセージを削除しました";
  } else if (packet.type === "admin-enabled") {
    isAdmin = true;
    updateMediaPermissionControls();
    allowSubRooms.disabled = false;
    bulkLockToggle.disabled = false;
    bulkMaintenanceToggle.disabled = false;
    pinNextButton.hidden = false;
    adminSettings.hidden = false;
    updateMaintenanceMode(maintenanceModeActive);
    updateDeleteButtons();
    status.textContent = "管理者になりました";
  } else if (packet.type === "admin-disabled") {
    isAdmin = false;
    closeContentPermissions();
    updateMediaPermissionControls();
    allowSubRooms.disabled = true;
    pinNextArmed = false;
    pinNextButton.hidden = true;
    pinNextButton.disabled = false;
    adminSettings.hidden = true;
    bulkLockToggle.disabled = true;
    bulkMaintenanceToggle.disabled = true;
    updateMaintenanceMode(maintenanceModeActive);
    updateDeleteButtons();
    status.textContent = "管理者を終了しました";
  } else if (packet.type === "pin-next-state") {
    pinRequestPending = false;
    pinNextArmed = packet.enabled === true;
    updatePinNextButton();
  } else if (packet.type === "pinned-message") {
    updatePinnedMessage(packet.id);
  } else if (packet.type === "peer-joined") {
    knownPeerIds.add(packet.id);
    updateParticipantCount();
    if (screenStream) startShare(packet.id);
  } else if (packet.type === "peer-left") {
    knownPeerIds.delete(packet.id);
    updateParticipantCount();
    closePeer(packet.id);
  } else if (packet.type === "lock") {
    updateLock(packet.lockedBy);
  } else if (packet.type === "maintenance-mode") {
    updateMaintenanceMode(packet.enabled);
  } else if (packet.type === "media-permissions") {
    setMediaPostingPermissions(packet.permissions);
  } else if (packet.type === "subrooms-setting") {
    subRoomsRequestPending = false;
    setSubRoomsEnabled(packet.enabled);
  } else if (packet.type === "runtime-capacity") {
    runtimeCapacityRequestPending = false;
    renderRuntimeCapacity(packet);
  } else if (packet.type === "system-reset-countdown") {
    systemResetRequestPending = false;
    systemResetCancelPending = false;
    systemResetCountdownActive = true;
    systemResetCountdown.hidden = false;
    systemResetCountdownCancelButton.disabled = false;
    updateSystemResetCountdown(packet.secondsLeft);
  } else if (packet.type === "system-reset-cancelled") {
    systemResetRequestPending = false;
    systemResetCancelPending = false;
    systemResetCountdownActive = false;
    systemResetCountdown.hidden = true;
    systemResetStatus.textContent = "初期化を中止しました";
    systemResetStatus.hidden = false;
  } else if (packet.type === "system-reset-complete") {
    systemResetRequestPending = false;
    systemResetCountdownActive = false;
    systemResetCountdown.hidden = true;
    systemResetConfirmation.hidden = true;
    closePollDialog();
    stopSharing();
    systemResetStatus.textContent = "初期化が完了しました。管理者の接続は維持されています。";
    systemResetStatus.hidden = false;
  } else if (packet.type === "system-reset-failed") {
    systemResetRequestPending = false;
    systemResetCancelPending = false;
    systemResetCountdownActive = false;
    systemResetCountdown.hidden = true;
    systemResetStatus.textContent = packet.message;
    systemResetStatus.hidden = false;
  } else if (packet.type === "system-reset-disconnected") {
    resetDisconnected = true;
    stopSharing();
    closePollDialog();
    status.textContent = "管理者が初期化を実行しました。ページを再読み込みすると再参加できます。";
  } else if (packet.type === "poll-list") {
    renderActivePolls(packet.polls);
  } else if (packet.type === "poll-my-votes") {
    renderCreatedPollResults(packet.polls);
  } else if (packet.type === "poll-deleted") {
    send({ type: "poll-my-votes" });
  } else if (packet.type === "poll-voted") {
    openPollDialog("投票しました");
    const card = document.createElement("div");
    card.className = "poll-card";
    const title = document.createElement("div");
    title.className = "poll-card-title";
    title.textContent = packet.title;
    const choice = document.createElement("div");
    choice.textContent = `選択: ${packet.optionLabel}`;
    card.append(title, choice);
    pollDialogContent.append(card);
  } else if (packet.type === "poll-created") {
    openPollDialog("アンケートを作成しました");
    const card = document.createElement("div");
    card.className = "poll-card";
    card.textContent = packet.poll.title;
    pollDialogContent.append(card);
  } else if (packet.type === "signal") {
    try {
      await receiveSignal(packet.from, packet.signal);
    } catch {
      status.textContent = "画面共有の接続に失敗しました";
    }
  } else if (packet.type === "error") {
    messagesEl.querySelectorAll(".message-edit-form button").forEach((button) => {
      button.disabled = false;
    });
    if (blockUserRequestPending) {
      blockUserRequestPending = false;
      blockedUserSubmitButton.disabled = false;
    }
    if (privateRoomEntryPending) {
      privateRoomEntryPending = false;
      roomEntrySubmitButton.disabled = false;
      pendingRoomPassword = "";
      roomEntryError.textContent = packet.message;
      roomEntryError.hidden = false;
    }
    if (lockModeRequestPending) {
      lockModeRequestPending = false;
      bulkLockToggle.checked = lockModeActive;
    }
    if (maintenanceModeRequestPending) {
      maintenanceModeRequestPending = false;
      bulkMaintenanceToggle.checked = maintenanceModeActive;
    }
    if (subRoomsRequestPending) {
      subRoomsRequestPending = false;
      allowSubRooms.checked = subRoomsEnabled;
      allowSubRooms.disabled = !isAdmin;
    }
    if (systemResetRequestPending) {
      const cancelFailed = systemResetCancelPending;
      systemResetRequestPending = false;
      systemResetCancelPending = false;
      if (cancelFailed) {
        systemResetCountdownCancelButton.disabled = false;
      } else {
        systemResetCountdownActive = false;
        systemResetCountdown.hidden = true;
      }
      systemResetStatus.textContent = packet.message;
      systemResetStatus.hidden = false;
    }
    if (runtimeCapacityRequestPending) {
      runtimeCapacityRequestPending = false;
      runtimeCapacityError.textContent = packet.message;
      runtimeCapacityError.hidden = false;
    }
    if (pinRequestPending) {
      pinRequestPending = false;
      updatePinNextButton();
    }
    if (deleteAllMessagesPending) {
      deleteAllMessagesPending = false;
      deleteAllMessagesButton.disabled = false;
    }
    if (pendingUploadedFileId) {
      const fileId = pendingUploadedFileId;
      const cleanupToken = pendingUploadCleanupToken;
      pendingUploadedFileId = null;
      pendingUploadCleanupToken = null;
      void discardUploadedFile(fileId, cleanupToken);
    }
    updateMediaPermissionControls();
    status.textContent = packet.message;
  }
}

function createStudyQuestion() {
  const operation = Math.floor(Math.random() * 3);
  let left;
  let right;
  let symbol;
  let answer;

  if (operation === 0) {
    left = Math.floor(Math.random() * 90) + 10;
    right = Math.floor(Math.random() * 89) + 10;
    symbol = "+";
    answer = left + right;
  } else if (operation === 1) {
    left = Math.floor(Math.random() * 80) + 20;
    right = Math.floor(Math.random() * (left - 1)) + 1;
    symbol = "−";
    answer = left - right;
  } else {
    left = Math.floor(Math.random() * 9) + 2;
    right = Math.floor(Math.random() * 9) + 2;
    symbol = "×";
    answer = left * right;
  }

  studyCorrectAnswer = answer;
  studyQuestion.textContent = `${left} ${symbol} ${right}`;
}

function enterChat() {
  studyGate.hidden = true;
  chatPanel.hidden = false;
  sessionStorage.setItem("study-gate-passed", "true");
  studyAnswer.value = "";
  studyMessage.textContent = "";
  connect();
}

function resetToStudyGate() {
  sessionStorage.removeItem("study-gate-passed");
  if (socket) socket.close();
  socket = null;
  joined = false;
  chatPanel.hidden = true;
  studyGate.hidden = false;
  studyAnswer.value = "";
  studyMessage.textContent = "";
  createStudyQuestion();
  studyAnswer.focus();
}

studyResetButton.addEventListener("click", resetToStudyGate);

createStudyQuestion();
if (sessionStorage.getItem("study-gate-passed") === "true") {
  enterChat();
} else {
  studyAnswer.focus();
}

studyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = studyAnswer.value.normalize("NFKC")
    .replace(/[\s\u200B-\u200D\uFEFF]/gu, "")
    .replace(/[\u3041-\u3096]/gu, (character) => String.fromCharCode(character.charCodeAt(0) + 0x60));
  if (input === "スピキ") {
    enterChat();
    return;
  }

  const value = Number(input);
  if (input && Number.isInteger(value) && value === studyCorrectAnswer) {
    studyMessage.textContent = "正解！次の問題へ進みます";
    createStudyQuestion();
  } else {
    studyMessage.textContent = "答えが違います";
  }
  studyAnswer.value = "";
  studyAnswer.focus();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !socket || socket.readyState !== WebSocket.CLOSED) return;
  clearTimeout(reconnectTimer);
  reconnectTimer = undefined;
  connect();
});

let usageGuidePreviousFocus;

function openUsageGuide() {
  if (interactionLocked || !usageGuide.hidden) return;
  usageGuidePreviousFocus = document.activeElement;
  usageGuide.hidden = false;
  usageGuide.focus();
}

function closeUsageGuide() {
  if (usageGuide.hidden) return;
  usageGuide.hidden = true;
  if (usageGuidePreviousFocus instanceof HTMLElement && usageGuidePreviousFocus.isConnected) {
    usageGuidePreviousFocus.focus();
  }
  usageGuidePreviousFocus = undefined;
}

usageGuideOpenButton.addEventListener("click", openUsageGuide);
usageGuideCloseButton.addEventListener("click", closeUsageGuide);
usageGuide.addEventListener("click", (event) => {
  if (event.target === usageGuide) closeUsageGuide();
});

document.addEventListener("keydown", (event) => {
  if (interactionLocked) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }

  const target = event.target;
  const isEditing = target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

  if (event.key.toLowerCase() === "t" && !event.repeat &&
      !event.altKey && !event.ctrlKey && !event.metaKey &&
      (!usageGuide.hidden || !isEditing)) {
    event.preventDefault();
    if (usageGuide.hidden) openUsageGuide();
    else closeUsageGuide();
  }
}, true);

function updateMaintenanceMode(enabled) {
  maintenanceModeActive = enabled === true;
  maintenanceModeRequestPending = false;
  renderMaintenanceMode();
}

function renderMaintenanceMode() {
  document.querySelector("#maintenance-screen").hidden =
    !maintenanceModeActive || isAdmin || interactionLocked;
  bulkMaintenanceToggle.checked = maintenanceModeActive;
  bulkMaintenanceToggle.disabled = !isAdmin;
  if (maintenanceModeActive && !isAdmin) document.querySelector("#maintenance-screen").focus();
}

function updateLock(lockedBy) {
  lockModeActive = Boolean(lockedBy);
  const isLocked = Boolean(lockedBy);
  const isOwner = lockedBy === myId;
  const lockScreen = document.querySelector("#lock-screen");
  interactionLocked = isLocked && !isOwner;
  lockModeRequestPending = false;
  bulkLockToggle.checked = lockModeActive;
  bulkLockToggle.disabled = !isAdmin;
  if (interactionLocked) {
    usageGuide.hidden = true;
    usageGuidePreviousFocus = undefined;
    closeAttachmentMenu();
  }
  lockScreen.hidden = !isLocked || isOwner;
  document.querySelector("#lock-indicator").hidden = !isOwner;
  renderMaintenanceMode();
  if (!lockScreen.hidden) lockScreen.focus();
}

function appendTextWithLinks(element, text) {
  const linkPattern = /https?:\/\/[^\s<>"']+|www\.[^\s<>"']+/gi;
  let cursor = 0;
  for (const match of text.matchAll(linkPattern)) {
    let linkText = match[0];
    while (/[.,!?;:。、「」』）】〉》]$/u.test(linkText)) {
      linkText = linkText.slice(0, -1);
    }
    for (const [opening, closing] of [["(", ")"], ["[", "]"]]) {
      while (linkText.endsWith(closing) &&
          [...linkText].filter((character) => character === closing).length >
          [...linkText].filter((character) => character === opening).length) {
        linkText = linkText.slice(0, -1);
      }
    }

    const href = linkText.startsWith("www.") ? `https://${linkText}` : linkText;
    let url;
    try {
      url = new URL(href);
    } catch {
      continue;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;

    element.append(document.createTextNode(text.slice(cursor, match.index)));
    const link = document.createElement("a");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = linkText;
    element.append(link);
    cursor = match.index + linkText.length;
  }
  element.append(document.createTextNode(text.slice(cursor)));
}

function renderMessage(message) {
  if (document.querySelector(`[data-message-id="${CSS.escape(message.id)}"]`)) return;
  const article = document.createElement("article");
  article.className = `message${message.authorId === myId ? " own" : ""}`;
  article.dataset.messageId = message.id;
  article.dataset.authorId = message.authorId;

  const author = document.createElement("div");
  author.className = "author";
  author.textContent = message.name;
  article.append(author);
  if (message.isPinned) {
    article.classList.add("pinned");
    const badge = document.createElement("div");
    badge.className = "pin-badge";
    badge.textContent = "📌 ピン留め";
    article.append(badge);
  }

  const bubble = document.createElement("div");
  bubble.className = `bubble ${message.color}`;
  if (message.replyTo) {
    const quote = document.createElement("div");
    quote.className = "reply-quote";
    quote.dataset.replyAuthorId = message.replyTo.authorId || "";
    quote.dataset.replyText = message.replyTo.text;
    quote.textContent = `↳ ${message.replyTo.name}: ${message.replyTo.text}`;
    bubble.append(quote);
  }
  if (message.text) {
    const body = document.createElement("p");
    body.className = "message-text";
    appendTextWithLinks(body, message.text);
    bubble.append(body);
  }
  if (message.attachment) {
    const media = document.createElement(message.attachment.mime.startsWith("video/") ? "video" : "img");
    media.className = "attachment";
    media.src = message.attachment.url;
    media.alt = message.attachment.name;
    if (media instanceof HTMLVideoElement) {
      media.controls = true;
      media.playsInline = true;
      media.preload = "metadata";
    }
    bubble.append(media);
  }
  article.append(bubble);

  article.append(createReactionControls(message));
  const actions = document.createElement("div");
  actions.className = "message-actions";
  const replyButton = document.createElement("button");
  replyButton.type = "button";
  replyButton.textContent = "返信";
  replyButton.addEventListener("click", () => setReply(message));
  actions.append(replyButton);
  if (message.authorId === myId || isAdmin) {
    if (message.text) actions.append(createEditButton(message.id, article));
    actions.append(createDeleteButton(message.id));
  }
  article.append(actions);
  messagesEl.append(article);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function createReactionControls(message) {
  const controls = document.createElement("div");
  controls.className = "message-reactions";
  for (const [reaction, emoji] of [["star", "⭐️"], ["heart", "❤️"]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.reaction = reaction;
    button.setAttribute("aria-label", `${emoji} リアクション`);
    const icon = document.createElement("span");
    icon.textContent = emoji;
    const count = document.createElement("span");
    count.className = "reaction-count";
    count.textContent = String(message.reactions?.[reaction] || 0);
    button.append(icon, count);
    button.addEventListener("click", () => {
      send({ type: "message-reaction", id: message.id, reaction });
    });
    controls.append(button);
  }
  return controls;
}

function updateMessageReactions(messageId, reactions) {
  const article = messagesEl.querySelector(`[data-message-id="${CSS.escape(messageId)}"]`);
  if (!article) return;
  for (const reaction of ["star", "heart"]) {
    const count = article.querySelector(`[data-reaction="${reaction}"] .reaction-count`);
    if (count) count.textContent = String(reactions?.[reaction] || 0);
  }
}

function createEditButton(messageId, article) {
  const button = document.createElement("button");
  button.className = "edit-message";
  button.type = "button";
  button.textContent = "編集";
  button.addEventListener("click", () => beginMessageEdit(messageId, article));
  return button;
}

function beginMessageEdit(messageId, article) {
  if (article.querySelector(".message-edit-form")) return;
  const body = article.querySelector(".message-text");
  if (!body) return;

  const originalText = body.textContent || "";
  const form = document.createElement("form");
  form.className = "message-edit-form";
  const input = document.createElement("textarea");
  input.maxLength = 4000;
  input.value = originalText;
  const save = document.createElement("button");
  save.type = "submit";
  save.textContent = "保存";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "キャンセル";
  cancel.addEventListener("click", () => applyMessageTextEdit(messageId, originalText));
  form.append(input, save, cancel);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!input.value.trim()) {
      status.textContent = "編集後のメッセージを入力してください";
      input.focus();
      return;
    }
    if (send({ type: "message-edit", id: messageId, text: input.value })) {
      save.disabled = true;
      cancel.disabled = true;
    } else {
      status.textContent = "接続が切れているため編集できません";
    }
  });
  body.replaceWith(form);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

function applyMessageTextEdit(messageId, text) {
  const article = messagesEl.querySelector(`[data-message-id="${CSS.escape(messageId)}"]`);
  const bubble = article?.querySelector(".bubble");
  if (!article || !bubble) return;
  article.querySelector(".message-edit-form")?.remove();
  let body = bubble.querySelector(".message-text");
  if (!body) {
    body = document.createElement("p");
    body.className = "message-text";
    bubble.append(body);
  }
  body.replaceChildren();
  appendTextWithLinks(body, text);
  if (pinnedMessageId === messageId) updatePinnedMessage();
}

function createDeleteButton(messageId) {
  const button = document.createElement("button");
  button.className = "delete-message";
  button.type = "button";
  button.textContent = "削除";
  button.addEventListener("click", () => send({ type: "delete", id: messageId }));
  return button;
}

function updateDeleteButtons() {
  messagesEl.querySelectorAll(".message").forEach((article) => {
    const actions = article.querySelector(".message-actions");
    const deleteButton = actions.querySelector(".delete-message");
    const shouldShow = isAdmin || article.dataset.authorId === myId;
    if (shouldShow && !deleteButton) {
      actions.append(createDeleteButton(article.dataset.messageId));
    } else if (!shouldShow && deleteButton) {
      deleteButton.remove();
    }
    const editButton = actions.querySelector(".edit-message");
    const shouldShowEdit = shouldShow && Boolean(article.querySelector(".message-text"));
    if (shouldShowEdit && !editButton) {
      actions.append(createEditButton(article.dataset.messageId, article));
    } else if (!shouldShowEdit && editButton) {
      editButton.remove();
    }
  });
}

function setReply(message) {
  replyToId = message.id;
  replyPreview.replaceChildren();
  const label = document.createElement("span");
  label.textContent = `返信先: ${message.name} — ${message.text || message.attachment?.name || ""}`;
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "×";
  cancel.addEventListener("click", clearReply);
  replyPreview.append(label, cancel);
  replyPreview.hidden = false;
  textInput.focus();
}

function clearReply() {
  replyToId = null;
  replyPreview.hidden = true;
}

function updatePinNextButton() {
  pinNextButton.classList.toggle("pin-next-armed", pinNextArmed);
  pinNextButton.setAttribute("aria-pressed", String(pinNextArmed));
  pinNextButton.querySelector("span").textContent = pinNextArmed
    ? "次のメッセージのピン留めを解除"
    : "次のメッセージをピン留め";
  pinNextButton.disabled = pinRequestPending;
}

function closeAttachmentMenu() {
  attachmentMenu.hidden = true;
  attachmentMenuToggle.setAttribute("aria-expanded", "false");
}

contentPermissionsCloseButton.addEventListener("click", closeContentPermissions);
contentPermissionsBackdrop.addEventListener("click", closeContentPermissions);
roomEntryCloseButton.addEventListener("click", () => {
  roomEntryDialog.hidden = true;
  privateRoomEntryPending = false;
  roomEntrySubmitButton.disabled = false;
});
roomEntryDialog.addEventListener("click", (event) => {
  if (event.target === roomEntryDialog) roomEntryDialog.hidden = true;
});
roomEntryCode.addEventListener("input", () => {
  roomEntryCode.value = roomEntryCode.value.replace(/\D/g, "").slice(0, 4);
});
roomEntryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (privateRoomEntryPending) return;
  if (!passwordRequiredRoomId) return;
  const password = roomEntryCode.value;
  pendingRoomPassword = password;
  const sent = passwordRequiredForJoin
    ? send({ type: "join", name: joiningName, color: selectedColor, resumeToken, password })
    : send({ type: "room-enter", roomId: passwordRequiredRoomId, password });
  if (!sent) {
    pendingRoomPassword = "";
    roomEntryError.textContent = "接続が切れているため入室できません";
    roomEntryError.hidden = false;
    return;
  }
  privateRoomEntryPending = true;
  roomEntrySubmitButton.disabled = true;
  roomEntryError.hidden = true;
});
roomReturnMainButton.addEventListener("click", () => {
  if (!send({ type: "room-enter", roomId: "main", password: roomPasswords.main })) {
    status.textContent = "接続が切れているためメイン部屋へ戻れません";
  }
});
contentPermissionsNavButton.addEventListener("click", () => {
  contentPermissionsHome.hidden = true;
  contentPermissionSettings.hidden = false;
});
blockSettingsOpenButton.addEventListener("click", () => {
  contentPermissionsHome.hidden = true;
  blockSettings.hidden = false;
  if (isAdmin) send({ type: "blocked-users-request" });
});
blockedUserForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isAdmin || blockUserRequestPending) return;
  const name = blockedUserNameInput.value.trim();
  if (!name) {
    blockedUserNameInput.focus();
    return;
  }
  if (send({ type: "block-user-add", name })) {
    blockUserRequestPending = true;
    blockedUserSubmitButton.disabled = true;
  } else {
    status.textContent = "接続が切れているためブロックできません";
  }
});
blockSettingsBackButton.addEventListener("click", () => {
  blockSettings.hidden = true;
  contentPermissionsHome.hidden = false;
});
bulkBlockingOpenButton.addEventListener("click", () => {
  blockSettings.hidden = true;
  bulkBlockingSettings.hidden = false;
});
bulkBlockingBackButton.addEventListener("click", () => {
  bulkBlockingSettings.hidden = true;
  blockSettings.hidden = false;
});
contentPermissionsBackButton.addEventListener("click", () => {
  contentPermissionSettings.hidden = true;
  contentPermissionsHome.hidden = false;
});
contentMediaOpenButton.addEventListener("click", () => {
  contentPermissionsHome.hidden = true;
  contentPermissionSettings.hidden = true;
  contentMediaSettings.hidden = false;
});
contentMediaBackButton.addEventListener("click", () => {
  contentMediaSettings.hidden = true;
  contentPermissionSettings.hidden = false;
});
runtimeCapacityOpenButton.addEventListener("click", () => {
  contentPermissionsHome.hidden = true;
  runtimeCapacitySettings.hidden = false;
  requestRuntimeCapacity();
});
runtimeCapacityBackButton.addEventListener("click", () => {
  runtimeCapacitySettings.hidden = true;
  contentPermissionsHome.hidden = false;
});
runtimeCapacityRefreshButton.addEventListener("click", requestRuntimeCapacity);
systemResetOpenButton.addEventListener("click", openSystemResetConfirmation);
systemResetExecuteButton.addEventListener("click", requestSystemReset);
systemResetConfirmCancelButton.addEventListener("click", closeSystemResetConfirmation);
systemResetCountdownCancelButton.addEventListener("click", cancelSystemResetCountdown);

function sendMediaPermissionChange() {
  if (!isAdmin) {
    updateMediaPermissionControls();
    return;
  }
  if (!send({
    type: "media-permissions",
    image: allowViewerImages.checked,
    video: allowViewerVideos.checked,
  })) {
    updateMediaPermissionControls();
    status.textContent = "接続が切れているため設定を変更できません";
  }
}

allowSubRooms.addEventListener("change", () => {
  const enabled = allowSubRooms.checked;
  if (!isAdmin) {
    allowSubRooms.checked = subRoomsEnabled;
    return;
  }
  subRoomsRequestPending = true;
  if (!send({ type: "subrooms-toggle", enabled })) {
    subRoomsRequestPending = false;
    allowSubRooms.checked = subRoomsEnabled;
    allowSubRooms.disabled = !isAdmin;
    status.textContent = "接続が切れているためサブ部屋設定を変更できません";
  }
});

allowViewerImages.addEventListener("change", sendMediaPermissionChange);
allowViewerVideos.addEventListener("change", sendMediaPermissionChange);

adminSettingsToggle.addEventListener("click", () => {
  if (!isAdmin) return;
  closeAttachmentMenu();
  openAdminSettingsSidebar();
});

bulkLockToggle.addEventListener("change", () => {
  if (!isAdmin || lockModeRequestPending) {
    bulkLockToggle.checked = lockModeActive;
    return;
  }
  lockModeRequestPending = true;
  if (!send({ type: "lock-toggle" })) {
    lockModeRequestPending = false;
    bulkLockToggle.checked = lockModeActive;
    status.textContent = "接続が切れているためロックモードを変更できません";
  }
});

bulkMaintenanceToggle.addEventListener("change", () => {
  if (!isAdmin || maintenanceModeRequestPending) {
    bulkMaintenanceToggle.checked = maintenanceModeActive;
    return;
  }
  maintenanceModeRequestPending = true;
  if (!send({ type: "maintenance-toggle" })) {
    maintenanceModeRequestPending = false;
    bulkMaintenanceToggle.checked = maintenanceModeActive;
    status.textContent = "接続が切れているためメンテナンスモードを変更できません";
  }
});

adminDisableButton.addEventListener("click", () => {
  if (isAdmin) send({ type: "admin-disable" });
});

deleteAllMessagesButton.addEventListener("click", () => {
  if (!isAdmin || deleteAllMessagesPending) return;
  if (!confirm("全てのメッセージと添付ファイルを削除します。この操作は取り消せません。よろしいですか？")) return;
  if (send({ type: "delete-all-messages" })) {
    deleteAllMessagesPending = true;
    deleteAllMessagesButton.disabled = true;
  } else {
    status.textContent = "接続が切れているため削除できません";
  }
});

attachmentMenuToggle.addEventListener("click", () => {
  attachmentMenu.hidden = !attachmentMenu.hidden;
  attachmentMenuToggle.setAttribute("aria-expanded", String(!attachmentMenu.hidden));
});

pollMenuToggle.addEventListener("click", () => {
  pollMenu.hidden = !pollMenu.hidden;
  pollMenuToggle.setAttribute("aria-expanded", String(!pollMenu.hidden));
});

pollCreateButton.addEventListener("click", () => {
  openPollDialog("アンケートを作成");
  const form = document.createElement("form");
  form.className = "poll-create-form";

  const titleLabel = document.createElement("label");
  titleLabel.textContent = "アンケート名";
  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.maxLength = 80;
  titleInput.placeholder = "例：今日の予定";
  titleLabel.append(titleInput);

  form.append(titleLabel);
  const optionInputs = [];
  for (let index = 1; index <= 3; index += 1) {
    const optionLabel = document.createElement("label");
    optionLabel.textContent = `選択肢${index}`;
    const optionInput = document.createElement("input");
    optionInput.type = "text";
    optionInput.maxLength = 40;
    optionInput.placeholder = `選択肢${index}を入力`;
    optionLabel.append(optionInput);
    optionInputs.push(optionInput);
    form.append(optionLabel);
  }

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "poll-create-submit";
  submit.textContent = "アンケートを作成";
  form.append(submit);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    const options = optionInputs.map((input) => input.value.trim());
    if (!title || options.some((option) => !option)) {
      status.textContent = "アンケート名と選択肢3つを入力してください";
      titleInput.focus();
      return;
    }
    if (!send({ type: "poll-create", title, options })) {
      status.textContent = "接続が切れているためアンケートを作成できません";
      return;
    }
  });
  pollDialogContent.append(form);
  titleInput.focus();
  closeAttachmentMenu();
});

pollViewButton.addEventListener("click", () => {
  openPollDialog("アンケートを参照");
  const created = document.createElement("button");
  created.type = "button";
  created.className = "poll-choice";
  created.textContent = "自分が作ったアンケートの集計結果";
  created.addEventListener("click", () => send({ type: "poll-my-votes" }));
  const active = document.createElement("button");
  active.type = "button";
  active.className = "poll-choice";
  active.textContent = "現在開催中のアンケート";
  active.addEventListener("click", () => send({ type: "poll-list" }));
  pollDialogContent.append(created, active);
  closeAttachmentMenu();
});

pinNextButton.addEventListener("click", () => {
  if (!isAdmin || pinRequestPending) return;
  if (send({ type: "pin-next", enabled: !pinNextArmed })) {
    pinRequestPending = true;
    pinNextButton.disabled = true;
  } else {
    status.textContent = "接続が切れているためピン留めを設定できません";
  }
  closeAttachmentMenu();
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  if (!event.target.closest(".attachment-menu")) closeAttachmentMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePollDialog();
    roomEntryDialog.hidden = true;
    closeContentPermissions();
    closeAttachmentMenu();
  }
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (file &&
      ((file.type.startsWith("image/") && !mediaPostingPermissions.image) ||
       (file.type.startsWith("video/") && !mediaPostingPermissions.video))) {
    clearSelectedFile();
    status.textContent = `${file.type.startsWith("image/") ? "画像" : "動画"}の投稿は許可されていません`;
    return;
  }
  updateFilePreview(file);
  closeAttachmentMenu();
});
fileInput.addEventListener("click", closeAttachmentMenu);
removeFileButton.addEventListener("click", clearSelectedFile);

function updateFilePreview(file) {
  fileNameText.textContent = file?.name || "";
  fileName.hidden = !file;
}

function clearSelectedFile() {
  fileInput.value = "";
  updateFilePreview(null);
}

function updatePinnedMessage(messageId = pinnedMessageId) {
  pinnedMessageId = messageId;
  messagesEl.querySelectorAll(".message.pinned").forEach((article) => {
    article.classList.remove("pinned");
    article.querySelector(".pin-badge")?.remove();
  });
  pinnedMessage.replaceChildren();
  const article = pinnedMessageId
    ? messagesEl.querySelector(`[data-message-id="${CSS.escape(pinnedMessageId)}"]`)
    : null;
  if (!article) {
    pinnedMessage.hidden = true;
    return;
  }
  article.classList.add("pinned");
  const badge = document.createElement("div");
  badge.className = "pin-badge";
  badge.textContent = "📌 ピン留め";
  article.prepend(badge);
  const author = article.querySelector(".author")?.textContent || "";
  const content = article.querySelector(".message-text")?.textContent ||
    article.querySelector(".attachment")?.getAttribute("alt") || "添付ファイル";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = `📌 ${author}: ${content}`;
  button.title = "ピン留めされたメッセージへ移動";
  button.addEventListener("click", () => article.scrollIntoView({ behavior: "smooth", block: "center" }));
  pinnedMessage.append(button);
  pinnedMessage.hidden = false;
}

const maxUploadSize = 50 * 1024 * 1024;
const maxSourceFileSize = 330 * 1024 * 1024;

function formatUploadError(error) {
  const message = error instanceof Error ? error.message : String(error);
  const name = error instanceof Error ? error.name : typeof error;
  const httpStatus = Number.isInteger(error?.status) ? error.status : "unavailable";
  return `${name}: ${message} (HTTP status: ${httpStatus}; URL: ${location.origin}/api/upload)`;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("画像を圧縮できませんでした。"));
    }, type, quality);
  });
}

async function compressImage(file) {
  if (["image/gif", "image/svg+xml", "image/apng"].includes(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("画像圧縮用Canvasを作成できませんでした。");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, "image/webp", 0.82);
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const extension = blob.type === "image/webp" ? "webp" : "png";
    return new File([blob], `${baseName}.${extension}`, { type: blob.type });
  } finally {
    bitmap.close();
  }
}

async function compressVideo(file) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !window.AudioContext) {
    throw new Error("このブラウザーは動画圧縮に対応していません。");
  }
  const sourceUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "auto";
  video.src = sourceUrl;
  let audioContext;
  let stream;
  try {
    await new Promise((resolve, reject) => {
      video.addEventListener("loadedmetadata", resolve, { once: true });
      video.addEventListener("error", () => reject(new Error("動画を読み込めませんでした。")), { once: true });
    });
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("動画圧縮用Canvasを作成できませんでした。");

    audioContext = new AudioContext();
    const destination = audioContext.createMediaStreamDestination();
    const source = audioContext.createMediaElementSource(video);
    source.connect(destination);
    await audioContext.resume();
    stream = canvas.captureStream(30);
    destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));

    const mimeType = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
      "video/mp4",
    ].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      throw new Error("このブラウザーの動画形式には対応していません。");
    }
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 1_250_000,
      audioBitsPerSecond: 128_000,
    });
    const chunks = [];
    const result = new Promise((resolve, reject) => {
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener("error", () => reject(new Error("動画の圧縮に失敗しました。")), { once: true });
      recorder.addEventListener("stop", () => {
        if (!chunks.length) {
          reject(new Error("圧縮後の動画を作成できませんでした。"));
          return;
        }
        resolve(new Blob(chunks, { type: recorder.mimeType || mimeType }));
      }, { once: true });
    });
    result.catch(() => {});

    let frame;
    const drawFrame = () => {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      if (!video.ended && recorder.state === "recording") frame = requestAnimationFrame(drawFrame);
    };
    const ended = new Promise((resolve, reject) => {
      video.addEventListener("ended", resolve, { once: true });
      video.addEventListener("error", () => reject(new Error("動画の再生中にエラーが発生しました。")), { once: true });
    });
    recorder.start(1000);
    try {
      await video.play();
      drawFrame();
      await ended;
    } finally {
      cancelAnimationFrame(frame);
      if (recorder.state === "recording") recorder.stop();
    }
    const blob = await result;
    if (blob.size > maxUploadSize) throw new Error("圧縮後の動画が50MBを超えています。");
    const extension = blob.type.includes("mp4") ? "mp4" : "webm";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.${extension}`, { type: blob.type });
  } finally {
    URL.revokeObjectURL(sourceUrl);
    stream?.getTracks().forEach((track) => track.stop());
    if (audioContext && audioContext.state !== "closed") await audioContext.close();
  }
}

async function uploadFile(file) {
  const response = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": file.type,
      "X-Upload-Filename": encodeURIComponent(file.name),
    },
    body: file,
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = {};
  }
  if (!response.ok) {
    const error = new Error(result.message || `アップロードに失敗しました (${response.status})`);
    error.status = response.status;
    throw error;
  }
  if (!result.fileId || !result.fileName || !result.fileMime || !result.cleanupToken) {
    throw new Error("アップロードサーバーから不完全な応答が返されました。");
  }
  return result;
}

async function discardUploadedFile(fileId, cleanupToken) {
  if (!cleanupToken) {
    console.error("Could not remove unattached Appwrite file: missing cleanup token.");
    return;
  }
  try {
    const response = await fetch(
      `/api/upload/${encodeURIComponent(fileId)}`,
      {
        method: "DELETE",
        headers: {
          "X-Upload-Token": cleanupToken,
        },
      },
    );
    if (!response.ok && response.status !== 404) {
      console.error(`Could not remove unattached Appwrite file (${response.status}).`);
    }
  } catch (error) {
    console.error("Could not remove unattached Appwrite file:", error);
  }
}

document.querySelector("#message-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = fileInput.files[0];
  const text = textInput.value.trim();
  if (!text && !file) return;
  const roomCommand = !file && text.match(/^:([0-3])$/);
  if (roomCommand) {
    const targetRoomId = roomCommand[1] === "0" ? "main" : `sub${roomCommand[1]}`;
    if (!send({
      type: "room-enter",
      roomId: targetRoomId,
      password: roomPasswords[targetRoomId],
    })) {
      status.textContent = "接続が切れているため部屋を移動できません";
      return;
    }
    textInput.value = "";
    clearReply();
    return;
  }
  if (text === ":/1" && !file) {
    if (!send({ type: "message", text, replyTo: replyToId })) {
      status.textContent = "接続が切れているため送信できません";
      return;
    }
    textInput.value = "";
    clearReply();
    status.textContent = "管理者認証中...";
    return;
  }
  if (file && (!file.type.startsWith("image/") && !file.type.startsWith("video/"))) {
    alert("画像または動画を選択してください。");
    return;
  }
  if (file && file.size > maxSourceFileSize) {
    alert("圧縮前のファイルは330MB以下にしてください。");
    return;
  }

  let uploadedFile;
  try {
    if (file) {
      status.textContent = file.type.startsWith("video/") ? "動画を720pに圧縮中..." : "画像を圧縮中...";
      const preparedFile = file.type.startsWith("video/")
        ? await compressVideo(file).catch((error) => {
          if (file.size <= maxUploadSize) return file;
          throw new Error(`動画を圧縮できませんでした。また、元ファイルは50MBを超えています: ${error.message}`);
        })
        : await compressImage(file);
      if (preparedFile.size > maxUploadSize) {
        throw new Error("アップロード可能なファイルサイズは50MB以下です。");
      }
      status.textContent = "アップロード中...";
      uploadedFile = await uploadFile(preparedFile);
    }
  } catch (error) {
    status.textContent = formatUploadError(error);
    return;
  }
  if (uploadedFile) {
    pendingUploadedFileId = uploadedFile.fileId;
    pendingUploadCleanupToken = uploadedFile.cleanupToken;
  }
  const { cleanupToken, ...attachment } = uploadedFile || {};
  if (!send({ type: "message", text, ...attachment, replyTo: replyToId })) {
    if (uploadedFile) await discardUploadedFile(uploadedFile.fileId, cleanupToken);
    pendingUploadedFileId = null;
    pendingUploadCleanupToken = null;
    status.textContent = "接続が切れているため送信できません";
    return;
  }
  textInput.value = "";
  clearSelectedFile();
  clearReply();
  status.textContent = "接続済み";
});

shareButton.addEventListener("click", async () => {
  if (screenStream) {
    stopSharing();
    return;
  }
  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    screenStream.getVideoTracks()[0].addEventListener("ended", stopSharing, { once: true });
    shareButton.textContent = "共有を停止";
    for (const [id] of peers) closePeer(id);
    // Peer connections are created from the sharer so each connection negotiates one screen stream.
    document.querySelectorAll("[data-screen-id]").forEach((video) => video.remove());
    sendShareToPeers();
  } catch (error) {
    status.textContent = error.name === "NotAllowedError" ? "画面共有がキャンセルされました" : "画面共有を開始できません";
  }
});

function stopSharing() {
  const stream = screenStream;
  screenStream = null;
  if (stream) stream.getTracks().forEach((track) => track.stop());
  shareButton.textContent = "画面共有";
  for (const [id] of peers) closePeer(id);
}

function sendShareToPeers() {
  // Peer IDs are learned through the welcome packet and peer-joined events.
  knownPeerIds.forEach(startShare);
}

const knownPeerIds = new Set();
function updateParticipantCount() {
  participantCount.textContent = `参加人数: ${joined ? knownPeerIds.size + 1 : "--"}`;
}

function startShare(id) {
  knownPeerIds.add(id);
  if (!screenStream || peers.has(id)) return;
  const pc = createPeer(id);
  screenStream.getTracks().forEach((track) => pc.addTrack(track, screenStream));
  pc.createOffer().then((offer) => pc.setLocalDescription(offer)).then(() => {
    send({ type: "signal", to: id, signal: { description: pc.localDescription } });
  }).catch(() => status.textContent = "画面共有の接続に失敗しました");
}

function createPeer(id) {
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });
  peers.set(id, pc);
  pendingCandidates.set(id, []);
  pc.onicecandidate = ({ candidate }) => {
    if (candidate) send({ type: "signal", to: id, signal: { candidate } });
  };
  pc.ontrack = ({ streams }) => showRemoteScreen(id, streams[0]);
  pc.onconnectionstatechange = () => {
    if (["failed", "closed"].includes(pc.connectionState)) closePeer(id);
  };
  return pc;
}

async function receiveSignal(id, signal) {
  let pc = peers.get(id);
  if (signal.description?.type === "offer") {
    if (pc) closePeer(id);
    pc = createPeer(id);
    await pc.setRemoteDescription(signal.description);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    send({ type: "signal", to: id, signal: { description: pc.localDescription } });
    for (const candidate of pendingCandidates.get(id) || []) await pc.addIceCandidate(candidate);
    pendingCandidates.set(id, []);
  } else if (signal.description?.type === "answer" && pc) {
    await pc.setRemoteDescription(signal.description);
    for (const candidate of pendingCandidates.get(id) || []) await pc.addIceCandidate(candidate);
    pendingCandidates.set(id, []);
  } else if (signal.candidate) {
    if (pc?.remoteDescription) await pc.addIceCandidate(signal.candidate);
    else {
      if (!pendingCandidates.has(id)) pendingCandidates.set(id, []);
      pendingCandidates.get(id).push(signal.candidate);
    }
  }
}

function showRemoteScreen(id, stream) {
  let video = document.querySelector(`[data-screen-id="${CSS.escape(id)}"]`);
  if (!video) {
    video = document.createElement("video");
    video.dataset.screenId = id;
    video.autoplay = true;
    video.playsInline = true;
    document.querySelector("#screens").append(video);
  }
  video.srcObject = stream;
}

function closePeer(id) {
  peers.get(id)?.close();
  peers.delete(id);
  pendingCandidates.delete(id);
  document.querySelector(`[data-screen-id="${CSS.escape(id)}"]`)?.remove();
}
