# Play Console — rascunho das respostas

App: **Contador de Água** · package `br.com.felipennunes04.watertracker` · categoria **Saúde e fitness**.

## Data safety (Segurança dos dados)

**Coleta ou compartilha algum dos tipos de dados exigidos?** Sim

**Todos os dados são criptografados em trânsito?** Sim (Firebase usa HTTPS/TLS)

**Os usuários podem pedir a exclusão dos dados?** Sim — os dados locais somem ao desinstalar; dados de
uso enviados ao Firebase podem ser excluídos por pedido no e-mail de contato da política de privacidade.

| Tipo de dado | Coletado | Compartilhado | Opcional? | Finalidades |
|---|---|---|---|---|
| **Atividade no app › Interações no app** | Sim | Não | **Sim** (Configurações › Enviar dados de uso) | Análise |
| **Informações e desempenho do app › Registros de falhas** | Sim (Crashlytics) | Não | Sim (mesmo toggle) | Análise |
| **Informações e desempenho do app › Diagnóstico** | Sim (Crashlytics: modelo, versão do sistema, memória) | Não | Sim (mesmo toggle) | Análise |
| **Identificadores do dispositivo ou outros IDs** | Sim | Não | Não (necessário para notificações push) | Funcionalidade do app, Análise |
| **Local › Local aproximado** | Sim (derivado do IP pelo Google Analytics) | Não | Sim (mesmo toggle) | Análise |

Não marcar: informações pessoais, financeiras, saúde e condicionamento físico (o registro de água e o
peso ficam no aparelho; o Health Connect é escrita local), mensagens, fotos, arquivos, agenda,
contatos, histórico de navegação.

Os dois tipos de "Informações e desempenho do app" valem a partir do primeiro build com Crashlytics
(o 1.1.0 (6) não tem).

"Compartilhado" = Não: o Google Firebase atua como **provedor de serviço** (processador), o que o Google
Play não considera compartilhamento.

**Divulgações adicionais**
- Sem identificador de publicidade (Advertising ID): `AD_ID` e as permissões AdServices são removidas via `android.blockedPermissions` (app.json);
  Analytics sem coleta de ad id (`firebase.json`). Na seção *Advertising ID* do Play Console responda
  **Não** ao uso do ID de publicidade.

## Health Connect — declaração de uso (obrigatória)

*Conteúdo do app › Permissões do Health Connect*:

- Permissão solicitada: **Gravar Hidratação** (`android.permission.health.WRITE_HYDRATION`). Nenhuma leitura.
- Recurso: "Salvar cada copo de água registrado no app como um registro de Hidratação no Health
  Connect, por escolha do usuário (opcional, em Configurações ou num cartão de sugestão)."
- Justificativa: "É um app de controle de hidratação; gravar a ingestão de água permite que o usuário
  veja sua hidratação junto com seus outros dados de saúde."
- Os dados **não** são enviados a servidores, não são usados para publicidade e não são vendidos.
- A tela de justificativa de privacidade é `HealthPermissionsRationaleActivity` (abre a política de
  privacidade). Confirme que a URL em
  `modules/hydration-core/android/src/main/res/values/wt_config.xml` é a da política publicada.
- Pode ser pedido um vídeo mostrando o fluxo de permissão: Configurações › Health Connect › ativar.

## Classificação de conteúdo (IARC)

- Categoria: **Utilitário, produtividade, comunicação ou outro** (não é jogo).
- Violência, medo, sexualidade, linguagem imprópria, substâncias controladas, jogos de azar: **Não**.
- Interação entre usuários / chat / conteúdo gerado por usuários: **Não**.
- Compartilha localização do usuário com outros usuários: **Não**.
- Compras digitais: **Não**.
- Resultado esperado: **Livre / PEGI 3 / ESRB Everyone**.

## Público-alvo e conteúdo

- Faixa etária-alvo: **18+** (pode incluir 13–17; **não** marcar menores de 13 — o app usa Analytics).
- Apelo para crianças: **Não**.
- Anúncios: **O app não contém anúncios**.
- Acesso ao app: todas as funções disponíveis sem login (nenhuma credencial para a revisão).
- App de saúde: marque **Sim** nas declarações de apps de saúde (categoria "Nutrição e controle de
  peso / hidratação"), sem recursos médicos ou regulados.
- Política de privacidade: a mesma URL da App Store.
