# Marketing — Contador de Água

| Pasta | Conteúdo |
|---|---|
| `screenshots/<locale>/` | Screenshots finais iPhone 6.9" (1320×2868, JPEG sem alpha), na ordem 1–5 |
| `screenshots/raw/<locale>/` | Capturas cruas do simulador (fonte para recompor) |
| `metadata/<locale>.md` | Texto promocional (≤170) e descrição (≤4000) da App Store: pt-BR, en-US, en-GB, es-MX |
| `privacy-policy/` | Política de privacidade (pt-BR, en, es) |
| `in-app-event/` | Textos e imagens do In-App Event "Desafio 30 dias" |
| `tools/` | Scripts de composição |

## Como refazer as screenshots

1. Simulador **iPhone 17 Pro Max (iOS 26.5)**, build Release instalado, widgets pequeno e médio na tela
   de início, permissões de notificação e Apple Health concedidas (uma vez).
2. Para cada idioma, troque o idioma/região do simulador e abra o app com dados de demonstração:
   ```bash
   xcrun simctl spawn <udid> defaults write -g AppleLanguages -array es-MX
   xcrun simctl spawn <udid> defaults write -g AppleLocale es_MX   # reinicie o simulador
   xcrun simctl status_bar <udid> override --time 9:41 --batteryState charged --batteryLevel 100
   xcrun simctl launch <udid> br.com.felipennunes04.watertracker -WTScreenshotSeed YES [-WTSeedUnit oz]
   ```
   O argumento `-WTScreenshotSeed` (só em lançamento manual; usuários não conseguem passar) substitui os
   dados por 12 dias de sequência, 70% da meta hoje e o desafio no dia 13.
3. Capturas: tela principal; tela inicial com widgets; tela bloqueada com um lembrete
   (`xcrun simctl push`); `watertracker://challenge`; app Saúde › Água (semana).
4. `node marketing/tools/compose-screenshots.mjs` (usa o Google Chrome headless) gera os JPEGs finais.

Títulos (ordem): 1 meta diária · 2 widget · 3 lembretes · 4 sequência · 5 Apple Health
(ver `tools/compose-screenshots.mjs`).
