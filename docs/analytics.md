# Analytics — Contador de Água

Projeto Firebase: **`contador-de-agua-app`** (apps iOS `1:659291334340:ios:a7f137ff6c38691fe90b91` e
Android `1:659291334340:android:68f1946e9abe4132e90b91`).

## Vínculo com o Google Analytics

**Feito em 2026-12-20, 22:02** (propriedade `571133426`). O projeto foi criado pela CLI/MCP, que não
vincula o Google Analytics, então não há dados anteriores a essa data, embora a 1.1 esteja na
App Store desde 2026-11-30. Passos, caso precise refazer:

1. Console do Firebase → ⚙️ Configurações do projeto → **Integrações** → Google Analytics → **Ativar**.
2. Crie (ou escolha) uma conta do Analytics, local de dados **Brasil**, e aceite os termos.
3. Em *Configurações de dados → Coleta de dados*: deixe **Sinais do Google desativado** e
   **personalização de anúncios desativada** (o app não usa IDFA/ad id).
4. Opcional: baixe de novo o `GoogleService-Info.plist` (passa a ter `IS_ANALYTICS_ENABLED=true`) e
   substitua em `firebase/`. O SDK atual coleta mesmo sem esse flag, mas mantém o arquivo coerente.

Para ver eventos em tempo real durante testes: *Analytics → DebugView* (no Xcode, rode com o
argumento `-FIRDebugEnabled`).

## Onde está no código

- `src/analytics/index.ts` — `analytics.track(evento, params)` e `analytics.setUserProperty`. É o
  **único** lugar que fala com o SDK (via `src/firebase`). Trocar de ferramenta = mexer só aqui.
- `src/analytics/userProperties.ts` — user properties, enviadas a cada abertura.
- Eventos gerados **fora do app** (widget, ação da notificação, Siri) e os derivados das regras do
  núcleo (`water_logged`, `goal_reached`, `achievement_unlocked`, `streak_broken`) são gravados numa
  fila no App Group pelo código nativo e enviados quando o app abre (`HydrationCore.drainEvents`).
  Por isso eles chegam com o horário de envio, não o do registro.

## Privacidade

- Sem IDFA/ad id: o pod usa `FirebaseAnalyticsCore` (`plugins/withFirebasePrivacy.js`) e
  `firebase.json` desliga coleta de ad id, SSAID e sinais de personalização. Não há App Tracking
  Transparency.
- Nada de dados pessoais. Peso e meta só como faixas (`60-70kg`, `2-2.5L`).
- Configurações → **Enviar dados de uso** desliga a coleta (`setAnalyticsCollectionEnabled(false)`);
  o próprio `settings_changed` do opt-out é o último evento enviado.

## Crashlytics

- `src/crash/index.ts` liga/desliga a coleta junto com **Enviar dados de uso**. Falhas nativas, erros
  de JS não tratados e promises rejeitadas são capturados pelo SDK. Builds de desenvolvimento não enviam.
- Para testar é preciso um build de **Release**: provoque a falha e **abra o app de novo** (o envio
  acontece na abertura seguinte).

## Eventos

| Evento | Parâmetros | Quando |
|---|---|---|
| `first_open` | (automático do Firebase) | primeira abertura |
| `screen_view` | `screen_name`, `screen_class` (iguais) | mudou de tela ou voltou do segundo plano (ver Telas) |
| `onboarding_started` | `mode` (`full`\|`schedule_only`) | abriu o onboarding |
| `onboarding_completed` | `daily_goal_range`, `weight_range`, `mode` | concluiu |
| `notification_preprompt_shown` | — | tela própria de permissão (após o 1º registro) |
| `notification_preprompt_declined` | — | tocou "Agora não" |
| `notification_permission_result` | `granted` ("true"/"false") | resposta do pedido do sistema |
| `water_logged` | `amount_ml`, `source` (`app`\|`widget`\|`siri`\|`notification_action`), `progress_pct` | cada registro |
| `goal_reached` | `streak_days` | bateu a meta (1x por dia) |
| `streak_broken` | `previous_streak` | ao abrir, sequência zerou |
| `achievement_unlocked` | `days` (3, 7, 14, 30) | nova conquista |
| `challenge_joined` | `restart` | entrou no Desafio 30 dias |
| `review_prompt_shown` | — | pedido nativo de avaliação |
| `healthkit_permission_result` | `granted` | resposta do Apple Health (Fase 3) |
| `reminder_opened` | — | tocou num lembrete |
| `reminder_action_used` | — | usou "Bebi um copo" |
| `push_opened` | `campaign` | abriu uma push remota |
| `support_viewed` | `source`, `platform` | abriu a tela de apoio |
| `support_clicked` | `channel` (`in_app_purchase`\|`pix_android`), `product` (só iOS), `source` | tocou num valor (iOS) ou copiou a chave Pix (Android) |
| `support_completed` | `product`, `platform` | gorjeta aprovada (inclusive pendente aprovada depois, que vem pela fila nativa) |
| `support_canceled` | `product`, `platform` | cancelou na folha da Apple |
| `support_error` | `product`, `platform`, `code` (código curto do StoreKit) | a compra falhou |
| `settings_changed` | `setting`, `value` (meta em faixa; sem valor para `wakeTime`/`sleepTime`) | mudou uma configuração |

