// Greedy autopilot: proves the game is winnable, stages screenshots, and
// gives ?auto=play a full hands-free run. Heuristics mirror a decent player:
// block lethal first, soak early, hold Retain finishers, cash Combo last.
import { CARDS, cardFx } from './cards.js';
import { intentOf } from './enemies.js';
import { playCard, endTurn, incomingDamage } from './combat.js';
import { enterNode, afterCombat, takeReward, buyItem, resolveEvent, restHeal, restUpgrade, advance } from './run.js';

function cardScore(run, inst) {
  if (inst.id === 'soggy') return -99;
  const c = run.combat, fx = cardFx(inst), def = CARDS[inst.id];
  const incoming = incomingDamage(run);
  let s = 0;
  if (fx.block) s += Math.min(fx.block + (fx.tideBlock && c.tide === 'low' ? fx.tideBlock : 0), incoming - c.block + 4) * 1.15;
  if (fx.mirrorBlock !== undefined) s += Math.min(incoming, 22) * 1.2;
  if (fx.dmg) s += fx.dmg + (fx.tideDmg && c.tide === 'high' ? fx.tideDmg : 0)
    + (fx.heldBonus ? fx.heldBonus * inst.held : 0) + (fx.comboBonus ? fx.comboBonus * c.combo : 0);
  if (fx.dmgAll) s += fx.dmgAll * c.foes.filter((f) => f.hp > 0).length;
  if (fx.soak) s += fx.soak * 1.7;
  if (fx.soakAll) s += fx.soakAll * 1.5 * c.foes.filter((f) => f.hp > 0).length;
  if (fx.draw) s += fx.draw * 4;
  if (fx.energy) s += fx.energy * 5;
  if (fx.power) s += 11;
  if (fx.weak) s += 6;
  if (fx.vuln) s += 7;
  if (fx.soakDraw) s += 6;
  if (fx.nextDraw) s += 5;
  if (fx.killHeal) s += 4;
  if (def.retain && inst.held === 0 && fx.dmg && c.turn < 3) s -= 7; // let Held Letter ripen
  if (fx.comboBonus && c.combo < 2 && c.hand.length > 2) s -= 8; // bell tolls last
  return s - def.cost * 1.5;
}
function bestTarget(run, inst) {
  const c = run.combat;
  const alive = c.foes.filter((f) => f.hp > 0);
  const fx = cardFx(inst);
  if (fx.dmg) {
    const killable = alive.filter((f) => f.hp + f.block <= (fx.dmg || 0) + 6);
    if (killable.length) return killable.sort((a, b) => a.hp - b.hp)[0].idx;
    return alive.sort((a, b) => (b.soak - a.soak) || (a.hp - b.hp))[0].idx;
  }
  return alive.sort((a, b) => b.hp - a.hp)[0]?.idx ?? 0;
}
export function autopilotTurn(run, stopAfterPlays = Infinity) {
  const c = run.combat;
  let plays = 0;
  while (!c.over && plays < stopAfterPlays) {
    const playable = c.hand.filter((i) => i.id !== 'soggy' && CARDS[i.id].cost <= c.energy);
    if (!playable.length) break;
    const ranked = playable.map((i) => [cardScore(run, i), i]).sort((a, b) => b[0] - a[0]);
    if (ranked[0][0] < 1 && c.energy > 0 && plays > 0) break;
    const inst = ranked[0][1];
    if (!playCard(run, inst, bestTarget(run, inst))) break;
    plays++;
  }
  if (!c.over && plays >= stopAfterPlays) return plays; // staged mid-turn for cover
  if (!c.over) endTurn(run);
  return plays;
}
export function autopilotStep(run) {
  if (run.screen === 'title') { run.screen = 'map'; return; }
  if (run.screen === 'map') {
    const options = run.reachable.length && run.col !== null ? run.reachable : run.map[run.row].map((_, i) => i);
    const pref = run.hp < run.maxHp * 0.45 ? ['rest', 'shop', 'event', 'fight', 'elite', 'boss']
      : ['elite', 'fight', 'event', 'shop', 'rest', 'boss'];
    const idx = options.slice().sort((a, b) =>
      pref.indexOf(run.map[run.row][a].type) - pref.indexOf(run.map[run.row][b].type))[0];
    enterNode(run, idx);
  } else if (run.screen === 'combat') {
    autopilotTurn(run);
    if (run.combat.over) afterCombat(run);
  } else if (run.screen === 'reward') {
    const value = { common: 1, uncommon: 2, rare: 3 };
    const best = run.reward.map((id, i) => [value[CARDS[id].rarity], i]).sort((a, b) => b[0] - a[0])[0];
    takeReward(run, run.deck.length > 19 && best[0] === 1 ? null : best[1]);
  } else if (run.screen === 'rest') {
    if (run.hp < run.maxHp * 0.62) restHeal(run);
    else {
      const idx = run.deck.findIndex((d) => d.id !== 'soggy' && !d.up && CARDS[d.id].rarity !== 'starter');
      if (idx >= 0) restUpgrade(run, idx); else restHeal(run);
    }
  } else if (run.screen === 'shop') {
    let bought = true;
    while (bought) {
      bought = false;
      for (let i = 0; i < run.shop.length; i++) {
        const item = run.shop[i];
        if (!item.sold && run.gold >= item.price + 10 && item.kind !== 'service') { buyItem(run, i); bought = true; }
      }
    }
    if (run.hp < run.maxHp * 0.5) {
      const tea = run.shop.findIndex((i) => i.label?.startsWith('Hot'));
      if (tea >= 0) buyItem(run, tea);
    }
    advance(run);
  } else if (run.screen === 'event') {
    if (!run.eventResult) resolveEvent(run, 0);
    else advance(run);
  }
}
export function autopilotRun(run, maxSteps = 400) {
  let steps = 0;
  while (!['victory', 'defeat'].includes(run.screen) && steps++ < maxSteps) autopilotStep(run);
  return { screen: run.screen, row: run.row, hp: run.hp, kills: run.kills, deck: run.deck.length, steps };
}
// Stage a busy mid/late combat for the cover: autopilot to the target row,
// then play part of a turn so statuses, combo and log are all live.
export function stageCover(run, targetRow = 5) {
  run.screen = 'map';
  let guard = 0;
  while (guard++ < 300) {
    if (run.screen === 'combat' && run.row >= targetRow && run.combat.foes.filter((f) => f.hp > 0).length >= 2) {
      // fight two full turns, then stop mid-turn with cards still in hand
      autopilotTurn(run); if (run.combat.over) { afterCombat(run); continue; }
      autopilotTurn(run); if (run.combat.over) { afterCombat(run); continue; }
      autopilotTurn(run, 2);
      if (run.combat.hand.length >= 4 && !run.combat.over) return true;
      if (run.combat.over) { afterCombat(run); continue; }
      return true;
    }
    if (['victory', 'defeat'].includes(run.screen)) return false;
    autopilotStep(run);
  }
  return false;
}
export function stageBoss(run) {
  run.screen = 'map';
  let guard = 0;
  while (guard++ < 400) {
    if (run.screen === 'combat' && run.nodeType === 'boss') {
      autopilotTurn(run); if (!run.combat.over) autopilotTurn(run, 2);
      return !run.combat.over;
    }
    if (['victory', 'defeat'].includes(run.screen)) return false;
    autopilotStep(run);
  }
  return false;
}
export function stageReward(run) {
  run.screen = 'map';
  let guard = 0;
  while (guard++ < 200) {
    if (run.screen === 'reward' && run.row >= 2) return true;
    if (['victory', 'defeat'].includes(run.screen)) return false;
    autopilotStep(run);
  }
  return false;
}
export { intentOf };
