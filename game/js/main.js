// Ember & Tide — duel state, clash resolution, rendering and input.
// One clash per round: read the Warden's tell, commit a card, both flip,
// suit counter adds +3, the power difference becomes damage, then
// abilities (mend / ward / burn / draw / pierce) resolve.
import { SUITS, buildDeck, clashPower, advantageText } from "./cards.js";
import { chooseWardenCard, wardenTell } from "./ai.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const MAX_LIFE = 20;

const state = {
  phase: "title", // title | pick | clash | over
  round: 1, selected: null, lastPlayerSuit: null, foePlanned: null,
  scoreYou: 0, scoreFoe: 0,
  player: null, foe: null,
};

function newDuelist() {
  return { life: MAX_LIFE, energy: 3, deck: buildDeck(), hand: [], ward: 0 };
}
function draw(who, n) {
  for (let i = 0; i < n && who.deck.length && who.hand.length < 6; i++) {
    who.hand.push(who.deck.pop());
  }
}

function startGame() {
  state.player = newDuelist();
  state.foe = newDuelist();
  state.round = 1; state.scoreYou = 0; state.scoreFoe = 0;
  state.selected = null; state.lastPlayerSuit = null; state.phase = "pick";
  draw(state.player, 5); draw(state.foe, 5);
  planWarden();
  $("overlay").classList.add("hidden");
  setLog("Round 1 — the Warden's tell glows above. Counter its suit!");
  setResult("");
  render();
  sfx.deal();
}

function planWarden() {
  state.foePlanned = chooseWardenCard(state);
}

function cardEl(card, opts = {}) {
  const el = document.createElement("div");
  el.className = "card" + (opts.cls ? " " + opts.cls : "");
  el.style.setProperty("--suit", SUITS[card.suit].color);
  el.innerHTML =
    `<div class="cost" title="energy cost">${card.cost}</div>` +
    (opts.key ? `<div class="key">${opts.key}</div>` : "") +
    `<div class="suit-glyph">${SUITS[card.suit].glyph}</div>` +
    `<div class="card-name">${card.name}</div>` +
    `<div class="card-suit">${SUITS[card.suit].name}</div>` +
    `<div class="card-text">${card.text}</div>` +
    `<div class="power" title="power">${card.power}</div>`;
  return el;
}

function pips(el, energy) {
  el.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const p = document.createElement("span");
    p.className = "pip" + (i < energy ? " on" : "");
    el.appendChild(p);
  }
}

function render() {
  const P = state.player, F = state.foe;
  if (!P) return;
  $("you-life").textContent = Math.max(0, P.life);
  $("foe-life").textContent = Math.max(0, F.life);
  $("you-deck").textContent = P.deck.length;
  $("foe-deck").textContent = F.deck.length;
  pips($("you-energy"), P.energy);
  pips($("foe-energy"), F.energy);
  $("round-label").textContent = "ROUND " + state.round;
  $("score-you").textContent = state.scoreYou;
  $("score-foe").textContent = state.scoreFoe;

  const tell = wardenTell(state);
  const tg = $("tell-glyph");
  if (tell && state.phase === "pick") {
    tg.textContent = SUITS[tell].glyph + " " + SUITS[tell].name;
    tg.style.color = SUITS[tell].color;
  } else { tg.textContent = "—"; tg.style.color = ""; }

  const fh = $("foe-hand"); fh.innerHTML = "";
  F.hand.forEach(() => {
    const b = document.createElement("div");
    b.className = "card back"; b.innerHTML = "<span>◆</span>";
    fh.appendChild(b);
  });

  const yh = $("you-hand"); yh.innerHTML = "";
  P.hand.forEach((card, i) => {
    const el = cardEl(card, { key: i + 1 });
    if (card.cost > P.energy) el.classList.add("unaffordable");
    if (state.selected === card) el.classList.add("selected");
    el.title = `${card.name} — ${SUITS[card.suit].name}, cost ${card.cost}, power ${card.power}. ${card.text}`;
    el.addEventListener("click", () => pick(card));
    yh.appendChild(el);
  });
}

function setLog(t) { $("log").textContent = t; }
function setResult(t) { $("clash-result").innerHTML = t; }

