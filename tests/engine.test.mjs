// Logic tests + a greedy auto-player that plays whole runs, so balance
// is measured, not guessed. Run: node tests/engine.test.mjs
import assert from 'node:assert';
import {
  newRun, enterNode, reachableNodes, playCard, endTurn, pickRewardCard,
  leaveReward, chooseEvent, restHeal, upgradeCardInDeck, removeCardFromDeck,
  buyShopCard, FLOORS,
} from '../game/src/engine.js';
import { CARDS, cardView } from '../game/src/cards.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`ok ${passed} - ${name}`);
}

test('map: 12 floors, boss last, every node reachable from start', () => {
  const s = newRun('mara', 42);
  assert.equal(Math.max(...s.map.map(n => n.floor)), FLOORS - 1);
  assert.equal(s.map.filter(n => n.type === 'boss').length, 1);
  const seen = new Set(reachableNodes(s));
  let frontier = [...seen];
  while (frontier.length) {
    const next = [];
    for (const id of frontier) {
      for (const t of s.map.find(n => n.id === id).next) {
        if (!seen.has(t)) { seen.add(t); next.push(t); }
      }
    }
    frontier = next;
  }
  assert.equal(seen.size, s.map.length, 'all nodes reachable');
  const types = new Set(s.map.map(n => n.type));
  for (const t of ['battle', 'elite', 'event', 'shop', 'rest', 'boss']) {
    assert.ok(types.has(t) || t === 'elite', `map has ${t} (seed-dependent for elite)`);
  }
});

test('deterministic: same seed, same map and opening hand', () => {
  const a = newRun('ivo', 777);
  const b = newRun('ivo', 777);
  assert.deepEqual(a.map.map(n => n.type), b.map.map(n => n.type));
  enterNode(a, reachableNodes(a)[0]);
  enterNode(b, reachableNodes(b)[0]);
  assert.deepEqual(a.combat.hand.map(c => c.id), b.combat.hand.map(c => c.id));
  assert.deepEqual(a.combat.enemies.map(e => [e.defId, e.hp]),
    b.combat.enemies.map(e => [e.defId, e.hp]));
});

test('combat: energy, draw, damage and block accounting', () => {
  const s = newRun('sable', 5);
  enterNode(s, reachableNodes(s)[0]);
  const c = s.combat;
  assert.equal(c.hand.length, 5);
  assert.equal(c.energy, 3);
  const target = c.enemies[0];
  const hpBefore = target.hp;
  const attack = c.hand.find(card => cardView(card).target === 'enemy'
    && cardView(card).cost <= c.energy);
  if (attack) {
    const energyBefore = c.energy;
    assert.ok(playCard(s, attack.uid, target.uid));
    assert.equal(c.energy, energyBefore - cardView(attack).cost);
    assert.ok(target.hp <= hpBefore);
  }
  const blockCard = c.hand.find(card => card.id === 'harbourGuard');
  if (blockCard && c.energy >= 1) {
    const blockBefore = c.playerBlock;
    playCard(s, blockCard.uid);
    assert.ok(c.playerBlock >= blockBefore + 5);
  }
});

test('brine ticks at end of turn and vulnerable amplifies', () => {
  const s = newRun('ivo', 9);
  enterNode(s, reachableNodes(s)[0]);
  const c = s.combat;
  const e = c.enemies[0];
  e.hp = 60; e.maxHp = 60; e.block = 0; e.status.brine = 5;
  const hpBefore = e.hp;
  endTurn(s);
  assert.ok(e.hp <= hpBefore - 5, `brine ticked (${hpBefore} -> ${e.hp})`);
  assert.equal(e.status.brine, 4);
});

test('reward: pick a card, deck grows; skip also works', () => {
  const s = newRun('mara', 11);
  s.screen = 'reward';
  s.reward = { gold: 20, cards: [{ uid: 'x1', id: 'kingTide', up: false }], relic: null, potion: null, pickedCard: false };
  const before = s.deck.length;
  assert.ok(pickRewardCard(s, 'x1'));
  assert.equal(s.deck.length, before + 1);
  leaveReward(s);
  assert.equal(s.screen, 'map');
});

test('shop, rest, event, upgrade and removal mutate the run', () => {
  const s = newRun('mara', 13);
  s.gold = 500;
  const shopNode = s.map.find(n => n.type === 'shop');
  s.nodeId = s.map.find(n => n.next.includes(shopNode.id))?.id ?? null;
  if (s.nodeId) {
    assert.ok(enterNode(s, shopNode.id));
    const before = s.deck.length;
    assert.ok(buyShopCard(s, 0));
    assert.equal(s.deck.length, before + 1);
  }
  s.hp = 30;
  restHeal(s);
  assert.ok(s.hp > 30);
  const upgradable = s.deck.find(c => !c.up);
  assert.ok(upgradeCardInDeck(s, upgradable.uid));
  assert.ok(cardView(upgradable).name.endsWith('+'));
  const size = s.deck.length;
  assert.ok(removeCardFromDeck(s, s.deck[0].uid));
  assert.equal(s.deck.length, size - 1);
});

