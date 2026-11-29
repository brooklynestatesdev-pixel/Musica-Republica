#!/bin/bash
set -e
npm install --no-fund --no-audit
npm run db:migrate
npm run build
