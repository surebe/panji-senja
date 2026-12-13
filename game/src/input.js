// PANJI SENJA — mouse and keyboard input. Click a blue tile to move, a red
// enemy to strike (the forecast panel shows the numbers first), a green ally
// to mend. Arrows/WASD move the cursor, Enter confirms, Tab cycles focus,
// A arms the ability, U undoes a move, Space waits, H help, R restart.
'use strict';

const BUTTONS = [
  { id: 'ability', label: 'ABILITY  [A]', x: PANEL_X + 18, y: 596, w: 132, h: 40 },
  { id: 'undo',    label: 'UNDO  [U]',    x: PANEL_X + 160, y: 596, w: 112, h: 40 },
  { id: 'wait',    label: 'WAIT  [Space]', x: PANEL_X + 282, y: 596, w: 160, h: 40 },
  { id: 'help',    label: '?', x: 1212, y: 16, w: 40, h: 40 },
  { id: 'mute',    label: '♪', x: 1162, y: 16, w: 40, h: 40 },
];

function tileCenter(x, y) {
  return { x: BOARD_X + x * TILE + TILE / 2, y: BOARD_Y + y * TILE + TILE / 2 };
}
function playtestTileCenter(x, y) { return tileCenter(x, y); }
function tileAtPixel(px, py) {
  const x = Math.floor((px - BOARD_X) / TILE), y = Math.floor((py - BOARD_Y) / TILE);
  return inBoard(x, y) ? { x, y } : null;
}
function buttonAt(px, py) {
  return BUTTONS.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) || null;
}

function playerCanAct(st) {
  if (st.result || st.anim) return null;
  const u = activeUnit(st);
  return u && u.side === 'ally' ? u : null;
}

function doMove(st, u, tile) {
  st.movedFrom = { x: u.x, y: u.y };
  u.movedTiles = tile.path.length - 1;
  if (tile.x !== u.x) u.face = tile.x > u.x ? 1 : -1;
  u.x = tile.x; u.y = tile.y;
  st.phase = 'action';
  st.cursor = { x: u.x, y: u.y };
  st.anim = { type: 'move', unit: u.id, path: tile.path, t: 0, dur: st.fast ? 0.12 : 0.36, then: null };
  sfx('move');
  const targets = targetsFrom(st, u, u.x, u.y, st.abilityArmed);
  const heals = healTargetsFrom(st, u, u.x, u.y);
  if (targets.length) st.forecastTarget = targets[0].id;
  else if (heals.length) st.forecastTarget = heals[0].id;
}

function doWait(st, u) {
  addLog(st, u.name + ' waits' + (terrainAt(u.x, u.y).def ? ' in the ' + terrainAt(u.x, u.y).name.toLowerCase() + '.' : '.'));
  endUnitTurn(st, u);
}

function pressButton(st, id) {
  ensureAudio();
  if (id === 'help') { st.help = !st.help; return; }
  if (id === 'mute') { st.muted = !st.muted; return; }
  const u = playerCanAct(st);
  if (!u) return;
  if (id === 'wait') doWait(st, u);
  else if (id === 'undo') {
    if (st.phase === 'action' && st.movedFrom) {
      u.x = st.movedFrom.x; u.y = st.movedFrom.y; u.px = u.x; u.py = u.y;
      u.movedTiles = 0; st.movedFrom = null; st.phase = 'move'; st.abilityArmed = false;
      addLog(st, u.name + ' steps back. Choose another square.');
      sfx('select');
    }
  } else if (id === 'ability') {
    if (u.cls === 'knight') {
      u.shield = 4;
      addFloater(st, u.x, u.y, 'SHIELD +4 DEF', '#9dc2ff', true);
      addLog(st, u.name + ' raises Shield Wall (+4 DEF until next turn).');
      sfx('select'); endUnitTurn(st, u);
    } else if (u.cls === 'archer' || u.cls === 'mage') {
      st.abilityArmed = !st.abilityArmed;
      addLog(st, u.name + (st.abilityArmed ? ' arms ' + CLASSES[u.cls].ability + '.' : ' lowers ' + CLASSES[u.cls].ability + '.'));
      sfx('select');
    } else {
      addLog(st, CLASSES[u.cls].abilityNote);
      sfx('select');
    }
  }
}

