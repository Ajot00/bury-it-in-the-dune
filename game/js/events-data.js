// events-data.js — 36 desert events, each a short scene with two real
// choices. Effects are data ({gold, hp, maxHp, card, charm, duplicate,
// upgrade, remove, heat...}) applied by the engine in state.js, so the text
// and the outcome always reconcile. The mirage events duplicate a deck card.

export const EVENTS = [
  { title: 'The Mirage Well', body: 'Water shimmers where no water is. Your reflection holds a card you own, offering it back doubled.',
    choices: [
      { label: 'Take the doubled card', effect: { duplicate: true }, note: 'Duplicate a random deck card.' },
      { label: 'Drink deep instead', effect: { hp: 12 }, note: 'Heal 12.' },
    ] },
  { title: 'Buried Shrine', body: 'A shrine roof pokes from the dune. Something glints in the dark below.',
    choices: [
      { label: 'Dig with bare hands', effect: { hp: -6, gold: 70 }, note: 'Lose 6 HP, gain 70 gold.' },
      { label: 'Leave an offering', effect: { gold: -30, charm: true }, note: 'Pay 30 gold, gain a charm.' },
    ] },
  { title: 'Nomad Caravan', body: 'Bells, dust, and a trader who prices everything by weight of stories.',
    choices: [
      { label: 'Trade a story', effect: { card: true }, note: 'Gain a random card.' },
      { label: 'Trade supplies', effect: { gold: 45 }, note: 'Gain 45 gold.' },
    ] },
  { title: 'Glass Storm', body: 'The wind turns to knives of fused sand. Shelter is a hollow dune away.',
    choices: [
      { label: 'Run for shelter', effect: { hp: -8, upgrade: true }, note: 'Lose 8 HP, upgrade a card.' },
      { label: 'Bury yourself and wait', effect: { hp: 6 }, note: 'Heal 6. The sand keeps you.' },
    ] },
  { title: 'The Exhumer', body: 'An old woman digs where nothing is buried. "Yours will come up gilded," she says.',
    choices: [
      { label: 'Let her bless the deck', effect: { upgrade: true }, note: 'Upgrade a random card.' },
      { label: 'Ask what she digs for', effect: { gold: 35, hp: 5 }, note: 'Gain 35 gold, heal 5.' },
    ] },
  { title: 'Salt Flats', body: 'White to the horizon. Your shadow is the only landmark, and it points two ways.',
    choices: [
      { label: 'Follow the long shadow', effect: { maxHp: 5 }, note: 'Gain 5 max HP.' },
      { label: 'Follow the short shadow', effect: { card: true, hp: -4 }, note: 'Gain a card, lose 4 HP.' },
    ] },
  { title: 'Dead Oasis', body: 'Palm skeletons ring a black pool. Something drank here last, and recently.',
    choices: [
      { label: 'Search the banks', effect: { gold: 55 }, note: 'Gain 55 gold.' },
      { label: 'Drink anyway', effect: { hp: -10, maxHp: 8 }, note: 'Lose 10 HP, gain 8 max HP.' },
    ] },
  { title: 'The Cartographer', body: 'She maps dunes that move nightly and charges by the correction.',
    choices: [
      { label: 'Buy a correction', effect: { gold: -40, remove: true }, note: 'Pay 40 gold, remove a card.' },
      { label: 'Sell her a landmark', effect: { gold: 40 }, note: 'Gain 40 gold.' },
    ] },
  { title: 'Singing Dune', body: 'The dune hums a note that makes your teeth ache and your cards warm.',
    choices: [
      { label: 'Hum along', effect: { upgrade: true, hp: -5 }, note: 'Upgrade a card, lose 5 HP.' },
      { label: 'Cover your ears', effect: { hp: 8 }, note: 'Heal 8.' },
    ] },
  { title: 'Mirage Twin', body: 'You meet yourself, sunburnt and smiling, holding your best card out to you.',
    choices: [
      { label: 'Take your own card', effect: { duplicate: true }, note: 'Duplicate a random deck card.' },
      { label: 'Walk through yourself', effect: { maxHp: 4, hp: 4 }, note: 'Gain 4 max HP, heal 4.' },
    ] },
  { title: 'Scorpion Nest', body: 'A thousand tails curl in the shade of a ribcage the size of a tent.',
    choices: [
      { label: 'Harvest the venom', effect: { card: true, hp: -7 }, note: 'Gain a card, lose 7 HP.' },
      { label: 'Circle wide', effect: { gold: 25 }, note: 'Gain 25 gold from a dropped pack.' },
    ] },
  { title: 'The Toll Bridge', body: 'A bridge over nothing, guarded by a jackal in a toll-keeper hat.',
    choices: [
      { label: 'Pay the toll', effect: { gold: -35, hp: 10 }, note: 'Pay 35 gold, heal 10.' },
      { label: 'Jump the nothing', effect: { hp: -9, gold: 60 }, note: 'Lose 9 HP, gain 60 gold.' },
    ] },
  { title: 'Forgotten Camp', body: 'Cold fire, warm bedroll, a deck of cards fanned face-down in the sand.',
    choices: [
      { label: 'Take a card', effect: { card: true }, note: 'Gain a random card.' },
      { label: 'Sleep in the bedroll', effect: { hp: 14 }, note: 'Heal 14.' },
    ] },
  { title: 'The Gilder', body: 'He paints gold leaf on dead things. "Depth is just patience," he says.',
    choices: [
      { label: 'Gild a card', effect: { gold: -50, upgrade: true }, note: 'Pay 50 gold, upgrade a card.' },
      { label: 'Watch and learn', effect: { charm: true, gold: -20 }, note: 'Pay 20 gold, gain a charm.' },
    ] },
  { title: 'Heat Mirage', body: 'A city of towers, close enough to hear bells. The bells sound like yours.',
    choices: [
      { label: 'Enter the city', effect: { duplicate: true, hp: -6 }, note: 'Duplicate a card, lose 6 HP.' },
      { label: 'Turn away', effect: { hp: 9 }, note: 'Heal 9.' },
    ] },
  { title: 'Bone Orchard', body: 'Ribs planted in rows, each hung with a small brass bell.',
    choices: [
      { label: 'Ring a bell', effect: { charm: true }, note: 'Gain a charm.' },
      { label: 'Take the brass', effect: { gold: 65, hp: -5 }, note: 'Gain 65 gold, lose 5 HP.' },
    ] },
  { title: 'The Deep Pit', body: 'Someone dug here for years. The ladder still holds. The bottom glints.',
    choices: [
      { label: 'Climb down', effect: { gold: 90, hp: -12 }, note: 'Gain 90 gold, lose 12 HP.' },
      { label: 'Shout down', effect: { card: true }, note: 'Something throws a card up.' },
    ] },
  { title: 'Wandering Shrine', body: 'It walks on stilts and stops for no one, but its shadow is cool.',
    choices: [
      { label: 'Walk in its shadow', effect: { hp: 12 }, note: 'Heal 12.' },
      { label: 'Climb aboard', effect: { maxHp: 6, hp: -6 }, note: 'Gain 6 max HP, lose 6 HP.' },
    ] },
  { title: 'Djinn Bargain', body: '"One wish," says the smoke. "Small print applies. The print is also smoke."',
    choices: [
      { label: 'Wish for wealth', effect: { gold: 100, maxHp: -4 }, note: 'Gain 100 gold, lose 4 max HP.' },
      { label: 'Wish for strength', effect: { upgrade: true, upgrade2: true }, note: 'Upgrade two cards.' },
    ] },
  { title: 'The Last Well', body: 'The bucket comes up full of clear water and one brass key.',
    choices: [
      { label: 'Drink', effect: { hp: 16 }, note: 'Heal 16.' },
      { label: 'Take the key', effect: { charm: true, hp: -4 }, note: 'Gain a charm, lose 4 HP.' },
    ] },
  { title: 'Sandfall', body: 'A dune collapses in slow motion, burying the path and something shiny.',
    choices: [
      { label: 'Dig for the shiny thing', effect: { gold: 50, hp: -6 }, note: 'Gain 50 gold, lose 6 HP.' },
      { label: 'Let it stay buried', effect: { upgrade: true }, note: 'Patience upgrades a card.' },
    ] },
  { title: 'The Beekeeper', body: 'Hives in the cliff shade, honey the colour of late afternoon.',
    choices: [
      { label: 'Buy honey', effect: { gold: -25, hp: 18 }, note: 'Pay 25 gold, heal 18.' },
      { label: 'Steal honey', effect: { hp: 10, gold: 30 }, note: 'Heal 10, gain 30 gold. Bees permitting.' },
    ] },
  { title: 'Oracle of Salt', body: 'She reads the cracks in a salt pan and frowns at your future.',
    choices: [
      { label: 'Hear the prophecy', effect: { remove: true, hp: 6 }, note: 'Remove a card, heal 6.' },
      { label: 'Refuse the future', effect: { maxHp: 5 }, note: 'Gain 5 max HP.' },
    ] },
  { title: 'Mirage Market', body: 'Stalls of impossible goods. The prices are real. The goods, mostly.',
    choices: [
      { label: 'Buy the impossible', effect: { gold: -60, card: true, upgrade: true }, note: 'Pay 60 gold, gain and upgrade a card.' },
      { label: 'Sell the impossible', effect: { gold: 70, remove: true }, note: 'Gain 70 gold, remove a card.' },
    ] },
  { title: 'The Burial Ground', body: 'Markers without names. One marker has your handwriting on it.',
    choices: [
      { label: 'Dig at your marker', effect: { duplicate: true }, note: 'Duplicate a random deck card.' },
      { label: 'Add a marker for luck', effect: { charm: true, gold: -15 }, note: 'Pay 15 gold, gain a charm.' },
    ] },
  { title: 'Ember Field', body: 'Coals under ash, warm as a held hand. Your cards itch to be buried here.',
    choices: [
      { label: 'Bury a card overnight', effect: { upgrade: true, hp: -4 }, note: 'Upgrade a card, lose 4 HP.' },
      { label: 'Warm your hands', effect: { hp: 10 }, note: 'Heal 10.' },
    ] },
  { title: 'The Toll of Bells', body: 'A gate of hanging bells. Passing silently is the whole test.',
    choices: [
      { label: 'Pass silently', effect: { gold: 45 }, note: 'Gain 45 gold.' },
      { label: 'Ring them all', effect: { card: true, hp: -8 }, note: 'Gain a card, lose 8 HP.' },
    ] },
  { title: 'Glass Garden', body: 'Flowers of fused sand, sharp and perfect, chiming in the wind.',
    choices: [
      { label: 'Pick a flower', effect: { charm: true, hp: -6 }, note: 'Gain a charm, lose 6 HP.' },
      { label: 'Sell the location', effect: { gold: 55 }, note: 'Gain 55 gold.' },
    ] },
  { title: 'The Ferryman', body: 'A boat on dry sand, a ferryman with a pole. "River comes later," he says.',
    choices: [
      { label: 'Pay for later', effect: { gold: -30, maxHp: 7 }, note: 'Pay 30 gold, gain 7 max HP.' },
      { label: 'Pole with him', effect: { hp: 8, gold: 20 }, note: 'Heal 8, gain 20 gold.' },
    ] },
  { title: 'Thirst', body: 'No landmarks. The sun is a hammer and you are the nail it likes.',
    choices: [
      { label: 'Push on', effect: { hp: -10, card: true }, note: 'Lose 10 HP, gain a card.' },
      { label: 'Rest in shade', effect: { hp: 7 }, note: 'Heal 7.' },
    ] },
  { title: 'The Map Seller', body: 'His maps show dunes that have not happened yet. One shows you, reading this.',
    choices: [
      { label: 'Buy tomorrow', effect: { gold: -45, remove: true, upgrade: true }, note: 'Pay 45 gold, remove and upgrade a card.' },
      { label: 'Sell him today', effect: { gold: 50 }, note: 'Gain 50 gold.' },
    ] },
  { title: 'Oasis of Bells', body: 'Real water, real shade, and a rope of bells that rings itself at dusk.',
    choices: [
      { label: 'Stay till dusk', effect: { hp: 20 }, note: 'Heal 20.' },
      { label: 'Fill every skin', effect: { maxHp: 6, hp: 6 }, note: 'Gain 6 max HP, heal 6.' },
    ] },
  { title: 'The Undertaker', body: '"I bury cards for travellers," she says. "They come up better. So do travellers."',
    choices: [
      { label: 'Bury a card with her', effect: { upgrade: true, upgrade2: true, gold: -30 }, note: 'Pay 30 gold, upgrade two cards.' },
      { label: 'Bury your doubts', effect: { hp: 12, gold: 15 }, note: 'Heal 12, gain 15 gold.' },
    ] },
  { title: 'Storm Cellar', body: 'A door in the dune, a cellar of preserved everything, a guest book.',
    choices: [
      { label: 'Eat well', effect: { hp: 15 }, note: 'Heal 15.' },
      { label: 'Read the guest book', effect: { card: true, gold: 20 }, note: 'Gain a card and 20 gold.' },
    ] },
  { title: 'The Gilded Door', body: 'A door standing alone in the sand, gold leaf flaking. It is unlocked.',
    choices: [
      { label: 'Open it', effect: { charm: true, hp: -8 }, note: 'Gain a charm, lose 8 HP.' },
      { label: 'Knock politely', effect: { gold: 60 }, note: 'Something slides 60 gold under it.' },
    ] },
  { title: 'Final Mirage', body: 'The whole desert reflects a green country that never was. It is beautiful.',
    choices: [
      { label: 'Walk into it', effect: { duplicate: true, upgrade: true }, note: 'Duplicate and upgrade a card.' },
      { label: 'Memorise it', effect: { maxHp: 8 }, note: 'Gain 8 max HP.' },
    ] },
];
export const EVENT_COUNT = EVENTS.length; // 36

export function rollEvent(rng, seenTitles) {
  const fresh = EVENTS.filter((e) => !seenTitles.includes(e.title));
  return rng.pick(fresh.length ? fresh : EVENTS);
}
