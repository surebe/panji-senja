// PANJI SENJA — boot, main loop, animation stepping and the deterministic
// screenshot scenes (?shot=cover|battle|victory|terrain&seed=1). The scenes
// only place real units in real states; every pixel is the game's own render.
'use strict';

const params = new URLSearchParams(location.search);
const SEED = parseInt(params.get('seed') || '1', 10) || 1;

function restartGame() {
  const muted = S ? S.muted : false;
  S = createState(SEED);
  S.muted = muted;
  S.fast = params.get('fast') === '1';
}

function place(id, x, y, hp) {
  const u = unitById(S, id);
  u.x = x; u.y = y; u.px = x; u.py = y;
  if (hp !== undefined) u.hp = hp;
  if (hp === 0) { u.alive = false; u.done = true; }
  return u;
}
function setActive(id, phase) {
  buildOrder(S);
  S.turnIdx = S.order.indexOf(id);
  S.order.forEach((oid, i) => { unitById(S, oid).done = i < S.turnIdx; });
  S.phase = phase || 'move';
  const u = unitById(S, id);
  u.done = false; u.movedTiles = 0;
  S.cursor = { x: u.x, y: u.y };
  return u;
}

function applyShot(name) {
  if (name === 'cover') {
    // Opening position: Bram to act, blue move tiles reaching the bridge,
    // red strike ring, forecast aimed at Ghor holding the far end.
    setActive('bram', 'move');
    S.forecastTarget = 'ghor';
    S.cursor = { x: 6, y: 3 };
  } else if (name === 'battle') {
    // Round 3 on the bridge: Arka has Ember Nova armed at Mora, splash ring
    // showing, wolves down, log telling the story of the last strikes.
    S.round = 3; S.kills = 2;
    place('bram', 7, 3, 27); place('sari', 7, 2, 21); place('lintang', 4, 2, 25);
    place('arka', 6, 3, 23); place('nara', 4, 4, 26);
    place('rook', 7, 1, 0); place('fang', 7, 5, 0);
    place('vex', 9, 2, 15); place('mora', 7, 4, 18);
    place('durgan', 8, 3, 34); place('ghor', 8, 4, 22);
    const arka = setActive('arka', 'action');
    arka.movedTiles = 2;
    S.abilityArmed = true;
    S.forecastTarget = 'mora';
    S.cursor = { x: 7, y: 4 };
    S.log = [
      '— Round 3 of 12 — 4 enemies remain.',
      'Sari charges Fang for 15 — Fang 0/20 HP.',
      'Fang has fallen to Sari. 4 enemies remain.',
      'Lintang hits Vex for 9 — Vex 15/24 HP.',
      'Ghor hits Bram for 7 — Bram 27/36 HP.',
      'Arka arms Ember Nova — splash hits beside the target.',
    ];
    addFloater(S, 7, 4, '-14 ?', '#ffb37a', true);
  } else if (name === 'victory') {
    S.round = 6; S.kills = 6;
    place('bram', 3, 3, 19); place('sari', 2, 2, 14); place('lintang', 1, 4, 25);
    place('arka', 2, 4, 17); place('nara', 1, 3, 22);
    for (const id of ['rook', 'fang', 'vex', 'mora', 'durgan', 'ghor']) {
      const u = unitById(S, id); u.hp = 0; u.alive = false; u.done = true;
    }
    buildOrder(S);
    S.result = 'victory'; S.phase = 'over';
    S.log = [
      'Nara mends Bram for 14 — Bram 19/36 HP.',
      'Arka hits Durgan for 11 — Durgan 0/40 HP.',
      'Durgan has fallen to Arka. 0 enemies remain.',
      'The far bank is ours. VICTORY in round 6!',
    ];
  } else if (name === 'terrain') {
    // Round 4: Nara to act with a green Mend target, cursor on the fort so
    // the terrain card explains it, three enemies left holding the east.
    S.round = 4; S.kills = 3;
    place('bram', 6, 3, 16); place('sari', 7, 2, 20); place('lintang', 4, 4, 18);
    place('arka', 5, 3, 23); place('nara', 5, 4, 26);
    place('rook', 7, 1, 0); place('fang', 7, 5, 0); place('ghor', 8, 3, 0);
    place('vex', 9, 2, 24); place('mora', 9, 4, 12); place('durgan', 7, 3, 28);
    setActive('nara', 'action');
    S.forecastTarget = 'bram';
    S.cursor = { x: 7, y: 3 };
    S.log = [
      '— Round 4 of 12 — 3 enemies remain.',
      'Durgan holds the fort (+3 DEF, heals 4 HP a round).',
      'Vex hits Lintang for 7 — Lintang 18/25 HP.',
      'Bram is wounded on the bridge — Nara can Mend +14.',
    ];
  }
}