function clickTile(st, tx, ty) {
  ensureAudio();
  const u = playerCanAct(st);
  st.cursor = { x: tx, y: ty };
  if (!u) return;
  const clicked = unitAt(st, tx, ty);
  if (st.phase === 'move') {
    if (clicked === u) { st.phase = 'action'; st.movedFrom = { x: u.x, y: u.y }; sfx('select'); return; }
    const tile = reachableTiles(st, u).find(t => t.x === tx && t.y === ty);
    if (tile && (tx !== u.x || ty !== u.y)) { doMove(st, u, tile); return; }
    if (clicked && clicked.side === 'enemy') st.forecastTarget = clicked.id;
    return;
  }
  // action phase
  if (clicked && clicked.side === 'enemy') {
    const inRange = targetsFrom(st, u, u.x, u.y, st.abilityArmed).includes(clicked);
    if (inRange) {
      const ability = st.abilityArmed;
      resolveStrike(st, u, clicked, ability);
      if (!st.result) endUnitTurn(st, u);
      return;
    }
    st.forecastTarget = clicked.id;
    addLog(st, clicked.name + ' is out of ' + u.name + "'s range " +
      (st.abilityArmed && u.cls === 'archer' ? '3-5' : u.rMin + '-' + u.rMax) + '.');
    return;
  }
  if (clicked && clicked.side === 'ally' && clicked !== u) {
    if (healTargetsFrom(st, u, u.x, u.y).includes(clicked)) {
      resolveHeal(st, u, clicked);
      if (!st.result) endUnitTurn(st, u);
      return;
    }
    st.forecastTarget = clicked.id;
    return;
  }
  if (clicked === u) { doWait(st, u); return; }
  // Clicking another blue tile in action phase re-moves only via Undo (keeps
  // the forecast honest); clicking empty ground just moves the cursor.
}

function handleKey(st, key) {
  ensureAudio();
  const k = key.toLowerCase();
  if (k === 'r') { restartGame(); return; }
  if (k === 'h') { st.help = !st.help; return; }
  if (k === 'm') { st.muted = !st.muted; return; }
  if (st.help && (k === 'escape' || k === 'enter')) { st.help = false; return; }
  const u = playerCanAct(st);
  const dirs = { arrowleft: [-1, 0], a: null, arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1],
                 w: [0, -1], s: [0, 1], d: [1, 0] };
  if (k === 'a' && u && (u.cls === 'archer' || u.cls === 'mage' || u.cls === 'knight')) { pressButton(st, 'ability'); return; }
  if (k === 'a') { st.cursor.x = Math.max(0, st.cursor.x - 1); return; }
  if (dirs[k]) {
    st.cursor.x = Math.max(0, Math.min(COLS - 1, st.cursor.x + dirs[k][0]));
    st.cursor.y = Math.max(0, Math.min(ROWS - 1, st.cursor.y + dirs[k][1]));
    const hov = unitAt(st, st.cursor.x, st.cursor.y);
    if (hov && u && hov.side === 'enemy') st.forecastTarget = hov.id;
    return;
  }
  if (!u) return;
  if (k === 'enter' || k === ' ') {
    if (k === ' ' && st.phase === 'move' && st.cursor.x === u.x && st.cursor.y === u.y) { doWait(st, u); return; }
    if (k === ' ') { doWait(st, u); return; }
    clickTile(st, st.cursor.x, st.cursor.y);
  }
  else if (k === 'u') pressButton(st, 'undo');
  else if (k === 'escape') { st.abilityArmed = false; st.forecastTarget = null; }
  else if (k === 'tab') {
    const targets = targetsFrom(st, u, u.x, u.y, st.abilityArmed);
    if (targets.length) {
      const i = targets.findIndex(t => t.id === st.forecastTarget);
      const next = targets[(i + 1) % targets.length];
      st.forecastTarget = next.id; st.cursor = { x: next.x, y: next.y };
    }
  }
}
