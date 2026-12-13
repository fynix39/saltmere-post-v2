// Run structure: map traversal, node resolution, rewards, shop, events.
import { makeRng } from './rng.js';
import { CARDS, STARTER_DECK, REWARD_POOL } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { RELIC_POOL } from './relics.js';
import { generateMap, EVENTS } from './mapgen.js';
import { startCombat, newCardInst, heal } from './combat.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: 84, maxHp: 84, gold: 65, kills: 0,
    deck: STARTER_DECK.map(newCardInst),
    relics: [], map: generateMap(rng),
    row: 0, col: null, reachable: [0, 1],
    combat: null, reward: [], rewardNote: '', shop: [], event: null, eventResult: '',
    pendingRelic: false,
  };
}
export function enterNode(run, idx) {
  const node = run.map[run.row][idx];
  run.col = idx;
  run.reachable = node.next || [];
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    const kinds = node.type === 'elite' ? ['admiral']
      : node.type === 'boss' ? ['postmaster'] : encounterFor(run.row, run.rng);
    startCombat(run, kinds);
    run.screen = 'combat';
    run.nodeType = node.type;
  } else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { stockShop(run); run.screen = 'shop'; }
  else { run.event = run.rng.pick(EVENTS); run.eventResult = ''; run.screen = 'event'; }
}
export function afterCombat(run) {
  const c = run.combat;
  if (c.over === 'lose') { run.screen = 'defeat'; return; }
  if (run.nodeType === 'boss') { run.screen = 'victory'; return; }
  const gold = run.nodeType === 'elite' ? run.rng.int(38, 52) : run.rng.int(16, 30);
  run.gold += gold;
  heal(run, 3); // a breather on the causeway
  if (run.relics.includes('laststamp')) heal(run, 4);
  run.pendingRelic = run.nodeType === 'elite';
  run.reward = rollReward(run);
  run.rewardNote = `+${gold} gold${run.pendingRelic ? ' and an elite relic' : ''}. The tide gives back what it owes.`;
  run.screen = 'reward';
}
function rollReward(run) {
  const picks = new Set();
  while (picks.size < 3) {
    const rarity = run.rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10 + run.row]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity);
    picks.add(run.rng.pick(pool));
  }
  return [...picks];
}
export function takeReward(run, idx) {
  if (idx !== null && run.reward[idx]) run.deck.push(newCardInst(run.reward[idx]));
  if (run.pendingRelic) { gainRelic(run); run.pendingRelic = false; }
  advance(run);
}
export function gainRelic(run) {
  const pool = RELIC_POOL.filter((id) => !run.relics.includes(id));
  if (!pool.length) { run.gold += 40; return null; }
  const id = run.rng.pick(pool);
  run.relics.push(id);
  if (id === 'laststamp') { run.maxHp += 8; heal(run, 8); }
  return id;
}
export function advance(run) {
  run.row++;
  run.screen = run.row >= 9 ? 'victory' : 'map';
}
function stockShop(run) {
  const cards = rollReward(run).map((id) => ({
    kind: 'card', id, sold: false,
    price: { common: 45, uncommon: 70, rare: 110 }[CARDS[id].rarity] + run.rng.int(-5, 10),
  }));
  const relicPool = RELIC_POOL.filter((id) => !run.relics.includes(id));
  run.shop = [...cards,
    ...(relicPool.length ? [{ kind: 'relic', id: run.rng.pick(relicPool), price: 145, sold: false }] : []),
    { kind: 'service', icon: '✂️', label: 'Prune a card', text: 'Remove a random starter/curse from the deck.', price: 60, sold: false },
    { kind: 'service', icon: '🍵', label: 'Hot tea & bandages', text: 'Heal 18 HP.', price: 40, sold: false },
  ];
}
export function buyItem(run, idx) {
  const item = run.shop[idx];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  if (item.kind === 'card') run.deck.push(newCardInst(item.id));
  else if (item.kind === 'relic') {
    run.relics.push(item.id);
    if (item.id === 'laststamp') { run.maxHp += 8; heal(run, 8); }
  } else if (item.label.startsWith('Prune')) {
    const removable = run.deck.map((d, i) => [d, i])
      .filter(([d]) => d.id === 'soggy' || CARDS[d.id].rarity === 'starter');
    if (removable.length) run.deck.splice(run.rng.pick(removable)[1], 1);
  } else heal(run, 18);
  return true;
}
export function resolveEvent(run, idx) {
  const fx = run.event.choices[idx].fx;
  if (fx === 'openLetter') {
    const rares = REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare');
    const id = run.rng.pick(rares);
    run.deck.push(newCardInst(id)); run.hp = Math.max(1, run.hp - 6);
    run.eventResult = `It reads: “You will need ${CARDS[id].name}.” It is in your satchel. The paper cut costs 6 HP.`;
  } else if (fx === 'heal10') { heal(run, 10); run.eventResult = 'The ashes smell of salt and relief. +10 HP.'; }
  else if (fx === 'buyRelic') {
    if (run.gold >= 30) { run.gold -= 30; const id = gainRelic(run); run.eventResult = `He poles you across, humming. You gain ${id ? 'a relic' : '40 gold'}.`; }
    else run.eventResult = '“No gold, no crossing.” He shrugs with all four arms.';
  } else if (fx === 'removeCard') {
    const starters = run.deck.map((d, i) => [d, i]).filter(([d]) => CARDS[d.id]?.rarity === 'starter');
    if (starters.length) run.deck.splice(run.rng.pick(starters)[1], 1);
    run.eventResult = 'You forget your first day on the job. The deck feels lighter.';
  } else if (fx === 'heal16') { heal(run, 16); run.eventResult = 'Dry socks. Actual dry socks. +16 HP.'; }
  else if (fx === 'upgradeRandom') {
    const plain = run.deck.filter((d) => d.id !== 'soggy' && !d.up);
    if (plain.length) { const d = run.rng.pick(plain); d.up = true; run.eventResult = `${CARDS[d.id].name} is honed to ${CARDS[d.id].name}+.`; }
    else run.eventResult = 'Everything is already sharp.';
  } else run.eventResult = 'The wet way it is. Your boots file a complaint.';
}
export function restHeal(run) { heal(run, Math.round(run.maxHp * 0.3)); advance(run); }
export function restUpgrade(run, deckIdx) {
  const d = run.deck[deckIdx];
  if (d && d.id !== 'soggy' && !d.up) { d.up = true; advance(run); return true; }
  return false;
}
export { ENEMIES };
