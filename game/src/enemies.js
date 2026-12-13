// Foes of the drowned causeway. Each has a readable intent cycle:
// attack (xN multi-hit), block, buff (+Strength), debuff (adds Soggy to your discard).
export const ENEMIES = {
  gull: { name: 'Stamp-Thief Gull', hp: 26, icon: '🕊️', hue: 200, blurb: 'Steals stamps. And fingers.',
    cycle: [{ k: 'attack', n: 6 }, { k: 'attack', n: 4, hits: 2 }, { k: 'buff', n: 2 }] },
  crab: { name: 'Postbox Hermit Crab', hp: 34, icon: '🦀', hue: 12, blurb: 'Lives in a red postbox. Rent-free.',
    cycle: [{ k: 'block', n: 8 }, { k: 'attack', n: 9 }, { k: 'attack', n: 7 }] },
  wraith: { name: 'Undelivered Wraith', hp: 30, icon: '👻', hue: 265, blurb: 'A letter nobody ever opened.',
    cycle: [{ k: 'debuff', n: 1 }, { k: 'attack', n: 8 }, { k: 'attack', n: 5, hits: 2 }] },
  eel: { name: 'Telegraph Eel', hp: 28, icon: '🐍', hue: 150, blurb: 'Hums in Morse. Mostly threats.',
    cycle: [{ k: 'attack', n: 5, hits: 2 }, { k: 'buff', n: 2 }, { k: 'attack', n: 11 }] },
  barnacle: { name: 'Barnacle Knight', hp: 38, icon: '🐚', hue: 35, blurb: 'Sworn to a tide that left.',
    cycle: [{ k: 'attack', n: 10 }, { k: 'block', n: 12 }, { k: 'attack', n: 6, hits: 2 }] },
  jelly: { name: 'Parcel Jellyfish', hp: 24, icon: '🪼', hue: 320, blurb: 'Fragile. Handle with tongs.',
    cycle: [{ k: 'attack', n: 7 }, { k: 'debuff', n: 1 }, { k: 'attack', n: 4, hits: 3 }] },
  keeper: { name: 'Lantern Keeper, Drowned', hp: 35, icon: '🏮', hue: 45, blurb: 'Still lights the way. Wrong way.',
    cycle: [{ k: 'buff', n: 3 }, { k: 'attack', n: 12 }, { k: 'block', n: 10 }] },
  // elite
  admiral: { name: 'ELITE: Admiral of the Ebb', hp: 68, icon: '⚓', hue: 220, elite: true,
    blurb: 'Commands the water that took his fleet.',
    cycle: [{ k: 'attack', n: 8, hits: 2 }, { k: 'debuff', n: 2 }, { k: 'attack', n: 16 }, { k: 'block', n: 14 }] },
  // boss, three phases keyed to HP fraction
  postmaster: { name: 'THE DROWNED POSTMASTER', hp: 128, icon: '📮', hue: 0, boss: true,
    blurb: 'He still sorts the mail of the drowned. Yours is next.',
    phases: [
      { until: 0.66, label: 'Phase I — Sorting', cycle: [{ k: 'attack', n: 11 }, { k: 'debuff', n: 1 }, { k: 'attack', n: 6, hits: 2 }] },
      { until: 0.33, label: 'Phase II — Dead Letters', cycle: [{ k: 'buff', n: 3 }, { k: 'attack', n: 9, hits: 2 }, { k: 'block', n: 16 }] },
      { until: 0, label: 'Phase III — Final Post', cycle: [{ k: 'attack', n: 20 }, { k: 'attack', n: 7, hits: 3 }, { k: 'debuff', n: 2 }] },
    ] },
};
// Soggy Letter: the curse card foes stuff into your deck.
export const SOGGY = { name: 'Soggy Letter', cost: 1, type: 'Curse', icon: '💧',
  text: 'Unplayable. At end of turn, lose 2 HP.' };
export function intentOf(foe) {
  const def = ENEMIES[foe.kind];
  if (def.phases) {
    const frac = foe.hp / foe.maxHp;
    const phase = def.phases.find((p) => frac > p.until) || def.phases[def.phases.length - 1];
    return { ...phase.cycle[foe.step % phase.cycle.length], phase: phase.label };
  }
  return def.cycle[foe.step % def.cycle.length];
}
export function intentLabel(intent, foe) {
  const str = foe.strength || 0;
  if (intent.k === 'attack') {
    const per = intent.n + str;
    return intent.hits ? `⚔ ATTACKS ${per}×${intent.hits}` : `⚔ ATTACKS ${per}`;
  }
  if (intent.k === 'block') return `🛡 BLOCKS ${intent.n}`;
  if (intent.k === 'buff') return `⬆ +${intent.n} STRENGTH`;
  return `💧 SOGGY ×${intent.n}`;
}
export function encounterFor(row, rng) {
  // rows 0..7 fights, row 8 boss; deeper rows field meaner, larger packs.
  if (row >= 8) return ['postmaster'];
  const early = ['gull', 'crab', 'jelly', 'wraith'];
  const mid = ['eel', 'wraith', 'barnacle', 'gull', 'keeper'];
  const late = ['barnacle', 'keeper', 'eel', 'jelly', 'wraith'];
  const pool = row < 2 ? early : row < 5 ? mid : late;
  const count = row === 0 ? 1 : row < 5 ? rng.int(1, 2) : rng.int(2, 3);
  const pack = [];
  for (let i = 0; i < count; i++) pack.push(rng.pick(pool));
  return pack;
}
