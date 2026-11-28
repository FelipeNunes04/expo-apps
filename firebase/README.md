# Firebase config files

Projeto: **`contador-de-agua-app`** (número 659291334340), criado via Firebase MCP em 2026-11-28.

| Plataforma | App ID | Arquivo |
|---|---|---|
| iOS `br.com.felipennunes04.watertracker` (App Store 6780695653) | `1:659291334340:ios:a7f137ff6c38691fe90b91` | `GoogleService-Info.plist` |
| Android `br.com.felipennunes04.watertracker` | `1:659291334340:android:68f1946e9abe4132e90b91` | `google-services.json` |

Remote Config: template em `remoteconfig.template.json`, publicado com
`firebase deploy --only remoteconfig` (o console passa a ser a fonte; edite lá ou aqui e publique).

Coloque aqui os arquivos baixados do console do Firebase:

- `GoogleService-Info.plist` (app iOS `br.com.felipennunes04.watertracker`)
- `google-services.json` (app Android `br.com.felipennunes04.watertracker`, Fase 7)

Enquanto um arquivo não existir, o Firebase daquela plataforma fica **desligado por completo**:
`app.config.ts` não aplica os config plugins e `react-native.config.js` tira os módulos nativos
do autolinking (sem isso o app quebraria ao abrir: o RNFirebase acessa `FIRMessaging` no launch).
O wrapper `src/analytics` vira no-op e o app funciona normalmente.

Depois de adicionar um arquivo: `npx expo prebuild --clean`.
Esses arquivos não são segredo (vão dentro do app), podem ser commitados.
