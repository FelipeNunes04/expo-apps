# GitHub Actions — Setup

- `ci.yml`: roda em todo push na `main` e em todo pull request (lint, tipos, testes Jest, testes do
  núcleo Swift e build de debug do Android). Não precisa de nenhum segredo e não publica nada.
- `eas-build.yml`: build de produção no EAS, só manual. Precisa do `EXPO_TOKEN` abaixo. O build de
  Android usa credenciais locais (`credentials.json`, fora do git), então por aqui só o de iOS funciona.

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
