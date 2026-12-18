#!/bin/bash
set -euo pipefail

TARGET_UID="${SHANNON_HOST_UID:-}"
TARGET_GID="${SHANNON_HOST_GID:-}"
CURRENT_UID=$(id -u pentest 2>/dev/null || echo "")

if [ -n "$TARGET_UID" ] && [ "$TARGET_UID" != "$CURRENT_UID" ]; then
  userdel pentest 2>/dev/null || true
  groupdel pentest 2>/dev/null || true

  groupadd -g "$TARGET_GID" pentest
  useradd -u "$TARGET_UID" -g pentest -s /bin/bash -M pentest

  chown -R pentest:pentest /app/sessions /app/workspaces /tmp/.claude /tmp/.pi
fi

# Hand provider keys to the worker in a file it deletes on startup, not in its environment. The agent's
# shell runs as the same user and can read the worker's /proc/<pid>/environ, which keeps the original
# values even after the worker unsets them. /dev/shm is memory-backed, which keeps the file off the disk.
# Names mirror PROVIDER_API_KEY_ENV in apps/worker/src/ai/models.ts.
SECRETS_DIR=/dev/shm/shannon
SECRETS_FILE="$SECRETS_DIR/provider-secrets"
mkdir -p "$SECRETS_DIR"
(umask 077 && : > "$SECRETS_FILE")
for name in GEMINI_API_KEY ANTHROPIC_API_KEY CLAUDE_CODE_OAUTH_TOKEN OPENAI_API_KEY XAI_API_KEY \
  AWS_BEARER_TOKEN_BEDROCK SHANNON_AI_API_KEY; do
  if [ -n "${!name:-}" ]; then
    printf '%s=%s\0' "$name" "${!name}" >> "$SECRETS_FILE"
  fi
  unset "$name"
done
chown -R pentest:pentest "$SECRETS_DIR"
export SHANNON_SECRETS_FILE="$SECRETS_FILE"

exec su -m pentest -c "exec $*"
