# Contador de Água

App de hidratação feito com **Expo** (SDK 58) e **React Native** (TypeScript).

- App Store: Apple ID 6780695653
- Bundle id / package: `br.com.felipennunes04.watertracker`
- Projeto EAS: `felipennunes04/water-tracker`
- Apple Team ID: `UZBGRC8T87`

## Arquitetura

```text
App.tsx                         navegação por estado + deep links (watertracker://home|challenge|settings)
src/
  state/HydrationProvider.tsx   estado do app; única ponte para o módulo nativo
  screens/                      Onboarding, Home, Settings, Challenge, NotificationPrompt, Celebration
  components/                   WaterGlass, QuickAddButtons, StreakCard, EntryList, Controls
  domain/                       regras puras em TS (meta por peso, faixas p/ analytics, desafio, migração 1.0)
  analytics/                    wrapper único analytics.track (trocar de ferramenta só aqui)
  config/remoteConfig.ts        parâmetros remotos com defaults locais
  i18n/                         t() + formatação; textos em locales/*.json
locales/                        pt-BR (base), en, es — fonte única de textos (inclui os textos nativos)
modules/hydration-core/         módulo Expo local (Swift)
  ios/Core/                     núcleo Foundation-only: store, streak, regras, planejador de lembretes
  ios/*.swift                   ponte JS, delegate de notificações (ação "Bebi um copo")
  ios-tests/                    testes do núcleo (npm run test:core)
targets/widget/                 widget iOS 17+ (WidgetKit + AppIntents) via @bacons/apple-targets
  Core/                         1 symlink por arquivo de modules/hydration-core/ios/Core
```

### Dados

A fonte de verdade é um JSON versionado no **App Group** `group.br.com.felipennunes04.watertracker`
(`UserDefaults(suiteName:)`, chave `wt.state.v2`). App, widget e ação de notificação leem e gravam o
mesmo store, então o widget e a notificação registram água sem o JS estar rodando.

Usuários da 1.0 (AsyncStorage `@water_tracker`) são migrados na primeira abertura: a meta e os
registros de hoje são mantidos e o onboarding mostra só a tela de horários. A chave antiga não é
apagada (segurança para rollback). Ver `src/domain/legacy.ts`.

Eventos de analytics gerados fora do app (widget, notificação) ficam numa fila no store e são
enviados quando o app abre (`HydrationCore.drainEvents`).

### Widget, App Group e prebuild

- `ios/` e `android/` são gerados (CNG) e não vão para o git. Sempre gere com `npx expo prebuild`.
- O App Group é declarado em `app.json` (`ios.entitlements`) e espelhado no widget por
  `targets/widget/expo-target.config.js`. O EAS cria o App Group e os perfis no portal da Apple no
  primeiro build (ou crie manualmente em Identifiers > App Groups e marque-o no App ID do app e do
  widget `br.com.felipennunes04.watertracker.widget`).
- Xcode não segue symlinks de **pastas** em pastas sincronizadas. Por isso `targets/widget/Core/` tem
  um symlink por arquivo. Ao criar/renomear um arquivo em `modules/hydration-core/ios/Core`, rode
  `node scripts/check-core-links.mjs --fix` e depois `npx expo prebuild` (o `npm run lint` acusa
  links faltando).

## Comandos

```bash
npm install
npm start                # Metro (builds de desenvolvimento)
npm run lint             # tsc + eslint + checagem dos symlinks do Core
npm test                 # testes JS (jest-expo)
npm run test:core        # testes do núcleo Swift (macOS, xcrun swiftc)
npm run eas:deploy:ios   # build de produção + envio para o App Store Connect
```

### Build local no simulador (Xcode 26.5)

```bash
export DEVELOPER_DIR=/Volumes/DevSSD/Applications/Xcode-26.5.0.app/Contents/Developer
npx expo prebuild --platform ios --no-install --clean && (cd ios && pod install)
xcodebuild -workspace ios/ContadordeAgua.xcworkspace -scheme ContadordeAgua -configuration Release \
  -destination "id=<udid de um simulador iOS 26.5>" -derivedDataPath /tmp/wt-dd build
```
