# Expansão internacional: Etapa 1, análise de mercado

App: **Contador de Água** · Apple ID 6780695653 · `br.com.felipennunes04.watertracker`
Data da coleta: 2026-11-28 (App Store Connect, iTunes Search API e App Store Connect Help)

---

## 0. Antes de tudo: o que o diagnóstico encontrou

O briefing parte de premissas que **não se confirmam** no App Store Connect nem no código.
Essas diferenças mudam a ordem do plano:

| Premissa do briefing | O que existe hoje |
|---|---|
| App localizado em pt-BR, en e es | **Nenhuma localização no código.** Todas as strings estão fixas em português em `App.tsx` e `src/components/*`. Não há biblioteca de i18n, `.lproj`, `InfoPlist.strings`, notificações, widget nem App Intents. |
| Fichas em pt-BR, en-US, en-GB e es-MX | **Uma única localização: English (U.S.) (primária)**, com conteúdo em português: nome "Contador de Água", subtítulo "Acompanhe sua hidratação". |
| Tráfego de vários países | **O app está disponível em 1 de 175 países** (Pricing and Availability: "1 Available, 174 Not Available"). 100% das impressões vêm do Brasil. |
| App Android publicado | **Não publicado.** O pacote não existe na conta do Google Play Console, e o projeto não tem pasta `android/`. |
| Firebase rodando | **Não.** O projeto não tem nenhuma dependência do Firebase. A única fonte de retenção é a do App Store Connect (só usuários opt-in, sem quebra útil por país). |

**Consequência:** a forma mais barata de testar novos países ainda nem foi usada, que é **liberar a
disponibilidade**. Só que liberar agora exibiria um app 100% em português para quem não fala
português, o que gera avaliações ruins. Antes da primeira onda de idiomas é preciso uma
**Onda 0 (fundação)**:

1. Infraestrutura de i18n no app (pt-BR, en, es) com detecção do idioma do aparelho.
2. Ficha **English (U.S.) em inglês de verdade**. Ela é primária e aparece em todo país sem localização própria.
3. Fichas **Portuguese (Brazil)** (o conteúdo atual migra para ela), **English (U.K.)** (keywords extras no Brasil e em mais 30 países) e **Spanish (Mexico)**.
4. Liberar a disponibilidade para os países onde houver idioma pronto (ou para todos, já com a ficha em inglês).

Há uma versão **1.1 em "Prepare for Submission"** que pode levar isso.

---

## 1.1 Dados atuais por país

| Período | Impressões | Visualizações de página | 1º downloads | Conversão |
|---|---:|---:|---:|---:|
| Últimos 30 dias (28/out–26/nov) | 2.430 | (não separado) | (não separado) | (não separado) |
| Últimos 90 dias (29/ago–26/nov) | 4.277 | 217 | 328 | 10,2% (média diária) |

- **Top 15 países por impressões:** só existe 1, o **Brasil (100%)**. Os outros 174 territórios estão com "–" porque o app não está à venda neles.
- Localização própria do Brasil: **não** (o Brasil exibe a ficha English (U.S.), que está em português).
- Tendência: as impressões cresceram 649% em relação ao período anterior e os downloads 507%. É tração orgânica real no Brasil, que vale proteger com uma ficha pt-BR de verdade.
- Retenção D1/D7 por país: indisponível (sem Firebase; a retenção do ASC é só de opt-in e só existe para o Brasil).
- Google Play: app não publicado.

> Ou seja, a Etapa 1.1 não tem dados para ranquear países. O ranking abaixo se apoia em
> concorrência e valor de mercado. O acompanhamento da Etapa 6 passa a gerar esses dados
> depois que a disponibilidade for liberada.

---

## 1.2 Concorrência por país

Fonte: `https://itunes.apple.com/search?term=<termo>&country=<código>&entity=software&limit=25`,
top 10 de cada um dos 3 termos locais (beber água / lembrete de água / contador de água).

**Como o índice de oportunidade (0–100) é calculado:**
- 70%: proporção do top 10 que **não** é app forte e localizado (forte = nome ou descrição no idioma local **e** ≥ 1.000 avaliações).
- 30%: inverso do log da mediana de avaliações no top 10 (mercado menos maduro = maior oportunidade).

| País | Índice | Top 10 forte e localizado | Top 10 localizado (qualquer) | Mediana de avaliações | Leitura |
|---|---:|---:|---:|---:|---|
| Indonésia (id) | **88** | 0% | 0% | 109 | Nenhum app em indonésio; busca em indonésio devolve apps em inglês |
| Turquia (tr) | **83** | 0% | 10% | 773 | Quase nenhum app em turco |
| Vietnã (vn) | **83** | 0% | 3% | 564 | Top 10 em inglês e com resultados irrelevantes (boba tea, calorias) |
| Portugal (pt) | **75** | 17% | 97% | 161 | Localizados, mas fracos; metade nem é de água (calorias, jejum) |
| Espanha (es) | 65 | 27% | 93% | 445 | Concorrência moderada |
| México (mx) | 57 | 37% | 97% | 877 | Concorrência moderada |
| Países Baixos (nl) | 52 | 43% | 97% | 936 | Moderada |
| França (fr) | 46 | 50% | 97% | 1.344 | Moderada a forte |
| Coreia do Sul (kr) | 44 | 53% | 100% | 1.091 | Forte |
| Polônia (pl) | 41 | 57% | 93% | 1.811 | Forte |
| Japão (jp) | 39 | 60% | 100% | 1.265 | Forte, e exige muita qualidade de tradução |
| Reino Unido (gb) | 35 | 63% | 100% | 2.737 | Forte (referência) |
| Itália (it) | 30 | 73% | 100% | 1.411 | Forte |
| Brasil (br) | 26 | 73% | 97% | 6.497 | Forte (referência: o app já tem tração aqui) |
| Alemanha (de) | **18** | 87% | 100% | 3.835 | Saturado (vários apps com 5–26 mil avaliações em alemão) |
| Estados Unidos (us) | 12 | 87% | 100% | 30.160 | Saturado (referência) |

