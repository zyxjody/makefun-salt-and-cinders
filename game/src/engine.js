// The run engine: map generation, combat, rewards, shop, rest, events.
// Pure state transitions with an event log the renderer animates from.
// No DOM here, so tests and the auto-player drive the same code.
import { Rng } from './rng.js';
import { CARDS, REWARD_POOL, cardView, makeCard, resetUids } from './cards.js';
import { HEROES, ENEMIES, RELICS, POTIONS, EVENTS } from './world.js';

export const FLOORS = 12; // floors 0..10 rooms, floor 11 the boss

export function newRun(heroId, seed) {
  resetUids();
  const hero = HEROES.find(h => h.id === heroId) || HEROES[0];
  const rng = new Rng(seed);
  const state = {
    seed, rng, hero, screen: 'map',
    hp: hero.hp, maxHp: hero.hp, gold: 80,
    deck: hero.deck.map(id => makeCard(id)),
    relics: [hero.relic], potions: ['tonic'],
    map: generateMap(rng), nodeId: null, floor: -1,
    combat: null, reward: null, shop: null, event: null, rest: null,
    stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    log: [], floaters: [], phoenixUsed: false, over: null,
  };
  say(state, `${hero.name} enters the Drowned Archive. Seed ${seed}.`);
  return state;
}

export function say(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}
function float(state, who, text, kind) {
  state.floaters.push({ who, text, kind, id: state.floaters.length });
}

// ---------- map ----------
export function generateMap(rng) {
  const nodes = [];
  const byFloor = [];
  for (let f = 0; f < FLOORS; f++) {
    const isBoss = f === FLOORS - 1;
    const count = isBoss ? 1 : f === 0 ? 3 : rng.int(2, 3);
    const floorNodes = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (isBoss) type = 'boss';
      else if (f === 0) type = 'battle';
      else if (f === FLOORS - 2) type = i === 0 ? 'rest' : rng.pick(['shop', 'elite', 'rest']);
      else if (f === 4 && i === 0) type = 'shop';
      else if (f === 6 && i === 0) type = 'rest';
      else type = rng.pick(['battle', 'battle', 'battle', 'elite', 'event', 'event', 'shop', 'rest']);
      const node = { id: `n${f}-${i}`, floor: f, col: i, cols: count, type, next: [], done: false };
      nodes.push(node); floorNodes.push(node);
    }
    byFloor.push(floorNodes);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of byFloor[f]) {
      const targets = byFloor[f + 1];
      // connect to the nearest column(s) on the next floor
      const pos = (node.col + 0.5) / node.cols;
      const sorted = [...targets].sort((a, b) =>
        Math.abs((a.col + 0.5) / a.cols - pos) - Math.abs((b.col + 0.5) / b.cols - pos));
      node.next.push(sorted[0].id);
      if (targets.length > 1 && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // make sure every next-floor node is reachable from somewhere
    for (const t of byFloor[f + 1]) {
      if (!byFloor[f].some(n => n.next.includes(t.id))) {
        const pos = (t.col + 0.5) / t.cols;
        const src = [...byFloor[f]].sort((a, b) =>
          Math.abs((a.col + 0.5) / a.cols - pos) - Math.abs((b.col + 0.5) / b.cols - pos))[0];
        src.next.push(t.id);
      }
    }
  }
  return nodes;
}

export function reachableNodes(state) {
  if (state.nodeId === null) return state.map.filter(n => n.floor === 0).map(n => n.id);
  const cur = state.map.find(n => n.id === state.nodeId);
  return cur ? cur.next : [];
}

export function enterNode(state, nodeId) {
  if (!reachableNodes(state).includes(nodeId)) return false;
  const node = state.map.find(n => n.id === nodeId);
  state.nodeId = nodeId;
  state.floor = node.floor;
  node.done = true;
  state.floaters = [];
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(state, node.type);
  } else if (node.type === 'shop') {
    state.shop = makeShop(state);
    state.screen = 'shop';
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'event') {
    state.event = state.rng.pick(EVENTS);
    state.screen = 'event';
  }
  return true;
}

