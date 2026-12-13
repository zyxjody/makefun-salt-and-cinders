// Heroes, enemies, relics, potions and events of the Drowned Archive.
// Enemy moves are intent patterns the engine cycles through, so the
// player can always read what is coming and plan around it.

export const HEROES = [
  {
    id: 'mara', name: 'Mara, Lantern Keeper', hp: 78, art: '🏮', hue: '#ffb454',
    blurb: 'Balanced keeper of the last lit lamp. Burns foes open, then strikes.',
    signature: 'lanternFlare', relic: 'emberLantern',
    deck: ['saltSlash', 'saltSlash', 'saltSlash', 'saltSlash', 'harbourGuard', 'harbourGuard', 'harbourGuard', 'harbourGuard', 'lanternFlare', 'ebbAndFlow'],
  },
  {
    id: 'ivo', name: 'Ivo, Tide Scribe', hp: 70, art: '🖋', hue: '#54d8c8',
    blurb: 'Reads the flood like a ledger. Draws deep, poisons deeper.',
    signature: 'riptideVerse', relic: 'tideLedger',
    deck: ['saltSlash', 'saltSlash', 'saltSlash', 'harbourGuard', 'harbourGuard', 'harbourGuard', 'harbourGuard', 'riptideVerse', 'inkNeedle', 'brineDart'],
  },
  {
    id: 'sable', name: 'Sable, Cinder Warden', hp: 88, art: '🛡', hue: '#ff7a5c',
    blurb: 'A wall that learned to swing back. Strength and thorns.',
    signature: 'ashenRebuke', relic: 'cinderHeart',
    deck: ['saltSlash', 'saltSlash', 'saltSlash', 'saltSlash', 'harbourGuard', 'harbourGuard', 'harbourGuard', 'harbourGuard', 'ashenRebuke', 'barnaclePlate'],
  },
];

// move: {intent:'attack'|'attackMulti'|'block'|'buff'|'debuff'|'summonless', v, hits, status}
export const ENEMIES = {
  gullWraith: { name: 'Gull Wraith', art: 'gull', hp: [26, 32], hue: '#cfe8ff',
    flavor: 'It remembers every ship it ever followed home.',
    moves: [{ intent: 'attack', v: 7 }, { intent: 'debuff', status: 'weak', v: 1 }, { intent: 'attack', v: 9 }] },
  barnacleBrute: { name: 'Barnacle Brute', art: 'brute', hp: [40, 48], hue: '#8fd0a8',
    flavor: 'A harbour wall that got up and walked.',
    moves: [{ intent: 'block', v: 10 }, { intent: 'attack', v: 11 }, { intent: 'attack', v: 8 }, { intent: 'buff', status: 'str', v: 2 }] },
  inkEel: { name: 'Ink Eel', art: 'eel', hp: [24, 30], hue: '#b79cff',
    flavor: 'Writes its name in you, one bite at a time.',
    moves: [{ intent: 'attackMulti', v: 3, hits: 3 }, { intent: 'attack', v: 6 }, { intent: 'debuff', status: 'vuln', v: 1 }] },
  drownedClerk: { name: 'Drowned Clerk', art: 'clerk', hp: [32, 38], hue: '#ffd28f',
    flavor: 'Still filing the flood, page by sodden page.',
    moves: [{ intent: 'debuff', status: 'weak', v: 2 }, { intent: 'attack', v: 8 }, { intent: 'block', v: 8 }, { intent: 'attack', v: 10 }] },
  kelpStalker: { name: 'Kelp Stalker', art: 'kelp', hp: [30, 36], hue: '#6fe3a5',
    flavor: 'The shallows have hands now.',
    moves: [{ intent: 'attack', v: 6 }, { intent: 'attackMulti', v: 4, hits: 2 }, { intent: 'buff', status: 'str', v: 2 }] },
  bellGolem: { name: 'Bell Golem', art: 'bell', hp: [46, 54], hue: '#f2c14e',
    flavor: 'Each toll is a debt coming due.',
    moves: [{ intent: 'attack', v: 12 }, { intent: 'block', v: 12 }, { intent: 'attackMulti', v: 5, hits: 2 }] },
  // elites
  tideboundAbbess: { name: 'Tidebound Abbess', art: 'abbess', hp: [72, 80], hue: '#ff9ecb', elite: true,
    flavor: 'She baptises the archive, one drowning at a time.',
    moves: [{ intent: 'buff', status: 'ritual', v: 1 }, { intent: 'attack', v: 11 }, { intent: 'debuff', status: 'vuln', v: 2 }, { intent: 'attackMulti', v: 6, hits: 2 }] },
  wreckAdmiral: { name: 'The Wreck Admiral', art: 'admiral', hp: [80, 88], hue: '#ff8f6b', elite: true,
    flavor: 'Commands a fleet of one hundred sunken arguments.',
    moves: [{ intent: 'attack', v: 14 }, { intent: 'block', v: 14 }, { intent: 'attackMulti', v: 7, hits: 2 }, { intent: 'buff', status: 'str', v: 2 }] },
  // boss
  archivist: { name: 'The Drowned Archivist', art: 'archivist', hp: [168, 168], hue: '#7ae7ff', boss: true,
    flavor: 'Keeper of every page the sea ever took. It wants yours.',
    moves: [{ intent: 'attack', v: 13 }, { intent: 'debuff', status: 'weak', v: 2 }, { intent: 'attackMulti', v: 6, hits: 3 },
      { intent: 'block', v: 16 }, { intent: 'buff', status: 'str', v: 2 }, { intent: 'attack', v: 18 }] },
};

