#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
pnpm install --frozen-lockfile
# This is a source-layout migration, not a database migration. The empty
# scaffold schema must never be pushed over Musica Republica's existing data.