// ---------- combat ----------
function spawnEnemies(state, kind) {
  const rng = state.rng;
  const floor = state.floor;
  let ids;
  if (kind === 'boss') ids = ['archivist'];
  else if (kind === 'elite') ids = [rng.pick(['tideboundAbbess', 'wreckAdmiral'])];
  else {
    const pool = floor <= 2
      ? ['gullWraith', 'inkEel', 'kelpStalker', 'drownedClerk']
      : ['gullWraith', 'inkEel', 'kelpStalker', 'drownedClerk', 'barnacleBrute', 'bellGolem'];
    const n = floor === 0 ? rng.int(1, 2) : rng.int(2, 3);
    ids = Array.from({ length: n }, () => rng.pick(pool));
  }
  const scale = 1 + Math.max(0, floor - 1) * 0.035;
  return ids.map((id, i) => {
    const def = ENEMIES[id];
    const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss || def.elite ? 1 : scale));
    return {
      uid: `e${i}`, defId: id, name: def.name, art: def.art, hue: def.hue,
      flavor: def.flavor, hp, maxHp: hp, block: 0,
      status: { str: 0, weak: 0, vuln: 0, brine: 0, thorns: 0, ritual: 0 },
      moveIndex: rng.int(0, def.moves.length - 1), intent: null,
    };
  });
}

export function startCombat(state, kind) {
  const c = {
    kind, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: state.rng.shuffle(state.deck.map(card => ({ ...card }))),
    hand: [], discard: [], exhaust: [],
    enemies: spawnEnemies(state, kind),
    playerBlock: 0, retainBlock: false,
    status: { str: 0, dex: 0, weak: 0, vuln: 0, thorns: 0, regen: 0 },
    powers: [], cardsThisTurn: 0, cinderTriggered: false, over: false,
  };
  state.combat = c;
  state.screen = 'combat';
  state.stats.combats++;
  if (kind === 'elite') state.stats.elites++;
  // relic openers
  if (hasRelic(state, 'emberLantern')) c.playerBlock += 8;
  if (hasRelic(state, 'glassEelJar')) c.enemies.forEach(e => e.status.brine += 3);
  if (hasRelic(state, 'ironBookmark')) c.status.dex += 1;
  if (hasRelic(state, 'thornCrown')) c.status.thorns += 3;
  if (hasRelic(state, 'deepPocket')) { c.maxEnergy += 1; c.status.weak += 1; }
  say(state, kind === 'boss' ? 'The Drowned Archivist rises from the stacks.'
    : kind === 'elite' ? `Elite: ${c.enemies[0].name}!`
    : `Enemies ahead: ${c.enemies.map(e => e.name).join(', ')}.`);
  beginPlayerTurn(state, true);
}

export function hasRelic(state, id) { return state.relics.includes(id); }

function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) break;
      c.drawPile = state.rng.shuffle(c.discard);
      c.discard = [];
      say(state, 'The discard pile is shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(state, first = false) {
  const c = state.combat;
  c.turn++;
  state.stats.turns++;
  c.cardsThisTurn = 0;
  if (!c.retainBlock) c.playerBlock = 0;
  c.retainBlock = false;
  c.energy = c.maxEnergy + (first && hasRelic(state, 'stormKettle') ? 1 : 0);
  // powers
  for (const p of c.powers) {
    if (p === 'wick') c.status.str += 1;
    if (p === 'lighthouse') c.playerBlock += 5;
    if (p === 'marginalia') {
      const alive = c.enemies.filter(e => e.hp > 0);
      if (alive.length) state.rng.pick(alive).status.brine += 2;
    }
  }
  if (c.status.regen > 0) healPlayer(state, c.status.regen);
  const draw = 5 + (first && hasRelic(state, 'tideLedger') ? 1 : 0)
    + (first && hasRelic(state, 'bottledTide') ? 2 : 0);
  drawCards(state, draw);
  // roll intents
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    const def = ENEMIES[e.defId];
    e.intent = def.moves[e.moveIndex % def.moves.length];
    e.moveIndex++;
  }
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const str = enemy.status.str;
  const weakMult = enemy.status.weak > 0 ? 0.75 : 1;
  if (m.intent === 'attack') return `⚔ ${Math.floor((m.v + str) * weakMult)}`;
  if (m.intent === 'attackMulti') return `⚔ ${Math.floor((m.v + str) * weakMult)}×${m.hits}`;
  if (m.intent === 'block') return `🛡 ${m.v}`;
  if (m.intent === 'buff') return m.status === 'ritual' ? '✦ Ritual' : `💪 +${m.v} Str`;
  if (m.intent === 'debuff') return m.status === 'weak' ? `🌀 Weak ${m.v}` : `◎ Vuln ${m.v}`;
  return '?';
}

