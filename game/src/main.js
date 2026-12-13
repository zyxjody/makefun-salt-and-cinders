// Salt & Cinders — entry point. Wires the engine to the renderer,
// handles mouse + keyboard, scales the 1280x720 stage, and provides
// deterministic ?shot= scenes so screenshots are real renders of
// representative mid-run states.
import {
  newRun, enterNode, playCard, endTurn, usePotion, pickRewardCard, leaveReward,
  buyShopCard, buyShopRelic, buyShopPotion, shopHeal, removeCardFromDeck,
  upgradeCardInDeck, restHeal, leaveRoom, chooseEvent, startCombat, say,
} from './engine.js';
import { cardView, makeCard } from './cards.js';
import { renderApp } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const ui = {
  seed: params.get('seed') || String(1000 + Math.floor(Math.random() * 9000)),
  selectedUid: null, overlay: null, picker: null, muted: false, pickerAfter: null,
};
let state = null;
let lastHero = 'mara';

function render() {
  stage.innerHTML = renderApp(state, ui);
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function startRun(heroId, seedText) {
  lastHero = heroId;
  const seed = Number.parseInt(seedText, 10) || 1234;
  state = newRun(heroId, seed);
  ui.selectedUid = null; ui.overlay = null; ui.picker = null;
  sfx.win();
  render();
}

function afterAction(sound) {
  ui.selectedUid = null;
  if (sound) sound();
  if (state?.over) (state.over.won ? sfx.win : sfx.lose)();
  render();
}

stage.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'start-run') {
    const seedInput = document.getElementById('seed-input');
    startRun(el.dataset.hero, seedInput ? seedInput.value : ui.seed);
    return;
  }
  if (action === 'show-help') { ui.overlay = 'help'; render(); return; }
  if (action === 'close-overlay') {
    if (event.target === el || el.tagName === 'BUTTON') { ui.overlay = null; render(); }
    return;
  }
  if (!state) return;
  switch (action) {
    case 'toggle-sound':
      ui.muted = !ui.muted; setMuted(ui.muted); render(); break;
    case 'show-deck': ui.overlay = 'deck'; render(); break;
    case 'enter-node':
      if (enterNode(state, el.dataset.node)) afterAction(sfx.turn);
      break;
    case 'play-card': {
      const card = state.combat?.hand.find(c => c.uid === el.dataset.uid);
      if (!card) break;
      const view = cardView(card);
      if (view.cost > state.combat.energy) { sfx.hurt(); break; }
      const alive = state.combat.enemies.filter(e => e.hp > 0);
      if (view.target === 'enemy' && alive.length > 1 && ui.selectedUid !== card.uid) {
        ui.selectedUid = card.uid; sfx.select(); render();
      } else if (playCard(state, card.uid, alive[0]?.uid)) {
        afterAction(view.type === 'Attack' ? sfx.attack : sfx.card);
      }
      break;
    }
    case 'target-enemy': {
      if (ui.selectedUid && playCard(state, ui.selectedUid, el.dataset.uid)) afterAction(sfx.attack);
      break;
    }
    case 'end-turn': endTurn(state); afterAction(sfx.turn); break;
    case 'use-potion':
      if (state.screen === 'combat' && usePotion(state, Number(el.dataset.index))) afterAction(sfx.heal);
      break;
    case 'pick-reward':
      if (pickRewardCard(state, el.dataset.uid)) afterAction(sfx.gold);
      break;
    case 'leave-reward': leaveReward(state); afterAction(sfx.turn); break;
    case 'buy-card':
      if (buyShopCard(state, Number(el.dataset.index))) afterAction(sfx.gold);
      break;
    case 'buy-relic': if (buyShopRelic(state)) afterAction(sfx.gold); break;
    case 'buy-potion': if (buyShopPotion(state)) afterAction(sfx.gold); break;
    case 'shop-heal': if (shopHeal(state)) afterAction(sfx.heal); break;
    case 'shop-remove': ui.picker = 'remove'; ui.pickerAfter = 'shop'; render(); break;
    case 'rest-heal': restHeal(state); afterAction(sfx.heal); break;
    case 'rest-upgrade': ui.picker = 'upgrade'; ui.pickerAfter = 'rest'; render(); break;
    case 'event-choice':
      if (chooseEvent(state, Number(el.dataset.index))) afterAction(sfx.gold);
      break;
    case 'pick-card': {
      if (ui.picker === 'upgrade' && upgradeCardInDeck(state, el.dataset.uid)) {
        ui.picker = null; state.screen = 'map'; afterAction(sfx.heal);
      } else if (ui.picker === 'remove' || state.screen === 'removeCard') {
        if (removeCardFromDeck(state, el.dataset.uid)) {
          if (ui.pickerAfter === 'shop' && state.shop) {
            state.shop.removed = true;
            state.gold -= state.shop.removePrice;
            state.screen = 'shop';
          } else if (state.pendingRemoveGold) {
            state.gold += state.pendingRemoveGold;
            state.pendingRemoveGold = null;
            state.screen = 'map';
          } else state.screen = 'map';
          ui.picker = null; ui.pickerAfter = null;
          afterAction(sfx.card);
        }
      }
      break;
    }
    case 'cancel-picker':
      ui.picker = null;
      if (state.screen === 'removeCard') state.screen = 'map';
      render(); break;
    case 'leave-room': leaveRoom(state); afterAction(sfx.turn); break;
    case 'new-run':
      state = null; ui.seed = String(1000 + Math.floor(Math.random() * 9000));
      ui.overlay = null; ui.picker = null; render(); break;
    case 'same-seed': startRun(lastHero, String(state.seed)); break;
    default: break;
  }
});

