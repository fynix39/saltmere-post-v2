// Saltmere Post v2 — browser wiring: screens, clicks, keyboard, autopilot
// staging for screenshots (?auto=cover|map|reward|boss|play, ?seed=...).
import { createRun, enterNode, afterCombat, takeReward, buyItem, resolveEvent, restHeal, restUpgrade, advance } from './run.js';
import { playCard, endTurn } from './combat.js';
import { combatHtml, mapHtml, rewardHtml, restHtml, shopHtml, eventHtml, titleHtml, endHtml } from './render.js';
import { autopilotStep, stageCover, stageBoss, stageReward } from './autopilot.js';
import { ensureAudio, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'saltmere-1';
const auto = params.get('auto');
let run = createRun(seed);
let selectedUid = null;

if (auto === 'cover') stageCover(run, 5);
else if (auto === 'boss') stageBoss(run);
else if (auto === 'reward') stageReward(run);
else if (auto === 'map') { run.screen = 'map'; run.row = 3; run.col = 1; run.reachable = run.map[2][1]?.next || [0, 1]; run.hp = 54; run.gold = 132; run.relics = ['tidegauge', 'inkwell']; }
else if (auto === 'play') {
  run.screen = 'map';
  const timer = setInterval(() => {
    autopilotStep(run);
    draw();
    if (['victory', 'defeat'].includes(run.screen)) clearInterval(timer);
  }, 650);
}

function draw() {
  const app = document.getElementById('app');
  const html = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    rest: restHtml, shop: shopHtml, event: eventHtml,
    victory: endHtml, defeat: endHtml,
  }[run.screen](run);
  app.innerHTML = html;
  if (selectedUid !== null) {
    const el = app.querySelector(`[data-uid="${selectedUid}"]`);
    if (el) el.classList.add('selected');
  }
  document.title = `Saltmere Post v2 — ${run.screen} · depth ${run.row + 1}/9`;
}
function afterAction() {
  if (run.screen === 'combat' && run.combat.over) {
    if (run.combat.over === 'win') sfx.reward(); else sfx.bell();
    afterCombat(run);
  }
  selectedUid = null;
  draw();
}
document.getElementById('app').addEventListener('click', (ev) => {
  ensureAudio();
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const idx = Number(el.dataset.idx);
  if (action === 'start') { run.screen = 'map'; sfx.bell(); }
  else if (action === 'restart') { run = createRun(seed); }
  else if (action === 'node') enterNode(run, idx);
  else if (action === 'play') {
    const uid = Number(el.dataset.uid);
    if (selectedUid === uid) { // second click: play at first living foe
      const inst = run.combat.hand.find((h) => h.uid === uid);
      const foe = run.combat.foes.find((f) => f.hp > 0);
      if (inst && foe && playCard(run, inst, foe.idx)) { sfx.play(); sfx.hit(); }
      afterAction(); return;
    }
    selectedUid = uid; sfx.play(); draw(); return;
  } else if (action === 'target') {
    if (selectedUid !== null) {
      const inst = run.combat.hand.find((h) => h.uid === selectedUid);
      if (inst && playCard(run, inst, idx)) { sfx.play(); sfx.hit(); }
      afterAction(); return;
    }
    return;
  } else if (action === 'end') { endTurn(run); sfx.tide(); afterAction(); return; }
  else if (action === 'reward') { takeReward(run, idx); sfx.reward(); }
  else if (action === 'skip-reward') takeReward(run, null);
  else if (action === 'rest-heal') restHeal(run);
  else if (action === 'rest-upgrade') { el.textContent = '👇 Pick a card below to hone'; return; }
  else if (action === 'upgrade') { if (!restUpgrade(run, idx)) return; sfx.reward(); }
  else if (action === 'buy') { if (!buyItem(run, idx)) return; sfx.reward(); }
  else if (action === 'event') resolveEvent(run, idx);
  else if (action === 'leave') advance(run);
  draw();
});
document.addEventListener('keydown', (ev) => {
  if (run.screen !== 'combat') return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); endTurn(run); afterAction(); }
  const n = Number(ev.key);
  if (n >= 1 && n <= run.combat.hand.length) {
    const inst = run.combat.hand[n - 1];
    const foe = run.combat.foes.find((f) => f.hp > 0);
    if (foe && playCard(run, inst, foe.idx)) { sfx.play(); afterAction(); }
  }
});
draw();
