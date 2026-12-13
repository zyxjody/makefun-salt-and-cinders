// Rendering: every screen as HTML the main module wires up.
// The stage is a fixed 1280x720 scene, scaled to fit the window, so
// screenshots always show the whole game at a glance.
import { CARDS, cardView } from './cards.js';
import { HEROES, RELICS, POTIONS } from './world.js';
import { intentText, reachableNodes, deckSummary, FLOORS } from './engine.js';
import { creatureSvg, heroSvg } from './art.js';

export const esc = s => String(s).replace(/[&<>"']/g,
  ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const NODE_ICON = { battle: '⚔', elite: '☠', event: '?', shop: '🪙', rest: '🔥', boss: '👑' };
const NODE_NAME = { battle: 'Battle', elite: 'Elite', event: 'Event', shop: 'Shop', rest: 'Rest', boss: 'Boss' };

export function cardHtml(inst, opts = {}) {
  const v = cardView(inst);
  const cls = ['card', `school-${v.school.toLowerCase()}`, `rarity-${v.rarity}`,
    opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '',
    opts.small ? 'small' : ''].join(' ');
  const key = opts.keyLabel ? `<span class="card-key">${opts.keyLabel}</span>` : '';
  return `<button class="${cls}" data-action="${opts.action || 'play-card'}" data-uid="${inst.uid}"
    ${opts.attrs || ''} title="${esc(v.name)} — ${esc(v.text)}">
    <span class="card-cost">${v.cost}</span>${key}
    <span class="card-name">${esc(v.name)}</span>
    <span class="card-art">${v.art}</span>
    <span class="card-type">${v.type} · ${v.school}</span>
    <span class="card-text">${esc(v.text)}</span>
    ${v.exhaust ? '<span class="card-flag">Exhaust</span>' : ''}
  </button>`;
}

function statusPips(status, isPlayer = false) {
  const pips = [];
  if (status.str) pips.push(`<span class="pip buff" title="Strength">💪 ${status.str}</span>`);
  if (isPlayer && status.dex) pips.push(`<span class="pip buff" title="Dexterity">🧤 ${status.dex}</span>`);
  if (status.brine) pips.push(`<span class="pip brine" title="Brine: takes this damage each turn">🧂 ${status.brine}</span>`);
  if (status.vuln) pips.push(`<span class="pip debuff" title="Vulnerable: takes 50% more attack damage">◎ ${status.vuln}</span>`);
  if (status.weak) pips.push(`<span class="pip debuff" title="Weak: attacks deal 25% less">🌀 ${status.weak}</span>`);
  if (status.thorns) pips.push(`<span class="pip buff" title="Thorns">🌵 ${status.thorns}</span>`);
  if (status.ritual) pips.push(`<span class="pip debuff" title="Ritual: gains Strength each turn">✦ ${status.ritual}</span>`);
  return pips.length ? `<div class="pips">${pips.join('')}</div>` : '';
}

function hpBar(hp, maxHp, block = 0) {
  const pct = Math.max(0, Math.round(hp / maxHp * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${hp} / ${maxHp}${block ? ` · 🛡 ${block}` : ''}</span></div>`;
}

function topBar(state, ui) {
  return `<header class="topbar">
    <div class="brand">🏮 Salt &amp; Cinders</div>
    <div class="stat" title="Health">❤ ${state.hp}/${state.maxHp}</div>
    <div class="stat" title="Gold">🪙 ${state.gold}</div>
    <div class="stat" title="Floor">🧭 Floor ${Math.max(0, state.floor + 1)}/${FLOORS}</div>
    <button class="stat btn" data-action="show-deck" title="View your deck">🃏 Deck ${state.deck.length}</button>
    <div class="stat dim">Seed ${state.seed}</div>
    <button class="stat btn" data-action="toggle-sound" title="Sound on/off">${ui.muted ? '🔇' : '🔔'}</button>
    <button class="stat btn" data-action="show-help" title="How to play">?</button>
  </header>`;
}

function sideRail(state) {
  // Mini route map + relics + potions: the whole run at a glance.
  const reach = new Set(reachableNodes(state));
  const rows = [];
  for (let f = FLOORS - 1; f >= 0; f--) {
    const nodes = state.map.filter(n => n.floor === f);
    rows.push(`<div class="rail-floor">${nodes.map(n => {
      const cls = n.id === state.nodeId ? 'here' : n.done ? 'done' : reach.has(n.id) ? 'reach' : '';
      return `<span class="rail-node ${cls}" title="Floor ${f + 1}: ${NODE_NAME[n.type]}">${NODE_ICON[n.type]}</span>`;
    }).join('')}</div>`);
  }
  const relics = state.relics.map(id =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].art}</span>`).join('');
  const potions = state.potions.map((id, i) =>
    `<button class="potion" data-action="use-potion" data-index="${i}"
      title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].art}</button>`).join('')
    || '<span class="dim small">no potions</span>';
  return `<aside class="rail">
    <div class="rail-title">The Route</div>
    <div class="rail-map">${rows.join('')}</div>
    <div class="rail-title">Relics</div>
    <div class="relics">${relics}</div>
    <div class="rail-title">Potions</div>
    <div class="potions">${potions}</div>
  </aside>`;
}

function floatersFor(state, who) {
  return state.floaters.filter(f => f.who === who)
    .map((f, i) => `<span class="floater ${f.kind}" style="animation-delay:${i * 0.12}s">${esc(f.text)}</span>`).join('');
}

// ---------- screens ----------
export function titleScreen(ui) {
  const heroes = HEROES.map(h => `<button class="hero-card" data-action="start-run" data-hero="${h.id}">
      <div class="hero-art">${heroSvg(h)}</div>
      <div class="hero-name">${esc(h.name)}</div>
      <div class="hero-hp">❤ ${h.hp} HP · Relic: ${RELICS[h.relic].art} ${esc(RELICS[h.relic].name)}</div>
      <p>${esc(h.blurb)}</p>
      <div class="hero-sig">Signature: ${esc(CARDS[h.signature].name)}</div>
    </button>`).join('');
  return `<div class="screen title-screen">
    <div class="title-lamp">🏮</div>
    <h1>Salt &amp; Cinders</h1>
    <div class="subtitle">The Drowned Archive — a roguelike deckbuilder</div>
    <p class="title-blurb">The sea took the archive. Climb 12 flooded floors, build a deck of
      ink, tide, ember and ward, and take back the last page from the Drowned Archivist.</p>
    <div class="hero-row">${heroes}</div>
    <div class="title-foot">Choose your keeper · Mouse or keys 1–9, E ends turn ·
      <button class="linklike" data-action="show-help">How to play</button> ·
      Seed <input id="seed-input" value="${ui.seed}" size="8" aria-label="Run seed"></div>
  </div>`;
}

export function mapScreen(state) {
  const reach = new Set(reachableNodes(state));
  const W = 900, H = 545;
  const pos = n => ({
    x: 70 + n.floor * ((W - 140) / (FLOORS - 1)),
    y: H / 2 + (n.col - (n.cols - 1) / 2) * 162,
  });
  const byId = Object.fromEntries(state.map.map(n => [n.id, n]));
  let edges = '';
  for (const n of state.map) for (const t of n.next) {
    const a = pos(n), b = pos(byId[t]);
    const active = n.id === state.nodeId && reach.has(t);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${active ? 'active' : ''}"/>`;
  }
  const nodes = state.map.map(n => {
    const p = pos(n);
    const cls = n.id === state.nodeId ? 'here' : n.done ? 'done' : reach.has(n.id) ? 'reach' : '';
    const btn = reach.has(n.id)
      ? `<button class="map-node ${cls}" style="left:${p.x - 27}px;top:${p.y - 27}px"
           data-action="enter-node" data-node="${n.id}" title="Floor ${n.floor + 1}: ${NODE_NAME[n.type]}">${NODE_ICON[n.type]}</button>`
      : `<div class="map-node ${cls}" style="left:${p.x - 27}px;top:${p.y - 27}px"
           title="Floor ${n.floor + 1}: ${NODE_NAME[n.type]}">${NODE_ICON[n.type]}</div>`;
    return btn + `<div class="map-label" style="left:${p.x - 40}px;top:${p.y + 30}px">${n.floor === FLOORS - 1 ? 'THE ARCHIVIST' : NODE_NAME[n.type]}</div>`;
  }).join('');
  return `<div class="screen">
    <h2 class="screen-title">Choose your route</h2>
    <div class="screen-sub">⚔ battle · ☠ elite (relic) · ? event · 🪙 shop · 🔥 rest · 👑 the Archivist waits on floor ${FLOORS}</div>
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
    </div>
    <div class="log-line">${esc(state.log[state.log.length - 1] || '')}</div>
  </div>`;
}

export function combatScreen(state, ui) {
  const c = state.combat;
  const selected = c.hand.find(card => card.uid === ui.selectedUid);
  const needsTarget = selected && cardView(selected).target === 'enemy';
  const enemies = c.enemies.map(e => {
    const dead = e.hp <= 0;
    return `<div class="enemy ${e.defId === 'archivist' ? 'big' : ''} ${dead ? 'dead' : ''} ${needsTarget && !dead ? 'targetable' : ''}"
        data-action="target-enemy" data-uid="${e.uid}" title="${esc(e.flavor)}">
      ${dead ? '' : `<div class="intent" title="Intent: what it will do next">${intentText(e)}</div>`}
      <div class="enemy-art">${creatureSvg(e.art, e.hue)}${floatersFor(state, e.uid)}</div>
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp, e.block)}
      ${statusPips(e.status)}
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => cardHtml(card, {
    selected: card.uid === ui.selectedUid,
    disabled: cardView(card).cost > c.energy,
    keyLabel: i < 9 ? String(i + 1) : '',
  })).join('');
  const powers = c.powers.length
    ? `<div class="powers" title="Powers in play">✦ ${c.powers.length} power${c.powers.length > 1 ? 's' : ''}</div>` : '';
  return `<div class="screen combat-screen">
    <div class="arena">
      <div class="player-side">
        <div class="player-art">${heroSvg(state.hero)}${floatersFor(state, 'player')}</div>
        <div class="enemy-name">${esc(state.hero.name.split(',')[0])}</div>
        ${hpBar(state.hp, state.maxHp, c.playerBlock)}
        ${statusPips(c.status, true)}${powers}
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-hint">${needsTarget
      ? `Choose a target for ${esc(cardView(selected).name)} (Esc to cancel)`
      : c.kind === 'boss' ? '👑 Final battle — take back the last page!'
      : c.kind === 'elite' ? '☠ Elite battle — win a relic!'
      : `Turn ${c.turn} · Click a card, or press 1–9 · E ends turn`}</div>
    <div class="hand-row">
      <div class="pile" title="Draw pile"><div class="pile-art">🃏</div><div>${c.drawPile.length}</div><small>Draw</small></div>
      <div class="energy-orb" title="Energy"><span>${c.energy}</span><small>/${c.maxEnergy} ⚡</small></div>
      <div class="hand">${hand || '<div class="dim">No cards in hand</div>'}</div>
      <div class="pile" title="Discard pile"><div class="pile-art">🗑</div><div>${c.discard.length}</div><small>Discard</small></div>
      <button class="end-turn" data-action="end-turn">End Turn<br><small>(E)</small></button>
    </div>
    <div class="log-line">${esc(state.log.slice(-2).join('  ·  '))}</div>
  </div>`;
}

export function rewardScreen(state) {
  const r = state.reward;
  const cards = r.cards.map(card => cardHtml(card, {
    action: 'pick-reward', disabled: r.pickedCard,
  })).join('');
  const extras = [
    r.relic ? `<div class="reward-extra">Relic: ${RELICS[r.relic].art} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</div>` : '',
    r.potion ? `<div class="reward-extra">Potion: ${POTIONS[r.potion].art} <b>${esc(POTIONS[r.potion].name)}</b></div>` : '',
  ].join('');
  return `<div class="screen center-screen">
    <h2 class="screen-title">Victory! 🪙 +${r.gold} gold</h2>
    <div class="screen-sub">${r.pickedCard ? 'Added to your deck.' : 'Choose a card to add to your deck — or skip to keep it lean.'}</div>
    ${extras}
    <div class="reward-row">${cards}</div>
    <div class="button-row">
      <button class="big-btn" data-action="leave-reward">${r.pickedCard ? 'Continue ➜' : 'Skip card ➜'}</button>
    </div>
  </div>`;
}

export function shopScreen(state) {
  const s = state.shop;
  const cards = s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.card, { action: 'buy-card', attrs: `data-index="${i}"`, disabled: item.sold || state.gold < item.price })}
      <div class="price">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  return `<div class="screen center-screen">
    <h2 class="screen-title">🪙 The Sunken Market</h2>
    <div class="screen-sub">“Everything must go — the tide insists.” You have 🪙 ${state.gold}.</div>
    <div class="reward-row">${cards}</div>
    <div class="shop-services">
      ${s.relic ? `<button class="service" data-action="buy-relic" ${s.relic.sold || state.gold < s.relic.price ? 'disabled' : ''}>
        ${RELICS[s.relic.id].art} ${esc(RELICS[s.relic.id].name)}<br><small>${esc(RELICS[s.relic.id].text)}</small><br>
        <b>${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</b></button>` : ''}
      <button class="service" data-action="buy-potion" ${s.potion.sold || state.gold < s.potion.price || state.potions.length >= 3 ? 'disabled' : ''}>
        ${POTIONS[s.potion.id].art} ${esc(POTIONS[s.potion.id].name)}<br><small>${esc(POTIONS[s.potion.id].text)}</small><br>
        <b>${s.potion.sold ? 'SOLD' : `🪙 ${s.potion.price}`}</b></button>
      <button class="service" data-action="shop-heal" ${s.healed || state.gold < s.healPrice ? 'disabled' : ''}>
        🍲 Hot soup<br><small>Heal 20 HP</small><br><b>${s.healed ? 'EATEN' : `🪙 ${s.healPrice}`}</b></button>
      <button class="service" data-action="shop-remove" ${s.removed || state.gold < s.removePrice ? 'disabled' : ''}>
        ✂ Card removal<br><small>Remove a card from your deck</small><br><b>${s.removed ? 'DONE' : `🪙 ${s.removePrice}`}</b></button>
    </div>
    <div class="button-row"><button class="big-btn" data-action="leave-room">Leave shop ➜</button></div>
  </div>`;
}

export function restScreen(state) {
  const heal = Math.round(state.maxHp * 0.3);
  return `<div class="screen center-screen">
    <div class="big-art">🔥</div>
    <h2 class="screen-title">A dry landing</h2>
    <div class="screen-sub">For once, the floor is above water. Rest, or sharpen a page of your deck.</div>
    <div class="button-row">
      <button class="big-btn" data-action="rest-heal">🍲 Rest<br><small>Heal ${heal} HP</small></button>
      <button class="big-btn" data-action="rest-upgrade">🔨 Upgrade a card<br><small>Choose a card to improve</small></button>
    </div>
  </div>`;
}

export function eventScreen(state) {
  const ev = state.event;
  const choices = ev.choices.map((ch, i) => {
    const locked = ch.needGold && state.gold < ch.needGold;
    return `<button class="choice" data-action="event-choice" data-index="${i}" ${locked ? 'disabled' : ''}>
      <b>${esc(ch.label)}</b><small>${esc(ch.sub)}${locked ? ` (need 🪙 ${ch.needGold})` : ''}</small></button>`;
  }).join('');
  return `<div class="screen center-screen">
    <div class="big-art">${ev.art}</div>
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="choice-col">${choices}</div>
  </div>`;
}

export function pickerScreen(state, ui) {
  const mode = ui.picker; // 'upgrade' | 'remove'
  const cards = state.deck
    .filter(card => mode === 'remove' || !card.up)
    .map(card => cardHtml(card, { action: 'pick-card', small: true })).join('');
  return `<div class="screen center-screen">
    <h2 class="screen-title">${mode === 'upgrade' ? '🔨 Upgrade which card?' : '✂ Remove which card?'}</h2>
    <div class="screen-sub">${mode === 'upgrade'
      ? 'Upgraded cards hit harder, block more, or cost less.'
      : 'A lean deck draws its best cards more often.'}</div>
    <div class="picker-grid">${cards || '<p class="dim">Nothing to choose.</p>'}</div>
    <div class="button-row"><button class="big-btn ghost" data-action="cancel-picker">Cancel</button></div>
  </div>`;
}

export function endScreen(state) {
  const won = state.over.won;
  const s = state.stats;
  const deck = deckSummary(state).map(([name, n]) => `<span class="deck-chip">${esc(name)} ×${n}</span>`).join('');
  return `<div class="screen center-screen end-screen">
    <div class="big-art">${won ? '🏆' : '🌊'}</div>
    <h2 class="screen-title">${won ? 'The last page is yours!' : 'The archive closes over you'}</h2>
    <div class="screen-sub">${won
      ? `${esc(state.hero.name)} relights the lamp. The Drowned Archive breathes again.`
      : `${esc(state.hero.name)} reached floor ${state.over.floor} of ${FLOORS}. The tide keeps the rest.`}</div>
    <div class="stats-grid">
      <div><b>${state.over.floor}/${FLOORS}</b><small>floors</small></div>
      <div><b>${s.combats}</b><small>combats</small></div>
      <div><b>${s.elites}</b><small>elites</small></div>
      <div><b>${s.cardsPlayed}</b><small>cards played</small></div>
      <div><b>${s.damageDealt}</b><small>damage dealt</small></div>
      <div><b>🪙 ${state.gold}</b><small>gold left</small></div>
      <div><b>${state.deck.length}</b><small>deck size</small></div>
      <div><b>${state.relics.length}</b><small>relics</small></div>
    </div>
    <div class="deck-chips">${deck}</div>
    <div class="button-row">
      <button class="big-btn" data-action="new-run">↻ New run</button>
      <button class="big-btn ghost" data-action="same-seed">Replay seed ${state.seed}</button>
    </div>
  </div>`;
}

export function deckOverlay(state) {
  const cards = [...state.deck]
    .sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name))
    .map(card => cardHtml(card, { action: 'noop', small: true })).join('');
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-box">
      <h2>🃏 Your deck (${state.deck.length} cards)</h2>
      <div class="picker-grid">${cards}</div>
      <button class="big-btn" data-action="close-overlay">Close</button>
    </div></div>`;
}

export function helpOverlay() {
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-box help-box">
      <h2>🏮 How to play</h2>
      <p><b>Goal:</b> climb 12 floors of the Drowned Archive and defeat the Drowned Archivist.
        Each run is different: the map, enemies and card rewards come from the seed.</p>
      <p><b>Combat:</b> you have ⚡ 3 Energy each turn and draw 5 cards. Click a card to play it
        (attack cards then ask for a target), or press <b>1–9</b>. <b>E</b> ends your turn.
        Enemy <b>intent</b> badges show exactly what they will do next — plan your Block around them.</p>
      <p><b>Deckbuilding:</b> after each victory choose 1 of 3 cards (or skip). Elites drop relics,
        shops sell cards and remove weak ones, rest sites heal or upgrade. A lean, synergistic
        deck beats a fat one.</p>
      <p><b>Schools:</b> 🧂 Ink poisons with Brine and makes foes Vulnerable · ≈ Tide draws cards
        and gains Energy · 🔥 Ember builds Strength and exhausts for power · 🛡 Ward stacks Block
        and Thorns, then bashes with it.</p>
      <p><b>Status:</b> Brine damages each turn · Vulnerable = +50% attack damage taken ·
        Weak = −25% attack damage dealt · Block absorbs damage and resets each turn.</p>
      <button class="big-btn" data-action="close-overlay">Close</button>
    </div></div>`;
}

export function renderApp(state, ui) {
  if (!state) {
    return titleScreen(ui) + (ui.overlay === 'help' ? helpOverlay() : '');
  }
  let screen;
  switch (state.screen) {
    case 'map': screen = mapScreen(state); break;
    case 'combat': screen = combatScreen(state, ui); break;
    case 'reward': screen = rewardScreen(state); break;
    case 'shop': screen = shopScreen(state); break;
    case 'rest': screen = restScreen(state); break;
    case 'event': screen = eventScreen(state); break;
    case 'removeCard': screen = pickerScreen(state, { ...ui, picker: 'remove' }); break;
    case 'end': screen = endScreen(state); break;
    default: screen = mapScreen(state);
  }
  if (ui.picker) screen = pickerScreen(state, ui);
  const overlay = ui.overlay === 'deck' ? deckOverlay(state)
    : ui.overlay === 'help' ? helpOverlay() : '';
  return topBar(state, ui) + `<div class="layout">${sideRail(state)}<main class="main">${screen}</main></div>` + overlay;
}
