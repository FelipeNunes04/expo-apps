# App Privacy (App Store Connect) — respostas

Base: o que o app envia para fora do aparelho a partir da primeira versão com Crashlytics (a
1.1.0 publicada na App Store ainda não tem). Fonte para o Firebase:
https://firebase.google.com/docs/ios/app-store-data-collection e
https://support.google.com/analytics/answer/10285841

O que **não** sai do aparelho (portanto **não** é "coletado" na definição da Apple):
- Peso, meta, registros de água, horários: ficam no App Group do aparelho.
- Apple Health: o app só **grava** água no app Saúde, localmente. Não lê nada e não envia nada a
  servidores. Por isso **Health & Fitness não deve ser marcado**.
- Sem login, sem e-mail, sem nome, sem IDFA, sem App Tracking Transparency.

## Tela "Data Collection"

**Do you or your third-party partners collect data from this app?** → **Yes**

Marque exatamente estes tipos:

| Categoria › Tipo | Por quê | Finalidades (Purposes) | Linked to the user? | Used for tracking? |
|---|---|---|---|---|
| **Identifiers › Device ID** | ID de instalação do Firebase / token FCM (push) e app instance ID do Analytics | **App Functionality** (push) e **Analytics** | **No** | **No** |
| **Usage Data › Product Interaction** | eventos como `water_logged`, `goal_reached`, telas | **Analytics** | **No** | **No** |
| **Diagnostics › Crash Data** | relatórios de falha do Firebase Crashlytics (pilha de chamadas, modelo, versão do sistema e do app) | **App Functionality** | **No** | **No** |
| **Purchases › Purchase History** | eventos de gorjeta (`support_completed` com o ID do produto); nada de cartão, nome ou e-mail, que ficam com a Apple | **Analytics** | **No** | **No** |
| **Location › Coarse Location** | o Google Analytics deriva país/cidade aproximados do IP para os relatórios | **Analytics** | **No** | **No** |

Não marque: Contact Info, Health & Fitness, Financial Info, Location › Precise Location, Sensitive
Info, Contacts, User Content, Browsing/Search History, Diagnostics › Performance Data, Other Data.

Sobre "Linked to the user": o app não tem conta nem login e não associa os dados a nenhuma
identidade (nome, e-mail, telefone). Se preferir a postura mais conservadora da Apple ("vinculado
via dispositivo"), marque **Yes** em Device ID — não muda a aprovação, só o rótulo.

**Tracking**: responda **No** em todos. O app não combina dados com dados de terceiros para
publicidade, não usa IDFA e não compartilha com data brokers.

## Privacy Policy URL

A URL atual (en-US) é a página do Notion https://app.notion.com/p/Pol-tica-de-Privacidade-Contador-de-gua-38177c9c642480158d8cd837ebc8b875 — substitua o conteúdo dela pelo texto de `marketing/privacy-policy/` (pt-BR, en, es) e confira a URL em
*App Information › Privacy Policy URL* (é por localização; pode ser a mesma URL com as 3 línguas).

## Google Play (Fase 7) — mesmo raciocínio no Data Safety

- Coletado: **Device or other IDs** (push/analytics), **App interactions** (analytics),
  **Approximate location** (analytics, derivado do IP), **Crash logs** e **Diagnostics** (Crashlytics). Não compartilhado com terceiros para
  publicidade; criptografado em trânsito; o usuário pode desligar o envio de dados de uso.
- Health Connect: só escrita local de hidratação, não sai do aparelho → não declarar como coletado,
  mas a **declaração de uso do Health Connect** no Play Console é obrigatória.
