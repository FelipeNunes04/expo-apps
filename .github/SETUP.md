# GitHub Actions — Setup

## 1. Configurar EXPO_TOKEN no GitHub

Gere um token em: https://expo.dev/accounts/felipennunes04/settings/access-tokens

```bash
gh secret set EXPO_TOKEN --body "seu-token-aqui"
```

## 2. Disparar build manual

```bash
gh workflow run eas-build.yml -f platform=ios
gh workflow run eas-build.yml -f platform=android
```