addEventListener('keydown', event => {
  if (!state || ui.overlay) {
    if (event.key === 'Escape') { ui.overlay = null; render(); }
    return;
  }
  if (event.key === 'Escape') { ui.selectedUid = null; ui.picker = null; render(); return; }
  if (state.screen !== 'combat') return;
  if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    endTurn(state); afterAction(sfx.turn);
    return;
  }
  const n = Number.parseInt(event.key, 10);
  if (n >= 1 && n <= 9) {
    const card = state.combat.hand[n - 1];
    if (!card) return;
    const view = cardView(card);
    const alive = state.combat.enemies.filter(e => e.hp > 0);
    if (view.target === 'enemy' && alive.length > 1) {
      ui.selectedUid = card.uid; sfx.select(); render();
    } else if (playCard(state, card.uid, alive[0]?.uid)) {
      afterAction(view.type === 'Attack' ? sfx.attack : sfx.card);
    }
  }
});

// ---------- deterministic screenshot scenes ----------
function shotRun(seed) {
  const s = newRun('mara', seed);
  s.gold = 164; s.hp = 58;
  s.relics = ['emberLantern', 'glassEelJar', 'brassCompass', 'thornCrown', 'saltAmulet'];
  s.potions = ['tonic', 'venom', 'surge'];
  s.deck.push(makeCard('saltInTheWound'), makeCard('floodgate'), makeCard('stokeTheLamp', true),
    makeCard('breakwater'), makeCard('cinderJab'), makeCard('blackTide'));
  // mark the first three floors travelled
  for (const node of s.map) if (node.floor < 3) node.done = true;
  const here = s.map.find(n => n.floor === 3);
  s.nodeId = here.id; s.floor = 3;
  return s;
}

function setupShot(name, seed) {
  if (name === 'title') { state = null; ui.seed = String(seed); return; }
  state = shotRun(seed);
  if (name === 'map') {
    state.screen = 'map';
    say(state, 'Floor 4 cleared. The route forks: an elite hoards a relic, the market glitters below.');
  } else if (name === 'combat' || name === 'boss') {
    state.floor = name === 'boss' ? 11 : 3;
    if (name === 'boss') {
      const bossNode = state.map.find(n => n.type === 'boss');
      state.nodeId = bossNode.id;
      for (const node of state.map) if (node.floor < 11) node.done = true;
      state.hp = 64; state.gold = 212;
      state.relics.push('phoenixQuill', 'deepPocket');
    }
    startCombat(state, name === 'boss' ? 'boss' : 'battle');
    const c = state.combat;
    if (name === 'combat') {
      // a readable mid-fight: three distinct foes, intents up, statuses ticking
      const cast = [
        { defId: 'bellGolem', name: 'Bell Golem', art: 'bell', hue: '#f2c14e', hp: 58, maxHp: 58 },
        { defId: 'inkEel', name: 'Ink Eel', art: 'eel', hue: '#b79cff', hp: 19, maxHp: 30 },
        { defId: 'drownedClerk', name: 'Drowned Clerk', art: 'clerk', hue: '#ffd28f', hp: 34, maxHp: 38 },
      ];
      c.enemies = cast.map((e, i) => ({ uid: `e${i}`, flavor: '', block: 0,
        status: { str: 0, weak: 0, vuln: 0, brine: 0, thorns: 0, ritual: 0 },
        moveIndex: 1, intent: [{ intent: 'attackMulti', v: 5, hits: 2 },
          { intent: 'attack', v: 6 }, { intent: 'block', v: 8 }][i], ...e }));
      c.turn = 3;
      c.enemies[0].status.brine = 4; c.enemies[0].status.vuln = 2;
      if (c.enemies[1]) { c.enemies[1].hp = Math.round(c.enemies[1].maxHp * 0.62); c.enemies[1].block = 6; }
      if (c.enemies[2]) c.enemies[2].status.weak = 1;
      c.playerBlock = 9; c.status.str = 2; c.status.thorns = 3;
      c.hand = [makeCard('saltInTheWound'), makeCard('cinderJab'), makeCard('ebbAndFlow'),
        makeCard('lanternFlare', true), makeCard('breakwater')];
      c.energy = 3;
      state.log = ['Enemies ahead: Bell Golem, Ink Eel, Drowned Clerk.',
        'Turn 3. The eel is pickling in brine — finish it before the bell tolls.'];
    } else {
      c.enemies[0].hp = 121; c.enemies[0].status.brine = 6; c.enemies[0].status.vuln = 1;
      c.playerBlock = 12; c.status.str = 3; c.status.dex = 1;
      c.hand = [makeCard('supernovaLedger'), makeCard('floodgate'), makeCard('ironTidewall'),
        makeCard('finalFootnote'), makeCard('secondWind')];
      c.energy = 4; c.maxEnergy = 4;
      say(state, 'The Archivist guards the last page. Brine, strength and one very big ledger.');
    }
  } else if (name === 'reward') {
    state.screen = 'reward';
    state.reward = {
      gold: 42, pickedCard: false,
      cards: [makeCard('kingTide'), makeCard('corrosiveMarginalia'), makeCard('shieldBash')],
      relic: 'stormKettle', potion: 'aegis',
    };
    if (!state.relics.includes('stormKettle')) state.relics.push('stormKettle');
    state.potions = ['tonic', 'aegis'];
    say(state, 'Elite defeated! Choose a card for your deck.');
  } else if (name === 'end') {
    state.floor = 11;
    state.stats = { combats: 9, elites: 2, cardsPlayed: 87, damageDealt: 642, goldEarned: 388, turns: 41 };
    state.over = { won: true, floor: 12 };
    state.screen = 'end';
  }
}

const shot = params.get('shot');
if (shot) setupShot(shot, Number.parseInt(params.get('seed') || '7', 10));
render();