function damageEnemy(state, enemy, raw, source = 'card') {
  const c = state.combat;
  if (enemy.hp <= 0) return 0;
  let dmg = raw;
  if (source === 'card') {
    dmg += c.status.str;
    if (c.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  state.stats.damageDealt += dealt;
  float(state, enemy.uid, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'dmg' : 'block');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    say(state, `${enemy.name} dissolves into salt and ink.`);
    float(state, enemy.uid, '☠', 'dmg');
  }
  return dealt;
}

function damagePlayer(state, raw, attacker = null) {
  const c = state.combat;
  let dmg = Math.max(0, raw);
  if (c.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked;
  const dealt = dmg - blocked;
  if (dealt > 0) {
    state.hp -= dealt;
    float(state, 'player', `-${dealt}`, 'hurt');
    if (hasRelic(state, 'cinderHeart') && !c.cinderTriggered) {
      c.cinderTriggered = true;
      c.status.str += 2;
      say(state, 'The Cinder Heart flares: +2 Strength.');
    }
    if (attacker && c.status.thorns > 0 && attacker.hp > 0) {
      damageEnemy(state, attacker, c.status.thorns, 'thorns');
    }
  } else if (dmg > 0) {
    float(state, 'player', 'Blocked', 'block');
  }
  if (state.hp <= 0) {
    if (hasRelic(state, 'phoenixQuill') && !state.phoenixUsed) {
      state.phoenixUsed = true;
      state.hp = 12;
      say(state, 'The Phoenix Quill rewrites your ending: survive at 12 HP!');
      float(state, 'player', 'Reborn!', 'heal');
    } else {
      state.hp = 0;
      endRun(state, false);
    }
  }
  return dealt;
}

export function healPlayer(state, v) {
  const before = state.hp;
  state.hp = Math.min(state.maxHp, state.hp + v);
  if (state.hp > before) float(state, 'player', `+${state.hp - before}`, 'heal');
}

export function canPlay(state, inst) {
  const c = state.combat;
  if (!c || c.over || state.over) return false;
  return cardView(inst).cost <= c.energy;
}

export function playCard(state, uid, targetUid = null) {
  const c = state.combat;
  if (!c || c.over) return false;
  const idx = c.hand.findIndex(card => card.uid === uid);
  if (idx < 0) return false;
  const inst = c.hand[idx];
  const view = cardView(inst);
  if (view.cost > c.energy) return false;
  const alive = c.enemies.filter(e => e.hp > 0);
  let target = alive.find(e => e.uid === targetUid) || null;
  if (view.target === 'enemy' && !target) {
    if (alive.length === 1) target = alive[0];
    else return false; // needs a chosen target
  }
  c.energy -= view.cost;
  c.hand.splice(idx, 1);
  c.cardsThisTurn++;
  state.stats.cardsPlayed++;
  say(state, `Played ${view.name}.`);
  for (const op of view.ops) applyOp(state, op, target, inst);
  if (view.type === 'Power' || view.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  if (c.powers.includes('slackWater') && c.cardsThisTurn % 3 === 0) drawCards(state, 1);
  checkCombatEnd(state);
  return true;
}

function applyOp(state, op, target, inst) {
  const c = state.combat;
  const alive = () => c.enemies.filter(e => e.hp > 0);
  switch (op.k) {
    case 'dmg': for (let i = 0; i < (op.hits || 1); i++) if (target) damageEnemy(state, target, op.v); break;
    case 'dmgAll': for (const e of alive()) damageEnemy(state, e, op.v); break;
    case 'dmgBlock': if (target) damageEnemy(state, target, c.playerBlock, 'block'); break;
    case 'dmgBrine': if (target) damageEnemy(state, target, op.v + op.per * target.status.brine); break;
    case 'block': c.playerBlock += op.v + c.status.dex; float(state, 'player', `🛡 +${op.v + c.status.dex}`, 'block'); break;
    case 'draw': drawCards(state, op.v); break;
    case 'energy': c.energy += op.v; float(state, 'player', `⚡ +${op.v}`, 'energy'); break;
    case 'brine': if (target) { target.status.brine += op.v; float(state, target.uid, `Brine +${op.v}`, 'brine'); } break;
    case 'brineAll': for (const e of alive()) { e.status.brine += op.v; float(state, e.uid, `Brine +${op.v}`, 'brine'); } break;
    case 'doubleBrine': if (target) target.status.brine *= 2; break;
    case 'vuln': if (target) target.status.vuln += op.v; break;
    case 'weak': if (target) target.status.weak += op.v; break;
    case 'str': c.status.str += op.v; float(state, 'player', `💪 +${op.v}`, 'buff'); break;
    case 'dex': c.status.dex += op.v; float(state, 'player', `Dex +${op.v}`, 'buff'); break;
    case 'thorns': c.status.thorns += op.v; break;
    case 'heal': healPlayer(state, op.v); break;
    case 'selfDmg': state.hp = Math.max(1, state.hp - op.v); float(state, 'player', `-${op.v}`, 'hurt'); break;
    case 'gold': gainGold(state, op.v); break;
    case 'retainBlock': c.retainBlock = true; break;
    case 'power': c.powers.push(op.v); say(state, `Power in play: ${cardView(inst).name}.`); break;
    case 'exhaustHand': c.exhaust.push(...c.hand); c.hand = []; break;
    case 'copyDraw': {
      if (c.hand.length) {
        const src = state.rng.pick(c.hand);
        c.hand.push({ ...src, uid: `copy${state.stats.cardsPlayed}-${c.hand.length}`, costOverride: 0 });
      } else drawCards(state, 1);
      break;
    }
  }
}

export function usePotion(state, index, targetUid = null) {
  const c = state.combat;
  if (!c || c.over || index >= state.potions.length) return false;
  const id = state.potions[index];
  state.potions.splice(index, 1);
  say(state, `Used ${POTIONS[id].name}.`);
  if (id === 'tonic') healPlayer(state, 18);
  if (id === 'surge') c.energy += 2;
  if (id === 'aegis') c.playerBlock += 14;
  if (id === 'might') c.status.str += 2;
  if (id === 'venom') c.enemies.filter(e => e.hp > 0).forEach(e => e.status.brine += 9);
  checkCombatEnd(state);
  return true;
}

export function endTurn(state) {
  const c = state.combat;
  if (!c || c.over || state.over) return;
  c.discard.push(...c.hand.map(card => { const { costOverride, ...rest } = card; return rest; }));
  c.hand = [];
  // brine ticks on enemies at the end of the player turn
  for (const e of c.enemies) {
    if (e.hp > 0 && e.status.brine > 0) {
      const tick = e.status.brine;
      e.status.brine = Math.max(0, e.status.brine - 1);
      e.hp -= tick;
      float(state, e.uid, `Brine -${tick}`, 'brine');
      if (e.hp <= 0) { e.hp = 0; say(state, `${e.name} is pickled by brine.`); }
    }
  }
  if (checkCombatEnd(state)) return;
  // enemy turn
  for (const e of c.enemies) {
    if (e.hp <= 0 || state.over) continue;
    e.block = 0;
    const m = e.intent;
    if (!m) continue;
    if (m.intent === 'attack' || m.intent === 'attackMulti') {
      const hits = m.hits || 1;
      for (let i = 0; i < hits; i++) {
        let dmg = m.v + e.status.str;
        if (e.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        say(state, `${e.name} attacks for ${dmg}.`);
        damagePlayer(state, dmg, e);
        if (state.over) return;
      }
    } else if (m.intent === 'block') {
      e.block += m.v;
      say(state, `${e.name} braces behind ${m.v} Block.`);
    } else if (m.intent === 'buff') {
      if (m.status === 'ritual') { e.status.ritual += m.v; say(state, `${e.name} begins a ritual.`); }
      else { e.status.str += m.v; say(state, `${e.name} gains ${m.v} Strength.`); }
    } else if (m.intent === 'debuff') {
      c.status[m.status] += m.v;
      say(state, `${e.name} applies ${m.v} ${m.status === 'weak' ? 'Weak' : 'Vulnerable'} to you.`);
      float(state, 'player', m.status === 'weak' ? 'Weak!' : 'Vulnerable!', 'hurt');
    }
    if (e.status.ritual > 0) e.status.str += e.status.ritual;
    if (checkCombatEnd(state)) return;
  }
  // status decay
  for (const e of c.enemies) {
    if (e.status.weak > 0) e.status.weak--;
    if (e.status.vuln > 0) e.status.vuln--;
  }
  if (c.status.weak > 0) c.status.weak--;
  if (c.status.vuln > 0) c.status.vuln--;
  beginPlayerTurn(state);
}

function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over) return true;
  if (state.over) { c.over = true; return true; }
  if (c.enemies.every(e => e.hp <= 0)) {
    c.over = true;
    winCombat(state);
    return true;
  }
  return false;
}

function gainGold(state, v) {
  state.gold += v;
  if (v > 0) state.stats.goldEarned += v;
}

export function randomRewardCards(state, n) {
  const rng = state.rng;
  const weighted = [];
  for (const id of REWARD_POOL) {
    const r = CARDS[id].rarity;
    const w = r === 'common' ? 6 : r === 'uncommon' ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = new Set();
  let guard = 0;
  while (chosen.size < n && guard++ < 200) chosen.add(rng.pick(weighted));
  return [...chosen].map(id => makeCard(id));
}

function randomRelic(state) {
  const pool = Object.keys(RELICS).filter(id => !state.relics.includes(id));
  return pool.length ? state.rng.pick(pool) : null;
}
function randomPotion(state) { return state.rng.pick(Object.keys(POTIONS)); }

function winCombat(state) {
  const c = state.combat;
  const rng = state.rng;
  if (hasRelic(state, 'saltAmulet')) healPlayer(state, 4);
  if (c.kind === 'boss') {
    gainGold(state, 120);
    endRun(state, true);
    return;
  }
  let gold = c.kind === 'elite' ? rng.int(35, 55) : rng.int(14, 26);
  if (hasRelic(state, 'brassCompass')) gold += 15;
  gainGold(state, gold);
  const reward = {
    gold,
    cards: randomRewardCards(state, hasRelic(state, 'luckyDoubloon') ? 4 : 3),
    relic: c.kind === 'elite' ? randomRelic(state) : null,
    potion: rng.chance(0.35) && state.potions.length < 3 ? randomPotion(state) : null,
    pickedCard: false,
  };
  if (reward.relic) { state.relics.push(reward.relic); say(state, `Relic gained: ${RELICS[reward.relic].name}.`); }
  if (reward.potion) state.potions.push(reward.potion);
  state.reward = reward;
  state.screen = 'reward';
  say(state, `Victory! +${gold} gold. Choose a card for your deck.`);
}

export function pickRewardCard(state, uid) {
  if (!state.reward || state.reward.pickedCard) return false;
  const card = state.reward.cards.find(c => c.uid === uid);
  if (!card) return false;
  state.deck.push({ uid: card.uid, id: card.id, up: card.up });
  state.reward.pickedCard = true;
  say(state, `${CARDS[card.id].name} joins your deck (${state.deck.length} cards).`);
  return true;
}

export function leaveReward(state) {
  state.reward = null;
  state.combat = null;
  state.screen = 'map';
}

// ---------- shop / rest / event ----------
export function makeShop(state) {
  const rng = state.rng;
  const discount = hasRelic(state, 'merchantsScale') ? 0.75 : 1;
  const price = base => Math.round(base * discount);
  return {
    cards: randomRewardCards(state, 4).map(card => ({
      card, price: price(CARDS[card.id].rarity === 'rare' ? 150 : CARDS[card.id].rarity === 'uncommon' ? 85 : 50),
      sold: false,
    })),
    relic: (() => { const id = randomRelic(state); return id ? { id, price: price(160), sold: false } : null; })(),
    potion: { id: randomPotion(state), price: price(45), sold: false },
    removePrice: price(75), removed: false,
    healPrice: price(40), healed: false,
  };
}

export function buyShopCard(state, i) {
  const item = state.shop?.cards[i];
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price; item.sold = true;
  state.deck.push({ ...item.card });
  say(state, `Bought ${CARDS[item.card.id].name}.`);
  return true;
}
export function buyShopRelic(state) {
  const item = state.shop?.relic;
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price; item.sold = true;
  state.relics.push(item.id);
  say(state, `Relic gained: ${RELICS[item.id].name}.`);
  return true;
}
export function buyShopPotion(state) {
  const item = state.shop?.potion;
  if (!item || item.sold || state.gold < item.price || state.potions.length >= 3) return false;
  state.gold -= item.price; item.sold = true;
  state.potions.push(item.id);
  return true;
}
export function shopHeal(state) {
  if (!state.shop || state.shop.healed || state.gold < state.shop.healPrice) return false;
  state.gold -= state.shop.healPrice; state.shop.healed = true;
  healPlayer(state, 20);
  return true;
}
export function removeCardFromDeck(state, uid) {
  const i = state.deck.findIndex(c => c.uid === uid);
  if (i < 0) return false;
  const [gone] = state.deck.splice(i, 1);
  say(state, `${CARDS[gone.id].name} is removed from your deck.`);
  return true;
}
export function upgradeCardInDeck(state, uid) {
  const card = state.deck.find(c => c.uid === uid && !c.up);
  if (!card) return false;
  card.up = true;
  say(state, `${CARDS[card.id].name} upgraded to ${CARDS[card.id].name}+.`);
  return true;
}
export function restHeal(state) {
  healPlayer(state, Math.round(state.maxHp * 0.3));
  state.screen = 'map';
}
export function leaveRoom(state) {
  state.shop = null; state.event = null;
  state.screen = 'map';
}

export function chooseEvent(state, index) {
  const ev = state.event;
  if (!ev) return false;
  const choice = ev.choices[index];
  if (!choice) return false;
  if (choice.needGold && state.gold < choice.needGold) return false;
  const fx = choice.fx;
  const rng = state.rng;
  if (fx.gold) gainGold(state, fx.gold);
  if (fx.heal) healPlayer(state, fx.heal);
  if (fx.hp) { state.hp = Math.max(1, state.hp + fx.hp); }
  if (fx.maxHp) { state.maxHp += fx.maxHp; state.hp = Math.min(state.hp, state.maxHp); }
  if (fx.relic) { const id = randomRelic(state); if (id) { state.relics.push(id); say(state, `Relic gained: ${RELICS[id].name}.`); } }
  if (fx.potion && state.potions.length < 3) state.potions.push(randomPotion(state));
  if (fx.upgradeRandom) {
    const n = fx.upgradeRandom === true ? 1 : fx.upgradeRandom;
    const pool = state.deck.filter(c => !c.up);
    for (const card of rng.sample(pool, Math.min(n, pool.length))) upgradeCardInDeck(state, card.uid);
  }
  if (fx.removeStarter) {
    const starters = state.deck.filter(c => CARDS[c.id].rarity === 'starter');
    if (starters.length) removeCardFromDeck(state, rng.pick(starters).uid);
  }
  if (fx.rareCard) {
    const rares = REWARD_POOL.filter(id => CARDS[id].rarity === 'rare');
    const id = rng.pick(rares);
    state.deck.push(makeCard(id));
    say(state, `${CARDS[id].name} joins your deck.`);
  }
  if (fx.gamble) {
    if (rng.chance(0.5)) { gainGold(state, fx.gamble * 2 + 10); say(state, 'The dice love you: you win!'); }
    else { state.gold -= fx.gamble; say(state, 'The dice drown your bet.'); }
  }
  if (fx.removeChoiceGold) {
    state.pendingRemoveGold = fx.removeChoiceGold;
    state.screen = 'removeCard';
    state.event = null;
    return true;
  }
  say(state, `${ev.title}: ${choice.label}.`);
  state.event = null;
  state.screen = 'map';
  return true;
}

function endRun(state, won) {
  state.over = { won, floor: state.floor + 1 };
  state.screen = 'end';
  say(state, won ? 'The Archivist surrenders the last page. You win!'
    : 'The archive closes over you. The run ends.');
}

export function deckSummary(state) {
  const counts = {};
  for (const c of state.deck) {
    const name = CARDS[c.id].name + (c.up ? '+' : '');
    counts[name] = (counts[name] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
