#!/bin/bash
# ─────────────────────────────────────────────────────────────
# GestureSpeak — Full Project Setup Script
# Run from an EMPTY directory:
#   mkdir GestureSpeakApp && cd GestureSpeakApp
#   bash setup.sh
# ─────────────────────────────────────────────────────────────

set -e  # exit on first error

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

banner() { echo -e "\n${CYAN}▶ $1${NC}"; }
ok()     { echo -e "  ${GREEN}✓${NC} $1"; }
warn()   { echo -e "  ${YELLOW}⚠${NC}  $1"; }
fail()   { echo -e "  ${RED}✗${NC} $1"; exit 1; }

# ── Prerequisites ────────────────────────────────────────────
banner "Checking prerequisites"
command -v node  >/dev/null 2>&1 || fail "Node.js not found. Install from https://nodejs.org"
command -v npm   >/dev/null 2>&1 || fail "npm not found."
ok "Node $(node --version)"
ok "npm  $(npm --version)"

# ── Install Expo CLI globally if needed ──────────────────────
banner "Expo CLI"
if ! command -v expo >/dev/null 2>&1; then
  echo "  Installing expo-cli globally…"
  npm install -g expo-cli
fi
ok "Expo CLI ready"

# ── npm install ──────────────────────────────────────────────
banner "Installing dependencies"
npm install
ok "node_modules installed"

# ── EAS CLI ─────────────────────────────────────────────────
banner "EAS CLI (for builds)"
if ! command -v eas >/dev/null 2>&1; then
  npm install -g eas-cli
  ok "eas-cli installed"
else
  ok "eas-cli already present"
fi

# ── Expo prebuild (generates android/ and ios/ folders) ─────
banner "Expo prebuild (native projects)"
npx expo prebuild --clean 2>/dev/null || warn "Prebuild skipped (run manually: npx expo prebuild)"

# ── Done ─────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  GestureSpeak is ready!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  1. Edit app.json and fill in your Firebase config keys"
echo "  2. For Android Google Sign-In, add your SHA-1 to Firebase"
echo "     then re-download google-services.json → android/app/"
echo ""
echo "  ${CYAN}Start development:${NC}"
echo "    npx expo start            (Expo Go / web)"
echo "    npx expo run:android      (physical Android device)"
echo "    npx expo run:ios          (macOS + Xcode required)"
echo ""
echo "  ${CYAN}Build for release:${NC}"
echo "    eas build --platform android --profile preview"
echo "    eas build --platform ios"
echo ""
