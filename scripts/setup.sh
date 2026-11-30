#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "=== Contador de Água — setup ==="

echo "[1/3] Instalando dependências..."
npm install

echo "[2/3] Verificando conta EAS..."
npx eas-cli@27 whoami

echo "[3/3] GitHub CLI..."
if ! gh auth status &>/dev/null; then
  echo "  → GitHub não autenticado. Execute: gh auth login"
else
  echo "  ✓ GitHub autenticado"
fi

echo ""
echo "Projeto EAS: https://expo.dev/accounts/felipennunes04/projects/water-tracker"
echo "Rodar localmente: npm start"
