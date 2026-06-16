#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "=== Expo Apps Setup ==="
echo ""

# 1. Dependencies
echo "[1/4] Instalando dependências..."
npm install

# 2. Verificar EAS
echo ""
echo "[2/4] Verificando conta EAS..."
eas whoami

# 3. GitHub CLI
echo ""
echo "[3/4] GitHub CLI..."
if ! gh auth status &>/dev/null; then
  echo "  → GitHub não autenticado. Execute: gh auth login"
else
  echo "  ✓ GitHub autenticado"
fi

# 4. Expo token para CI
echo ""
echo "[4/4] Para CI/CD, configure o secret EXPO_TOKEN:"
echo "  1. Gere em: https://expo.dev/accounts/felipennunes04/settings/access-tokens"
echo "  2. gh secret set EXPO_TOKEN --body \"seu-token\""
echo ""
echo "=== Projetos EAS ==="
echo "  tip-calculator:      https://expo.dev/accounts/felipennunes04/projects/tip-calculator"
echo "  water-tracker:       https://expo.dev/accounts/felipennunes04/projects/water-tracker"
echo "  password-generator:  https://expo.dev/accounts/felipennunes04/projects/password-generator"
echo ""
echo "=== Rodar localmente ==="
echo "  npm run tip       # Calculadora de Gorjeta"
echo "  npm run water     # Contador de Água"
echo "  npm run password  # Gerador de Senhas"