Booleans são enviados como texto `"true"`/`"false"` (limitação de parâmetros do GA4).

### Telas

`useScreenView` (`src/analytics/useScreenView.ts`) envia o nome da tela atual: `onboarding_weight`,
`onboarding_schedule`, `onboarding_goal`, `home`, `settings`, `challenge`, `goal_celebration`,
`notification_prompt`. Tela nova: inclua o nome em `ScreenName` e no cálculo em `App.tsx`.

O relatório automático fica desligado no `firebase.json`
(`google_analytics_automatic_screen_reporting_enabled`), porque só enxerga classes nativas como
`ExpoRootViewController`. Mudar essa chave exige um build nativo novo. Até a 1.1.1 os relatórios
mostram essas classes no lugar dos nomes.

### Registrar dimensões personalizadas

GA4 só mostra parâmetros em relatórios depois de registrá-los: *Analytics → Admin → Definições
personalizadas → Criar dimensão personalizada*:

- Escopo **Evento**: `source`, `mode`, `granted`, `campaign`, `setting`, `weight_range`, `daily_goal_range`
- Métricas personalizadas (escopo evento): `amount_ml` (ml), `progress_pct`, `streak_days`, `days`,
  `previous_streak`
- Escopo **Usuário**: as user properties abaixo

## User properties

| Propriedade | Valores |
|---|---|
| `daily_goal_range` | `<1.5L`, `1.5-2L`, `2-2.5L`, `2.5-3L`, `3-3.5L`, `3.5L+` |
| `notifications_enabled` | `true`/`false` (permissão concedida **e** lembretes ligados) |
| `has_widget` | `true`/`false` (`WidgetCenter.getCurrentConfigurations` ao abrir) |
| `healthkit_enabled` | `true`/`false` |
| `current_streak_range` | `0`, `1-2`, `3-6`, `7-13`, `14-29`, `30+` |
| `app_language` | `pt`, `en`, `es` |
| `unit` | `ml`, `oz` |

## Funil principal

> Primeira abertura → onboarding concluído → primeiro registro → notificação aceita → meta batida no
> dia 1 → retorno no D7

Em *Analytics → Explorar → Exploração de funil* (nova exploração):

1. **Etapas** (funil **aberto = desligado**, ou seja, ordenado):
   1. `first_open`
   2. `onboarding_completed` com parâmetro `mode` = `full` (exclui quem veio da 1.0)
   3. `water_logged`
   4. `notification_permission_result` com `granted` = `true`
   5. `goal_reached` — marque **"dentro de 1 dia"** em relação à etapa 1 (ícone de cronômetro da etapa)
   6. `session_start` — com restrição de tempo **"pelo menos 7 dias depois"** da etapa 1 (no GA4 use
      *"É seguido indiretamente por" → "dentro de"*; para "D7" use a etapa 6 com janela de 7–8 dias
      ou, mais simples, a **Exploração de coorte** abaixo)
2. **Detalhamento**: `app_language` ou `Plataforma`.
3. **Intervalo**: últimos 28 dias; salve como "Funil ativação".

Retenção D1/D7/D28 com mais precisão: *Explorar → Exploração de coorte* — inclusão `first_open`,
retorno `session_start`, granularidade diária, compare segmentos `notifications_enabled = true` x
`false` e `has_widget = true` x `false` (é aí que dá para ver se lembrete/widget seguram o usuário).

## Audiências (para push e Remote Config)

*Analytics → Admin → Audiências → Nova audiência → Criar personalizada*:

| Nome | Condição | Duração |
|---|---|---|
| **Inativo 3 dias** | Incluir usuários com `session_start` **e** excluir temporariamente usuários com `session_start` nos últimos **3 dias** (use "Excluir temporariamente quando" + condição de evento com janela de 3 dias) | 30 dias |
| **Inativo 7 dias** | Igual, com janela de **7 dias** | 30 dias |
| **Ativos com notificação** | `notifications_enabled` = `true` | máx. |
| **Sem widget** | `has_widget` = `false` e `water_logged` contagem ≥ 5 | máx. |
| **Sequência 7+** | `current_streak_range` ∈ `7-13`, `14-29`, `30+` | 30 dias |
| **Idioma pt / en / es** | `app_language` = `pt` / `en` / `es` | máx. |

Audiências levam até 24–48 h para começar a preencher e só contam usuários a partir da criação.
