#!/bin/bash
# Double-click to run the Dea site locally. Opens http://localhost:3000/soon
cd "$(dirname "$0")" || exit 1
if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js isn't installed. Get it from https://nodejs.org, then double-click this again."
  read -r -p "Press Enter to close."
  exit 1
fi
echo "Installing packages (first run takes a minute)..."
npm install --no-audit --no-fund || { read -r -p "Install failed. Press Enter to close."; exit 1; }
(sleep 6 && open "http://localhost:3000/soon") &
echo "Starting Dea at http://localhost:3000 — close this window to stop it."
npm run dev
