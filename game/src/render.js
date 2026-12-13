// PANJI SENJA — rendering. The board, the blue move tiles and red strike
// ring, the turn-order strip, the forecast panel and the log are all drawn
// every frame from state, so a screenshot always shows the real numbers.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = (weight || '700') + ' ' + size + 'px ' + (font || '"Trebuchet MS", Verdana, sans-serif');
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function panelBox(x, y, w, h) {
  ctx.fillStyle = COLORS.panel; rr(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(242,181,68,0.55)'; ctx.lineWidth = 1.6; rr(x, y, w, h, 12); ctx.stroke();
}
function tileXY(x, y) { return { x: BOARD_X + x * TILE, y: BOARD_Y + y * TILE }; }
function seeded(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

function drawBackdrop(st) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2a1a4a'); g.addColorStop(0.45, '#5a2a52'); g.addColorStop(0.75, '#a34a3c'); g.addColorStop(1, '#2a1a2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // setting sun + far hills, behind the panels
  const sun = ctx.createRadialGradient(640, 150, 10, 640, 150, 260);
  sun.addColorStop(0, 'rgba(255,190,90,0.85)'); sun.addColorStop(0.25, 'rgba(255,140,70,0.35)'); sun.addColorStop(1, 'rgba(255,140,70,0)');
  ctx.fillStyle = sun; ctx.fillRect(300, 0, 700, 420);
  disc(ctx, 640, 150, 44, '#ffd98a');
  ctx.fillStyle = 'rgba(40,22,64,0.8)';
  ctx.beginPath(); ctx.moveTo(0, 120);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 92 + seeded(x) * 46);
  ctx.lineTo(VIEW_W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 40; i++) {
    const x = seeded(i * 3) * VIEW_W, y = seeded(i * 7) * 90;
    ctx.fillStyle = 'rgba(255,240,200,' + (0.25 + seeded(i) * 0.5) + ')';
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawTile(st, x, y) {
  const { x: px, y: py } = tileXY(x, y);
  const k = terrainKeyAt(x, y);
  const checker = (x + y) % 2 === 0;
  if (k === '~') {
    const g = ctx.createLinearGradient(px, py, px, py + TILE);
    g.addColorStop(0, '#2e6fb8'); g.addColorStop(1, '#1d4e8e');
    ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
    ctx.strokeStyle = 'rgba(190,230,255,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const wy = py + 14 + i * 20, off = Math.sin(st.time * 2 + x + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(px + 8 + off, wy); ctx.quadraticCurveTo(px + 24 + off, wy - 5, px + 40 + off, wy);
      ctx.quadraticCurveTo(px + 52 + off, wy + 4, px + 62 + off, wy); ctx.stroke();
    }
  } else if (k === '=') {
    ctx.fillStyle = checker ? '#7fae56' : '#74a24d'; ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#2e6fb8'; ctx.fillRect(px, py, TILE, 7); ctx.fillRect(px, py + TILE - 7, TILE, 7);
    ctx.fillStyle = '#a9743f';
    for (let i = 0; i < 5; i++) ctx.fillRect(px + 4 + i * 13, py + 8, 10, TILE - 16);
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(px, py + 8, TILE, 5); ctx.fillRect(px, py + TILE - 13, TILE, 5);
  } else {
    ctx.fillStyle = checker ? '#7fae56' : '#74a24d'; ctx.fillRect(px, py, TILE, TILE);
    // grass speckles + flowers, deterministic per tile
    for (let i = 0; i < 7; i++) {
      const gx = px + 6 + seeded(x * 31 + y * 17 + i) * (TILE - 12);
      const gy = py + 6 + seeded(x * 13 + y * 41 + i * 3) * (TILE - 12);
      ctx.strokeStyle = 'rgba(46,90,34,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 5); ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 5); ctx.stroke();
    }
    if (seeded(x * 7 + y * 3) > 0.72) {
      disc(ctx, px + 14 + seeded(x + y) * 40, py + 14 + seeded(x * y + 1) * 40, 2.6, '#ffd9ec');
      disc(ctx, px + 20 + seeded(x + y) * 34, py + 20 + seeded(x * y + 2) * 34, 2.2, '#fff3b0');
    }
    if (k === 'f') {
      const trees = [[20, 44, 1], [46, 40, 0.85], [33, 26, 0.7]];
      for (const [tx, ty, s] of trees) {
        ctx.fillStyle = '#5e3a1f'; ctx.fillRect(px + tx - 2.5 * s, py + ty, 5 * s, 12 * s);
        poly(ctx, [[px + tx - 15 * s, py + ty + 2], [px + tx + 15 * s, py + ty + 2], [px + tx, py + ty - 22 * s]], '#2c5e34');
        poly(ctx, [[px + tx - 11 * s, py + ty - 12 * s], [px + tx + 11 * s, py + ty - 12 * s], [px + tx, py + ty - 32 * s]], '#377a42');
        poly(ctx, [[px + tx - 6 * s, py + ty - 24 * s], [px + tx + 6 * s, py + ty - 24 * s], [px + tx, py + ty - 38 * s]], '#43904f');
      }
    } else if (k === 'h') {
      ctx.fillStyle = '#9a8a5e';
      ctx.beginPath(); ctx.ellipse(px + 34, py + 48, 30, 17, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#b3a06e';
      ctx.beginPath(); ctx.ellipse(px + 34, py + 48, 21, 12, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#8a7a4e';
      poly(ctx, [[px + 18, py + 48], [px + 30, py + 32], [px + 38, py + 48]], '#8a7a4e');
      poly(ctx, [[px + 44, py + 50], [px + 54, py + 38], [px + 60, py + 50]], '#7d6c44');
      text('▲', px + 34, py + 20, 13, 'rgba(90,70,30,0.9)', 'center');
    } else if (k === 'F') {
      ctx.fillStyle = '#8a8a9c'; ctx.fillRect(px + 12, py + 18, 44, 42);
      ctx.fillStyle = '#a8a8bc'; ctx.fillRect(px + 12, py + 18, 44, 8);
      for (let i = 0; i < 4; i++) ctx.fillRect(px + 12 + i * 12, py + 8, 8, 12);
      ctx.fillStyle = '#3a3a4a'; rr(px + 27, py + 38, 14, 22, 6); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(px + 18, py + 30, 7, 9); ctx.fillRect(px + 43, py + 30, 7, 9);
      limb(ctx, px + 34, py + 8, px + 34, py - 8, 2.6, '#5e3a1f');
      poly(ctx, [[px + 34, py - 8], [px + 50, py - 4], [px + 34, py]], '#e5484d');
    }
  }
  ctx.strokeStyle = 'rgba(30,50,26,0.5)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(px + 0.7, py + 0.7, TILE - 1.4, TILE - 1.4);
}

function drawOverlays(st) {
  const u = activeUnit(st);
  if (!u || st.result) return;
  const mine = u.side === 'ally';
  if (mine && st.phase === 'move') {
    for (const t of reachableTiles(st, u)) {
      if (t.x === u.x && t.y === u.y) continue;
      const { x: px, y: py } = tileXY(t.x, t.y);
      ctx.fillStyle = COLORS.moveBlue; rr(px + 3, py + 3, TILE - 6, TILE - 6, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(160,210,255,0.9)'; ctx.lineWidth = 1.6; rr(px + 3, py + 3, TILE - 6, TILE - 6, 8); ctx.stroke();
    }
    // strike ring from the current square, so range reads before moving
    for (const t of strikeTilesFrom(u, u.x, u.y, st.abilityArmed)) {
      const { x: px, y: py } = tileXY(t.x, t.y);
      ctx.strokeStyle = 'rgba(255,90,90,0.95)'; ctx.lineWidth = 2.6;
      rr(px + 5, py + 5, TILE - 10, TILE - 10, 8); ctx.stroke();
    }
  }
  if (mine && st.phase === 'action') {
    for (const t of strikeTilesFrom(u, u.x, u.y, st.abilityArmed)) {
      const { x: px, y: py } = tileXY(t.x, t.y);
      const occ = unitAt(st, t.x, t.y);
      ctx.fillStyle = occ && occ.side === 'enemy' ? 'rgba(255,60,60,0.5)' : COLORS.strikeRed;
      rr(px + 3, py + 3, TILE - 6, TILE - 6, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,170,0.95)'; ctx.lineWidth = 1.8; rr(px + 3, py + 3, TILE - 6, TILE - 6, 8); ctx.stroke();
      if (st.abilityArmed && u.cls === 'mage' && occ && occ.side === 'enemy') {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!inBoard(t.x + dx, t.y + dy)) continue;
          const s = tileXY(t.x + dx, t.y + dy);
          ctx.fillStyle = 'rgba(255,150,60,0.4)'; rr(s.x + 6, s.y + 6, TILE - 12, TILE - 12, 8); ctx.fill();
        }
      }
    }
    for (const v of healTargetsFrom(st, u, u.x, u.y)) {
      const { x: px, y: py } = tileXY(v.x, v.y);
      ctx.fillStyle = COLORS.healGreen; rr(px + 3, py + 3, TILE - 6, TILE - 6, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(170,255,205,0.95)'; ctx.lineWidth = 1.8; rr(px + 3, py + 3, TILE - 6, TILE - 6, 8); ctx.stroke();
      text('+14', px + TILE - 16, py + 13, 14, '#baffd6', 'center', '900');
    }
  }
  // cursor
  const c = tileXY(st.cursor.x, st.cursor.y);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
  const L = 14;
  for (const [cx, cy, dx, dy] of [[c.x + 3, c.y + 3, 1, 1], [c.x + TILE - 3, c.y + 3, -1, 1],
                                  [c.x + 3, c.y + TILE - 3, 1, -1], [c.x + TILE - 3, c.y + TILE - 3, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx + dx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * L); ctx.stroke();
  }
  if (st.hover) {
    const h = tileXY(st.hover.x, st.hover.y);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(h.x + 3, h.y + 3, TILE - 6, TILE - 6, 8); ctx.fill();
  }
}

function drawUnitOnBoard(st, u) {
  if (!u.alive) return;
  const cx = BOARD_X + u.px * TILE + TILE / 2;
  const feet = BOARD_Y + u.py * TILE + TILE - 9;
  const active = activeUnit(st) === u && !st.result;
  // side ring
  ctx.strokeStyle = u.side === 'ally' ? '#6fb3ff' : '#ff7a7a';
  ctx.lineWidth = active ? 4 : 2.6;
  ctx.beginPath(); ctx.ellipse(cx, feet + 3, 25, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
  if (active) {
    ctx.strokeStyle = 'rgba(255,210,63,' + (0.65 + Math.sin(st.time * 5) * 0.3) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, feet + 3, 30, 10.5, 0, 0, Math.PI * 2); ctx.stroke();
    const ay = feet - 86 + Math.sin(st.time * 5) * 4;
    poly(ctx, [[cx - 9, ay], [cx + 9, ay], [cx, ay + 13]], '#ffd23f');
  }
  ctx.save();
  if (u.done && !active) ctx.globalAlpha = 0.62;
  drawUnitSprite(ctx, u, cx, feet, u.cls === 'brute' || u.cls === 'captain' ? 1.02 : 0.94, st.time);
  ctx.restore();
  if (u.shield > 0) text('🛡', cx + 24, feet - 52, 17, '#9dc2ff', 'center');
}
function drawNameplate(st, u) {
  if (!u.alive) return;
  const cx = BOARD_X + u.px * TILE + TILE / 2;
  const feet = BOARD_Y + u.py * TILE + TILE - 9;
  const active = activeUnit(st) === u && !st.result;
  // nameplate: name + HP bar + numbers, always readable (drawn last)
  const w = 62, x = cx - w / 2, y = feet + 9;
  ctx.fillStyle = 'rgba(18,12,34,0.82)'; rr(x, y, w, 21, 5); ctx.fill();
  text(u.name, cx, y + 7, 10.5, u.side === 'ally' ? '#bcd9ff' : '#ffc4c4', 'center', '900');
  const frac = u.hp / u.maxHp;
  ctx.fillStyle = '#3a2a3a'; rr(x + 3, y + 13, w - 6, 5.5, 2.5); ctx.fill();
  ctx.fillStyle = frac > 0.5 ? '#57d977' : frac > 0.25 ? '#f2b544' : '#e5484d';
  if (frac > 0) { rr(x + 3, y + 13, (w - 6) * frac, 5.5, 2.5); ctx.fill(); }
  text(u.hp + '', cx + w / 2 - 2, y + 7, 10, '#ffffff', 'right', '900');
  if (u.done && !active) text('✓', cx - 25, feet - 58, 16, '#cfe8c8', 'center', '900');
}

function drawTopBar(st) {
  panelBox(16, 12, 1248, 58);
  text('PANJI SENJA', 36, 34, 27, '#ffd98a', 'left', '900', 'Georgia, "Times New Roman", serif');
  text('turn-based tactics', 38, 56, 12.5, '#cdbcf0', 'left', '700');
  const u = activeUnit(st);
  text('OBJECTIVE: defeat all 6 enemies before Round ' + MAX_ROUND + ' ends', 545, 30, 16.5, '#fff3d6', 'center', '900');
  text(st.result ? (st.result === 'victory' ? 'VICTORY — the far bank is ours' : 'DEFEAT — the banner has fallen')
       : u ? (u.side === 'ally' ? '▶ ' + u.name + ' to act — ' + (st.phase === 'move' ? 'click a BLUE tile to move' : u.cls === 'cleric' ? 'click a GREEN ally to Mend +14, or WAIT' : 'click a RED enemy to strike, or WAIT')
                                : '▶ Enemy turn — ' + u.name + ' is moving…')
       : '', 545, 54, 14.5, '#ffd98a', 'center', '800');
  text('ROUND ' + Math.min(st.round, MAX_ROUND) + '/' + MAX_ROUND, 1005, 30, 16, '#ffffff', 'center', '900');
  text('Enemies left: ' + enemiesLeft(st) + '/6   Allies: ' + alliesLeft(st) + '/5', 1005, 54, 13.5, '#ffc4c4', 'center', '800');
}

function drawTurnOrder(st) {
  const x0 = BOARD_X, y = 73, w = COLS * TILE;
  ctx.fillStyle = 'rgba(24,16,44,0.88)'; rr(x0, y, w, 38, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(242,181,68,0.5)'; ctx.lineWidth = 1.4; rr(x0, y, w, 38, 9); ctx.stroke();
  text('TURN', x0 + 8, y + 13, 10, '#ffd98a', 'left', '900');
  text('ORDER', x0 + 8, y + 27, 10, '#ffd98a', 'left', '900');
  const ids = st.order;
  const chipW = (w - 58) / Math.max(1, ids.length);
  ids.forEach((id, i) => {
    const u = unitById(st, id);
    const cx = x0 + 54 + chipW * i + chipW / 2;
    const active = i === st.turnIdx && u.alive && !u.done && !st.result;
    if (active) { ctx.fillStyle = 'rgba(242,181,68,0.32)'; rr(cx - chipW / 2 + 1, y + 2, chipW - 2, 34, 7); ctx.fill(); }
    ctx.save();
    if (!u.alive) ctx.globalAlpha = 0.25;
    else if (u.done) ctx.globalAlpha = 0.45;
    // mini portrait: coloured disc + class initial + name
    disc(ctx, cx, y + 15, active ? 12 : 10.5, u.side === 'ally' ? '#2456a8' : '#8e1f2f');
    ctx.strokeStyle = active ? '#ffd23f' : u.side === 'ally' ? '#6fb3ff' : '#ff7a7a';
    ctx.lineWidth = active ? 2.6 : 1.6;
    ctx.beginPath(); ctx.arc(cx, y + 15, active ? 12 : 10.5, 0, Math.PI * 2); ctx.stroke();
    text(CLASSES[u.cls].label[0], cx, y + 15.5, 12, '#ffffff', 'center', '900');
    text(u.name, cx, y + 30, 9, active ? '#ffd98a' : '#e8ddff', 'center', '800');
    ctx.restore();
    if (active) text('▼', cx, y - 1, 11, '#ffd23f', 'center', '900');
    if (i < ids.length - 1) text('›', cx + chipW / 2, y + 16, 13, 'rgba(220,200,255,0.6)', 'center', '900');
  });
}

function drawSidePanel(st) {
  panelBox(PANEL_X, 76, PANEL_W, 512);
  const u = activeUnit(st);
  const focus = (st.forecastTarget && unitById(st, st.forecastTarget)) || u;
  let y = 100;
  if (u) {
    text(st.result ? (st.result === 'victory' ? '★ BATTLE WON' : 'BATTLE LOST') : u.side === 'ally' ? 'NOW ACTING' : 'ENEMY ACTING', PANEL_X + 18, y, 12, '#cdbcf0', 'left', '900');
    text('SPD ' + u.spd + ' · ' + CLASSES[u.cls].trait, PANEL_X + PANEL_W - 18, y, 11.5, '#cdbcf0', 'right', '700');
    // big portrait + identity
    ctx.fillStyle = u.side === 'ally' ? 'rgba(36,86,168,0.35)' : 'rgba(142,31,47,0.35)';
    rr(PANEL_X + 16, y + 12, 92, 96, 10); ctx.fill();
    ctx.strokeStyle = u.side === 'ally' ? '#6fb3ff' : '#ff7a7a'; ctx.lineWidth = 2;
    rr(PANEL_X + 16, y + 12, 92, 96, 10); ctx.stroke();
    drawUnitSprite(ctx, u, PANEL_X + 62, y + 102, 1.18, st.time);
    text(u.name, PANEL_X + 122, y + 26, 26, '#ffffff', 'left', '900', 'Georgia, serif');
    text(CLASSES[u.cls].label + (u.side === 'ally' ? ' · Banner company' : ' · Enemy force'), PANEL_X + 122, y + 50, 14, '#ffd98a', 'left', '800');
    const frac = u.hp / u.maxHp;
    ctx.fillStyle = '#3a2a3a'; rr(PANEL_X + 122, y + 62, 300, 15, 6); ctx.fill();
    ctx.fillStyle = frac > 0.5 ? '#57d977' : frac > 0.25 ? '#f2b544' : '#e5484d';
    if (frac > 0) { rr(PANEL_X + 122, y + 62, 300 * frac, 15, 6); ctx.fill(); }
    text('HP ' + u.hp + ' / ' + u.maxHp, PANEL_X + 272, y + 70, 13, '#ffffff', 'center', '900');
    const stats = [['MOVE', u.move], ['RANGE', u.rMin === u.rMax ? u.rMin : u.rMin + '-' + u.rMax],
                   ['ATK', u.atk], ['DEF', u.def + (u.shield ? '+' + u.shield : '')], ['SPD', u.spd]];
    stats.forEach(([label, val], i) => {
      const sx = PANEL_X + 122 + i * 62;
      ctx.fillStyle = 'rgba(255,243,214,0.1)'; rr(sx, y + 84, 56, 34, 7); ctx.fill();
      text(label, sx + 28, y + 94, 10, '#cdbcf0', 'center', '900');
      text(val + '', sx + 28, y + 109, 17, '#ffffff', 'center', '900');
    });
    y += 126;
    text('★ ' + CLASSES[u.cls].ability + ' — ' + CLASSES[u.cls].abilityNote, PANEL_X + 18, y, 12.5, '#ffe3b0', 'left', '700');
    y += 22;
  }
  // forecast / terrain card
  ctx.fillStyle = 'rgba(255,243,214,0.07)'; rr(PANEL_X + 16, y, PANEL_W - 32, 118, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(242,181,68,0.4)'; ctx.lineWidth = 1.3; rr(PANEL_X + 16, y, PANEL_W - 32, 118, 10); ctx.stroke();
  const hoverUnit = st.hover ? unitAt(st, st.hover.x, st.hover.y) : null;
  const target = (hoverUnit && u && hoverUnit.side !== u.side) ? hoverUnit
    : (focus && u && focus !== u && focus.side !== u.side ? focus : null);
  if (u && target && target.alive) {
    const d = manhattan(u.x, u.y, target.x, target.y);
    const rMin = st.abilityArmed && u.cls === 'archer' ? 3 : u.rMin;
    const rMax = st.abilityArmed && u.cls === 'archer' ? 5 : u.rMax;
    text('FORECAST — ' + u.name + ' → ' + target.name + ' (' + CLASSES[target.cls].label + ')',
         PANEL_X + 30, y + 18, 15, '#ffd98a', 'left', '900');
    if (d >= rMin && d <= rMax) {
      const f = forecast(st, u, target, st.abilityArmed);
      text('Damage  ' + f.dmg + (f.kill ? '   ☠ LETHAL' : ''), PANEL_X + 30, y + 44, 17, f.kill ? '#ff9d9d' : '#ffffff', 'left', '900');
      text('Hit  ' + f.hit + '%    Crit  ' + f.crit + '%', PANEL_X + 30, y + 68, 15, '#e8ddff', 'left', '800');
      text(f.counter ? 'Counter: ' + f.counter.dmg + ' dmg at ' + f.counter.hit + '%'
                     : 'No counter — ' + (f.kill ? 'target falls first' : 'out of their range'),
           PANEL_X + 30, y + 90, 14, f.counter ? '#ffb0a0' : '#a8e6b0', 'left', '800');
      text(target.name + ' HP ' + target.hp + '/' + target.maxHp + ' on ' + terrainAt(target.x, target.y).name +
           (f.notes.length ? ' · ' + f.notes.join(' · ') : ''), PANEL_X + 30, y + 108, 12, '#cdbcf0', 'left', '700');
    } else {
      // In move phase, preview the strike this move could set up.
      let preview = null;
      if (st.phase === 'move' && u.side === 'ally') {
        for (const t of reachableTiles(st, u)) {
          const td = manhattan(t.x, t.y, target.x, target.y);
          if (td < rMin || td > rMax) continue;
          const saved = { x: u.x, y: u.y, movedTiles: u.movedTiles };
          u.x = t.x; u.y = t.y; u.movedTiles = t.path.length - 1;
          const f = forecast(st, u, target, st.abilityArmed);
          u.x = saved.x; u.y = saved.y; u.movedTiles = saved.movedTiles;
          if (!preview || f.dmg > preview.dmg) preview = f;
        }
      }
      if (preview) {
        text('After moving:  Damage ' + preview.dmg + (preview.kill ? '   ☠ LETHAL' : '') +
             '   Hit ' + preview.hit + '%   Crit ' + preview.crit + '%',
             PANEL_X + 30, y + 46, 15.5, preview.kill ? '#ff9d9d' : '#ffffff', 'left', '900');
        text(preview.counter ? 'Counter if ' + target.name + ' survives: ' + preview.counter.dmg +
             ' dmg at ' + preview.counter.hit + '%' : 'No counter from that square.',
             PANEL_X + 30, y + 72, 14, preview.counter ? '#ffb0a0' : '#a8e6b0', 'left', '800');
      } else {
        text(target.name + ' HP ' + target.hp + '/' + target.maxHp + ' · distance ' + d +
             ' · ' + u.name + ' strikes at range ' + rMin + '-' + rMax, PANEL_X + 30, y + 46, 14.5, '#ffffff', 'left', '800');
        text('Move into the red ring, then strike. Blue = move, red = strike range.',
             PANEL_X + 30, y + 72, 13.5, '#e8ddff', 'left', '700');
      }
      text(target.name + ' HP ' + target.hp + '/' + target.maxHp + ' on ' + terrainAt(target.x, target.y).name +
           ' — ' + terrainAt(target.x, target.y).note, PANEL_X + 30, y + 96, 12.5, '#cdbcf0', 'left', '700');
    }
  } else if (u && focus && focus.side === u.side && focus !== u && focus.alive) {
    text(focus.name + ' — ' + CLASSES[focus.cls].label + ' · HP ' + focus.hp + '/' + focus.maxHp,
         PANEL_X + 30, y + 20, 15, '#ffd98a', 'left', '900');
    text(healTargetsFrom(st, u, u.x, u.y).includes(focus)
      ? 'Click ' + focus.name + ' to Mend +14 HP (green tile).'
      : CLASSES[focus.cls].abilityNote, PANEL_X + 30, y + 48, 14, '#ffffff', 'left', '800');
    text('MOVE ' + focus.move + ' · RANGE ' + focus.rMin + '-' + focus.rMax + ' · ATK ' + focus.atk +
         ' · DEF ' + focus.def + ' · SPD ' + focus.spd, PANEL_X + 30, y + 74, 13.5, '#e8ddff', 'left', '700');
    text(terrainAt(focus.x, focus.y).note, PANEL_X + 30, y + 96, 13, '#cdbcf0', 'left', '700');
  } else {
    const ct = terrainAt(st.cursor.x, st.cursor.y);
    text('HOW TO PLAY', PANEL_X + 30, y + 18, 15, '#ffd98a', 'left', '900');
    text('1. Blue tiles = where ' + (u ? u.name : 'the unit') + ' can MOVE (' + (u ? u.move : '-') + ').', PANEL_X + 30, y + 42, 13.5, '#ffffff', 'left', '700');
    text('2. Red ring = STRIKE range ' + (u ? u.rMin + '-' + u.rMax : '-') + '. Hover an enemy for the forecast.', PANEL_X + 30, y + 62, 13.5, '#ffffff', 'left', '700');
    text('3. Forest/hill/fort raise DEF — fight from them, not into them.', PANEL_X + 30, y + 82, 13.5, '#ffffff', 'left', '700');
    text('Cursor: ' + ct.name + ' — ' + ct.note, PANEL_X + 30, y + 104, 12.5, '#cdbcf0', 'left', '700');
  }
  y += 132;
  // battle log
  text('BATTLE LOG', PANEL_X + 18, y, 12, '#cdbcf0', 'left', '900');
  y += 16;
  const lines = st.log.slice(-6);
  lines.forEach((line, i) => {
    const alpha = 0.55 + 0.45 * ((i + 1) / lines.length);
    ctx.globalAlpha = alpha;
    text(line.length > 62 ? line.slice(0, 61) + '…' : line, PANEL_X + 18, y + i * 19, 12.5,
         i === lines.length - 1 ? '#fff3d6' : '#d8ccf5', 'left', '700');
    ctx.globalAlpha = 1;
  });
}

function drawBottomBar(st) {
  panelBox(16, 600, 760, 104);
  text('TERRAIN', 36, 622, 12, '#cdbcf0', 'left', '900');
  const legend = [['f', 'Forest +2DEF'], ['h', 'Hill +2ATK'], ['F', 'Fort +3DEF heal'], ['~', 'River blocked'], ['=', 'Bridge crossing']];
  legend.forEach(([k, label], i) => {
    const x = 36 + i * 148;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, 634, 34, 34); ctx.clip();
    ctx.translate(x - BOARD_X, 634 - BOARD_Y);
    // draw a sample tile by temporarily painting at legend origin
    ctx.restore();
    // simple swatch instead of full tile (keeps legend crisp at small size)
    ctx.fillStyle = k === '~' ? '#2e6fb8' : k === '=' ? '#a9743f' : k === 'F' ? '#8a8a9c' : k === 'h' ? '#b3a06e' : '#377a42';
    rr(x, 634, 34, 34, 6); ctx.fill();
    text(k === 'f' ? '🌲' : k === 'h' ? '▲' : k === 'F' ? '♜' : k === '~' ? '≈' : '═', x + 17, 652, 17, '#ffffff', 'center', '900');
    text(label, x + 42, 652, 12.5, '#fff3d6', 'left', '800');
  });
  text('Mouse: click blue to move · red enemy to strike · green ally to mend    Keys: Arrows/WASD cursor · Enter confirm · A ability · U undo · Space wait · H help · R restart',
       36, 688, 12.5, '#cdbcf0', 'left', '700');
  // buttons
  const u = activeUnit(st);
  for (const b of BUTTONS) {
    if (b.id === 'help' || b.id === 'mute') continue;
    const enabled = u && u.side === 'ally' && !st.result &&
      (b.id !== 'undo' || (st.phase === 'action' && st.movedFrom));
    const armed = b.id === 'ability' && st.abilityArmed;
    ctx.fillStyle = armed ? '#b97a1e' : enabled ? 'rgba(64,44,110,0.95)' : 'rgba(50,40,80,0.55)';
    rr(b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = armed ? '#ffd23f' : 'rgba(242,181,68,0.6)'; ctx.lineWidth = 1.6;
    rr(b.x, b.y, b.w, b.h, 9); ctx.stroke();
    text(b.id === 'ability' && u ? CLASSES[u.cls].ability.toUpperCase() + '  [A]' : b.label,
         b.x + b.w / 2, b.y + b.h / 2 + 1, 14, enabled ? '#fff3d6' : '#9a8fc0', 'center', '900');
  }
  for (const b of BUTTONS) {
    if (b.id !== 'help' && b.id !== 'mute') continue;
    ctx.fillStyle = 'rgba(64,44,110,0.95)'; rr(b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(242,181,68,0.6)'; ctx.lineWidth = 1.6; rr(b.x, b.y, b.w, b.h, 9); ctx.stroke();
    text(b.id === 'mute' && st.muted ? '✕' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, '#fff3d6', 'center', '900');
  }
}

function drawEffects(st) {
  for (const p of st.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / 0.7);
    disc(ctx, BOARD_X + p.x * TILE + TILE / 2 + p.vx * p.t * 60,
         BOARD_Y + p.y * TILE + TILE / 2 + p.vy * p.t * 60 + p.t * p.t * 90, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  for (const fl of st.floaters) {
    const cx = BOARD_X + fl.x * TILE + TILE / 2;
    const cy = BOARD_Y + fl.y * TILE - 6 - fl.t * 46;
    ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.25);
    ctx.font = '900 ' + (fl.big ? 25 : 19) + 'px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,10,30,0.9)';
    ctx.strokeText(fl.text, cx, cy);
    ctx.fillStyle = fl.color; ctx.fillText(fl.text, cx, cy);
  }
  ctx.globalAlpha = 1;
  if (st.banner && st.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, st.bannerT);
    ctx.fillStyle = 'rgba(24,16,44,0.82)'; rr(240, 300, 400, 74, 14); ctx.fill();
    ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 2.4; rr(240, 300, 400, 74, 14); ctx.stroke();
    text(st.banner, 440, 338, 40, '#ffd98a', 'center', '900', 'Georgia, serif');
    ctx.globalAlpha = 1;
  }
}

function drawEndOverlay(st) {
  if (!st.result) return;
  ctx.fillStyle = 'rgba(16,10,30,0.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const win = st.result === 'victory';
  panelBox(380, 222, 520, 262);
  text(win ? '★ VICTORY ★' : 'DEFEAT', 640, 272, 50, win ? '#ffd23f' : '#ff9d9d', 'center', '900', 'Georgia, serif');
  text(win ? 'The banner flies over the far bank.' : 'The banner has fallen at dusk.', 640, 312, 19, '#fff3d6', 'center', '800');
  text('Rounds: ' + Math.min(st.round, MAX_ROUND) + ' / ' + MAX_ROUND +
       '    Enemies defeated: ' + st.kills + ' / 6    Allies standing: ' + alliesLeft(st) + ' / 5',
       640, 348, 16, '#e8ddff', 'center', '800');
  const survivors = st.units.filter(u => u.side === 'ally' && u.alive)
    .map(u => u.name + ' ' + u.hp + ' HP').join(' · ');
  text(survivors || 'No ally survived.', 640, 378, 14.5, '#cdbcf0', 'center', '700');
  ctx.fillStyle = '#b97a1e'; rr(520, 402, 240, 50, 11); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.2; rr(520, 402, 240, 50, 11); ctx.stroke();
  text('PLAY AGAIN  [R]', 640, 428, 19, '#ffffff', 'center', '900');
}

function drawHelp(st) {
  if (!st.help) return;
  ctx.fillStyle = 'rgba(16,10,30,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(290, 92, 700, 536);
  text('PANJI SENJA — how to play', 640, 132, 30, '#ffd98a', 'center', '900', 'Georgia, serif');
  const lines = [
    'OBJECTIVE: defeat all 6 enemies on the far bank before Round 12 ends.',
    'Lose if every ally falls, or dusk ends Round 12 with enemies standing.',
    '',
    'TURN ORDER: units act one by one, fastest SPD first (strip above the board).',
    'Blue tiles = MOVE range. Red ring = STRIKE range. Green = Mend target.',
    'Hover any enemy: the forecast shows damage, hit %, crit and the counter.',
    'Click a blue tile to move, then a red enemy to strike — or WAIT.',
    'UNDO takes a move back before you strike. ABILITY [A] arms a special.',
    '',
    'TERRAIN: Forest +2 DEF/+15 avoid · Hill +1 DEF/+2 ATK · Fort +3 DEF and',
    'heals 4 HP a round · River is impassable — the bridge is the only crossing.',
    'Flanking: +2 damage per ally beside your target. Sari charges for +4.',
    '',
    'KEYS: Arrows/WASD cursor · Enter confirm · Tab cycle targets · A ability',
    'U undo · Space wait · H help · M mute · R restart',
    '',
    'Press H or Esc to close.',
  ];
  lines.forEach((line, i) => text(line, 640, 176 + i * 26, 16, i === 0 ? '#fff3d6' : '#e8ddff', 'center', i === 0 ? '900' : '700'));
}

function render(st) {
  ctx.save();
  if (st.shake > 0.2) ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
  drawBackdrop(st);
  drawTopBar(st);
  drawTurnOrder(st);
  // board frame
  ctx.fillStyle = '#4a3220';
  rr(BOARD_X - 8, BOARD_Y - 8, COLS * TILE + 16, ROWS * TILE + 16, 12); ctx.fill();
  ctx.strokeStyle = '#b97a1e'; ctx.lineWidth = 2.4;
  rr(BOARD_X - 8, BOARD_Y - 8, COLS * TILE + 16, ROWS * TILE + 16, 12); ctx.stroke();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawTile(st, x, y);
  drawOverlays(st);
  const sorted = [...st.units].sort((a, b) => a.py - b.py);
  for (const u of sorted) drawUnitOnBoard(st, u);
  for (const u of sorted) drawNameplate(st, u);
  drawSidePanel(st);
  drawBottomBar(st);
  drawEffects(st);
  drawEndOverlay(st);
  drawHelp(st);
  ctx.restore();
}
