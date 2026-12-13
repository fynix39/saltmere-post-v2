// Combat rules: zones (draw/hand/discard/exhaust), the Tide clock, Soak ticks,
// Combo counting, enemy intents. Pure state transitions; render.js only draws.
import { CARDS, cardFx } from './cards.js';
import { ENEMIES, intentOf } from './enemies.js';

let uid = 1;
export const newCardInst = (id) => ({ uid: uid++, id, up: false, held: 0 });

export function startCombat(run, kinds) {
  const c = {
    foes: kinds.map((kind, i) => {
      const def = ENEMIES[kind];
      const scale = def.boss || def.elite ? 0 : run.row * 1;
      return { kind, idx: i, hp: def.hp + scale, maxHp: def.hp + scale,
        block: 0, strength: 0, soak: 0, weak: 0, vuln: 0, step: 0 };
    }),
    drawPile: run.rng.shuffle(run.deck.map((d) => ({ ...d, held: 0 }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: 0, turn: 0, combo: 0,
    tide: 'high', powers: [], nextDrawBonus: 0, log: [], floaters: [],
    over: null, // 'win' | 'lose'
  };
  run.combat = c;
  if (run.relics.includes('brasskey')) c.block += 8;
  if (run.relics.includes('bellrope')) c.foes.forEach((f) => { f.soak += 3; });
  log(run, `⚔ ${c.foes.map((f) => ENEMIES[f.kind].name).join(' + ')} blocks the causeway!`);
  beginTurn(run, true);
  return c;
}
export function log(run, msg) {
  run.combat.log.unshift(msg);
  run.combat.log = run.combat.log.slice(0, 7);
}
function floater(run, target, text, cls) {
  run.combat.floaters.push({ target, text, cls, id: Math.random() });
  run.combat.floaters = run.combat.floaters.slice(-8);
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
      log(run, '♻ Discard reshuffled into the satchel.');
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    c.hand.push(c.drawPile.pop());
  }
}
function beginTurn(run, first = false) {
  const c = run.combat;
  c.turn++; c.combo = 0; c.energy = c.maxEnergy;
  if (!first) {
    flipTide(run, 'the sea turns');
    c.block = 0;
  }
  for (const p of c.powers) {
    if (p.id === 'lighthouse') {
      c.block += p.amt;
      if (c.turn % 2 === 0) c.energy += 1;
      log(run, `🗼 Lighthouse Beam: +${p.amt} Block.`);
    }
    if (p.id === 'storm' && c.tide === 'high') {
      log(run, `⛈ Storm Lantern strikes all foes for ${p.amt}.`);
      c.foes.filter((f) => f.hp > 0).forEach((f) => dealDamage(run, f, p.amt, 'storm'));
    }
  }
  if (c.tide === 'low' && run.relics.includes('dryboots')) c.block += 3;
  let draw = 5 + c.nextDrawBonus; c.nextDrawBonus = 0;
  if (first && run.relics.includes('gullfeather')) draw += 1;
  drawCards(run, draw);
  log(run, `— Turn ${c.turn}: ${c.tide === 'high' ? '🌊 HIGH TIDE (attacks surge)' : '🏖 LOW TIDE (Block holds)'} —`);
}
export function flipTide(run, why) {
  const c = run.combat;
  c.tide = c.tide === 'high' ? 'low' : 'high';
  log(run, `🌊 Tide flips to ${c.tide.toUpperCase()} (${why}).`);
  for (const p of c.powers) if (p.id === 'tables') {
    drawCards(run, 1);
    if (p.amt) c.block += p.amt;
    log(run, '📖 Tide Tables: draw 1.');
  }
}
export function dealDamage(run, foe, amount, source = 'card') {
  if (foe.hp <= 0) return 0;
  let dmg = amount;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(foe.block, dmg);
  foe.block -= absorbed; dmg -= absorbed;
  foe.hp -= dmg;
  floater(run, foe.idx, `-${dmg + absorbed}`, absorbed && !dmg ? 'blocked' : 'hurt');
  if (foe.hp <= 0) {
    foe.hp = 0;
    log(run, `💀 ${ENEMIES[foe.kind].name} dissolves into the tide!`);
    run.kills++;
  }
  checkEnd(run);
  return dmg;
}
function applySoak(run, foe, n) {
  const total = n + (run.relics.includes('inkwell') ? 1 : 0);
  foe.soak += total;
  floater(run, foe.idx, `🖋 Soak ${foe.soak}`, 'soak');
}
export function canPlay(run, inst) {
  const c = run.combat;
  if (inst.id === 'soggy') return false;
  return CARDS[inst.id].cost <= c.energy && !c.over;
}
export function playCard(run, inst, targetIdx) {
  const c = run.combat;
  const def = CARDS[inst.id];
  if (!canPlay(run, inst)) return false;
  const fx = cardFx(inst);
  c.energy -= def.cost;
  c.hand = c.hand.filter((h) => h.uid !== inst.uid);
  const alive = c.foes.filter((f) => f.hp > 0);
  const target = c.foes[targetIdx] && c.foes[targetIdx].hp > 0 ? c.foes[targetIdx] : alive[0];
  c.combo++;
  if (run.relics.includes('waxstamp') && c.combo % 3 === 0) { c.energy += 1; log(run, '🔴 Wax Stamp: +1 Energy.'); }
  log(run, `${def.icon} Mara plays ${def.name}${inst.up ? '+' : ''} (Combo ×${c.combo}).`);
  let killed = false;
  const hit = (foe, base) => {
    let dmg = base;
    if (c.tide === 'high' && run.relics.includes('tidegauge')) dmg += 2;
    const before = foe.hp;
    dealDamage(run, foe, dmg);
    if (before > 0 && foe.hp <= 0) killed = true;
  };
  if (fx.setTide && c.tide !== fx.setTide) flipTide(run, 'King Tide commands it');
  if (fx.dmg && target) {
    let dmg = fx.dmg + (fx.heldBonus ? fx.heldBonus * inst.held : 0)
      + (fx.comboBonus ? fx.comboBonus * (c.combo - 1) : 0)
      + (fx.tideDmg && c.tide === 'high' ? fx.tideDmg : 0);
    hit(target, dmg);
  }
  if (fx.dmgAll) alive.forEach((f) => hit(f, fx.dmgAll));
  if (fx.soak && target) applySoak(run, target, fx.soak);
  if (fx.soakAll) alive.forEach((f) => applySoak(run, f, fx.soakAll));
  if (fx.weak && target) { target.weak += fx.weak; log(run, `🧂 ${ENEMIES[target.kind].name} Weakened.`); }
  if (fx.vuln && target) { target.vuln += fx.vuln; log(run, `🦀 ${ENEMIES[target.kind].name} is Vulnerable!`); }
  if (fx.block) c.block += fx.block + (fx.tideBlock && c.tide === 'low' ? fx.tideBlock : 0);
  if (fx.mirrorBlock !== undefined) {
    const biggest = Math.max(0, ...alive.map((f) => {
      const i = intentOf(f);
      return i.k === 'attack' ? (i.n + f.strength) * (i.hits || 1) : 0;
    }));
    c.block += biggest + fx.mirrorBlock;
    log(run, `↩ Return to Sender: +${biggest + fx.mirrorBlock} Block.`);
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.nextDraw) c.nextDrawBonus += fx.nextDraw;
  if (fx.power) { c.powers.push({ id: fx.power, amt: fx.powerAmt }); log(run, `${def.icon} ${def.name} is lit for the fight.`); }
  if (fx.flipTide) flipTide(run, 'Undertow drags it');
  if (fx.soakDraw) {
    const totalSoak = alive.reduce((s, f) => s + f.soak, 0);
    const n = Math.min(inst.up ? 4 : 3, Math.floor(totalSoak / fx.soakDraw));
    if (n) log(run, `🧾 Read Receipt: draw ${n}.`);
    drawCards(run, n);
  }
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.discardRandom && c.hand.length) {
    const i = Math.floor(run.rng.next() * c.hand.length);
    const [gone] = c.hand.splice(i, 1);
    c.discard.push(gone);
    log(run, `✉ Misfiled ${gone.id === 'soggy' ? 'Soggy Letter' : CARDS[gone.id].name}.`);
  }
  if (fx.killHeal && killed) { heal(run, fx.killHeal); log(run, `📦 Delivered. Healed ${fx.killHeal}.`); }
  if (def.exhaust || def.type === 'Power') c.exhaust.push(inst); else c.discard.push(inst);
  checkEnd(run);
  return true;
}
export function heal(run, n) { run.hp = Math.min(run.maxHp, run.hp + n); }
export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  // retained cards stay and grow; the rest are discarded; Soggy bites
  const kept = [];
  for (const inst of c.hand) {
    if (inst.id === 'soggy') {
      run.hp -= 2;
      floater(run, 'mara', '-2 💧', 'hurt');
      log(run, '💧 A Soggy Letter seeps: Mara loses 2 HP.');
      c.discard.push(inst);
    } else if (CARDS[inst.id].retain) {
      inst.held++;
      kept.push(inst);
      if (run.relics.includes('oilcloth')) c.block += 2;
    } else c.discard.push(inst);
  }
  c.hand = kept;
  if (run.hp <= 0) { run.hp = 0; c.over = 'lose'; return; }
  // Soak ticks before foes act
  for (const foe of c.foes) {
    if (foe.hp > 0 && foe.soak > 0) {
      log(run, `🖋 Soak drips on ${ENEMIES[foe.kind].name}: ${foe.soak} damage.`);
      foe.hp -= foe.soak;
      floater(run, foe.idx, `-${foe.soak} 🖋`, 'soak');
      foe.soak = Math.max(0, foe.soak - 1);
      if (foe.hp <= 0) { foe.hp = 0; log(run, `💀 ${ENEMIES[foe.kind].name} dissolves into the tide!`); run.kills++; }
    }
  }
  checkEnd(run);
  if (c.over) return;
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    const intent = intentOf(foe);
    const name = ENEMIES[foe.kind].name;
    if (intent.k === 'attack') {
      let per = intent.n + foe.strength;
      if (foe.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (intent.hits || 1); h++) {
        const absorbed = Math.min(c.block, per);
        c.block -= absorbed;
        run.hp -= per - absorbed;
        floater(run, 'mara', `-${per - absorbed}`, absorbed === per ? 'blocked' : 'hurt');
      }
      log(run, `⚔ ${name} hits for ${per}${intent.hits ? `×${intent.hits}` : ''}.`);
    } else if (intent.k === 'block') {
      foe.block += intent.n;
      log(run, `🛡 ${name} braces (+${intent.n} Block).`);
    } else if (intent.k === 'buff') {
      foe.strength += intent.n;
      log(run, `⬆ ${name} gains +${intent.n} Strength.`);
    } else {
      for (let i = 0; i < intent.n; i++) c.discard.push({ uid: uid++, id: 'soggy', up: false, held: 0 });
      log(run, `💧 ${name} stuffs ${intent.n} Soggy Letter(s) in your satchel!`);
    }
    foe.step++;
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
    if (run.hp <= 0) { run.hp = 0; c.over = 'lose'; log(run, '🌊 The tide takes Mara Quill.'); return; }
  }
  beginTurn(run);
}
function checkEnd(run) {
  const c = run.combat;
  if (c.foes.every((f) => f.hp <= 0)) c.over = 'win';
  if (run.hp <= 0) { run.hp = 0; c.over = 'lose'; }
}
export function incomingDamage(run) {
  return run.combat.foes.filter((f) => f.hp > 0).reduce((sum, f) => {
    const i = intentOf(f);
    if (i.k !== 'attack') return sum;
    let per = i.n + f.strength;
    if (f.weak > 0) per = Math.floor(per * 0.75);
    return sum + per * (i.hits || 1);
  }, 0);
}
