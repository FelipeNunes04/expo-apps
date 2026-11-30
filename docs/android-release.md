# Android — lançamento na Google Play

Package: `br.com.felipennunes04.watertracker` (definitivo). minSdk 26 · targetSdk 36 · compileSdk 36.
Formato: Android App Bundle (`.aab`) com **Play App Signing**.

## Chaves e segredos (nunca no git — `/secrets` está no `.gitignore`)

| Arquivo | O que é | Onde guardar |
|---|---|---|
| `secrets/upload-keystore.jks` | **Chave de upload** (alias `upload`, RSA 2048, validade ~27 anos) | Cópia no gerenciador de senhas (anexo) + backup offline. Se perder, dá para trocar pelo Play Console (*Integridade do app › Solicitar redefinição da chave de upload*), mas demora dias. |
| `secrets/credentials.json` | Senha da keystore/alias | Mesma entrada do gerenciador de senhas |
| `secrets/play-service-account.json` | Conta de serviço do Google Cloud para o `eas submit` | Gerenciador de senhas |

SHA-1 / SHA-256 da chave de upload (para registros no Firebase/Google Cloud, se um dia precisar):
`keytool -list -v -keystore secrets/upload-keystore.jks -alias upload`.

A chave de **assinatura do app** fica com o Google (Play App Signing), gerada no primeiro upload.

### Enviar a keystore para o EAS (uma vez)

```bash
npx eas credentials -p android   # production › Keystore › Upload a keystore › secrets/upload-keystore.jks
```
Depois disso `npm run eas:build:android` assina com a mesma chave na nuvem.

### Build local (sem EAS)

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17 2>/dev/null || echo /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home)
export ANDROID_HOME=/Volumes/DevSSD/android/sdk
npx expo prebuild --platform android --clean
PW=$(python3 -c "import json;print(json.load(open('secrets/credentials.json'))['android']['keystore']['keystorePassword'])")
(cd android && ./gradlew app:bundleRelease \
  -Pandroid.injected.signing.store.file=$PWD/../secrets/upload-keystore.jks \
  -Pandroid.injected.signing.store.password=$PW \
  -Pandroid.injected.signing.key.alias=upload \
  -Pandroid.injected.signing.key.password=$PW)
# saída: android/app/build/outputs/bundle/release/app-release.aab
```

O `versionCode` precisa subir a cada envio: com EAS ele é remoto (`appVersionSource: remote`,
`autoIncrement`); em build local passe `-PversionCode=<n>` ou ajuste `android.versionCode` no app.json.

## Conta de serviço para o `eas submit`

1. Play Console › *Configuração › Acesso à API* › vincular um projeto do Google Cloud.
2. Google Cloud › IAM › Contas de serviço › criar `eas-submit` › chave JSON → `secrets/play-service-account.json`.
3. Play Console › *Usuários e permissões* › convidar o e-mail da conta de serviço com
   "Liberar apps para faixas de teste" (e produção, quando chegar a hora).
4. O **primeiro** `.aab` precisa ser enviado manualmente pelo Play Console (limitação da API).

## Plano de lançamento (conta pessoal)

1. **Teste interno** (1–3 dias): seu aparelho e da família. Faixa *Teste interno*, lista de e-mails.
   Verificar: onboarding, lembretes chegando com a tela desligada (Doze), ação "Bebi um copo", widget,
   bloco das Configurações rápidas, Health Connect, push de teste do Firebase.
2. **Teste fechado obrigatório** (conta pessoal criada depois de nov/2023): **≥ 12 testadores ativos por
   14 dias corridos**. Convide **15+** (margem para desistências). Faixa *Teste fechado › Alpha*, lista
   de e-mails (Grupo do Google facilita). Os testadores precisam **aceitar o convite pelo link e manter o
   app instalado** os 14 dias. Mensagem de convite pronta abaixo.
3. Depois dos 14 dias: *Painel › Solicitar acesso à produção* (perguntas sobre o teste; responda com
   o que mudou a partir do feedback).
4. **Produção com lançamento gradual**: 20% → (2–3 dias, Android Vitals ok) → 50% → 100%.
   Critérios para avançar: taxa de falhas < 1,09%, ANR < 0,47% (limites de "mau comportamento" do
   Vitals), sem pico de avaliações ruins. Para pausar: *Versões › Gerenciar lançamento › Interromper*.
5. **Responder todas as avaliações** nas primeiras semanas (Play Console › Avaliações, ou o MCP do
   Play Console `play_reviews`).

### Convite para o teste fechado (copiar/colar)

> Oi! Estou lançando o **Contador de Água**, um app para lembrar de beber água, e o Google exige um
> teste com pelo menos 12 pessoas por 14 dias antes de publicar. Você me ajuda?
>
> 1. Abra este link no celular Android e toque em "Tornar-se testador": **[LINK DO TESTE FECHADO]**
> 2. Instale o app pela Play Store (o link aparece na mesma página).
> 3. Use quando lembrar (registrar um copo já conta) e **não desinstale por 14 dias**.
>
> Se algo der errado ou tiver sugestão, me manda mensagem. Obrigado! 💧

## Próximas versões (checklist)

1. `app.json` → `version` (ex.: 1.2.0). O `versionCode` sobe sozinho no EAS.
2. `npm run lint && npm test` e testar no emulador (Android 16 e Android 11).
3. `npm run eas:deploy:android` (build + envio para *Teste interno* como rascunho) — ou build local
   acima e upload manual.
4. Play Console › Teste interno › revisar e lançar; promover para Produção com lançamento gradual.
5. Notas da versão em pt-BR, en-US e es-419.
6. Acompanhar Android Vitals e avaliações por 1 semana.