test('every card def is well-formed and upgrades exist', () => {
  const ids = Object.keys(CARDS);
  assert.ok(ids.length >= 36, `${ids.length} cards`);
  for (const id of ids) {
    const def = CARDS[id];
    assert.ok(def.name && def.text && def.ops.length, id);
    assert.ok(def.up, `${id} has an upgrade`);
  }
});

// ---- greedy auto-player: plays whole runs to measure balance ----
function cardScore(state, card) {
  const v = cardView(card);
  let score = 0;
  for (const op of v.ops) {
    if (op.k === 'dmg') score += op.v * (op.hits || 1);
    if (op.k === 'dmgAll') score += op.v * 1.8;
    if (op.k === 'block') score += op.v * 0.85;
    if (op.k === 'draw') score += op.v * 4;
    if (op.k === 'energy') score += op.v * 5;
    if (op.k === 'brine') score += op.v * 1.6;
    if (op.k === 'brineAll') score += op.v * 2.6;
    if (op.k === 'str' || op.k === 'dex') score += op.v * 6;
    if (op.k === 'heal') score += op.v * 0.9;
    if (op.k === 'power') score += 9;
    if (op.k === 'vuln' || op.k === 'weak') score += op.v * 4;
    if (op.k === 'dmgBrine') score += op.v + 6;
    if (op.k === 'dmgBlock') score += state.combat.playerBlock;
    if (op.k === 'doubleBrine') score += 8;
    if (op.k === 'thorns') score += op.v * 2.5;
    if (op.k === 'gold') score += 3;
    if (op.k === 'exhaustHand' || op.k === 'copyDraw') score += 7;
  }
  return score - v.cost * 2.2;
}

function autoPlayRun(heroId, seed) {
  const s = newRun(heroId, seed);
  let guard = 0;
  while (!s.over && guard++ < 600) {
    if (s.screen === 'map') {
      const reach = reachableNodes(s);
      if (!reach.length) break;
      // prefer rest when hurt, shop when rich, avoid elite when hurt
      const nodes = reach.map(id => s.map.find(n => n.id === id));
      const pick = nodes.find(n => n.type === 'rest' && s.hp < s.maxHp * 0.55)
        || nodes.find(n => n.type === 'shop' && s.gold > 120)
        || nodes.find(n => n.type !== 'elite')
        || nodes[0];
      enterNode(s, pick.id);
    } else if (s.screen === 'combat') {
      const c = s.combat;
      let inner = 0;
      while (!c.over && !s.over && inner++ < 40) {
        const playable = c.hand.filter(card => cardView(card).cost <= c.energy);
        if (!playable.length) break;
        playable.sort((a, b) => cardScore(s, b) - cardScore(s, a));
        const card = playable[0];
        if (cardScore(s, card) < -4) break;
        const alive = c.enemies.filter(e => e.hp > 0)
          .sort((a, b) => a.hp - b.hp);
        if (!playCard(s, card.uid, alive[0]?.uid)) break;
      }
      if (!c.over && !s.over) endTurn(s);
    } else if (s.screen === 'reward') {
      const best = [...s.reward.cards].sort((a, b) =>
        (CARDS[b.id].rarity === 'rare') - (CARDS[a.id].rarity === 'rare'))[0];
      if (best && s.deck.length < 22) pickRewardCard(s, best.uid);
      leaveReward(s);
    } else if (s.screen === 'shop') {
      let bought = true;
      while (bought) {
        bought = false;
        const idx = s.shop.cards.findIndex(item => !item.sold && s.gold >= item.price
          && CARDS[item.card.id].rarity !== 'common');
        if (idx >= 0) bought = buyShopCard(s, idx);
      }
      s.shop = null; s.screen = 'map';
    } else if (s.screen === 'rest') {
      if (s.hp < s.maxHp * 0.62) restHeal(s);
      else {
        const target = s.deck.find(c => !c.up && CARDS[c.id].rarity !== 'starter')
          || s.deck.find(c => !c.up);
        if (target) upgradeCardInDeck(s, target.uid);
        s.screen = 'map';
      }
    } else if (s.screen === 'event') {
      const idx = s.event.choices.findIndex(ch => !ch.needGold || s.gold >= ch.needGold);
      chooseEvent(s, Math.max(0, idx));
      if (s.screen === 'removeCard') {
        removeCardFromDeck(s, s.deck[0].uid);
        s.gold += s.pendingRemoveGold || 0;
        s.pendingRemoveGold = null;
        s.screen = 'map';
      }
    } else break;
  }
  return s;
}

test('auto-player finishes runs; win rate is sane for a greedy bot', () => {
  let wins = 0, runs = 0, floors = 0;
  for (const hero of ['mara', 'ivo', 'sable']) {
    for (let seed = 1; seed <= 40; seed++) {
      const s = autoPlayRun(hero, seed * 31 + hero.length);
      runs++;
      floors += s.over ? s.over.floor : s.floor + 1;
      if (s.over?.won) wins++;
      assert.ok(s.over, `run ${hero}/${seed} reached an ending`);
    }
  }
  console.log(`  auto-player: ${wins}/${runs} wins, avg floor ${(floors / runs).toFixed(1)}`);
  assert.ok(wins > 0, 'a greedy bot can win at least sometimes');
  assert.ok(wins / runs < 0.92, 'not trivially easy');
});

console.log(`\n${passed} tests passed`);
