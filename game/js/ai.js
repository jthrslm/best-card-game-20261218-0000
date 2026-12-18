// The Warden — the opponent. Its intent is readable on purpose:
// the suit it plans to lead with is shown as a "tell" before you commit,
// so every hand is a decision about countering, saving, or bluffing value.
import { clashPower } from "./cards.js";

// Pick the Warden's card for this clash. It values raw power, counters the
// suit you led with last clash, heals when hurt, and holds its 3-cost
// giants back while it is comfortably ahead on life.
export function chooseWardenCard(state) {
  const hand = state.foe.hand.filter((c) => c.cost <= state.foe.energy);
  if (!hand.length) return null;
  const scored = hand.map((card) => {
    let s = card.power * 2 - card.cost;
    if (state.lastPlayerSuit && card.suit !== "star") {
      // counter last suit the player showed
      const beats = { ember: "thorn", thorn: "tide", tide: "ember" };
      if (beats[card.suit] === state.lastPlayerSuit) s += 4;
    }
    if (card.suit === "star") s += 1.5;
    if ((card.ability === "mend" || card.ability === "mend4") && state.foe.life <= 10) s += 5;
    if (card.ability === "burn") s += 2;
    if (card.ability === "draw") s += 1.5;
    if (card.cost === 3 && state.foe.life > state.player.life + 6 && state.round < 4) s -= 6;
    s += Math.random() * 2.2; // a little unpredictability
    return { card, s };
  });
  scored.sort((a, b) => b.s - a.s);
  return scored[0].card;
}

// The tell: the suit of the card the Warden currently plans to play.
// It re-plans after each clash, so the tell is honest for this clash.
export function wardenTell(state) {
  return state.foePlanned ? state.foePlanned.suit : null;
}

export { clashPower };