function stepAnimations(st, dt) {
  for (const u of st.units) {
    if (!st.anim || st.anim.unit !== u.id || st.anim.type !== 'move') { u.px = u.x; u.py = u.y; }
  }
  if (st.anim) {
    const a = st.anim;
    a.t += dt;
    const u = unitById(st, a.unit);
    const k = Math.min(1, a.t / a.dur);
    if (a.type === 'move' && a.path && a.path.length > 1) {
      const seg = k * (a.path.length - 1);
      const i = Math.min(a.path.length - 2, Math.floor(seg));
      const frac = seg - i;
      u.px = a.path[i][0] + (a.path[i + 1][0] - a.path[i][0]) * frac;
      u.py = a.path[i][1] + (a.path[i + 1][1] - a.path[i][1]) * frac;
    } else if (a.type === 'lunge') {
      const bump = Math.sin(k * Math.PI) * 0.32;
      u.px = u.x + (a.tx - u.x) * bump;
      u.py = u.y + (a.ty - u.y) * bump;
    }
    if (k >= 1) {
      u.px = u.x; u.py = u.y;
      const then = a.then;
      st.anim = null;
      if (then) then();
    }
  }
  for (const fl of st.floaters) fl.t += dt;
  st.floaters = st.floaters.filter(fl => fl.t < 1.3);
  for (const p of st.particles) p.t += dt;
  st.particles = st.particles.filter(p => p.t < 0.75);
  st.shake = Math.max(0, st.shake - dt * 26);
  if (st.bannerT > 0) st.bannerT -= dt;
}

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  S.time += dt;
  stepAnimations(S, dt);
  // enemy turns run themselves, one unit at a time, with a readable pause
  const u = activeUnit(S);
  if (u && u.side === 'enemy' && !S.result && !S.anim) {
    S.enemyTimer = (S.enemyTimer === undefined ? 0.55 : S.enemyTimer) - dt;
    if (S.enemyTimer <= 0) { S.enemyTimer = undefined; runEnemyTurn(S, u); }
  }
  render(S);
  requestAnimationFrame(frame);
}

function canvasPos(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * VIEW_W / r.width, y: (evt.clientY - r.top) * VIEW_H / r.height };
}
canvas.addEventListener('mousemove', evt => {
  const p = canvasPos(evt);
  S.hover = tileAtPixel(p.x, p.y);
  if (S.hover) {
    const u = activeUnit(S);
    const hov = unitAt(S, S.hover.x, S.hover.y);
    if (u && hov && hov.side !== u.side) S.forecastTarget = hov.id;
  }
});
canvas.addEventListener('click', evt => {
  const p = canvasPos(evt);
  ensureAudio();
  if (S.result) {
    if (p.x >= 520 && p.x <= 760 && p.y >= 404 && p.y <= 456) restartGame();
    return;
  }
  if (S.help) { S.help = false; return; }
  const b = buttonAt(p.x, p.y);
  if (b) { pressButton(S, b.id); return; }
  const t = tileAtPixel(p.x, p.y);
  if (t) clickTile(S, t.x, t.y);
});
window.addEventListener('keydown', evt => {
  if (evt.key === 'Tab' || evt.key === ' ') evt.preventDefault();
  handleKey(S, evt.key);
});

restartGame();
const shot = params.get('shot');
if (shot) applyShot(shot);
requestAnimationFrame(frame);
