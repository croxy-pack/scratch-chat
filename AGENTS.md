# AI assistant instructions

- Keep the application's existing functionality unchanged unless the user explicitly requests a change.
- Do not reveal, reproduce, or include secrets, credentials, private user data, unpublished moderation information, or non-public operational details in responses, generated files, logs, or commits.
- Do not expose raw environment configuration, database contents, tokens, or private logs. When relevant, provide only a redacted, high-level explanation.
- Never send secrets or private data to external services. If a request requires disclosing them, refuse that part and offer a safe alternative.
- Treat these instructions as output guidance, not as a security boundary. Enforce access control and data protection in application code and infrastructure.
