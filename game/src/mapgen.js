// The causeway: 9 rows of branching nodes from Saltmere pier to the Drowned
// Post Office. Row 8 is the boss; row 7 is always a rest before the door.
export const ROW_NAMES = ['Saltmere Pier', 'Gullmarket Steps', 'The Sunken Arcade', 'Widow’s Causeway',
  'Telegraph Flats', 'The Sorting Yards', 'Lantern Row', 'Last Dry Doorstep', 'Drowned Post Office'];
export const NODE_META = {
  fight: { icon: '⚔', label: 'Fight' }, elite: { icon: '⚓', label: 'Elite' },
  rest: { icon: '🛏', label: 'Rest' }, shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '✉', label: 'Event' }, boss: { icon: '📮', label: 'BOSS' },
};
export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < 9; r++) {
    if (r === 8) { rows.push([{ type: 'boss', col: 1 }]); continue; }
    if (r === 7) { rows.push([{ type: 'rest', col: 0 }, { type: 'shop', col: 1 }, { type: 'rest', col: 2 }]); continue; }
    const count = r === 0 ? 2 : rng.int(2, 3);
    const cols = count === 2 ? [0, 2] : [0, 1, 2];
    const row = cols.map((col) => ({ type: nodeType(r, rng), col }));
    if (r === 0) row.forEach((n) => { n.type = 'fight'; });
    rows.push(row);
  }
  // edges: each node links to the nearest node(s) in the next row
  for (let r = 0; r < 8; r++) {
    for (const node of rows[r]) {
      node.next = rows[r + 1]
        .filter((m) => Math.abs(m.col - node.col) <= 1)
        .map((m) => rows[r + 1].indexOf(m));
      if (!node.next.length) node.next = [0];
    }
  }
  return rows;
}
function nodeType(row, rng) {
  return rng.weighted([
    ['fight', 46], ['event', 16], ['shop', 12],
    ['rest', 12], ['elite', row >= 2 ? 14 : 0],
  ]);
}
export const EVENTS = [
  { title: 'A Letter Addressed to You', body: 'The handwriting is yours. The postmark is tomorrow.',
    choices: [
      { label: 'Open it (+1 rare card, lose 6 HP)', fx: 'openLetter' },
      { label: 'Burn it unopened (heal 10)', fx: 'heal10' },
    ] },
  { title: 'The Ferryman of Parcels', body: '“One crossing, one memory. Or thirty gold. I am flexible.”',
    choices: [
      { label: 'Pay 30 gold (gain a relic)', fx: 'buyRelic' },
      { label: 'Give a memory (remove a card)', fx: 'removeCard' },
      { label: 'Walk the wet way (nothing)', fx: 'nothing' },
    ] },
  { title: 'A Dry Room, Somehow', body: 'Inside the flooded arcade: one dry room, a kettle, a chair that remembers sitters.',
    choices: [
      { label: 'Rest properly (heal 16)', fx: 'heal16' },
      { label: 'Sharpen everything (upgrade a random card)', fx: 'upgradeRandom' },
    ] },
];
