# Verification of meanings.md

meanings.md is loaded into the app exactly as written. Nothing in it was edited. This file records what was checked and what could not be confirmed.

## Checked by script (tools/parse_meanings.py)

All of these pass.

- There are exactly 36 card sections, numbered 1 to 36.
- Every card has the labels Inset, Keywords, Core meaning, Love, Money, Work, Personal, Health, Nature, As a person and In combination, in that order. Six cards also have a French note (11, 14, 30, 32, 34, 35).
- The quick reference table agrees with each card section on English name, French name, inset and nature.
- The 36 playing-card insets are all different and make up the full deck from 6 to Ace in four suits. One wrong inset would normally repeat another card's, so this is a strong internal check.
- All 66 written combinations name real cards and include the card they are listed under.
- Three combinations appear under both of their cards with different wording: House + Stork, Heart + Coffin and Scythe + Ring. They do not contradict each other. The app shows one merged version of each.
- Three quick reference keywords do not appear in that card's own keyword line: "brief joy" (Clover), "change" (Ship) and "boss" (Bear). Minor.
- Nature totals: 16 positive, 11 neutral, 9 negative.

## Checked against outside sources

Confirmed:

- The deck began as Hechtel's Game of Hope in 1799: [Wikipedia, Johann Kaspar Hechtel](https://en.wikipedia.org/wiki/Johann_Kaspar_Hechtel).
- Marie-Anne Lenormand died in Paris on 25 June 1843 and there is no evidence she used this deck: [Wikipedia, Marie Anne Lenormand](https://en.wikipedia.org/wiki/Marie_Anne_Lenormand), [Benebell Wen](https://benebellwen.com/2013/06/10/the-lenormand-nutshell-summary-of-the-petite-lenormand-from-history-to-practice). Sources disagree on exactly when the Lenormand name was attached (1840s to early 1850s), so "renamed after her death" is safe and a precise year is not.
- Sabrina Guilbert, Le Petit Lenormand, is a real book from Leduc: [publisher extract](https://www.editionsleduc.com/extract/12515).
- Inheritance as a traditional Ship meaning is real. It appears in an 1846 instruction sheet and in a V&A transcription: [V&A](https://collections.vam.ac.uk/item/O26779/cartes-lenormand-card-game/).
- The Clouds light side and dark side rule is traditional, from the same V&A transcription.

Not confirmed:

- **Colette Silvestre, Le Petit Lenormand (Trajectoire).** I found no such book. Her Trajectoire titles are about the Marseille Tarot and the Belline oracle. Trajectoire does publish a 2020 box set called "Le Jeu Petit Lenormand", credited to a collective author, listed on [Fnac](https://www.fnac.com/a15106032/Marie-Delclos-Le-Jeu-Petit-Lenormand-Coffret-Le-livre-et-le-jeu-original). The file calls Silvestre the best-known reference for the French model and lists this book first under Sources. That claim should not be relied on until you find the book yourself. The only French-model author I saw named in English-language sources was Sylvie Steinbach (Secrets of the Lenormand Oracle), and that came from a low-quality site, so check it before citing.
- **Insets.** Searches did not return a reliable full list. All 36 match what I know of the standard Petit Lenormand and pass the structural check above. A few old decks used different insets.

Contested, so treat as reading choices and not as facts about national schools:

- **Work card by country.** The [Tarot Association](https://www.tarotassociation.net/?p=146) says it finds no consistent evidence of distinct schools. A [Tarot Forum thread](https://www.thetarotforum.com/forums/topic/11441-lenormand-schools-and-other-misconceptions-debunked/) says the Moon-as-work idea comes from one Belgian author's book. Fox as the work card is well supported in modern French-influenced writing. I found no support for "German readers use Anchor for work", and one source says German readers use Fox as a neutral employment card.
- **Whip and Lilies.** Sources agree that both cards can carry sexual meaning. Only single sources put Whip on the French side and Lilies on the German side.

## The nuance layer (data/lenormand-nuance.json)

Added after the checks above. It supplies the core themes, the noun and modifier phrases, and one lens line for each kind of question (general, love and feelings, thoughts and psychology, career and money, social and group).

Checked by script (tools/build.py stops if any of these fail):

- All 36 cards are present, numbered 1 to 36, each with core themes, both grammar phrases and all five lenses.
- Every card name matches meanings.md, apart from two spellings: Stars is Star in meanings.md, and Lily is Lilies.

Things to know:

- The text pasted into the chat was cut off partway through the Fox. Cards 14 to 36 were rebuilt from the text that spilled outside the code block, so give those a read.
- The nuance data has no health lens, so the Health topic uses the Health lines from meanings.md.
- The nuance data has one lens for career and money together, so the Work and Money topics share it. The separate Work and Money lines from meanings.md are still on each card's page.
- The nuance data says nothing about whether a card is positive or negative, so the tone, strong support and watch closely notes still come from meanings.md.
- The Fox lens reads as caution and strategy. meanings.md calls the Fox the work card in the French model, and that note is kept on the card page.
- The Mountain's social lens mentions "lack of privacy", which is unusual and worth a second look.
- The written combinations in meanings.md still take priority. When a pair has none, the app blends the first card's noun phrase with the second card's modifier phrase.

## Not checked

The individual Love, Money, Work, Personal and Health lines are interpretive, so there is no authority to check them against. They are consistent with each card's keywords and nature.

## Added by the app, not from meanings.md

- A timing estimate for each card (days, weeks, months, long), used for the Timing line.
- Weighting: Bouquet, Star, Heart, Sun and Key count as strongly positive, and Snake, Coffin, Mountain and Mice as strongly negative. All other cards count as one step positive, neutral or negative according to the Nature in your file.
- Short subject and descriptor phrases, taken from each card's In combination line, used when a pair has no written combination.
- Positions for each spread (Background, Recent past, Heart of the matter and so on).

## Suggested changes to meanings.md, not applied

1. Replace or remove the Silvestre source line and the sentence that calls her the best-known reference.
2. Soften "German readers use Anchor (35)" in the Work bullet and in the Anchor French note, since I could not source it.
3. Add the combination wording from both cards for House + Stork, Heart + Coffin and Scythe + Ring so the two entries match.