export const RELICS = {
  emberLantern: { name: 'Ember Lantern', art: '🏮', text: 'Start each combat with 8 Block.' },
  tideLedger: { name: 'Tide Ledger', art: '📒', text: 'Draw 1 extra card on the first turn of each combat.' },
  cinderHeart: { name: 'Cinder Heart', art: '❤', text: 'The first time you lose HP each combat, gain 2 Strength.' },
  brassCompass: { name: 'Brass Compass', art: '🧭', text: 'Gain 15 gold after each combat.' },
  saltAmulet: { name: 'Salt Amulet', art: '🧂', text: 'Heal 4 HP after each combat.' },
  glassEelJar: { name: 'Glass Eel Jar', art: '🫙', text: 'Start each combat: apply 3 Brine to ALL enemies.' },
  stormKettle: { name: 'Storm Kettle', art: '🫖', text: 'Gain 1 extra Energy on the first turn of each combat.' },
  ironBookmark: { name: 'Iron Bookmark', art: '🔖', text: 'Start each combat with 1 Dexterity.' },
  thornCrown: { name: 'Thorn Crown', art: '👑', text: 'Start each combat with 3 Thorns.' },
  merchantsScale: { name: "Merchant's Scale", art: '⚖', text: 'Shop prices are 25% lower.' },
  bottledTide: { name: 'Bottled Tide', art: '🍾', text: 'Start each combat with a random potion card effect: draw 2.' },
  phoenixQuill: { name: 'Phoenix Quill', art: '🪶', text: 'Once per run, survive fatal damage at 12 HP.' },
  deepPocket: { name: 'Deep Pocket', art: '👝', text: 'Gain 1 extra Energy every turn. Start combats with 1 Weak.' },
  luckyDoubloon: { name: 'Lucky Doubloon', art: '🪙', text: 'Card rewards offer a 4th card.' },
};

export const POTIONS = {
  tonic: { name: 'Harbour Tonic', art: '🧪', text: 'Heal 18 HP.' },
  surge: { name: 'Surge Draught', art: '⚡', text: 'Gain 2 Energy.' },
  aegis: { name: 'Aegis Flask', art: '🫧', text: 'Gain 14 Block.' },
  venom: { name: 'Brine Bomb', art: '💣', text: 'Apply 9 Brine to ALL enemies.' },
  might: { name: 'Might Elixir', art: '💪', text: 'Gain 2 Strength.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'Shrine of Low Water', art: '⛩',
    text: 'A shrine stands exposed by the ebb, its bowl full of dry salt and old coins.',
    choices: [
      { label: 'Offer 30 gold', sub: 'Heal 18 HP', needGold: 30, fx: { gold: -30, heal: 18 } },
      { label: 'Take the coins', sub: 'Gain 55 gold. The tide notices: lose 6 HP', fx: { gold: 55, hp: -6 } },
      { label: 'Leave it be', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'wreck', title: 'The Split Hull', art: '🚢',
    text: 'A wrecked courier ship. Its strongbox is wedged under a fallen mast, and something glitters in the hold.',
    choices: [
      { label: 'Force the strongbox', sub: 'Gain a random relic. Lose 8 HP', fx: { relic: true, hp: -8 } },
      { label: 'Search the hold', sub: 'Gain 45 gold and a potion', fx: { gold: 45, potion: true } },
      { label: 'Move on', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'scribe', title: 'The Blind Scribe', art: '✒',
    text: '“I can rewrite one page of you,” the scribe says, “but the ink is your blood.”',
    choices: [
      { label: 'Rewrite a card', sub: 'Upgrade a random card. Lose 5 HP', fx: { upgradeRandom: true, hp: -5 } },
      { label: 'Burn a page', sub: 'Remove a random starter card', fx: { removeStarter: true } },
      { label: 'Decline', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'pool', title: 'Mirror Pool', art: '◍',
    text: 'The pool shows you, older and better armed. Your reflection holds out a card.',
    choices: [
      { label: 'Take the card', sub: 'Gain a random rare card. Lose 4 max HP', fx: { rareCard: true, maxHp: -4 } },
      { label: 'Drink deep', sub: 'Heal 12 HP', fx: { heal: 12 } },
      { label: 'Walk away', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'gambler', title: 'The Drowned Gambler', art: '🎲',
    text: '“One throw,” he grins, dice rattling like teeth. “Double or drown.”',
    choices: [
      { label: 'Bet 40 gold', sub: '50%: gain 90 gold. Else lose the bet', needGold: 40, fx: { gamble: 40 } },
      { label: 'Ask for a tip', sub: 'Gain 15 gold', fx: { gold: 15 } },
      { label: 'No thanks', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'forge', title: 'Cinder Forge', art: '🔥',
    text: 'A forge that burns seawater. The smith gestures at your deck, then at the flames.',
    choices: [
      { label: 'Temper your deck', sub: 'Upgrade 2 random cards', fx: { upgradeRandom: 2 } },
      { label: 'Melt a card down', sub: 'Remove a card of your choice, gain 35 gold', fx: { removeChoiceGold: 35 } },
      { label: 'Leave', sub: 'Nothing happens', fx: {} },
    ] },
];
