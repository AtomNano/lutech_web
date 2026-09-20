#!/usr/bin/env bash
set -e

TIMESTAMP=$(date "+%Y-%m-%d %H:%M:%S")
echo "[$TIMESTAMP] ========================================="
echo "[$TIMESTAMP] LUTECH CI/CD AUTO-DEPLOY STARTED"
echo "[$TIMESTAMP] ========================================="

APP_DIR="/www/wwwroot/lutech.luthfiserver.site"
cd "$APP_DIR"

# Ensure PATH includes Node.js binary
export PATH="/www/server/nodejs/v24.21.0/bin:$PATH"

echo "[$TIMESTAMP] [1/5] Fetching latest changes from GitHub..."
git fetch origin main

echo "[$TIMESTAMP] [2/5] Resetting workspace to origin/main..."
git reset --hard origin/main

echo "[$TIMESTAMP] [3/5] Installing/verifying dependencies..."
npm install --production=false

echo "[$TIMESTAMP] [4/5] Building Vite frontend & backend bundle..."
npm run build

echo "[$TIMESTAMP] [5/5] Setting ownership and restarting lutech.service..."
sudo chown -R www:www "$APP_DIR"
chmod +x "$APP_DIR/deploy.sh"
sudo systemctl restart lutech.service

echo "[$TIMESTAMP] ========================================="
echo "[$TIMESTAMP] LUTECH CI/CD AUTO-DEPLOY COMPLETED"
echo "[$TIMESTAMP] ========================================="
