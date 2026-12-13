// Rendering: every screen is an HTML string over the painted backdrop.
// The combat frame is the cover: hand, energy, intents, tide, relics, log.
import { CARDS, cardText } from './cards.js';
import { ENEMIES, SOGGY, intentOf, intentLabel } from './enemies.js';
import { RELICS } from './relics.js';
import { NODE_META, ROW_NAMES } from './mapgen.js';
import { backdrop, foeArt, maraArt, cardArt } from './art.js';
import { incomingDamage } from './combat.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.round((hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}
export function topBar(run) {
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}<small>${esc(RELICS[id].name)}</small></span>`).join('');
  return `<header class="topbar">
    <div class="brand">✉ SALTMERE POST <small>v2 · Tide · Retain · Combo</small></div>
    <div class="topstats">
      <span class="stat hp">❤ ${run.hp}/${run.maxHp}</span>
      <span class="stat gold">🪙 ${run.gold}</span>
      <span class="stat">🗺 Depth ${Math.min(run.row + 1, 9)}/9 · ${esc(ROW_NAMES[Math.min(run.row, 8)])}</span>
      <span class="stat">🃏 Deck ${run.deck.length}</span>
      <span class="stat seed">seed ${esc(run.seed)}</span>
    </div>
    <div class="relicrow">${relics || '<span class="relic none">no relics yet</span>'}</div>
  </header>`;
}
export function cardHtml(inst, opts = {}) {
  if (inst.id === 'soggy') {
    return `<div class="card curse ${opts.cls || ''}" ${opts.attrs || ''}>
      <div class="card-cost">–</div><div class="card-name">${SOGGY.name}</div>
      <div class="card-art">${cardArt('wave')}</div>
      <div class="card-type">Curse</div><div class="card-text">${SOGGY.text}</div></div>`;
  }
  const def = CARDS[inst.id];
  const tags = [def.retain ? 'RETAIN' : '', def.exhaust ? 'EXHAUST' : ''].filter(Boolean).join(' · ');
  return `<div class="card ${def.type.toLowerCase()} ${def.rarity} ${opts.cls || ''}" ${opts.attrs || ''}>
    <div class="card-cost">${def.cost}</div>
    <div class="card-name">${esc(def.name)}${inst.up ? '+' : ''}</div>
    <div class="card-art">${cardArt(def.art)}</div>
    <div class="card-type">${def.type} · ${def.rarity}${tags ? ` · ${tags}` : ''}${inst.held ? ` · held ${inst.held}` : ''}</div>
    <div class="card-text">${esc(cardText(inst))}</div></div>`;
}
function foeHtml(run, foe) {
  const def = ENEMIES[foe.kind];
  const intent = intentOf(foe);
  const dead = foe.hp <= 0;
  const status = [
    foe.soak ? `<span class="chip soak">🖋 Soak ${foe.soak}</span>` : '',
    foe.strength ? `<span class="chip str">⬆ Str ${foe.strength}</span>` : '',
    foe.weak ? `<span class="chip weak">🧂 Weak ${foe.weak}</span>` : '',
    foe.vuln ? `<span class="chip vuln">🦀 Vuln ${foe.vuln}</span>` : '',
    foe.block ? `<span class="chip block">🛡 ${foe.block}</span>` : '',
  ].join('');
  const floats = run.combat.floaters.filter((f) => f.target === foe.idx)
    .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
  return `<div class="foe ${def.boss ? 'boss' : ''} ${dead ? 'dead' : ''}" data-action="target" data-idx="${foe.idx}">
    <div class="intent ${intent.k}">${dead ? '💀 DISSOLVED' : intentLabel(intent, foe)}</div>
    ${intent.phase ? `<div class="phase">${esc(intent.phase)}</div>` : ''}
    <div class="foe-stage">${foeArt(foe.kind, def.hue)}<div class="floaters">${floats}</div></div>
    <div class="foe-name">${def.icon} ${esc(def.name)}</div>
    ${hpBar(foe.hp, foe.maxHp, 'foe-hp')}
    <div class="chips">${status || '<span class="chip dim">no status</span>'}</div>
    <div class="foe-blurb">${esc(def.blurb)}</div>
    <div class="objective">${dead ? 'The tide reclaims it.' : `Next: ${intentLabel(intentOf({ ...foe, step: foe.step + 1 }), foe)} · Soak ticks ${foe.soak}/turn`}</div>
  </div>`;
}
export function combatHtml(run) {
  const c = run.combat;
  const incoming = incomingDamage(run);
  const hand = c.hand.map((inst) => {
    const playable = inst.id !== 'soggy' && CARDS[inst.id].cost <= c.energy;
    return cardHtml(inst, {
      cls: playable ? 'playable' : 'unplayable',
      attrs: `data-action="play" data-uid="${inst.uid}" title="Click, then click a foe (or it hits the first)"`,
    });
  }).join('');
  const powers = c.powers.map((p) => `<span class="chip power">${{ storm: '⛈ Storm Lantern', tables: '📖 Tide Tables', lighthouse: '🗼 Lighthouse' }[p.id]}</span>`).join('');
  const maraFloats = c.floaters.filter((f) => f.target === 'mara')
    .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
  return `${backdrop(c.tide, run.row)}
  <main class="screen combat">
    ${topBar(run)}
    <section class="battlefield">
      <div class="mara-panel">
        <div class="intent tide-${c.tide}">${c.tide === 'high' ? '🌊 HIGH TIDE · attacks surge' : '🏖 LOW TIDE · Block holds'}</div>
        <div class="foe-stage">${maraArt()}<div class="floaters">${maraFloats}</div></div>
        <div class="foe-name">✉ Mara Quill, last postwoman</div>
        ${hpBar(run.hp, run.maxHp, 'mara-hp')}
        <div class="chips">
          <span class="chip block">🛡 Block ${c.block}</span>
          <span class="chip combo">🔥 Combo ×${c.combo}</span>
          <span class="chip incoming">⚠ Incoming ${incoming}</span>
          ${powers}
        </div>
        <div class="objective">🎯 Deliver the last letter to the Drowned Post Office — Depth ${run.row + 1}/9, Turn ${c.turn}</div>
      </div>
      <div class="foes">${c.foes.map((f) => foeHtml(run, f)).join('')}</div>
      <aside class="log-panel">
        <h3>📜 Causeway Log</h3>
        ${c.log.map((l) => `<p>${esc(l)}</p>`).join('')}
        <div class="pile-counts">
          <span>🎒 Draw ${c.drawPile.length}</span><span>🗑 Discard ${c.discard.length}</span><span>🔥 Exhaust ${c.exhaust.length}</span>
        </div>
      </aside>
    </section>
    <section class="hand-row">
      <div class="energy-orb"><b>${c.energy}</b><small>/ ${c.maxEnergy} ⚡</small></div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
      <button class="end-turn" data-action="end">END TURN ➜<small>${c.tide === 'high' ? 'tide falls' : 'tide rises'}</small></button>
    </section>
  </main>`;
}
export function mapHtml(run) {
  const rows = run.map.map((row, r) => {
    const nodes = row.map((node, i) => {
      const reachable = run.screen === 'map' && r === run.row && (run.col === null || run.reachable.includes(i));
      const here = r === run.row - 1 && i === run.col;
      const done = r < run.row;
      const meta = NODE_META[node.type];
      return `<button class="node ${node.type} ${reachable ? 'reachable' : ''} ${here ? 'here' : ''} ${done ? 'done' : ''}"
        ${reachable ? `data-action="node" data-idx="${i}"` : 'disabled'}>
        <span class="node-icon">${meta.icon}</span><small>${meta.label}</small></button>`;
    }).join('<span class="node-link"></span>');
    return `<div class="map-row ${r === run.row ? 'current' : ''}">
      <span class="row-name">${r + 1}. ${esc(ROW_NAMES[r])}</span><div class="row-nodes">${nodes}</div></div>`;
  }).reverse().join('');
  const legend = Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join('');
  return `${backdrop('low', run.row)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel map-panel">
      <h2>🗺 The Drowned Causeway</h2>
      <p class="lede">Nine depths of flooded road between Mara and the Drowned Post Office.
      Pick a glowing node. Elites guard relics; rests mend or upgrade; the tide waits for no postwoman.</p>
      <div class="map-rows">${rows}</div>
      <div class="legend">${legend}</div>
    </section></main>`;
}
export function deckStrip(run, title = 'Your satchel') {
  const counts = {};
  for (const d of run.deck) {
    const key = d.id + (d.up ? '+' : '');
    counts[key] = (counts[key] || 0) + 1;
  }
  const chips = Object.entries(counts).map(([key, n]) => {
    const id = key.replace('+', '');
    const name = id === 'soggy' ? 'Soggy Letter' : CARDS[id].name + (key.endsWith('+') ? '+' : '');
    return `<span class="deck-chip">${esc(name)} ×${n}</span>`;
  }).join('');
  return `<div class="deck-strip"><h3>🎒 ${title} (${run.deck.length} cards)</h3><div>${chips}</div></div>`;
}
export function rewardHtml(run) {
  const cards = run.reward.map((id, i) =>
    cardHtml({ id, up: false, held: 0 }, { cls: 'reward-card', attrs: `data-action="reward" data-idx="${i}"` })).join('');
  return `${backdrop('high', run.row)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel">
      <h2>🏆 Spoils of the Causeway</h2>
      <p class="lede">${esc(run.rewardNote)} Choose one card for the satchel — or skip and keep the deck lean.</p>
      <div class="reward-row">${cards}</div>
      <button class="big-btn ghost" data-action="skip-reward">Skip — keep the deck lean</button>
      ${deckStrip(run)}
    </section></main>`;
}
export function restHtml(run) {
  return `${backdrop('low', run.row)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel">
      <h2>🛏 Last Dry Doorstep</h2>
      <p class="lede">A dry step, a kettle, ten minutes of not drowning. Mara has ${run.hp}/${run.maxHp} HP.</p>
      <div class="choice-row">
        <button class="choice" data-action="rest-heal">🍵 Rest<small>Heal ${Math.round(run.maxHp * 0.3)} HP</small></button>
        <button class="choice" data-action="rest-upgrade">🔨 Hone a card<small>Upgrade one card permanently</small></button>
      </div>
      <div class="upgrade-grid">${run.deck.map((d, i) => d.id !== 'soggy' && !d.up
        ? cardHtml(d, { cls: 'mini', attrs: `data-action="upgrade" data-idx="${i}"` }) : '').join('')}</div>
    </section></main>`;
}
export function shopHtml(run) {
  const items = run.shop.map((item, i) => {
    if (item.kind === 'card') return `<div class="shop-item">${cardHtml({ id: item.id, up: false, held: 0 }, { cls: 'mini' })}
      <button class="big-btn" data-action="buy" data-idx="${i}" ${run.gold < item.price || item.sold ? 'disabled' : ''}>${item.sold ? 'SOLD' : `🪙 ${item.price}`}</button></div>`;
    if (item.kind === 'relic') return `<div class="shop-item relic-item"><div class="relic-big">${RELICS[item.id].icon}</div>
      <b>${esc(RELICS[item.id].name)}</b><p>${esc(RELICS[item.id].text)}</p>
      <button class="big-btn" data-action="buy" data-idx="${i}" ${run.gold < item.price || item.sold ? 'disabled' : ''}>${item.sold ? 'SOLD' : `🪙 ${item.price}`}</button></div>`;
    return `<div class="shop-item relic-item"><div class="relic-big">${item.icon}</div><b>${esc(item.label)}</b><p>${esc(item.text)}</p>
      <button class="big-btn" data-action="buy" data-idx="${i}" ${run.gold < item.price || item.sold ? 'disabled' : ''}>${item.sold ? 'DONE' : `🪙 ${item.price}`}</button></div>`;
  }).join('');
  return `${backdrop('low', run.row)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel">
      <h2>🛒 The Gullmarket Stall</h2>
      <p class="lede">“Everything must go. The sea insists.” You have 🪙 ${run.gold}.</p>
      <div class="shop-row">${items}</div>
      <button class="big-btn ghost" data-action="leave">Leave the stall ➜</button>
      ${deckStrip(run)}
    </section></main>`;
}
export function eventHtml(run) {
  const ev = run.event;
  return `${backdrop('high', run.row)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel event-panel">
      <h2>✉ ${esc(ev.title)}</h2>
      <p class="lede">${esc(ev.body)}</p>
      ${run.eventResult ? `<p class="event-result">${esc(run.eventResult)}</p>
        <button class="big-btn" data-action="leave">Back to the causeway ➜</button>`
        : `<div class="choice-row">${ev.choices.map((ch, i) =>
          `<button class="choice" data-action="event" data-idx="${i}">${esc(ch.label)}</button>`).join('')}</div>`}
      ${deckStrip(run)}
    </section></main>`;
}
export function titleHtml(run) {
  return `${backdrop('high', 0)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel title-panel">
      <h1>✉ SALTMERE POST</h1>
      <p class="subtitle">v2 — Tide · Retain · Combo · Soak</p>
      <p class="lede">The sea took Saltmere, but the mail must go through. Postwoman
      <b>Mara Quill</b> crosses nine depths of drowned causeway to deliver one last letter
      to the Drowned Postmaster. Build her deck from 22 cards, ride the alternating
      <b>Tide</b>, hold <b>Retain</b> cards for the perfect turn, soak foes in ink, and
      finish with a <b>Combo</b> bell-toll.</p>
      <div class="howto">
        <span>🃏 Draw 5 · ⚡ 3 Energy</span><span>🌊 Tide flips every turn</span>
        <span>⚔ Enemy intents are shown</span><span>🗺 Branching 9-row map</span>
        <span>⚓ Elite + 3-phase boss</span><span>🛏 Rest · 🛒 Shop · ✉ Events</span>
      </div>
      <button class="big-btn start" data-action="start">📬 Begin the delivery</button>
      <p class="seed-note">Seeded run: add <code>?seed=anything</code> · Autopilot: <code>?auto=play</code></p>
    </section></main>`;
}
export function endHtml(run) {
  const won = run.screen === 'victory';
  return `${backdrop(won ? 'low' : 'high', 8)}<main class="screen panel-screen">${topBar(run)}
    <section class="panel title-panel">
      <h1>${won ? '📬 DELIVERED!' : '🌊 THE TIDE TAKES HER'}</h1>
      <p class="lede">${won
        ? 'The Drowned Postmaster stamps the last letter himself, and the sea, satisfied, lets the dawn in.'
        : `Mara sinks at Depth ${run.row + 1} (${esc(ROW_NAMES[run.row])}), satchel full of other people’s goodbyes.`}</p>
      <div class="howto">
        <span>🗺 Depth reached ${run.row + 1}/9</span><span>💀 Foes dissolved ${run.kills}</span>
        <span>🃏 Deck ${run.deck.length} cards</span><span>🏺 Relics ${run.relics.length}</span>
        <span>❤ HP ${run.hp}/${run.maxHp}</span><span>🪙 Gold ${run.gold}</span>
      </div>
      ${deckStrip(run, 'Final satchel')}
      <button class="big-btn start" data-action="restart">✉ New delivery (same seed)</button>
    </section></main>`;
}
