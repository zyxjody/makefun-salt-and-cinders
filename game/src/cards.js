// The card pool of Salt & Cinders. Cards are data: a list of ops the
// combat engine interprets, so new cards need no new code.
// Schools: Ink (brine + vulnerable), Tide (draw + energy),
// Ember (strength + exhaust), Ward (block + thorns).
// op kinds: dmg, dmgAll, block, draw, energy, brine, brineAll, vuln,
// weak, str, dex, heal, thorns, regen, gold, dmgBlock (damage = block),
// dmgBrine (damage per brine on target), exhaustHand, copyDraw.

const C = (name, cost, type, school, rarity, art, target, text, ops, extra = {}) =>
  ({ name, cost, type, school, rarity, art, target, text, ops, ...extra });

export const CARDS = {
  // ---- starters ----
  saltSlash: C('Salt Slash', 1, 'Attack', 'Ward', 'starter', '⚔', 'enemy',
    'Deal 6 damage.', [{ k: 'dmg', v: 6 }],
    { up: { text: 'Deal 9 damage.', ops: [{ k: 'dmg', v: 9 }] } }),
  harbourGuard: C('Harbour Guard', 1, 'Skill', 'Ward', 'starter', '🛡', 'self',
    'Gain 5 Block.', [{ k: 'block', v: 5 }],
    { up: { text: 'Gain 8 Block.', ops: [{ k: 'block', v: 8 }] } }),
  lanternFlare: C('Lantern Flare', 1, 'Attack', 'Ember', 'starter', '✦', 'enemy',
    'Deal 8 damage. Apply 1 Vulnerable.', [{ k: 'dmg', v: 8 }, { k: 'vuln', v: 1 }],
    { up: { text: 'Deal 11 damage. Apply 2 Vulnerable.', ops: [{ k: 'dmg', v: 11 }, { k: 'vuln', v: 2 }] } }),
  riptideVerse: C('Riptide Verse', 1, 'Skill', 'Tide', 'starter', '≈', 'self',
    'Draw 2 cards.', [{ k: 'draw', v: 2 }],
    { up: { cost: 0, text: 'Draw 2 cards.', ops: [{ k: 'draw', v: 2 }] } }),
  ashenRebuke: C('Ashen Rebuke', 2, 'Attack', 'Ember', 'starter', '♨', 'enemy',
    'Deal 13 damage.', [{ k: 'dmg', v: 13 }],
    { up: { text: 'Deal 18 damage.', ops: [{ k: 'dmg', v: 18 }] } }),

  // ---- Ink ----
  inkNeedle: C('Ink Needle', 0, 'Attack', 'Ink', 'common', '✒', 'enemy',
    'Deal 3 damage. Apply 2 Brine.', [{ k: 'dmg', v: 3 }, { k: 'brine', v: 2 }],
    { up: { text: 'Deal 4 damage. Apply 3 Brine.', ops: [{ k: 'dmg', v: 4 }, { k: 'brine', v: 3 }] } }),
  brineDart: C('Brine Dart', 1, 'Attack', 'Ink', 'common', '➶', 'enemy',
    'Apply 5 Brine.', [{ k: 'brine', v: 5 }],
    { up: { text: 'Apply 7 Brine.', ops: [{ k: 'brine', v: 7 }] } }),
  drownedScript: C('Drowned Script', 1, 'Skill', 'Ink', 'common', '✎', 'enemy',
    'Apply 2 Weak and 2 Vulnerable.', [{ k: 'weak', v: 2 }, { k: 'vuln', v: 2 }],
    { up: { text: 'Apply 3 Weak and 3 Vulnerable.', ops: [{ k: 'weak', v: 3 }, { k: 'vuln', v: 3 }] } }),
  saltInTheWound: C('Salt in the Wound', 1, 'Attack', 'Ink', 'uncommon', '✚', 'enemy',
    'Deal 4 damage, plus 2 per Brine on the target.', [{ k: 'dmgBrine', v: 4, per: 2 }],
    { up: { text: 'Deal 6 damage, plus 3 per Brine on the target.', ops: [{ k: 'dmgBrine', v: 6, per: 3 }] } }),
  blackTide: C('Black Tide', 2, 'Skill', 'Ink', 'uncommon', '🌑', 'all',
    'Apply 4 Brine to ALL enemies.', [{ k: 'brineAll', v: 4 }],
    { up: { text: 'Apply 6 Brine to ALL enemies.', ops: [{ k: 'brineAll', v: 6 }] } }),
  corrosiveMarginalia: C('Corrosive Marginalia', 1, 'Power', 'Ink', 'rare', '¶', 'self',
    'At the start of your turn, apply 2 Brine to a random enemy.', [{ k: 'power', v: 'marginalia' }],
    { up: { cost: 0, text: 'At the start of your turn, apply 2 Brine to a random enemy.', ops: [{ k: 'power', v: 'marginalia' }] } }),
  finalFootnote: C('Final Footnote', 2, 'Attack', 'Ink', 'rare', '†', 'enemy',
    'Deal 10 damage. Double the target’s Brine.', [{ k: 'dmg', v: 10 }, { k: 'doubleBrine' }],
    { up: { text: 'Deal 14 damage. Double the target’s Brine.', ops: [{ k: 'dmg', v: 14 }, { k: 'doubleBrine' }] } }),

  // ---- Tide ----
  ebbAndFlow: C('Ebb and Flow', 1, 'Skill', 'Tide', 'common', '∿', 'self',
    'Gain 4 Block. Draw 1 card.', [{ k: 'block', v: 4 }, { k: 'draw', v: 1 }],
    { up: { text: 'Gain 6 Block. Draw 1 card.', ops: [{ k: 'block', v: 6 }, { k: 'draw', v: 1 }] } }),
  undertow: C('Undertow', 1, 'Attack', 'Tide', 'common', '↺', 'enemy',
    'Deal 5 damage. Draw 1 card.', [{ k: 'dmg', v: 5 }, { k: 'draw', v: 1 }],
    { up: { text: 'Deal 8 damage. Draw 1 card.', ops: [{ k: 'dmg', v: 8 }, { k: 'draw', v: 1 }] } }),
  secondWind: C('Second Wind', 0, 'Skill', 'Tide', 'uncommon', '🍃', 'self',
    'Gain 1 Energy. Exhaust.', [{ k: 'energy', v: 1 }], { exhaust: true,
    up: { text: 'Gain 2 Energy. Exhaust.', ops: [{ k: 'energy', v: 2 }] } }),
  floodgate: C('Floodgate', 2, 'Skill', 'Tide', 'uncommon', '≋', 'self',
    'Draw 3 cards. Gain 1 Energy.', [{ k: 'draw', v: 3 }, { k: 'energy', v: 1 }],
    { up: { cost: 1, text: 'Draw 3 cards. Gain 1 Energy.', ops: [{ k: 'draw', v: 3 }, { k: 'energy', v: 1 }] } }),
  mirrorPool: C('Mirror Pool', 1, 'Skill', 'Tide', 'rare', '◍', 'self',
    'Add a copy of a random card in your hand to your hand. It costs 0 this turn.', [{ k: 'copyDraw' }],
    { up: { cost: 0, text: 'Add a copy of a random card in your hand to your hand. It costs 0 this turn.', ops: [{ k: 'copyDraw' }] } }),
  kingTide: C('King Tide', 3, 'Attack', 'Tide', 'rare', '🌊', 'all',
    'Deal 16 damage to ALL enemies. Draw 2 cards.', [{ k: 'dmgAll', v: 16 }, { k: 'draw', v: 2 }],
    { up: { text: 'Deal 22 damage to ALL enemies. Draw 2 cards.', ops: [{ k: 'dmgAll', v: 22 }, { k: 'draw', v: 2 }] } }),
  slackWater: C('Slack Water', 1, 'Power', 'Tide', 'uncommon', '◐', 'self',
    'Whenever you play 3 cards in a turn, draw 1 card.', [{ k: 'power', v: 'slackWater' }],
    { up: { cost: 0, text: 'Whenever you play 3 cards in a turn, draw 1 card.', ops: [{ k: 'power', v: 'slackWater' }] } }),

  // ---- Ember ----
  cinderJab: C('Cinder Jab', 1, 'Attack', 'Ember', 'common', '🔥', 'enemy',
    'Deal 4 damage twice.', [{ k: 'dmg', v: 4, hits: 2 }],
    { up: { text: 'Deal 6 damage twice.', ops: [{ k: 'dmg', v: 6, hits: 2 }] } }),
  stokeTheLamp: C('Stoke the Lamp', 1, 'Skill', 'Ember', 'common', '🪔', 'self',
    'Gain 2 Strength.', [{ k: 'str', v: 2 }],
    { up: { text: 'Gain 3 Strength.', ops: [{ k: 'str', v: 3 }] } }),
  recklessBurn: C('Reckless Burn', 0, 'Attack', 'Ember', 'common', '☄', 'enemy',
    'Deal 7 damage. Lose 2 HP.', [{ k: 'dmg', v: 7 }, { k: 'selfDmg', v: 2 }],
    { up: { text: 'Deal 10 damage. Lose 2 HP.', ops: [{ k: 'dmg', v: 10 }, { k: 'selfDmg', v: 2 }] } }),
  immolateTheIndex: C('Immolate the Index', 1, 'Skill', 'Ember', 'uncommon', '♻', 'self',
    'Exhaust your hand. Gain 2 Energy and draw 3 cards.', [{ k: 'exhaustHand' }, { k: 'energy', v: 2 }, { k: 'draw', v: 3 }],
    { up: { cost: 0, text: 'Exhaust your hand. Gain 2 Energy and draw 3 cards.', ops: [{ k: 'exhaustHand' }, { k: 'energy', v: 2 }, { k: 'draw', v: 3 }] } }),
  pyreOfPages: C('Pyre of Pages', 2, 'Attack', 'Ember', 'uncommon', '📖', 'all',
    'Deal 11 damage to ALL enemies. Exhaust.', [{ k: 'dmgAll', v: 11 }], { exhaust: true,
    up: { text: 'Deal 16 damage to ALL enemies. Exhaust.', ops: [{ k: 'dmgAll', v: 16 }] } }),
  everburningWick: C('Everburning Wick', 2, 'Power', 'Ember', 'rare', '🕯', 'self',
    'At the start of your turn, gain 1 Strength.', [{ k: 'power', v: 'wick' }],
    { up: { cost: 1, text: 'At the start of your turn, gain 1 Strength.', ops: [{ k: 'power', v: 'wick' }] } }),
  supernovaLedger: C('Supernova Ledger', 3, 'Attack', 'Ember', 'rare', '☀', 'enemy',
    'Deal 30 damage. Exhaust.', [{ k: 'dmg', v: 30 }], { exhaust: true,
    up: { text: 'Deal 42 damage. Exhaust.', ops: [{ k: 'dmg', v: 42 }] } }),

  // ---- Ward ----
  breakwater: C('Breakwater', 2, 'Skill', 'Ward', 'common', '🧱', 'self',
    'Gain 11 Block.', [{ k: 'block', v: 11 }],
    { up: { text: 'Gain 15 Block.', ops: [{ k: 'block', v: 15 }] } }),
  shieldBash: C('Shield Bash', 1, 'Attack', 'Ward', 'common', '🛡', 'enemy',
    'Deal damage equal to your Block.', [{ k: 'dmgBlock' }],
    { up: { cost: 0, text: 'Deal damage equal to your Block.', ops: [{ k: 'dmgBlock' }] } }),
  barnaclePlate: C('Barnacle Plate', 1, 'Skill', 'Ward', 'uncommon', '🐚', 'self',
    'Gain 6 Block and 3 Thorns.', [{ k: 'block', v: 6 }, { k: 'thorns', v: 3 }],
    { up: { text: 'Gain 9 Block and 4 Thorns.', ops: [{ k: 'block', v: 9 }, { k: 'thorns', v: 4 }] } }),
  lighthouseStance: C('Lighthouse Stance', 2, 'Power', 'Ward', 'uncommon', '🗼', 'self',
    'At the start of your turn, gain 5 Block.', [{ k: 'power', v: 'lighthouse' }],
    { up: { cost: 1, text: 'At the start of your turn, gain 5 Block.', ops: [{ k: 'power', v: 'lighthouse' }] } }),
  ironTidewall: C('Iron Tidewall', 2, 'Skill', 'Ward', 'rare', '🏰', 'self',
    'Gain 14 Block. Your Block is not removed next turn.', [{ k: 'block', v: 14 }, { k: 'retainBlock' }],
    { up: { text: 'Gain 19 Block. Your Block is not removed next turn.', ops: [{ k: 'block', v: 19 }, { k: 'retainBlock' }] } }),
  mendTheSails: C('Mend the Sails', 1, 'Skill', 'Ward', 'uncommon', '⛵', 'self',
    'Heal 6 HP. Exhaust.', [{ k: 'heal', v: 6 }], { exhaust: true,
    up: { text: 'Heal 9 HP. Exhaust.', ops: [{ k: 'heal', v: 9 }] } }),
  dexterousRigging: C('Dexterous Rigging', 1, 'Power', 'Ward', 'rare', '⚓', 'self',
    'Gain 2 Dexterity. Block from cards is increased by Dexterity.', [{ k: 'dex', v: 2 }],
    { up: { cost: 0, text: 'Gain 2 Dexterity. Block from cards is increased by Dexterity.', ops: [{ k: 'dex', v: 2 }] } }),

  // ---- colourless / special ----
  gildedBookmark: C('Gilded Bookmark', 0, 'Skill', 'Tide', 'uncommon', '🔖', 'self',
    'Gain 25 gold. Exhaust.', [{ k: 'gold', v: 25 }], { exhaust: true,
    up: { text: 'Gain 40 gold. Exhaust.', ops: [{ k: 'gold', v: 40 }] } }),
  emergencyRation: C('Emergency Ration', 0, 'Skill', 'Ward', 'common', '🍞', 'self',
    'Heal 4 HP. Draw 1 card. Exhaust.', [{ k: 'heal', v: 4 }, { k: 'draw', v: 1 }], { exhaust: true,
    up: { text: 'Heal 7 HP. Draw 1 card. Exhaust.', ops: [{ k: 'heal', v: 7 }, { k: 'draw', v: 1 }] } }),
  flurryOfQuills: C('Flurry of Quills', 2, 'Attack', 'Ink', 'uncommon', '🪶', 'enemy',
    'Deal 3 damage 4 times.', [{ k: 'dmg', v: 3, hits: 4 }],
    { up: { text: 'Deal 4 damage 4 times.', ops: [{ k: 'dmg', v: 4, hits: 4 }] } }),
  anchorDrop: C('Anchor Drop', 3, 'Attack', 'Ward', 'uncommon', '⚓', 'enemy',
    'Deal 24 damage. Apply 2 Weak.', [{ k: 'dmg', v: 24 }, { k: 'weak', v: 2 }],
    { up: { text: 'Deal 32 damage. Apply 3 Weak.', ops: [{ k: 'dmg', v: 32 }, { k: 'weak', v: 3 }] } }),
};

export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');

export function cardView(inst) {
  const def = CARDS[inst.id];
  if (inst.up && def.up) {
    return { ...def, ...def.up, name: def.name + '+', id: inst.id, upgraded: true,
      cost: inst.costOverride ?? def.up.cost ?? def.cost };
  }
  return { ...def, id: inst.id, upgraded: false, cost: inst.costOverride ?? def.cost };
}

// Deterministic uids for engine-created cards (keeps runs reproducible).
let uidCounter = 0;
export function nextUid(prefix) { return `${prefix}${++uidCounter}`; }
export function resetUids() { uidCounter = 0; }
export function makeCard(id, up = false) {
  return { uid: nextUid('c'), id, up };
}
