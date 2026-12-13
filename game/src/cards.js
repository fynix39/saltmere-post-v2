// The 22 cards of Saltmere Post. Three interlocking engines:
//  TIDE  - the sea alternates High/Low every turn; cards cash the current tide.
//  SOAK  - ink-soaked foes drip damage each turn and feed draw cards.
//  COMBO - every card played this turn arms the finishers; Retain holds the plan.
export const CARDS = {
  // starter deck
  letterknife: { name: 'Letter Knife', cost: 1, type: 'Attack', rarity: 'starter', icon: '🗡️', art: 'knife',
    text: 'Deal 7 damage.', up: 'Deal 10 damage.', fx: { dmg: 7 }, upFx: { dmg: 10 } },
  oilskin: { name: 'Oilskin Coat', cost: 1, type: 'Skill', rarity: 'starter', icon: '🧥', art: 'coat',
    text: 'Gain 6 Block.', up: 'Gain 9 Block.', fx: { block: 6 }, upFx: { block: 9 } },
  waxseal: { name: 'Wax Seal', cost: 1, type: 'Skill', rarity: 'starter', icon: '🕯️', art: 'seal',
    text: 'Apply 3 Soak. Draw 1.', up: 'Apply 5 Soak. Draw 1.', fx: { soak: 3, draw: 1 }, upFx: { soak: 5, draw: 1 } },
  // commons
  tidehook: { name: 'Tide Hook', cost: 1, type: 'Attack', rarity: 'common', icon: '🪝', art: 'hook',
    text: 'Deal 6. High Tide: +5 more.', up: 'Deal 8. High Tide: +7 more.', fx: { dmg: 6, tideDmg: 5 }, upFx: { dmg: 8, tideDmg: 7 } },
  breakwater: { name: 'Breakwater', cost: 1, type: 'Skill', rarity: 'common', icon: '🌊', art: 'wave',
    text: 'Gain 5 Block. Low Tide: +6 more.', up: 'Gain 7 Block. Low Tide: +8 more.', fx: { block: 5, tideBlock: 6 }, upFx: { block: 7, tideBlock: 8 } },
  inkpot: { name: 'Spilled Inkpot', cost: 1, type: 'Skill', rarity: 'common', icon: '🖋️', art: 'ink',
    text: 'Apply 4 Soak to ALL foes.', up: 'Apply 6 Soak to ALL foes.', fx: { soakAll: 4 }, upFx: { soakAll: 6 } },
  quicksort: { name: 'Quick Sort', cost: 0, type: 'Skill', rarity: 'common', icon: '✉️', art: 'mail',
    text: 'Draw 2. Discard 1 at random.', up: 'Draw 3. Discard 1 at random.', fx: { draw: 2, discardRandom: 1 }, upFx: { draw: 3, discardRandom: 1 } },
  lanternswing: { name: 'Lantern Swing', cost: 1, type: 'Attack', rarity: 'common', icon: '🏮', art: 'lantern',
    text: 'Deal 5 to ALL foes.', up: 'Deal 8 to ALL foes.', fx: { dmgAll: 5 }, upFx: { dmgAll: 8 } },
  heldletter: { name: 'Held Letter', cost: 1, type: 'Attack', rarity: 'common', icon: '💌', art: 'letter', retain: true,
    text: 'Retain. Deal 8 + 3 per turn held.', up: 'Retain. Deal 11 + 4 per turn held.', fx: { dmg: 8, heldBonus: 3 }, upFx: { dmg: 11, heldBonus: 4 } },
  saltward: { name: 'Salt Ward', cost: 1, type: 'Skill', rarity: 'common', icon: '🧂', art: 'ward',
    text: 'Gain 4 Block. Foe is Weakened 1.', up: 'Gain 6 Block. Foe is Weakened 2.', fx: { block: 4, weak: 1 }, upFx: { block: 6, weak: 2 } },
  // uncommons
  undertow: { name: 'Undertow', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '🌀', art: 'spiral',
    text: 'Deal 9. Flip the Tide. Draw 1.', up: 'Deal 13. Flip the Tide. Draw 1.', fx: { dmg: 9, flipTide: 1, draw: 1 }, upFx: { dmg: 13, flipTide: 1, draw: 1 } },
  readreceipt: { name: 'Read Receipt', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '🧾', art: 'receipt',
    text: 'Draw 1 for every 4 Soak on foes (max 3).', up: 'Draw 1 for every 3 Soak on foes (max 4).', fx: { soakDraw: 4 }, upFx: { soakDraw: 3 } },
  posthaste: { name: 'Post Haste', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '🐎', art: 'horse', exhaust: true,
    text: 'Gain 1 Energy. Exhaust.', up: 'Gain 2 Energy. Exhaust.', fx: { energy: 1 }, upFx: { energy: 2 } },
  secondpost: { name: 'Second Post', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '📬', art: 'box', retain: true,
    text: 'Retain. Gain 5 Block. Next turn draw +2.', up: 'Retain. Gain 8 Block. Next turn draw +2.', fx: { block: 5, nextDraw: 2 }, upFx: { block: 8, nextDraw: 2 } },
  brinebite: { name: 'Brine Bite', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '🦀', art: 'crab',
    text: 'Deal 5. Foe Vulnerable 2 (takes +50%).', up: 'Deal 7. Foe Vulnerable 3.', fx: { dmg: 5, vuln: 2 }, upFx: { dmg: 7, vuln: 3 } },
  stormlantern: { name: 'Storm Lantern', cost: 2, type: 'Power', rarity: 'uncommon', icon: '⛈️', art: 'storm',
    text: 'Power: High Tide turns, deal 4 to ALL foes.', up: 'Power: High Tide turns, deal 6 to ALL foes.', fx: { power: 'storm', powerAmt: 4 }, upFx: { power: 'storm', powerAmt: 6 } },
  tidetables: { name: 'Tide Tables', cost: 1, type: 'Power', rarity: 'uncommon', icon: '📖', art: 'book',
    text: 'Power: when the Tide flips, draw 1.', up: 'Power: when the Tide flips, draw 1 and gain 3 Block.', fx: { power: 'tables', powerAmt: 0 }, upFx: { power: 'tables', powerAmt: 3 } },
  // rares
  drownedbell: { name: 'Drowned Bell', cost: 2, type: 'Attack', rarity: 'rare', icon: '🔔', art: 'bell',
    text: 'Deal 8 + 4 per card played this turn (Combo).', up: 'Deal 10 + 5 per Combo.', fx: { dmg: 8, comboBonus: 4 }, upFx: { dmg: 10, comboBonus: 5 } },
  finaldelivery: { name: 'Final Delivery', cost: 3, type: 'Attack', rarity: 'rare', icon: '📦', art: 'parcel', exhaust: true,
    text: 'Deal 24. If it kills, heal 6. Exhaust.', up: 'Deal 32. If it kills, heal 8. Exhaust.', fx: { dmg: 24, killHeal: 6 }, upFx: { dmg: 32, killHeal: 8 } },
  lighthouse: { name: 'Lighthouse Beam', cost: 2, type: 'Power', rarity: 'rare', icon: '🗼', art: 'tower',
    text: 'Power: at turn start, gain 4 Block and 1 Energy every other turn.', up: 'Power: at turn start, gain 6 Block and 1 Energy every other turn.', fx: { power: 'lighthouse', powerAmt: 4 }, upFx: { power: 'lighthouse', powerAmt: 6 } },
  returntosender: { name: 'Return to Sender', cost: 1, type: 'Skill', rarity: 'rare', icon: '↩️', art: 'return', retain: true,
    text: 'Retain. Gain Block equal to the biggest incoming hit.', up: 'Retain. Gain that Block + 6.', fx: { mirrorBlock: 0 }, upFx: { mirrorBlock: 6 } },
  kingtide: { name: 'King Tide', cost: 2, type: 'Skill', rarity: 'rare', icon: '👑', art: 'crown', exhaust: true,
    text: 'Set High Tide. Gain 2 Energy. Draw 2. Exhaust.', up: 'Set High Tide. Gain 2 Energy. Draw 3. Exhaust.', fx: { setTide: 'high', energy: 2, draw: 2 }, upFx: { setTide: 'high', energy: 2, draw: 3 } },
};
export const STARTER_DECK = ['letterknife', 'letterknife', 'letterknife', 'letterknife', 'letterknife',
  'oilskin', 'oilskin', 'oilskin', 'oilskin', 'waxseal'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export function cardFx(inst) {
  const def = CARDS[inst.id];
  return inst.up ? def.upFx : def.fx;
}
export function cardText(inst) {
  const def = CARDS[inst.id];
  return inst.up ? def.up : def.text;
}
