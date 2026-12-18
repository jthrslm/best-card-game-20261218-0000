// Ember & Tide — card definitions, suits and the counter cycle.
// Four suits, each with its own colour and shape so a card reads at a glance:
// Ember (orange triangle) beats Thorn, Thorn (green leaf) beats Tide,
// Tide (blue wave) beats Ember, and Star (gold diamond) is wild.

export const SUITS = {
  ember: { name: "Ember", glyph: "▲", color: "#ff7a3c", beats: "thorn" },
  thorn: { name: "Thorn", glyph: "❧", color: "#5fd068", beats: "tide" },
  tide:  { name: "Tide",  glyph: "≈", color: "#3ca9ff", beats: "ember" },
  star:  { name: "Star",  glyph: "◆", color: "#ffd23c", beats: null },
};

// name, suit, cost (energy), power, ability text, ability id
const RAW = [
  ["Cinder Imp",      "ember", 1, 3, "Surge: draw a card",        "draw"],
  ["Ember Knight",    "ember", 2, 5, "Pierce: +2 clash damage",   "pierce"],
  ["Pyre Giant",      "ember", 3, 8, "Burn: 2 damage at once",    "burn"],
  ["Spark Sprite",    "ember", 1, 2, "Surge: draw a card",        "draw"],
  ["Magma Hound",     "ember", 2, 6, "—",                          "none"],
  ["Thorn Sprite",    "thorn", 1, 3, "Mend: heal 2 life",         "mend"],
  ["Bramble Guard",   "thorn", 2, 5, "Ward: block 3 damage",      "ward"],
  ["Ancient Oak",     "thorn", 3, 8, "Mend: heal 4 life",         "mend4"],
  ["Vine Dancer",     "thorn", 1, 2, "Ward: block 3 damage",      "ward"],
  ["Thorn Archer",    "thorn", 2, 6, "Pierce: +2 clash damage",   "pierce"],
  ["Tide Sprite",     "tide",  1, 3, "Surge: draw a card",        "draw"],
  ["Wave Rider",      "tide",  2, 5, "Mend: heal 2 life",         "mend"],
  ["Leviathan",       "tide",  3, 9, "—",                          "none"],
  ["Mist Wisp",       "tide",  1, 2, "Ward: block 3 damage",      "ward"],
  ["Storm Caller",    "tide",  2, 6, "Burn: 2 damage at once",    "burn"],
  ["Star Pupil",      "star",  1, 3, "Wild suit: +1 power",       "wild"],
  ["Comet Herald",    "star",  2, 6, "Wild suit: +1 power",       "wild"],
  ["Nova Dragon",     "star",  3, 9, "Wild suit: +1 power",       "wild"],
  ["Moon Cat",        "star",  1, 2, "Surge: draw a card",        "draw"],
  ["Eclipse Sage",    "star",  2, 5, "Mend: heal 2 life",         "mend"],
];

let uid = 0;
export function buildDeck() {
  // Two copies of every design: a 40-card deck for each duelist.
  const deck = [];
  for (let copy = 0; copy < 2; copy++) {
    for (const [name, suit, cost, power, text, ability] of RAW) {
      deck.push({ id: ++uid, name, suit, cost, power, text, ability });
    }
  }
  return shuffle(deck);
}

export function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Effective clash power: suit advantage is worth +3, Star is always +1.
export function clashPower(card, foeCard) {
  let p = card.power;
  if (card.suit === "star") p += 1;
  else if (SUITS[card.suit].beats === foeCard.suit) p += 3;
  return p;
}

export function advantageText(card, foeCard) {
  if (card.suit === "star") return "wild +1";
  if (SUITS[card.suit].beats === foeCard.suit) return "counter +3";
  return "";
}