function pick(card) {
  if (state.phase !== "pick") return;
  if (card.cost > state.player.energy) {
    setLog(`${card.name} costs ${card.cost} energy — you have ${state.player.energy}. Pick a cheaper card.`);
    return;
  }
  if (state.selected === card) { clash(); return; } // second click commits
  state.selected = card;
  sfx.select();
  const tell = wardenTell(state);
  const counter = tell && SUITS[card.suit].beats === tell;
  setLog(counter
    ? `${card.name} counters the ${SUITS[tell].name} tell (+3). Click again or press Enter to clash!`
    : `${card.name} selected. Click again or press Enter to clash.`);
  render();
}

function applyAbility(card, owner, rival, notes) {
  const a = card.ability;
  if (a === "draw") { draw(owner, 1); notes.push("draws a card"); }
  if (a === "mend") { owner.life = Math.min(MAX_LIFE, owner.life + 2); notes.push("mends 2"); sfx.heal(); }
  if (a === "mend4") { owner.life = Math.min(MAX_LIFE, owner.life + 4); notes.push("mends 4"); sfx.heal(); }
  if (a === "ward") { owner.ward += 3; notes.push("wards 3"); }
  if (a === "burn") { damage(rival, 2, notes, "burns for 2"); }
}
function damage(who, amount, notes, label) {
  const blocked = Math.min(who.ward, amount);
  who.ward -= blocked;
  who.life -= amount - blocked;
  if (label) notes.push(blocked ? `${label} (${blocked} warded)` : label);
}

function clash() {
  const P = state.player, F = state.foe, mine = state.selected;
  if (!mine || state.phase !== "pick") return;
  const theirs = state.foePlanned || chooseWardenCard(state);
  if (!theirs) { endGame(true, "The Warden has no card it can afford."); return; }
  state.phase = "clash";
  P.energy -= mine.cost; F.energy -= theirs.cost;
  P.hand = P.hand.filter((c) => c !== mine);
  F.hand = F.hand.filter((c) => c !== theirs);
  state.lastPlayerSuit = mine.suit;
  state.selected = null;

  const ys = $("you-slot"), fs = $("foe-slot");
  ys.innerHTML = ""; fs.innerHTML = "";
  fs.appendChild(cardEl(theirs)); sfx.flip();
  setTimeout(() => { ys.appendChild(cardEl(mine)); sfx.flip(); }, 260);
  render();

  setTimeout(() => {
    const myPow = clashPower(mine, theirs);
    const foePow = clashPower(theirs, mine);
    const notes = [];
    applyAbility(mine, P, F, notes);
    applyAbility(theirs, F, P, notes);
    let headline;
    if (myPow > foePow) {
      let dmg = myPow - foePow + (mine.ability === "pierce" ? 2 : 0);
      damage(F, dmg, notes, null);
      state.scoreYou++;
      headline = `You win the clash ${myPow}–${foePow}: <b>${dmg} damage</b> to the Warden!`;
      sfx.clash(); $("foe-bar").classList.add("shake");
    } else if (foePow > myPow) {
      let dmg = foePow - myPow + (theirs.ability === "pierce" ? 2 : 0);
      damage(P, dmg, notes, null);
      state.scoreFoe++;
      headline = `The Warden wins ${foePow}–${myPow}: you take <b>${dmg} damage</b>.`;
      sfx.hurt(); $("you-bar").classList.add("shake");
    } else {
      headline = `Dead even at ${myPow} — both cards shatter, no damage.`;
      sfx.clash();
    }
    const adv = [advantageText(mine, theirs) && `you: ${advantageText(mine, theirs)}`,
                 advantageText(theirs, mine) && `Warden: ${advantageText(theirs, mine)}`]
      .filter(Boolean).join(" · ");
    setResult(headline);
    setLog(`${mine.name} vs ${theirs.name}${adv ? " (" + adv + ")" : ""}` +
           (notes.length ? " — " + notes.join(", ") + "." : "."));
    render();
    setTimeout(() => { $("foe-bar").classList.remove("shake"); $("you-bar").classList.remove("shake"); }, 450);

    if (F.life <= 0 || P.life <= 0) {
      setTimeout(() => endGame(F.life <= 0 && P.life > 0,
        F.life <= 0 && P.life <= 0 ? "Both duelists fall together — the Warden keeps the gate."
        : F.life <= 0 ? "The Warden's last card burns away." : "Your last card fades to ash."), 1100);
      return;
    }
    setTimeout(nextRound, 1500);
  }, 750);
}

