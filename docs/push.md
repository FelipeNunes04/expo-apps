# Push remota — Firebase Cloud Messaging

Projeto: **`contador-de-agua-app`**. A permissão de notificação é a mesma da Fase 1 (pedida depois
do primeiro registro, com tela própria). Não existe outro pedido para push.

## 1. Configuração única (Apple + Firebase)

### Chave APNs (.p8) no portal da Apple

1. https://developer.apple.com/account/resources/authkeys/list → **+** (Keys).
2. Nome: `Contador de Agua APNs`; marque **Apple Push Notifications service (APNs)** → Configure →
   ambiente **Sandbox & Production** → Continue → Register.
3. **Download** do arquivo `AuthKey_XXXXXXXXXX.p8` — só pode ser baixado **uma vez**. Guarde no
   gerenciador de senhas (nunca no repositório; `*.p8` já está no `.gitignore`).
4. Anote o **Key ID** (10 caracteres) e o **Team ID** (`UZBGRC8T87`, no canto superior direito).

### Subir no Firebase

Console → ⚙️ Configurações do projeto → **Cloud Messaging** → app iOS → *Chave de autenticação APNs*
→ **Enviar** → arquivo `.p8`, Key ID e Team ID.

### Capability no App ID

Push Notifications precisa estar marcada no App ID `br.com.felipennunes04.watertracker`. O EAS Build
sincroniza isso sozinho a partir das entitlements (`aps-environment` em `app.json`); se não, marque em
*Identifiers → App ID → Capabilities → Push Notifications*. O app também declara
`UIBackgroundModes = remote-notification`.

## 2. Tópicos

| Tópico | Quem está | Uso |
|---|---|---|
| `lang_pt`, `lang_en`, `lang_es` | todo usuário com notificação permitida, em **um** tópico (idioma do sistema; troca automática se mudar) | campanhas por idioma |
| `marketing` | **só** quem ligou *Configurações → Dicas e novidades* (desligado por padrão) | dicas, novidades, desafio |

Código: `src/push/index.ts` (`syncPushTopics`).

> Regra: campanhas promocionais/dicas vão **só** para `marketing` (e o idioma).
> Use `lang_*` sozinho apenas para avisos que o usuário espera (ex.: mudança importante no app).

## 3. Payload e deep link

Toda campanha deve ter em **Opções adicionais → Dados personalizados**:

| Chave | Valores | Efeito |
|---|---|---|
| `screen` | `home` \| `challenge` \| `settings` | tela aberta ao tocar |
| `campaign` | texto curto, ex. `reengage_3d_2026w49` | parâmetro do evento `push_opened` |

Sem `screen`, abre a tela principal.

## 4. Como enviar pelo console

*Engajar → Messaging → Nova campanha → Notificações*:

1. **Notificação**: título e texto (até ~110 caracteres para não cortar no iPhone).
2. **Destino**: *App* `br.com.felipennunes04.watertracker` (iOS e/ou Android) e
   - por **tópico** (`marketing`, `lang_pt`...) **ou**
   - por **segmento de usuário** → *Audiência* (as audiências do `docs/analytics.md`) combinada com
     *Propriedade do usuário* `app_language`.
3. **Programação**: horário local do usuário, entre **10h e 19h** (evite manhã cedo/noite).
4. **Metas de conversão**: `water_logged` e `session_start`.
5. **Opções adicionais**: dados personalizados `screen`/`campaign`; som *ativado*; validade 1 dia.

Teste antes: *Enviar mensagem de teste* precisa do token FCM. Em build de desenvolvimento ele aparece
no console do Metro (`[firebase]`), ou use um aparelho real com o app aberto via DebugView.
(O simulador recebe push via APNs no Xcode 26, mas a forma mais confiável de teste é um aparelho.)

## 5. Campanhas recorrentes

### Reengajamento — inativos 3 e 7 dias (no máximo 1 push por semana)

Crie **duas campanhas recorrentes** e restrinja a frequência:

| Campanha | Público | Agenda | Frequência |
|---|---|---|---|
| `reengage_3d` | Audiência **Inativo 3 dias** **e** não está em **Inativo 7 dias**, idioma X | recorrente, diária, 18h local | **1 vez por usuário a cada 7 dias** ("Limite de frequência" ao criar recorrente) |
| `reengage_7d` | Audiência **Inativo 7 dias**, idioma X | recorrente, semanal (terça 18h) | 1 vez a cada 7 dias |

Faça uma cópia por idioma (pt/en/es) filtrando `app_language`. Como as duas audiências se sobrepõem,
a regra "não está em Inativo 7 dias" na de 3 dias garante **no máximo 1 push por semana** por pessoa.
Não use o tópico `marketing` aqui: reengajamento é para todos com notificação permitida — mas, se
preferir ser conservador, restrinja a `marketing`.

Textos sugeridos (`screen=home`):

- pt: "Sentimos sua falta 💧" / "Um copo agora e você retoma sua meta de hoje."
- en: "We miss you 💧" / "One glass now and you're back on track today."
- es: "Te extrañamos 💧" / "Un vaso ahora y retomas tu meta de hoy."

### Desafio 30 dias — janeiro (por idioma)

Uma campanha **única** por idioma, `screen=challenge`, `campaign=challenge30_2027`:

| Quando | Público |
|---|---|
| 30/dez 18h (anúncio) | tópico `marketing` + `app_language = pt` (repetir en/es) |
| 1/jan 10h (início) | mesmo público |
| 8/jan 18h (lembrete, só quem não entrou) | Audiência criada a partir do evento `challenge_joined` ausente |

Textos sugeridos:

- pt: "Desafio 30 dias começa hoje 🏆" / "Bata sua meta de água 30 dias seguidos. Topa?"
- en: "The 30-day challenge starts today 🏆" / "Hit your water goal 30 days in a row. You in?"
- es: "El desafío de 30 días empieza hoy 🏆" / "Cumple tu meta de agua 30 días seguidos. ¿Te animas?"

Combine com o **In-App Event** da App Store (Fase 6), que aponta para o mesmo `watertracker://challenge`.
