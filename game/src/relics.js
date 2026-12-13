// Nine relics, each bending one of the three engines (Tide / Soak / Combo).
export const RELICS = {
  brasskey: { name: 'Brass Post Key', icon: '🗝️', text: 'Start each combat with 8 Block.' },
  tidegauge: { name: 'Tide Gauge', icon: '🧭', text: 'High Tide: your attacks deal +2.' },
  inkwell: { name: 'Bottomless Inkwell', icon: '🖋️', text: 'Soak you apply is +1.' },
  waxstamp: { name: 'Wax Stamp of Office', icon: '🔴', text: 'Every 3rd card each turn: gain 1 Energy.' },
  oilcloth: { name: 'Oilcloth Satchel', icon: '🎒', text: 'Retain cards also gain +2 Block when held.' },
  bellrope: { name: 'Bell Rope', icon: '🪢', text: 'Combat start: apply 3 Soak to all foes.' },
  dryboots: { name: 'Dry Boots (Impossible)', icon: '🥾', text: 'Low Tide: gain 3 Block at turn start.' },
  gullfeather: { name: 'Gull Feather Quill', icon: '🪶', text: 'Draw +1 card on turn 1 of each combat.' },
  laststamp: { name: 'The Last Stamp', icon: '👑', text: 'Heal 4 after each victory. Max HP +8.' },
};
export const RELIC_POOL = Object.keys(RELICS);