function nextRound() {
  const P = state.player, F = state.foe;
  state.round++;
  // Energy refills and grows: 3, then 4 from round 3, 5 from round 6.
  const cap = state.round >= 6 ? 5 : state.round >= 3 ? 4 : 3;
  P.energy = cap; F.energy = cap;
  draw(P, 1); draw(F, 1);
  if (!P.hand.some((c) => c.cost <= P.energy) && !P.deck.length) {
    endGame(false, "Your deck is spent and your hand cannot be played."); return;
  }
  if (!F.hand.some((c) => c.cost <= F.energy) && !F.deck.length) {
    endGame(true, "The Warden's deck is spent."); return;
  }
  state.phase = "pick";
  planWarden();
  setLog(`Round ${state.round} — energy ${cap}. Read the tell and commit.`);
  render();
}

function endGame(won, why) {
  state.phase = "over";
  if (won) sfx.win(); else sfx.lose();
  $("ov-glyphs").textContent = won ? "◆ ▲ ◆" : "≈ ❧ ≈";
  $("ov-title").textContent = won ? "Victory!" : "Defeat";
  $("ov-text").innerHTML =
    `${why}<br><br>Final life — you <b>${Math.max(0, state.player.life)}</b>, ` +
    `the Warden <b>${Math.max(0, state.foe.life)}</b> · clashes won ` +
    `<b>${state.scoreYou}–${state.scoreFoe}</b> in ${state.round} rounds.`;
  $("ov-button").textContent = "Duel again";
  $("overlay").classList.remove("hidden");
  render();
}

// ---- input -------------------------------------------------------------
$("ov-button").addEventListener("click", startGame);
document.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") { startGame(); return; }
  if (state.phase === "title" || state.phase === "over") {
    if (e.key === "Enter" || e.key === " ") startGame();
    return;
  }
  if (e.key === "Enter" && state.selected) { clash(); return; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= state.player.hand.length) pick(state.player.hand[n - 1]);
});

// ---- screenshot staging (?shot=table|win|loss) -------------------------
// Deterministic table states so the maker's screenshots show real renders
// of the title, a mid-duel table, and both endings.
function stage(shot) {
  startGame();
  const byName = (deck, name) => deck.find((c) => c.name === name);
  if (shot === "table") {
    state.round = 4; state.scoreYou = 2; state.scoreFoe = 1;
    state.player.life = 14; state.foe.life = 11;
    state.player.energy = 2; state.foe.energy = 2;
    state.player.hand = ["Ember Knight", "Tide Sprite", "Ancient Oak", "Comet Herald", "Thorn Archer"]
      .map((n) => byName(state.player.deck, n));
    state.foe.hand = state.foe.deck.slice(0, 5);
    const theirs = byName(state.foe.deck, "Bramble Guard");
    const mine = byName(state.player.deck, "Pyre Giant");
    $("foe-slot").appendChild(cardEl(theirs));
    $("you-slot").appendChild(cardEl(mine));
    state.foePlanned = byName(state.foe.deck, "Wave Rider");
    state.selected = state.player.hand[0];
    setResult("You win the clash 11–5: <b>6 damage</b> to the Warden!");
    setLog("Pyre Giant counters the Thorn tell (+3) — Ember Knight is ready for the next clash.");
    render();
  }
  if (shot === "win" || shot === "loss") {
    state.round = 9; state.scoreYou = shot === "win" ? 6 : 3; state.scoreFoe = shot === "win" ? 3 : 6;
    state.player.life = shot === "win" ? 8 : 0;
    state.foe.life = shot === "win" ? 0 : 9;
    const mine = byName(state.player.deck, "Nova Dragon");
    const theirs = byName(state.foe.deck, "Leviathan");
    $("foe-slot").appendChild(cardEl(theirs));
    $("you-slot").appendChild(cardEl(mine));
    render();
    endGame(shot === "win", shot === "win"
      ? "Nova Dragon's wild starlight shatters the Leviathan — the Warden bows."
      : "The Leviathan drags your last card under the tide.");
  }
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot && shot !== "title") stage(shot);
else {
  // Title screen over a dealt table, so the cover shows the game behind it.
  state.player = newDuelist(); state.foe = newDuelist();
  draw(state.player, 5); draw(state.foe, 5);
  planWarden();
  $("you-slot").innerHTML = '<div class="empty-note">your card lands here</div>';
  $("foe-slot").innerHTML = '<div class="empty-note">the Warden answers</div>';
  render();
}
