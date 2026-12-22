# Apoio voluntário (gorjetas no iOS, Pix no Android)

O app continua grátis, sem anúncios e sem assinatura. O apoio não desbloqueia nada.

- **iOS:** três compras dentro do app, do tipo **consumível** (podem ser compradas várias vezes),
  com StoreKit 2 (`modules/hydration-core/ios/TipJar.swift`). Não há link externo de pagamento.
- **Android, região Brasil:** chave Pix copiável. Em outros países o item não aparece.
- **Tela:** Configurações → Sobre → "Apoiar o Contador de Água" (`src/screens/SupportScreen.tsx`).
  Nunca aparece sozinha: não há pedido de apoio na abertura nem depois de registrar água.

## Produtos (App Store Connect → app → Monetização → Compras dentro do app)

| ID do produto | Nome de referência | Preço no Brasil |
|---|---|---|
| `apoio_gole` | Apoio Gole | R$ 4,90 |
| `apoio_copo` | Apoio Copo | R$ 9,90 |
| `apoio_garrafa` | Apoio Garrafa | R$ 19,90 |

Localizações (nome até 30 caracteres, descrição até 55):

| Idioma | Gole | Copo | Garrafa | Descrição (igual nos três) |
|---|---|---|---|---|
| Português (Brasil) | Apoio Gole | Apoio Copo | Apoio Garrafa | Apoio voluntário. Não desbloqueia nada. |
| English (U.S.) e (U.K.) | Sip Tip | Glass Tip | Bottle Tip | A voluntary tip. It doesn't unlock anything. |
| Español (México) | Apoyo Sorbo | Apoyo Vaso | Apoyo Botella | Apoyo voluntario. No desbloquea nada. |

Cada produto também precisa de uma **captura de tela para a revisão** (a tela de apoio com os três
valores) e de uma nota de revisão curta (abaixo). Os produtos vão para a revisão **junto com a
próxima versão** do app: na página da versão, seção "Compras dentro do app", adicione os três.

Antes disso, em **Negócios**: contrato de apps pagos ativo, dados bancários e fiscais. Sem o contrato
ativo, os produtos não carregam nem no teste.

## Notas para a revisão da Apple

**Português**

> O Contador de Água é gratuito e completo para todos. A versão adiciona três gorjetas opcionais
> (consumíveis) para apoiar o desenvolvedor, conforme a diretriz 3.1.1. A gorjeta não desbloqueia
> nenhuma função, conteúdo ou vantagem. Quem não apoia usa o app exatamente igual. A tela fica em
> Configurações → Sobre → "Apoiar o Contador de Água" e nunca é exibida sozinha. No iOS não há link
> externo de pagamento: todas as gorjetas usam a compra dentro do app da Apple.

**English**

> Water Tracker is free and fully featured for everyone. This version adds three optional tips
> (consumables) so users can support the developer, under guideline 3.1.1. A tip does not unlock any
> feature, content or benefit; people who don't tip use exactly the same app. The screen is in
> Settings → About → "Support Water Tracker" and is never shown on its own. There is no external
> payment link on iOS: every tip uses Apple's in-app purchase.

## Como testar

**Simulador com o arquivo StoreKit** (sem App Store Connect): `modules/hydration-core/ios-tests/Tips.storekit`
tem os três produtos. Depois de `npx expo prebuild`, abra `ios/ContadordeAgua.xcworkspace`, vá em
*Product → Scheme → Edit Scheme → Run → Options → StoreKit Configuration*, escolha `Tips.storekit` e rode
pelo Xcode. Em *Debug → StoreKit → Manage Transactions* dá para ver e reembolsar as compras.

**Sandbox / TestFlight:** depois que os produtos existirem na App Store Connect (status "Pronto para
envio") e o contrato estiver ativo, um build do TestFlight compra com a conta Sandbox, sem cobrança.

Roteiro (marque cada um):

1. **Produtos carregam:** os três aparecem com o preço da loja (R$ 4,90, R$ 9,90, R$ 19,90 no Brasil).
2. **Produto indisponível:** remova um produto do arquivo StoreKit; ele some e os outros continuam.
   Sem nenhum produto, aparece "O apoio não está disponível agora" com "Tentar de novo".
3. **Compra aprovada:** a tela de obrigado aparece; `support_completed` chega no DebugView.
4. **Compra repetida:** compre o mesmo valor de novo; funciona e agradece de novo.
5. **Cancelamento:** cancele na folha da Apple; a tela volta como estava, sem mensagem.
6. **Erro de rede:** em *Editor → Fail Transactions* (arquivo StoreKit) ou modo avião; aparece a
   mensagem curta com o e-mail de suporte, e os botões voltam a funcionar.
7. **Compra pendente:** ative *Editor → Enable Ask to Buy*; aparece "aguardando aprovação". Aprove em
   *Manage Transactions*: a tela de obrigado aparece (ou, com a tela fechada, o evento chega na
   próxima abertura).
8. **Sem permissão de pagamento:** em Ajustes → Tempo de Uso → Restrições, bloqueie compras dentro do
   app; a tela explica e não mostra botões.
9. **Obrigado igual para os três valores:** mesma tela para Gole, Copo e Garrafa.
10. **VoiceOver:** cada botão é lido como "nome, preço" e fica indisponível durante uma compra.

Reembolso: é sempre pela Apple (reportaproblem.apple.com), como diz o rodapé da tela.
