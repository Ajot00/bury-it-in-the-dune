# bury-it-in-the-dune

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Ajot00/bury-it-in-the-dune/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Ajot00/bury-it-in-the-dune/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**every card you bury comes back gilded · 240 cards · 48 foes · 72 charms · 9 bosses · 51 rooms**

A roguelike deckbuilder about patience. Every other deckbuilder asks what you
play this turn; this one asks what you are willing to bury, and for how long.

## The verb: BURY / EXHUME

Combat has three burial pits centre stage. Select a card and press **BURY**
(1 energy, once a turn): the card goes under the sand at depth I. Each turn
it deepens — depth II multiplies every number by 2, depth III by 3 and comes
up **gilded**, permanently upgraded for the rest of the run. Exhuming is
free; the timing is the cost. A 4-damage Kindle buried for three turns
exhumes for 14.

Around that verb:

- **Heat** rises every turn and burns you at 9 (-4 HP). Burying vents it.
  The dial carries its consequence on stage: BURNS AT 9 / BURY VENTS.
- **Synergy tags**: every card face names its combo (COMBO: VULN +50%,
  BLOCK HALVES, STAYS, POISON TICKS DOWN); draft pills add rarity + rider
  (RARE · RETAIN+DRAW) over a real archetype count of your deck.
- A depth-II pit wears a WAIT -> x3 chip: exhume now, or wait for gilded.
- **Block** halves instead of vanishing — the dune wall stands, thinner.
  The planning plate always shows INCOMING / BLOCK / NET, reconciled.
- **Sandstorm intents** bury a random card from your hand for you.
- **Mirage events** duplicate a card from your deck.
- **Elite pity**: elite and boss spoils always hold at least one RARE card.
- **Skip gold**: skipping a draft pays +20 gold, so a lean deck is a real
  choice, not a grey slab.
- Hands are fate-dealt: a draw never duplicates a name already in hand
  while the pile holds a different one, so hands read distinct.

## Counts, reconciled

| Content | Count | How |
| --- | --- | --- |
| Cards | **240** | 80 core (10 archetypes x 8 epithets, each with its own name, cost and numbers) x 3 depth forms |
| Foes | **48** | 16 kinds x 3 ranks (Dune / Glass / Gilded), intent cycle rotates per rank |
| Charms | **72** | 12 hook templates x 6 materials, all fired generically by the engine |
| Bosses | **9** | 3 per act, each with a phase II intent cycle at half health |
| Rooms | **51** | 3 acts x 17-node branching map |
| Events | 36 | two real choices each, effects applied from data |

The title screen, map counts plate, boss panel and this README all carry the
same numbers.

## Playing

- Mouse: click cards, pits, foes, map nodes. Keyboard: `1-5` select,
  `Enter` play, `B` bury, `Q/W/E` exhume pits, `Space` end turn,
  `Tab` switch target, `M` mute.
- Draft 1-of-3 after every fight (or skip for +20 gold; elite/boss spoils
guarantee a RARE), shop, rest (heal or upgrade),
  events, treasure, elites and bosses drop charms.
- Seeded runs: the seed is shown on the map and title screens; the same seed
  deals the same desert. Runs save to localStorage and resume from the title.
- Sound is synthesized live with WebAudio — wind bed, plucked motif, and an
  exhume chime that rises in pitch with depth. No audio files.

## Structure

Static files, no build step, no network. `game/index.html` plus 14 ES
modules under `game/js/`, one job each:

- `rng.js` seeded RNG + save slots · `cards-data.js` the 240 cards ·
  `foes-data.js` 48 foes + 9 bosses + intents · `charms-data.js` 72 charms ·
  `events-data.js` 36 events · `state.js` run + 51-room map ·
  `combat.js` bury/exhume engine · `audio.js` WebAudio synth ·
  `art.js` backdrop/hero/card faces · `foes-art.js` eleven body plans ·
  `icons.js` icon set · `render-combat.js` combat stage ·
  `render-screens.js` title/map/draft/shop/rest/event/summary ·
  `main.js` loop, input, routing.

`main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library. Screenshots are real renders captured during an automated
honest playthrough (mouse clicks only, the seed the game offers).

## License

MIT — see `LICENSE`. Original idea, art, names and sounds.
