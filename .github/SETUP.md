# GitHub Actions — Setup

## 1. Autenticar GitHub CLI

```bash
gh auth login
```

Escolha: GitHub.com → HTTPS → Login via browser.

## 2. Criar repositório e fazer push

```bash
cd /Users/felipenunes/Projects/expo-apps
git init
git add .
git commit -m "Initial commit: 3 Expo apps + shared workspace"
gh repo create expo-apps --private --source=. --push
```

## 3. Configurar EXPO_TOKEN no GitHub

Gere um token em: https://expo.dev/accounts/felipennunes04/settings/access-tokens

```bash
gh secret set EXPO_TOKEN --body "seu-token-aqui"
```

## 4. Disparar build manual

```bash
gh workflow run eas-build.yml -f app=tip-calculator -f platform=ios
```

Ou faça push na branch `main` — o workflow detecta mudanças por app automaticamente.