**Limites do método:** a detecção de idioma é heurística (palavras comuns no nome e nos primeiros
600 caracteres da descrição) e a busca da API não reproduz exatamente o ranking da App Store.
Mesmo assim, o contraste entre o grupo id/tr/vn e o grupo de/it/us é grande demais para ser ruído.
A lista completa (nome, idioma, avaliações, nota e atualização de cada app) está no
[Apêndice A](#apêndice-a-top-10-por-país-e-termo).

---

## 1.3 Cross-localization (idiomas indexados por território)

Fonte: App Store Connect Help > Reference > *App Store localizations*
(developer.apple.com/help/app-store-connect/reference/app-store-localizations/).
⚠️ Extraído por leitura automatizada. Confira na página antes da Etapa 5, sobretudo as linhas com *.

| País | Idioma padrão | Idiomas adicionais indexados | Como aproveitar |
|---|---|---|---|
| Brasil | Portuguese (Brazil) | English (U.K.) | Já planejado: keywords pt extras na en-GB |
| Indonésia | **English (U.K.)** | Indonesian | A ficha **en-GB indexa na Indonésia**; Indonesian soma +100 caracteres |
| Turquia* | **English (U.K.)** | Turkish | Igual: en-GB + Turkish |
| Vietnã* | **English (U.K.)** | Vietnamese | Igual: en-GB + Vietnamese |
| Polônia | **English (U.K.)** | Polish | Igual: en-GB + Polish |
| Portugal | Portuguese (Portugal) | English (U.K.) | pt-PT + keywords extras na en-GB |
| Espanha | Spanish (Spain) | Catalan, English (U.K.) | es-ES + **Catalan** como espaço extra de keywords |
| México | Spanish (Mexico) | English (U.K.) | es-MX + en-GB |
| França | French | English (U.K.) | fr-FR + en-GB |
| Bélgica | English (U.K.) | Dutch, French | Vem "de graça" com fr e nl |
| Suíça | German | English (U.K.), French, Italian | fr alcança a Suíça sem alemão |
| Canadá | English (Canada) | French (Canada) | French (Canada) é localização separada (opcional) |
| Países Baixos | Dutch | English (U.K.) | nl + en-GB |
| Alemanha / Áustria | German | English (U.K.) | (fora da 1ª onda) |
| Itália | Italian | English (U.K.) | (fora da 1ª onda) |
| Japão | Japanese | English (U.S.) | (fora da 1ª onda) |
| Coreia do Sul | Korean | English (U.K.) | (fora da 1ª onda) |
| Reino Unido* | English (U.K.) | (nenhum) | |
| Estados Unidos* | English (U.S.) | Arabic, Chinese (S/T), French, Korean, **Portuguese (Brazil)**, Russian, **Spanish (Mexico)**, **Vietnamese** | As fichas pt-BR, es-MX, fr e vi também indexam nos EUA |

**Conflito importante:** a English (U.K.) é indexada em ~30 países ao mesmo tempo (Brasil,
Indonésia, Turquia, Vietnã, Polônia, Portugal, México, França etc.). O campo de keywords dela
(100 caracteres) é um só para todos. Ou ele fica em **inglês genérico**, que é o idioma padrão de
id/tr/vn/pl e por isso pesa mais lá, ou fica em **português**, que é o uso atual pensado para o Brasil.
**Recomendação:** en-GB com keywords em inglês complementares à en-US (melhor custo-benefício com
id/tr/vn abertos). O preço disso é que o Brasil perde o espaço extra de keywords em português, porque
nenhuma outra localização indexa no Brasil. Essa é uma decisão de trade-off sua, para o plano.

---

## 1.4 Ranking e recomendação

### Ranking por oportunidade (concorrência + valor de mercado + custo)

Valor de mercado é estimativa qualitativa: participação aproximada do iOS no país e tamanho da
base de usuários. O app é gratuito e sem compras, então o que importa é volume de downloads, não ARPU.

| # | Idioma | Países alcançados | Concorrência (índice) | Mercado iOS | Custo | Nota |
|---|---|---|---|---|---|---|
| 1 | **Indonesian** (id) | Indonésia (+ en-GB) | 88 | Grande população, iOS ~10% | Médio | Maior vácuo de concorrência |
| 2 | **Turkish** (tr) | Turquia | 83 | Médio, iOS ~15–20% | Médio | Vácuo de concorrência |
| 3 | **Vietnamese** (vi) | Vietnã + EUA | 83 | Médio, iOS ~25–30% | Médio | Vácuo + indexa nos EUA |
| 4 | **Portuguese (Portugal)** (pt-PT) | Portugal | 75 | Pequeno, iOS ~25% | **Muito baixo** (deriva do pt-BR) | Concorrência fraca |
| 5 | **Spanish (Spain)** (es-ES) | Espanha (+ Catalan) | 65 | Médio, iOS ~25% | **Muito baixo** (deriva do es-MX) | Moderada |
| 6 | **French** (fr-FR) | França, Bélgica, Suíça, EUA | 46 | **Grande**, iOS ~35% | Médio | Alcance e valor altos compensam a concorrência |
| 7 | Dutch (nl) | Países Baixos, Bélgica | 52 | Médio, iOS ~40% | Médio | Bom candidato para a 2ª onda |
| 8 | Polish (pl) | Polônia (+ en-GB) | 41 | Médio, iOS ~15–20% | Médio | 2ª onda |
| 9 | Korean (ko) | Coreia + EUA | 44 | Médio | Alto (qualidade) | 2ª onda, se houver revisor nativo |
| 10 | Japanese (ja) | Japão | 39 | **Grande**, iOS ~65% | Alto (qualidade) | Alto valor, mas exige tradução impecável |
| 11 | Italian (it) | Itália, Suíça | 30 | Médio | Médio | Concorrência forte |
| 12 | German (de) | Alemanha, Áustria, Suíça | 18 | Grande | Médio + layout | Saturado; textos longos |

### Recomendação: primeira onda (6 idiomas)

Pré-requisito: **Onda 0** (i18n + en-US real + pt-BR + en-GB + es-MX + disponibilidade).

1. **Spanish (Spain)**: quase de graça a partir do es-MX (ajuste de vocabulário: "vosotros", "móvil"), concorrência moderada e Catalan como espaço extra de keywords.
2. **Portuguese (Portugal)**: quase de graça a partir do pt-BR ("telemóvel", "beber água", tratamento com "tu"/impessoal), com top 10 fraco e cheio de apps que nem são de água.
3. **Indonesian**: o maior vácuo encontrado. Nenhum app do top 10 está em indonésio, mesmo buscando em indonésio.
4. **Turkish**: mesmo padrão, top 10 todo em inglês.
5. **Vietnamese**: mesmo padrão, com o bônus de indexar nos EUA.
6. **French**: concorrência mais alta, mas o maior valor de mercado da lista, com alcance em França, Bélgica, Suíça, EUA (e Canadá se depois criar French (Canada)).

Os três primeiros mercados emergentes (id/tr/vn) são o teste mais puro da hipótese "vácuo de
localização = tração". Os dois derivados (es-ES/pt-PT) são quase sem custo. O francês é a aposta de valor.

### Evitar por enquanto

- **Arabic e Hebrew**: layout da direita para a esquerda (RTL). O app usa `flexDirection: "row"` e não foi testado espelhado.
- **German**: o mercado mais saturado do levantamento (índice 18, apps com até 26 mil avaliações em alemão no top 10), e os textos longos exigem retrabalho de layout.
- **Japanese e Korean**: valor alto, mas concorrência forte e risco de tradução que soa artificial sem revisor nativo. Ficam para a 2ª onda, se houver tração e revisor.
- **Chinese (Simplified)**: a China continental tem exigências próprias (licença ICP, conteúdo) e não fez parte do levantamento.
- **Italian**: concorrência forte para um mercado médio.

---

## Apêndice A: top 10 por país e termo

Coletado em 2026-11-28. "Nome local"/"Descrição local" = heurística de idioma (ver 1.2). Nos EUA e
no Reino Unido todos estão marcados como "sim" porque o inglês é o idioma local.


### Indonésia (`id`)


**"minum air"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | não | 185 | 4.6 | 2026-05-15 |
| 2 | Drink Water Reminder N Tracker | não | não | 5,611 | 4.8 | 2026-11-26 |
| 3 | Drink water: Drinking reminder | não | não | 68 | 4.9 | 2026-07-27 |
| 4 | Water Tracker PRO & Reminder | não | não | 295 | 4.9 | 2025-02-17 |
| 5 | Drink Water: Hydration Log | não | não | 0 | 0.0 | 2026-09-03 |
| 6 | Drink Water Reminder · Tracker | não | não | 1 | 5.0 | 2026-04-22 |
| 7 | My Water: Daily Drink Tracker | não | não | 150 | 4.9 | 2026-11-22 |
| 8 | Daily Water - Drink Reminder | não | não | 10 | 4.6 | 2026-06-20 |
| 9 | Drink Water ∙ Daily Reminder | não | não | 700 | 4.7 | 2026-11-26 |
| 10 | Watercat: drink reminder | não | não | 4 | 5.0 | 2026-11-13 |

**"pengingat minum air"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | não | 185 | 4.6 | 2026-05-15 |
| 2 | Water Reminder & Trackers | não | não | 0 | 0.0 | 2026-11-25 |
| 3 | Drink Water Reminder N Tracker | não | não | 5,611 | 4.8 | 2026-11-26 |
| 4 | Noush: Water Reminder | não | não | 0 | 0.0 | 2026-11-01 |
| 5 | Water tracker Waterllama | não | não | 1,143 | 4.9 | 2026-11-03 |
| 6 | Streqa: Daily Habit Tracker | não | não | 3 | 5.0 | 2026-11-24 |
| 7 | Drink water: Drinking reminder | não | não | 68 | 4.9 | 2026-07-27 |
| 8 | Waterly: Drink Water Tracker | não | não | 0 | 0.0 | 2022-05-18 |
| 9 | Glubbo - Drink Water Reminder | não | não | 0 | 0.0 | 2026-11-23 |
| 10 | Water Reminder - Daily Tracker | não | não | 762 | 4.8 | 2026-09-26 |

**"pelacak air minum"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | não | 185 | 4.6 | 2026-05-15 |
| 2 | Waterlogged — Drink More Water | não | não | 35 | 4.7 | 2026-05-13 |
| 3 | My Water: Daily Drink Tracker | não | não | 150 | 4.9 | 2026-11-22 |
| 4 | My Water - Daily Water Tracker | não | não | 148 | 4.8 | 2022-03-23 |
| 5 | Drink Water Reminder - Tracker | não | não | 5 | 4.6 | 2023-11-30 |
| 6 | Drink Water Reminder · Tracker | não | não | 1 | 5.0 | 2026-04-22 |
| 7 | Drink Water ∙ Daily Reminder | não | não | 700 | 4.7 | 2026-11-26 |
| 8 | Water Tracker PRO & Reminder | não | não | 295 | 4.9 | 2025-02-17 |
| 9 | Grit: Habits, Routines, Goals | não | não | 1,500 | 4.8 | 2026-11-09 |
| 10 | Water Reminder & Intake Log | não | não | 0 | 0.0 | 2026-11-27 |

### Turquia (`tr`)


**"su içme"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | não | não | 13,330 | 4.6 | 2026-09-26 |
| 2 | Water tracker Waterllama | não | não | 5,645 | 4.8 | 2026-11-03 |
| 3 | Drink water reminder | não | não | 515 | 4.5 | 2026-05-15 |
| 4 | Drink water: Drinking reminder | não | não | 1,645 | 4.6 | 2026-07-27 |
| 5 | Water Tracker by Water.Mate | não | não | 13 | 4.8 | 2026-02-16 |
| 6 | Water Time Drink Tracker | não | não | 1,031 | 4.6 | 2024-09-04 |
| 7 | Water Reminder & Hydration | não | não | 14 | 4.4 | 2026-08-04 |
| 8 | Filiz: Habit Tracker & Routine | não | não | 1 | 5.0 | 2026-11-15 |
| 9 | Water Tracker by WaterMinder | não | não | 1,117 | 4.6 | 2026-11-26 |
| 10 | Drink Water ∙ Daily Reminder | não | não | 10,984 | 4.5 | 2026-11-26 |

**"su hatırlatıcı"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | não | não | 13,330 | 4.6 | 2026-09-26 |
| 2 | Drink water: Drinking reminder | não | não | 1,645 | 4.6 | 2026-07-27 |
| 3 | Water Time Drink Tracker | não | não | 1,031 | 4.6 | 2024-09-04 |
| 4 | Drinksy: Water Reminder | não | não | 1 | 5.0 | 2026-11-26 |
| 5 | Drink water reminder | não | não | 515 | 4.5 | 2026-05-15 |
| 6 | Puddly: Drink Water Reminder | não | não | 8 | 5.0 | 2026-11-23 |
| 7 | Water tracker Waterllama | não | não | 5,645 | 4.8 | 2026-11-03 |
| 8 | Suvia: Water Reminder | não | não | 1 | 5.0 | 2026-10-07 |
| 9 | Water Tracker by WaterMinder | não | não | 1,117 | 4.6 | 2026-11-26 |
| 10 | Water Drink Reminder - Tracker | não | não | 4 | 5.0 | 2026-05-11 |

**"su takibi"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | não | não | 13,330 | 4.6 | 2026-09-26 |
| 2 | Su | não | sim | 6 | 5.0 | 2025-11-26 |
| 3 | Water Tracker: Daily Log | não | não | 5 | 5.0 | 2026-09-30 |
| 4 | Drink water: Drinking reminder | não | não | 1,645 | 4.6 | 2026-07-27 |
| 5 | Water tracking - Reminder | não | não | 12 | 5.0 | 2026-06-16 |
| 6 | Kuzeyden – Su Takibi | sim | sim | 15 | 3.7 | 2026-10-01 |
| 7 | Fluido: Water Tracker | não | não | 4 | 5.0 | 2026-11-21 |
| 8 | Water tracker Waterllama | não | não | 5,645 | 4.8 | 2026-11-03 |
| 9 | Su Takibi: Daily Water Tracker | sim | não | 8 | 3.8 | 2026-10-09 |
| 10 | Aqua: Water Reminder & Tracker | não | não | 666 | 4.1 | 2020-10-06 |

### Vietnã (`vn`)


**"uống nước"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | não | 1,835 | 4.7 | 2026-05-15 |
| 2 | iDrink - drink from phone | não | não | 1,560 | 4.5 | 2026-08-05 |
| 3 | Water Tracker PRO & Reminder | não | não | 15,468 | 4.8 | 2025-02-17 |
| 4 | My Water: Daily Drink Tracker | não | não | 440 | 4.8 | 2026-11-22 |
| 5 | Boba Tale: Bubble Tea Recipe | não | não | 152 | 3.9 | 2026-08-18 |
| 6 | Calories: Eat Clean Diet Track | não | não | 36,218 | 4.8 | 2026-11-15 |
| 7 | Watercat: drink reminder | não | não | 689 | 4.9 | 2026-11-13 |
| 8 | DIY Boba Tea Drink | não | não | 2,016 | 4.4 | 2023-09-27 |
| 9 | Drink Water & Pill Reminder | não | não | 1 | 5.0 | 2026-09-14 |
| 10 | Glubbo - Drink Water Reminder | não | não | 8 | 5.0 | 2026-11-23 |

**"nhắc uống nước"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | não | 1,835 | 4.7 | 2026-05-15 |
| 2 | Water Tracker PRO & Reminder | não | não | 15,468 | 4.8 | 2025-02-17 |
| 3 | Water tracker Waterllama | não | não | 2,877 | 4.9 | 2026-11-03 |
| 4 | Glubbo - Drink Water Reminder | não | não | 8 | 5.0 | 2026-11-23 |
| 5 | Watercat: drink reminder | não | não | 689 | 4.9 | 2026-11-13 |
| 6 | Hãy uống nước | sim | não | 1 | 5.0 | 2026-01-28 |
| 7 | Max - Pill reminder | não | não | 1,262 | 4.8 | 2026-11-24 |
| 8 | My Water: Daily Drink Tracker | não | não | 440 | 4.8 | 2026-11-22 |
| 9 | WaterPurr - Drink Reminder | não | não | 0 | 0.0 | 2026-11-11 |
| 10 | Drink Water Reminder · Tracker | não | não | 4 | 5.0 | 2026-04-22 |

**"theo dõi uống nước"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | não | 1,835 | 4.7 | 2026-05-15 |
| 2 | My Water: Daily Drink Tracker | não | não | 440 | 4.8 | 2026-11-22 |
| 3 | Water Tracker PRO & Reminder | não | não | 15,468 | 4.8 | 2025-02-17 |
| 4 | Watercat: drink reminder | não | não | 689 | 4.9 | 2026-11-13 |
| 5 | My Water - Daily Water Tracker | não | não | 447 | 4.8 | 2022-03-23 |
| 6 | Streqa: Daily Habit Tracker | não | não | 6 | 4.8 | 2026-11-24 |
| 7 | Grit: Habits, Routines, Goals | não | não | 1,294 | 4.9 | 2026-11-09 |
| 8 | My Water Log & Reminder | não | não | 1 | 5.0 | 2025-12-07 |
| 9 | Waterlogged — Drink More Water | não | não | 34 | 4.6 | 2026-05-13 |
| 10 | Drink water reminder: Waterful | não | não | 84 | 4.7 | 2023-08-07 |

### Portugal (`pt`)


**"beber água"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Agua Reminder - Beba água | sim | sim | 4,678 | 4.7 | 2026-09-26 |
| 2 | Beber Água - Lembrete de água | sim | sim | 205 | 4.7 | 2026-05-15 |
| 3 | Beber agua lembrete Waterllama | sim | sim | 1,126 | 4.9 | 2026-11-03 |
| 4 | Lembrete de beber agua: Water | sim | sim | 298 | 4.6 | 2026-07-27 |
| 5 | Drink Water: Beber Água | sim | sim | 427 | 4.6 | 2026-11-26 |
| 6 | Beber Água — Lembrete Avisos + | sim | sim | 117 | 4.7 | 2026-11-20 |
| 7 | Plant Nanny Cute Water Tracker | não | não | 611 | 4.7 | 2026-11-15 |
| 8 | Beber Água: Water Reminder | sim | sim | 1 | 5.0 | 2026-11-25 |
| 9 | Water Time: tomar água tracker | sim | sim | 123 | 4.7 | 2024-09-04 |
| 10 | Beber água com WaterMinder® | sim | sim | 447 | 4.7 | 2026-11-26 |

**"lembrete água"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Beber Água - Lembrete de água | sim | sim | 205 | 4.7 | 2026-05-15 |
| 2 | Beber agua lembrete Waterllama | sim | sim | 1,126 | 4.9 | 2026-11-03 |
| 3 | Lembrete de beber agua: Water | sim | sim | 298 | 4.6 | 2026-07-27 |
| 4 | Beber Água — Lembrete Avisos + | sim | sim | 117 | 4.7 | 2026-11-20 |
| 5 | Beber água com WaterMinder® | sim | sim | 447 | 4.7 | 2026-11-26 |
| 6 | Água Air: Lembrete de agua | sim | sim | 57 | 4.7 | 2026-11-24 |
| 7 | Waterlogged — Beba mais água | sim | sim | 34 | 4.6 | 2026-05-13 |
| 8 | Waterful: lembrete de beber | sim | sim | 50 | 4.7 | 2023-08-07 |
| 9 | Agua: lembrete de beber agua | sim | sim | 2 | 4.0 | 2026-10-18 |
| 10 | Drink Water: Beber Água | sim | sim | 427 | 4.6 | 2026-11-26 |

**"contador de água"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Beber Água - Lembrete de água | sim | sim | 205 | 4.7 | 2026-05-15 |
| 2 | Diario de agua | sim | sim | 3 | 2.7 | 2026-06-20 |
| 3 | Beber agua lembrete Waterllama | sim | sim | 1,126 | 4.9 | 2026-11-03 |
| 4 | Lembrete de beber agua: Water | sim | sim | 298 | 4.6 | 2026-07-27 |
| 5 | BeFitWay: Contador de Calorias | sim | sim | 23 | 4.8 | 2026-11-25 |
| 6 | My Water -  Monitor de água | sim | sim | 48 | 4.2 | 2022-03-23 |
| 7 | Kalori: Contador de Calorias | sim | sim | 19 | 4.8 | 2026-11-18 |
| 8 | Alerta de água | sim | sim | 4 | 3.5 | 2026-06-22 |
| 9 | CalZen AI Contador de Calorias | sim | sim | 36 | 4.6 | 2026-11-24 |
| 10 | FastEasy: Jejum Intermitente | não | sim | 1,195 | 4.5 | 2026-11-09 |

### Espanha (`es`)


**"beber agua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Aqua Reminder - Beber agua | sim | sim | 2,451 | 4.6 | 2026-09-26 |
| 2 | Beber agua reminder Waterllama | sim | sim | 2,910 | 4.8 | 2026-11-03 |
| 3 | Plant Nanny Cute Water Tracker | não | não | 1,146 | 4.7 | 2026-11-15 |
| 4 | Beber agua - Recordatorio agua | sim | sim | 564 | 4.6 | 2026-07-27 |
| 5 | WaterTrack: Beber Agua | sim | sim | 0 | 0.0 | 2026-07-27 |
| 6 | Beber agua y rastreador de agu | sim | sim | 64 | 4.6 | 2026-05-15 |
| 7 | Mi agua beber recordatorios | sim | sim | 892 | 4.5 | 2026-11-22 |
| 8 | WaterMinder® Hidratarse ahora | não | sim | 919 | 4.6 | 2026-11-26 |
| 9 | Beber agua. Mantente hidratado | sim | sim | 2 | 5.0 | 2026-02-16 |
| 10 | Recordatorio para Beber Agua | sim | sim | 157 | 4.5 | 2026-11-20 |

**"recordatorio agua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Aqua Reminder - Beber agua | sim | sim | 2,451 | 4.6 | 2026-09-26 |
| 2 | Beber agua - Recordatorio agua | sim | sim | 564 | 4.6 | 2026-07-27 |
| 3 | Beber agua y rastreador de agu | sim | sim | 64 | 4.6 | 2026-05-15 |
| 4 | Beber agua reminder Waterllama | sim | sim | 2,910 | 4.8 | 2026-11-03 |
| 5 | Mi agua beber recordatorios | sim | sim | 892 | 4.5 | 2026-11-22 |
| 6 | Recordatorio para Beber Agua | sim | sim | 157 | 4.5 | 2026-11-20 |
| 7 | Water Time: tomar agua tracker | sim | sim | 326 | 4.5 | 2024-09-04 |
| 8 | Productive - Hábitos y tareas | sim | sim | 3,751 | 4.5 | 2026-03-19 |
| 9 | Diário de água | sim | sim | 32 | 4.0 | 2026-06-20 |
| 10 | Waterful: recuerde beber agua | sim | sim | 48 | 4.5 | 2023-08-07 |

**"contador de agua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Aqua Reminder - Beber agua | sim | sim | 2,451 | 4.6 | 2026-09-26 |
| 2 | Beber agua reminder Waterllama | sim | sim | 2,910 | 4.8 | 2026-11-03 |
| 3 | Beber agua - Recordatorio agua | sim | sim | 564 | 4.6 | 2026-07-27 |
| 4 | Beber agua y rastreador de agu | sim | sim | 64 | 4.6 | 2026-05-15 |
| 5 | Diário de água | sim | sim | 32 | 4.0 | 2026-06-20 |
| 6 | Mi agua beber recordatorios | sim | sim | 892 | 4.5 | 2026-11-22 |
| 7 | Recordatorio para Beber Agua | sim | sim | 157 | 4.5 | 2026-11-20 |
| 8 | Water Time: tomar agua tracker | sim | sim | 326 | 4.5 | 2024-09-04 |
| 9 | Welmi - Contador De Calorias | sim | sim | 5,926 | 4.7 | 2026-11-24 |
| 10 | Count That Now - Tally counter | não | não | 32 | 4.5 | 2024-09-07 |

### México (`mx`)


**"beber agua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Tracker | não | sim | 8,306 | 4.9 | 2026-11-03 |
| 2 | Beber agua y rastreador de agu | sim | sim | 185 | 4.7 | 2026-05-15 |
| 3 | Beber agua - Recordatorio agua | sim | sim | 274 | 4.8 | 2026-07-27 |
| 4 | Aqua Reminder - Beber agua | sim | sim | 3,428 | 4.8 | 2026-09-26 |
| 5 | Recordatorio de Tomar Agua + | sim | sim | 770 | 4.7 | 2026-11-20 |
| 6 | Water Time: tomar agua tracker | sim | sim | 985 | 4.7 | 2024-09-04 |
| 7 | Drink Water Aquarium | não | sim | 383 | 4.7 | 2026-10-30 |
| 8 | Plant Nanny Cute Water Tracker | não | não | 2,323 | 4.8 | 2026-11-15 |
| 9 | Beber más agua · Water.Mate | sim | sim | 1 | 4.0 | 2026-02-16 |
| 10 | Drink Water: Beber Agua | sim | sim | 1,668 | 4.6 | 2026-11-26 |

**"recordatorio agua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Tracker | não | sim | 8,306 | 4.9 | 2026-11-03 |
| 2 | Aqua Reminder - Beber agua | sim | sim | 3,428 | 4.8 | 2026-09-26 |
| 3 | Water Time: tomar agua tracker | sim | sim | 985 | 4.7 | 2024-09-04 |
| 4 | Recordatorio de Tomar Agua + | sim | sim | 770 | 4.7 | 2026-11-20 |
| 5 | Beber agua - Recordatorio agua | sim | sim | 274 | 4.8 | 2026-07-27 |
| 6 | Beber agua y rastreador de agu | sim | sim | 185 | 4.7 | 2026-05-15 |
| 7 | Drink Water: Beber Agua | sim | sim | 1,668 | 4.6 | 2026-11-26 |
| 8 | AYD | não | sim | 21,104 | 4.9 | 2026-10-07 |
| 9 | Recordatorio Agua - WaterBit | sim | sim | 3 | 4.7 | 2026-11-25 |
| 10 | Agua Air: Recordatorio de agua | sim | sim | 201 | 4.9 | 2026-11-24 |

**"contador de agua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Tracker | não | sim | 8,306 | 4.9 | 2026-11-03 |
| 2 | Aqua Reminder - Beber agua | sim | sim | 3,428 | 4.8 | 2026-09-26 |
| 3 | Diário de água | sim | sim | 34 | 4.6 | 2026-06-20 |
| 4 | Beber agua - Recordatorio agua | sim | sim | 274 | 4.8 | 2026-07-27 |
| 5 | Recordatorio de Tomar Agua + | sim | sim | 770 | 4.7 | 2026-11-20 |
| 6 | Water Time: tomar agua tracker | sim | sim | 985 | 4.7 | 2024-09-04 |
| 7 | Beber agua y rastreador de agu | sim | sim | 185 | 4.7 | 2026-05-15 |
| 8 | Welmi - Contador De Calorias | sim | sim | 26,049 | 4.8 | 2026-11-24 |
| 9 | Drink Water: Beber Agua | sim | sim | 1,668 | 4.6 | 2026-11-26 |
| 10 | Marcas de agua | sim | sim | 144 | 4.8 | 2025-11-16 |

### Países Baixos (`nl`)


**"water drinken"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Waterherinnering - Drink water | sim | sim | 8,304 | 4.5 | 2026-09-26 |
| 2 | Mijn Water drinken water track | sim | sim | 1,253 | 4.4 | 2026-11-22 |
| 3 | Drink waterherinnering | não | sim | 78 | 4.3 | 2026-05-15 |
| 4 | Water Reminder Tracker Llama | sim | sim | 3,164 | 4.8 | 2026-11-03 |
| 5 | Plant Nanny Cute Water Tracker | sim | sim | 3,090 | 4.6 | 2026-11-15 |
| 6 | Tracker om water te drinken | sim | sim | 1 | 5.0 | 2026-02-16 |
| 7 | Water Tracker by WaterMinder® | sim | sim | 1,195 | 4.5 | 2026-11-26 |
| 8 | waterdrop® Hydration App | não | sim | 650 | 4.7 | 2026-09-29 |
| 9 | Drink Water: Hydratatie | sim | sim | 677 | 4.4 | 2026-11-26 |
| 10 | Drink Water Aquarium | sim | sim | 190 | 4.5 | 2026-10-30 |

**"water herinnering"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Waterherinnering - Drink water | sim | sim | 8,304 | 4.5 | 2026-09-26 |
| 2 | Drink waterherinnering | não | sim | 78 | 4.3 | 2026-05-15 |
| 3 | Waterherinnering - P | não | sim | 23 | 4.7 | 2026-10-20 |
| 4 | Water Reminder Tracker Llama | sim | sim | 3,164 | 4.8 | 2026-11-03 |
| 5 | Water Herinnering - AI Drinken | sim | sim | 0 | 0.0 | 2026-11-08 |
| 6 | Mijn Water drinken water track | sim | sim | 1,253 | 4.4 | 2026-11-22 |
| 7 | Tracker om water te drinken | sim | sim | 1 | 5.0 | 2026-02-16 |
| 8 | Water Alert | sim | sim | 8 | 4.0 | 2026-06-22 |
| 9 | Water Time: Tracker & Reminder | sim | sim | 91 | 4.3 | 2024-09-04 |
| 10 | Drink Water: Hydratatie | sim | sim | 677 | 4.4 | 2026-11-26 |

**"water tracker"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Waterherinnering - Drink water | sim | sim | 8,304 | 4.5 | 2026-09-26 |
| 2 | Mijn Water drinken water track | sim | sim | 1,253 | 4.4 | 2026-11-22 |
| 3 | Plant Nanny Cute Water Tracker | sim | sim | 3,090 | 4.6 | 2026-11-15 |
| 4 | Water Reminder Tracker Llama | sim | sim | 3,164 | 4.8 | 2026-11-03 |
| 5 | Water Tracker - Drink Reminder | sim | sim | 162 | 4.4 | 2026-11-27 |
| 6 | Water Tracker by WaterMinder® | sim | sim | 1,195 | 4.5 | 2026-11-26 |
| 7 | Habit Tracker | não | não | 4,200 | 4.7 | 2026-11-26 |
| 8 | Water drinken: Water Reminder | sim | sim | 3 | 5.0 | 2026-11-25 |
| 9 | waterdrop® Hydration App | não | sim | 650 | 4.7 | 2026-09-29 |
| 10 | Drink water: Drinking reminder | sim | sim | 217 | 4.4 | 2026-07-27 |

### França (`fr`)


**"boire de l'eau"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Eau Reminder - Boire de l'eau | sim | sim | 9,411 | 4.6 | 2026-09-26 |
| 2 | Rappel boire de l’eau Lama | sim | sim | 8,101 | 4.8 | 2026-11-03 |
| 3 | Water Time - Boire de l`eau | sim | sim | 1,357 | 4.5 | 2024-09-04 |
| 4 | Rappel pour boire de l eau | sim | sim | 984 | 4.6 | 2026-07-27 |
| 5 | Plant Nanny Cute Water Tracker | não | não | 2,207 | 4.7 | 2026-11-15 |
| 6 | Boire de l'eau, Traqueur d'eau | sim | sim | 433 | 4.4 | 2026-05-15 |
| 7 | WaterMinder® Boire de l'eau | sim | sim | 1,523 | 4.5 | 2026-11-26 |
| 8 | Mon eau boire de l'eau - water | sim | sim | 1,078 | 4.4 | 2026-11-22 |
| 9 | Boire de l'eau Water.Mate | sim | sim | 5 | 4.2 | 2026-02-16 |
| 10 | Drink Water: Boire de l'Eau | sim | sim | 2,623 | 4.4 | 2026-11-26 |

**"rappel eau"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Eau Reminder - Boire de l'eau | sim | sim | 9,411 | 4.6 | 2026-09-26 |
| 2 | Rappel boire de l’eau Lama | sim | sim | 8,101 | 4.8 | 2026-11-03 |
| 3 | Rappel Boire de l’eau. Mon Eau | sim | sim | 303 | 4.6 | 2026-11-20 |
| 4 | Water Time - Boire de l`eau | sim | sim | 1,357 | 4.5 | 2024-09-04 |
| 5 | Boire de l'Eau: Water Reminder | sim | sim | 7 | 4.9 | 2026-11-25 |
| 6 | Boire de l'eau, Traqueur d'eau | sim | sim | 433 | 4.4 | 2026-05-15 |
| 7 | WaterMinder® Boire de l'eau | sim | sim | 1,523 | 4.5 | 2026-11-26 |
| 8 | Quotidienne Eau | sim | sim | 21 | 3.8 | 2026-06-20 |
| 9 | Rappel pour boire de l eau | sim | sim | 984 | 4.6 | 2026-07-27 |
| 10 | Chat d'eau: eau, suivi, rappel | sim | sim | 505 | 4.9 | 2026-11-13 |

**"compteur d'eau"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Suivi d’eau – Hydratation | sim | sim | 0 | 0.0 | 2025-07-16 |
| 2 | Course à pied Marche Goals GPS | não | sim | 30,436 | 4.7 | 2026-10-26 |
| 3 | Quotidienne Eau | sim | sim | 21 | 3.8 | 2026-06-20 |
| 4 | Welmi - Compteur De Calories | não | sim | 16,034 | 4.7 | 2026-11-24 |
| 5 | EDF & MOI | não | sim | 307,041 | 4.6 | 2026-11-09 |
| 6 | Drink Water: Boire de l'Eau | sim | sim | 2,623 | 4.4 | 2026-11-26 |
| 7 | AGUR – Ma consommation d’eau | sim | sim | 44 | 1.3 | 2024-08-05 |
| 8 | ASICS Runkeeper: suivi running | não | sim | 53,119 | 4.7 | 2026-11-24 |
| 9 | Compteur d'habitudes: CountIt | não | sim | 3 | 5.0 | 2026-11-11 |
| 10 | Eau - boire de l'eau rappel | sim | sim | 65 | 4.2 | 2026-10-18 |

### Coreia do Sul (`kr`)


**"물 마시기"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | 나의 물: 일일 물 섭취량 추적 및 알림 도구 | sim | sim | 7,814 | 4.6 | 2026-11-22 |
| 2 | 벌컥벌컥 | sim | sim | 36 | 4.8 | 2026-01-19 |
| 3 | 물마시기 Waterllama 물 간단 리마인더 | sim | sim | 7,306 | 4.9 | 2026-11-03 |
| 4 | 우물 - 물 마시기 추적 및 알림 워터 리마인더 | sim | sim | 95 | 4.3 | 2026-09-05 |
| 5 | 워터리움: 물 마시기 습관 | sim | sim | 22 | 4.7 | 2026-11-24 |
| 6 | 물마셔요 - 물 마시기·수분 기록 | sim | sim | 1 | 5.0 | 2026-11-21 |
| 7 | WaterMinder® 물마시기 알람 | sim | sim | 2,087 | 4.7 | 2026-11-26 |
| 8 | 물마셔라 | sim | sim | 4 | 5.0 | 2026-10-27 |
| 9 | 물 알림 - Water Reminder | sim | sim | 4,324 | 4.7 | 2026-09-26 |
| 10 | 인아웃 - 다이어트 코치 & 식단, 운동, 체중 기록 | sim | sim | 58,263 | 4.8 | 2026-11-27 |

**"물 알림"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | 나의 물: 일일 물 섭취량 추적 및 알림 도구 | sim | sim | 7,814 | 4.6 | 2026-11-22 |
| 2 | 우물 - 물 마시기 추적 및 알림 워터 리마인더 | sim | sim | 95 | 4.3 | 2026-09-05 |
| 3 | 물 알림 - Water Reminder | sim | sim | 4,324 | 4.7 | 2026-09-26 |
| 4 | 물 마시기 기록 - 수분 트래커 MizuNote | sim | sim | 1 | 5.0 | 2026-11-25 |
| 5 | 물마시기 Waterllama 물 간단 리마인더 | sim | sim | 7,306 | 4.9 | 2026-11-03 |
| 6 | Plant Nanny - 물 알림 | sim | sim | 1,301 | 4.8 | 2026-11-15 |
| 7 | WaterMinder® 물마시기 알람 | sim | sim | 2,087 | 4.7 | 2026-11-26 |
| 8 | 물고래 - 물 마시기 알림·기록·통계 | sim | sim | 7 | 4.7 | 2025-12-16 |
| 9 | 물냥이 - 물 마시기 알림이, 알람, 물 섭취량 추적 | sim | sim | 124 | 4.9 | 2026-11-13 |
| 10 | Waterlogged — 물 더 마시기 | sim | sim | 199 | 4.4 | 2026-05-13 |

**"물 기록"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | 나의 물: 일일 물 섭취량 추적 및 알림 도구 | sim | sim | 7,814 | 4.6 | 2026-11-22 |
| 2 | 우물 - 물 마시기 추적 및 알림 워터 리마인더 | sim | sim | 95 | 4.3 | 2026-09-05 |
| 3 | 물마시기 Waterllama 물 간단 리마인더 | sim | sim | 7,306 | 4.9 | 2026-11-03 |
| 4 | 간단 - 간헐적 단식 다이어트 식단 몸무게 기록 관리 | sim | sim | 22,948 | 4.8 | 2026-11-26 |
| 5 | 물 알림 - Water Reminder | sim | sim | 4,324 | 4.7 | 2026-09-26 |
| 6 | 몸무게 기록 & 건강 트래커 & 체중기록 | sim | sim | 7 | 5.0 | 2026-08-10 |
| 7 | drinky | não | sim | 1 | 5.0 | 2026-10-15 |
| 8 | 밀리그램 - 다이어트 식단기록, AI 코치, 그룹 | sim | sim | 30,507 | 4.8 | 2026-11-26 |
| 9 | 물 마시기 기록 - 수분 트래커 MizuNote | sim | sim | 1 | 5.0 | 2026-11-25 |
| 10 | WaterMinder® 물마시기 알람 | sim | sim | 2,087 | 4.7 | 2026-11-26 |

### Polônia (`pl`)


**"picie wody"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Watercat: drink reminder | não | sim | 2,604 | 4.9 | 2026-11-13 |
| 2 | Water Time Drink Tracker | não | sim | 3,875 | 4.7 | 2024-09-04 |
| 3 | Water reminder & drink tracker | não | sim | 6,033 | 4.7 | 2022-05-22 |
| 4 | My Water: Daily Drink Tracker | não | sim | 1,768 | 4.7 | 2026-11-22 |
| 5 | Water Tracker by Water.Mate | não | sim | 3 | 5.0 | 2026-02-16 |
| 6 | Drink water reminder: Waterful | não | sim | 1,855 | 4.8 | 2023-08-07 |
| 7 | Water tracker Waterllama | não | não | 1,732 | 4.9 | 2026-11-03 |
| 8 | Water Tracker & Reminder: Nami | não | sim | 1 | 5.0 | 2026-11-25 |
| 9 | Water Reminder - Daily Tracker | não | sim | 2,355 | 4.7 | 2026-09-26 |
| 10 | Water Tracker: Drink Reminder | não | sim | 559 | 4.7 | 2026-11-20 |

**"przypomnienie o wodzie"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Drink water reminder | não | sim | 147 | 4.5 | 2026-05-15 |
| 2 | Water reminder & drink tracker | não | sim | 6,033 | 4.7 | 2022-05-22 |
| 3 | Watercat: drink reminder | não | sim | 2,604 | 4.9 | 2026-11-13 |
| 4 | Water Time Drink Tracker | não | sim | 3,875 | 4.7 | 2024-09-04 |
| 5 | Water Tracker: Drink Reminder | não | sim | 559 | 4.7 | 2026-11-20 |
| 6 | Drink Water Reminder N Tracker | não | sim | 862 | 4.5 | 2026-11-26 |
| 7 | Drink Water Reminder - Tracker | não | sim | 414 | 4.5 | 2023-11-30 |
| 8 | My Water: Daily Drink Tracker | não | sim | 1,768 | 4.7 | 2026-11-22 |
| 9 | Drink water reminder: Waterful | não | sim | 1,855 | 4.8 | 2023-08-07 |
| 10 | Water Tracker by WaterMinder | não | sim | 951 | 4.7 | 2026-11-26 |

**"licznik wody"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | My Water: Daily Drink Tracker | não | sim | 1,768 | 4.7 | 2026-11-22 |
| 2 | Water Time Drink Tracker | não | sim | 3,875 | 4.7 | 2024-09-04 |
| 3 | Drink water reminder: Waterful | não | sim | 1,855 | 4.8 | 2023-08-07 |
| 4 | Watercat: drink reminder | não | sim | 2,604 | 4.9 | 2026-11-13 |
| 5 | Water reminder & drink tracker | não | sim | 6,033 | 4.7 | 2022-05-22 |
| 6 | Water Tracker by Water.Mate | não | sim | 3 | 5.0 | 2026-02-16 |
| 7 | Water Reminder - Daily Tracker | não | sim | 2,355 | 4.7 | 2026-09-26 |
| 8 | Water tracker Waterllama | não | não | 1,732 | 4.9 | 2026-11-03 |
| 9 | Water Drinking App - Aqua Pal | não | sim | 7 | 5.0 | 2026-11-18 |
| 10 | Water Tracker: Drink Reminder | não | sim | 559 | 4.7 | 2026-11-20 |

### Japão (`jp`)


**"水分補給"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | 水分補給 Waterllama 水分補給記録 水分 | sim | sim | 10,372 | 4.7 | 2026-11-03 |
| 2 | 水分補給・摂取量の記録とリマインダー - MizuNote | sim | sim | 149 | 4.6 | 2026-11-25 |
| 3 | 水分摂取量のための水分補給のお知らせ WaterMinder | sim | sim | 2,524 | 4.4 | 2026-11-26 |
| 4 | 水リマインダ - Water Reminder | sim | sim | 4,186 | 4.4 | 2026-09-26 |
| 5 | わたしの水 - 飲む 水 水分補給 食事管理 | sim | sim | 1,739 | 4.2 | 2026-11-22 |
| 6 | 水分補給・水飲みリマインダー MiauWater | sim | sim | 6 | 4.7 | 2026-09-05 |
| 7 | 水分補給リマインダー AquaFlow | sim | sim | 0 | 0.0 | 2026-11-26 |
| 8 | Plant Nanny 水分補給 飲水記録 リマインダ | sim | sim | 4,386 | 4.6 | 2026-11-15 |
| 9 | 水分補給記録 | sim | sim | 9 | 4.3 | 2025-02-14 |
| 10 | Water Tracker - 水分補給リマインダー | sim | sim | 307 | 4.5 | 2026-11-27 |

**"水 リマインダー"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | 水リマインダ - Water Reminder | sim | sim | 4,186 | 4.4 | 2026-09-26 |
| 2 | 水分補給 Waterllama 水分補給記録 水分 | sim | sim | 10,372 | 4.7 | 2026-11-03 |
| 3 | 水分摂取量のための水分補給のお知らせ WaterMinder | sim | sim | 2,524 | 4.4 | 2026-11-26 |
| 4 | 水飲むお - かわいい水分補給記録とリマインダー | sim | sim | 1,259 | 4.4 | 2026-06-07 |
| 5 | わたしの水 - 飲む 水 水分補給 食事管理 | sim | sim | 1,739 | 4.2 | 2026-11-22 |
| 6 | WaterPurr - 水分リマインダー | sim | sim | 0 | 0.0 | 2026-11-11 |
| 7 | Waterlogged — もっと水を飲む | sim | sim | 1,271 | 3.9 | 2026-05-13 |
| 8 | 水を飲むリマインダー＆アラート | sim | sim | 33 | 4.2 | 2026-05-15 |
| 9 | 水分補給・水飲みリマインダー MiauWater | sim | sim | 6 | 4.7 | 2026-09-05 |
| 10 | Water Tracker - 水分補給リマインダー | sim | sim | 307 | 4.5 | 2026-11-27 |

**"水 記録"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | 水分補給・摂取量の記録とリマインダー - MizuNote | sim | sim | 149 | 4.6 | 2026-11-25 |
| 2 | 水分補給 Waterllama 水分補給記録 水分 | sim | sim | 10,372 | 4.7 | 2026-11-03 |
| 3 | 水分補給記録 | sim | sim | 9 | 4.3 | 2025-02-14 |
| 4 | わたしの水 - 飲む 水 水分補給 食事管理 | sim | sim | 1,739 | 4.2 | 2026-11-22 |
| 5 | SmartDiet ダイエットの体重記録で痩せるダイエット | sim | sim | 130,809 | 4.6 | 2026-09-07 |
| 6 | Waterlogged — もっと水を飲む | sim | sim | 1,271 | 3.9 | 2026-05-13 |
| 7 | 水飲むお - かわいい水分補給記録とリマインダー | sim | sim | 1,259 | 4.4 | 2026-06-07 |
| 8 | Plant Nanny 水分補給 飲水記録 リマインダ | sim | sim | 4,386 | 4.6 | 2026-11-15 |
| 9 | 水分摂取量のための水分補給のお知らせ WaterMinder | sim | sim | 2,524 | 4.4 | 2026-11-26 |
| 10 | 水分補給カレンダー みずレコで水分記録と管理・リマインダー | sim | sim | 3 | 4.7 | 2026-11-20 |

### Reino Unido (`gb`)


**"drink water"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | sim | sim | 16,169 | 4.7 | 2026-09-26 |
| 2 | Drink water: Drinking reminder | sim | sim | 510 | 4.5 | 2026-07-27 |
| 3 | Plant Nanny Cute Water Tracker | sim | sim | 10,406 | 4.7 | 2026-11-15 |
| 4 | Drink water reminder | sim | sim | 148 | 4.4 | 2026-05-15 |
| 5 | Drink Water Reminder N Tracker | sim | sim | 10,979 | 4.4 | 2026-11-26 |
| 6 | My Water: Daily Drink Tracker | sim | sim | 2,580 | 4.5 | 2026-11-22 |
| 7 | Water tracker Waterllama | sim | sim | 6,125 | 4.9 | 2026-11-03 |
| 8 | Drink Water ∙ Daily Reminder | sim | sim | 588 | 4.5 | 2026-11-26 |
| 9 | Drink Water - Daily Reminder | sim | sim | 1 | 5.0 | 2022-03-10 |
| 10 | Drink Water Aquarium | sim | sim | 78 | 4.7 | 2026-10-30 |

**"water reminder"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | sim | sim | 16,168 | 4.7 | 2026-09-26 |
| 2 | Water tracker Waterllama | sim | sim | 6,123 | 4.9 | 2026-11-03 |
| 3 | Water Reminder - Daily Drink | sim | sim | 43 | 4.6 | 2021-02-19 |
| 4 | Water Tracker by WaterMinder | sim | sim | 2,896 | 4.6 | 2026-11-26 |
| 5 | Plant Nanny Cute Water Tracker | sim | sim | 10,407 | 4.7 | 2026-11-15 |
| 6 | Drink Water - Daily Reminder | sim | sim | 1 | 5.0 | 2022-03-10 |
| 7 | Drink Water Reminder N Tracker | sim | sim | 10,980 | 4.4 | 2026-11-26 |
| 8 | My Water: Daily Drink Tracker | sim | sim | 2,579 | 4.5 | 2026-11-22 |
| 9 | Drink water: Drinking reminder | sim | sim | 510 | 4.5 | 2026-07-27 |
| 10 | Water Time Drink Tracker | sim | sim | 257 | 4.5 | 2024-09-04 |

**"water tracker"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | sim | sim | 16,169 | 4.7 | 2026-09-26 |
| 2 | My Water: Daily Drink Tracker | sim | sim | 2,580 | 4.5 | 2026-11-22 |
| 3 | Water tracker Waterllama | sim | sim | 6,125 | 4.9 | 2026-11-03 |
| 4 | Water Tracker by WaterMinder | sim | sim | 2,895 | 4.6 | 2026-11-26 |
| 5 | Plant Nanny Cute Water Tracker | sim | sim | 10,406 | 4.7 | 2026-11-15 |
| 6 | Water Tracker - Drink Reminder | sim | sim | 1,177 | 4.7 | 2026-11-27 |
| 7 | waterdrop® Hydration App | sim | sim | 549 | 4.7 | 2026-09-29 |
| 8 | Habit Tracker | sim | sim | 23,292 | 4.7 | 2026-11-26 |
| 9 | Daily Water - Drink Reminder | sim | sim | 95 | 4.2 | 2026-06-20 |
| 10 | Drink Water Reminder N Tracker | sim | sim | 10,979 | 4.4 | 2026-11-26 |

### Itália (`it`)


**"bere acqua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Acqua reminder - Bere acqua | sim | sim | 12,801 | 4.5 | 2026-09-26 |
| 2 | Bevi Acqua — Promemoria | sim | sim | 1,622 | 4.6 | 2026-11-20 |
| 3 | Bere acqua promemoria Lama | sim | sim | 7,232 | 4.8 | 2026-11-03 |
| 4 | Drink Water: Bere Acqua | sim | sim | 6,386 | 4.5 | 2026-11-26 |
| 5 | Bere Acqua: Water Reminder | sim | sim | 4 | 5.0 | 2026-11-25 |
| 6 | Bere acqua promemoria - Drink | sim | sim | 1,062 | 4.5 | 2026-07-27 |
| 7 | Water Time Drink Reminder | não | sim | 2,774 | 4.5 | 2024-09-04 |
| 8 | WaterMinder® Ricordati di bere | sim | sim | 1,673 | 4.6 | 2026-11-26 |
| 9 | Drink water - Acqua giornalier | sim | sim | 322 | 4.4 | 2026-05-15 |
| 10 | La mia acqua Bere promemoria | sim | sim | 1,150 | 4.5 | 2026-11-22 |

**"promemoria acqua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Bevi Acqua — Promemoria | sim | sim | 1,622 | 4.6 | 2026-11-20 |
| 2 | Acqua reminder - Bere acqua | sim | sim | 12,801 | 4.5 | 2026-09-26 |
| 3 | Drink water - Acqua giornalier | sim | sim | 322 | 4.4 | 2026-05-15 |
| 4 | Bere acqua promemoria Lama | sim | sim | 7,232 | 4.8 | 2026-11-03 |
| 5 | Water Time Drink Reminder | não | sim | 2,774 | 4.5 | 2024-09-04 |
| 6 | Bere acqua promemoria - Drink | sim | sim | 1,062 | 4.5 | 2026-07-27 |
| 7 | La mia acqua Bere promemoria | sim | sim | 1,150 | 4.5 | 2026-11-22 |
| 8 | Drink Water: Bere Acqua | sim | sim | 6,386 | 4.5 | 2026-11-26 |
| 9 | Promemoria Acqua: P App | sim | sim | 16 | 4.7 | 2026-10-20 |
| 10 | Bevi acqua e rimani idratato | sim | sim | 2 | 4.0 | 2026-02-16 |

**"contatore acqua"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Acqua reminder - Bere acqua | sim | sim | 12,801 | 4.5 | 2026-09-26 |
| 2 | Bere acqua promemoria Lama | sim | sim | 7,232 | 4.8 | 2026-11-03 |
| 3 | Bere acqua promemoria - Drink | sim | sim | 1,062 | 4.5 | 2026-07-27 |
| 4 | Giornaliera Acqua | sim | sim | 22 | 4.5 | 2026-06-20 |
| 5 | La mia acqua Bere promemoria | sim | sim | 1,150 | 4.5 | 2026-11-22 |
| 6 | Drink Water: Bere Acqua | sim | sim | 6,386 | 4.5 | 2026-11-26 |
| 7 | WaterMinder® Ricordati di bere | sim | sim | 1,673 | 4.6 | 2026-11-26 |
| 8 | My Water - Mia idratazione | não | sim | 138 | 4.5 | 2022-03-23 |
| 9 | Drink water - Acqua giornalier | sim | sim | 322 | 4.4 | 2026-05-15 |
| 10 | Water Time Drink Reminder | não | sim | 2,774 | 4.5 | 2024-09-04 |

### Brasil (`br`)


**"beber água"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Lembrete de beber agua e alert | sim | sim | 7,315 | 4.6 | 2026-05-15 |
| 2 | Beber agua lembrete Waterllama | sim | sim | 27,116 | 4.9 | 2026-11-03 |
| 3 | Lembrete de beber agua: Water | sim | sim | 14,213 | 4.8 | 2026-07-27 |
| 4 | Drink Water: Beber Água | sim | sim | 57,787 | 4.7 | 2026-11-26 |
| 5 | Agua: lembrete de beber | sim | sim | 5,680 | 4.8 | 2026-11-20 |
| 6 | Agua Reminder - Beba água | sim | sim | 19,749 | 4.8 | 2026-09-26 |
| 7 | Beba Água | sim | sim | 3 | 5.0 | 2026-10-10 |
| 8 | Beber água - Aquário | sim | sim | 3,709 | 4.8 | 2026-10-30 |
| 9 | Beber Água: Lembrete de Água | sim | sim | 15 | 4.7 | 2026-04-22 |
| 10 | Plant Nanny Cute Water Tracker | não | não | 4,704 | 4.8 | 2026-11-15 |

**"lembrete de água"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Lembrete de beber agua e alert | sim | sim | 7,315 | 4.6 | 2026-05-15 |
| 2 | Agua: lembrete de beber | sim | sim | 5,680 | 4.8 | 2026-11-20 |
| 3 | Lembrete de beber agua: Water | sim | sim | 14,213 | 4.8 | 2026-07-27 |
| 4 | Beber agua lembrete Waterllama | sim | sim | 27,116 | 4.9 | 2026-11-03 |
| 5 | Agua Reminder - Beba água | sim | sim | 19,749 | 4.8 | 2026-09-26 |
| 6 | Water Time: tomar água tracker | sim | sim | 12,801 | 4.8 | 2024-09-04 |
| 7 | Beba Água | sim | sim | 3 | 5.0 | 2026-10-10 |
| 8 | Minha Beber Água Beba Lembrete | sim | sim | 4,444 | 4.8 | 2026-11-22 |
| 9 | Hydrate: Lembrete de Água | sim | sim | 0 | 0.0 | 2026-04-01 |
| 10 | Drink Water: Beber Água | sim | sim | 57,787 | 4.7 | 2026-11-26 |

**"contador de água"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Lembrete de beber agua e alert | sim | sim | 7,315 | 4.6 | 2026-05-15 |
| 2 | Contador de Água | sim | sim | 1 | 5.0 | 2026-06-18 |
| 3 | Diario de agua | sim | sim | 36 | 4.2 | 2026-06-20 |
| 4 | Beber agua lembrete Waterllama | sim | sim | 27,116 | 4.9 | 2026-11-03 |
| 5 | Lembrete de beber agua: Water | sim | sim | 14,213 | 4.8 | 2026-07-27 |
| 6 | Agua Reminder - Beba água | sim | sim | 19,749 | 4.8 | 2026-09-26 |
| 7 | Agua: lembrete de beber | sim | sim | 5,680 | 4.8 | 2026-11-20 |
| 8 | Exercícios em Casa e Fitness | sim | sim | 21,846 | 4.6 | 2024-02-14 |
| 9 | Aqua Pal: Contador de Água | sim | sim | 6 | 5.0 | 2026-11-18 |
| 10 | BeFitWay: Contador de Calorias | sim | sim | 1,007 | 4.8 | 2026-11-25 |

### Alemanha (`de`)


**"wasser trinken"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Wasser trinken Erinnerung Lama | sim | sim | 26,212 | 4.8 | 2026-11-03 |
| 2 | Wassertracker: Trinkerinnerung | não | sim | 5,669 | 4.5 | 2026-09-26 |
| 3 | Drink Water Aquarium | não | sim | 5,514 | 4.6 | 2026-10-30 |
| 4 | Plant Nanny: Wasser trinken | sim | sim | 8,130 | 4.6 | 2026-11-15 |
| 5 | Wasser trinken: Water Reminder | sim | sim | 8 | 4.5 | 2026-11-25 |
| 6 | Gerolsteiner TrinkCheck | não | sim | 4,150 | 4.5 | 2026-06-29 |
| 7 | Wasser trinken erinnerung: app | sim | sim | 2,905 | 4.5 | 2026-07-27 |
| 8 | waterdrop® Hydration App | não | sim | 2,460 | 4.7 | 2026-09-29 |
| 9 | Hydro - Wasser Tracker | sim | sim | 8 | 5.0 | 2026-11-06 |
| 10 | Mein Wasser Trinken: Trink App | sim | sim | 3,049 | 4.4 | 2026-11-22 |

**"wasser erinnerung"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Wasser trinken Erinnerung Lama | sim | sim | 26,212 | 4.8 | 2026-11-03 |
| 2 | Wassertracker: Trinkerinnerung | não | sim | 5,669 | 4.5 | 2026-09-26 |
| 3 | Mein Wasser Trinken: Trink App | sim | sim | 3,049 | 4.4 | 2026-11-22 |
| 4 | Water Time - Wasser Trinken | sim | sim | 1,654 | 4.4 | 2024-09-04 |
| 5 | Plant Nanny: Wasser trinken | sim | sim | 8,130 | 4.6 | 2026-11-15 |
| 6 | Wasser trinken erinnerung: app | sim | sim | 2,905 | 4.5 | 2026-07-27 |
| 7 | Trink Wasser -  Gesund Trinken | sim | sim | 3,521 | 4.4 | 2026-09-19 |
| 8 | WaterMinder® ∙ Water Tracker | não | sim | 5,775 | 4.6 | 2026-11-26 |
| 9 | Gerolsteiner TrinkCheck | não | sim | 4,150 | 4.5 | 2026-06-29 |
| 10 | Drink Water: Wasser Trinken | sim | sim | 1,805 | 4.4 | 2026-11-26 |

**"wasser tracker"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Wassertracker: Trinkerinnerung | não | sim | 5,669 | 4.5 | 2026-09-26 |
| 2 | Wasser trinken Erinnerung Lama | sim | sim | 26,212 | 4.8 | 2026-11-03 |
| 3 | Mein Wasser Trinken: Trink App | sim | sim | 3,049 | 4.4 | 2026-11-22 |
| 4 | waterdrop® Hydration App | não | sim | 2,460 | 4.7 | 2026-09-29 |
| 5 | WaterMinder® ∙ Water Tracker | não | sim | 5,775 | 4.6 | 2026-11-26 |
| 6 | Plant Nanny: Wasser trinken | sim | sim | 8,130 | 4.6 | 2026-11-15 |
| 7 | Drink Water Aquarium | não | sim | 5,514 | 4.6 | 2026-10-30 |
| 8 | Drink water Reminder | não | sim | 308 | 4.2 | 2026-05-15 |
| 9 | Waterful® Wasser trinken | sim | sim | 477 | 4.6 | 2023-08-07 |
| 10 | Wasser trinken erinnerung: app | sim | sim | 2,905 | 4.5 | 2026-07-27 |

### Estados Unidos (`us`)


**"drink water"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | sim | sim | 79,580 | 4.7 | 2026-09-26 |
| 2 | Drink water: Drinking reminder | sim | sim | 22,620 | 4.6 | 2026-07-27 |
| 3 | Drink water reminder | sim | sim | 820 | 4.5 | 2026-05-15 |
| 4 | Drink Water Reminder N Tracker | sim | sim | 152,230 | 4.5 | 2026-11-26 |
| 5 | Water tracker Waterllama | sim | sim | 165,495 | 4.9 | 2026-11-03 |
| 6 | Drink Water ∙ Daily Reminder | sim | sim | 26,008 | 4.6 | 2026-11-26 |
| 7 | Plant Nanny Cute Water Tracker | sim | sim | 106,774 | 4.7 | 2026-11-15 |
| 8 | Drink Water MicroApp | sim | sim | 0 | 0.0 | 2026-04-14 |
| 9 | Drink Water Aquarium | sim | sim | 3,613 | 4.7 | 2026-10-30 |
| 10 | My Water: Daily Drink Tracker | sim | sim | 24,282 | 4.6 | 2026-11-22 |

**"water reminder"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water Reminder - Daily Tracker | sim | sim | 79,580 | 4.7 | 2026-09-26 |
| 2 | Water tracker Waterllama | sim | sim | 165,495 | 4.9 | 2026-11-03 |
| 3 | Drink Water Reminder N Tracker | sim | sim | 152,230 | 4.5 | 2026-11-26 |
| 4 | Water Tracker by WaterMinder® | sim | sim | 36,038 | 4.7 | 2026-11-26 |
| 5 | Plant Nanny Cute Water Tracker | sim | sim | 106,774 | 4.7 | 2026-11-15 |
| 6 | Water Reminder - Daily Drink | sim | sim | 229 | 4.7 | 2021-02-19 |
| 7 | Drink water: Drinking reminder | sim | sim | 22,620 | 4.6 | 2026-07-27 |
| 8 | Drink Water ∙ Daily Reminder | sim | sim | 26,008 | 4.6 | 2026-11-26 |
| 9 | Water Time - My Drink Reminder | sim | sim | 2,378 | 4.7 | 2024-09-04 |
| 10 | My Water: Daily Drink Tracker | sim | sim | 24,282 | 4.6 | 2026-11-22 |

**"water tracker"**

| # | App | Nome local | Descrição local | Avaliações | Nota | Última atualização |
|---|---|---|---|---:|---:|---|
| 1 | Water tracker Waterllama | sim | sim | 165,495 | 4.9 | 2026-11-03 |
| 2 | Plant Nanny Cute Water Tracker | sim | sim | 106,774 | 4.7 | 2026-11-15 |
| 3 | Water Tracker by WaterMinder® | sim | sim | 36,038 | 4.7 | 2026-11-26 |
| 4 | My Water: Daily Drink Tracker | sim | sim | 24,282 | 4.6 | 2026-11-22 |
| 5 | Drink water: Drinking reminder | sim | sim | 22,620 | 4.6 | 2026-07-27 |
| 6 | Habit Tracker | sim | sim | 149,276 | 4.8 | 2026-11-26 |
| 7 | Water Tracker - Drink Reminder | sim | sim | 3,694 | 4.7 | 2026-11-27 |
| 8 | Tracker of Water | sim | sim | 17 | 5.0 | 2026-08-19 |
| 9 | Drink Water Aquarium | sim | sim | 3,613 | 4.7 | 2026-10-30 |
| 10 | Drink Water Reminder N Tracker | sim | sim | 152,230 | 4.5 | 2026-11-26 |
