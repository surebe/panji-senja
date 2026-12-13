// PANJI SENJA — game state, turn order, movement ranges, combat forecast.
// One rule the whole design hangs on: every number the player needs (move
// tiles, strike tiles, damage, hit chance, counter) is computed here and
// shown before the player commits.
'use strict';

let S = null;

function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createState(seed) {
  const units = ROSTER.map(([id, name, cls, side, x, y]) => {
    const c = CLASSES[cls];
    return {
      id, name, cls, side, x, y, px: x, py: y,
      hp: c.hp, maxHp: c.hp, atk: c.atk, def: c.def, spd: c.spd,
      move: c.move, rMin: c.rMin, rMax: c.rMax,
      alive: true, done: false, shield: 0, movedTiles: 0, face: side === 'ally' ? 1 : -1,
    };
  });
  const st = {
    seed, rng: makeRng(seed), units, round: 1, order: [], turnIdx: 0,
    phase: 'move',            // move -> action -> (next unit) ; 'over' at the end
    hover: null, cursor: { x: 3, y: 3 }, abilityArmed: false,
    movedFrom: null, log: [], floaters: [], particles: [], anim: null,
    kills: 0, losses: 0, result: null, help: false, muted: false,
    fast: false, time: 0, shake: 0, banner: null, bannerT: 0,
    forecastTarget: null,
  };
  st.log.push('Round 1 — Bram raises the banner. Cross the bridge!');
  buildOrder(st);
  return st;
}

function buildOrder(st) {
  st.order = st.units.filter(u => u.alive)
    .sort((a, b) => (b.spd - a.spd) || (a.side === b.side ? a.name.localeCompare(b.name) : a.side === 'ally' ? -1 : 1))
    .map(u => u.id);
  st.turnIdx = 0;
  for (const u of st.units) { u.done = false; }
}
function unitById(st, id) { return st.units.find(u => u.id === id); }
function activeUnit(st) {
  while (st.turnIdx < st.order.length) {
    const u = unitById(st, st.order[st.turnIdx]);
    if (u && u.alive && !u.done) return u;
    st.turnIdx++;
  }
  return null;
}
function enemiesLeft(st) { return st.units.filter(u => u.side === 'enemy' && u.alive).length; }
function alliesLeft(st) { return st.units.filter(u => u.side === 'ally' && u.alive).length; }
function terrainAt(x, y) { return TERRAIN[MAP_ROWS[y][x]]; }
function terrainKeyAt(x, y) { return MAP_ROWS[y][x]; }
function unitAt(st, x, y) { return st.units.find(u => u.alive && u.x === x && u.y === y) || null; }
function manhattan(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by); }
function inBoard(x, y) { return x >= 0 && x < COLS && y >= 0 && y < ROWS; }

// Dijkstra over terrain costs; enemies block, allies can be passed through.
function reachableTiles(st, u) {
  const dist = new Map(), prev = new Map();
  const key = (x, y) => x + ',' + y;
  dist.set(key(u.x, u.y), 0);
  const open = [[0, u.x, u.y]];
  while (open.length) {
    open.sort((a, b) => a[0] - b[0]);
    const [d, x, y] = open.shift();
    if (d > dist.get(key(x, y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBoard(nx, ny)) continue;
      const t = terrainAt(nx, ny);
      if (t.cost >= 99) continue;
      const occ = unitAt(st, nx, ny);
      if (occ && occ.side !== u.side) continue;
      const nd = d + t.cost;
      if (nd > u.move) continue;
      if (nd < (dist.get(key(nx, ny)) ?? 1e9)) {
        dist.set(key(nx, ny), nd); prev.set(key(nx, ny), [x, y]);
        open.push([nd, nx, ny]);
      }
    }
  }
  const tiles = [];
  for (const [k, d] of dist) {
    const [x, y] = k.split(',').map(Number);
    const occ = unitAt(st, x, y);
    if (occ && occ !== u) continue;               // cannot stop on a unit
    const path = [];
    let cur = [x, y];
    while (cur) { path.unshift(cur); cur = prev.get(key(cur[0], cur[1])); }
    tiles.push({ x, y, cost: d, path });
  }
  return tiles;
}

// Tiles a unit could strike from a given square (its weapon range ring).
function strikeTilesFrom(u, x, y, ability) {
  const rMin = ability && u.cls === 'archer' ? 3 : u.rMin;
  const rMax = ability && u.cls === 'archer' ? 5 : u.rMax;
  const out = [];
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const d = manhattan(x, y, tx, ty);
    if (d >= rMin && d <= rMax) out.push({ x: tx, y: ty });
  }
  return out;
}
function targetsFrom(st, u, x, y, ability) {
  return strikeTilesFrom(u, x, y, ability)
    .map(t => unitAt(st, t.x, t.y))
    .filter(v => v && v.side !== u.side);
}
function healTargetsFrom(st, u, x, y) {
  if (u.cls !== 'cleric' && u.cls !== 'shaman') return [];
  const out = [];
  for (const v of st.units) {
    if (!v.alive || v.side !== u.side || v === u) continue;
    const d = manhattan(x, y, v.x, v.y);
    if (d >= 1 && d <= 2 && v.hp < v.maxHp) out.push(v);
  }
  return out;
}

function flankBonus(st, atk, def) {
  let n = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const v = unitAt(st, def.x + dx, def.y + dy);
    if (v && v.side === atk.side && v !== atk) n++;
  }
  return Math.min(4, n * 2);
}

// The forecast the player reads before committing: damage, hit, crit, counter.
function forecast(st, atk, def, ability) {
  const hill = terrainKeyAt(atk.x, atk.y) === 'h' ? 2 : 0;
  const charge = atk.cls === 'lancer' && atk.movedTiles >= 3 ? 4 : 0;
  const longshot = ability && atk.cls === 'archer' ? 2 : 0;
  const flank = flankBonus(st, atk, def);
  const tDef = terrainAt(def.x, def.y).def;
  const dmg = Math.max(1, atk.atk + hill + charge + longshot + flank - def.def - def.shield - tDef);
  const hit = Math.max(55, Math.min(98,
    92 - terrainAt(def.x, def.y).avoid - Math.max(0, def.spd - atk.spd) * 2 - (longshot ? 10 : 0)));
  const crit = Math.max(0, 6 + (atk.spd - def.spd) * 2);
  let counter = null;
  const d = manhattan(atk.x, atk.y, def.x, def.y);
  if (def.hp > dmg && d >= def.rMin && d <= def.rMax) {
    const cHill = terrainKeyAt(def.x, def.y) === 'h' ? 2 : 0;
    const cDmg = Math.max(1, def.atk + cHill - atk.def - atk.shield - terrainAt(atk.x, atk.y).def);
    const cHit = Math.max(55, Math.min(98, 92 - terrainAt(atk.x, atk.y).avoid - Math.max(0, atk.spd - def.spd) * 2));
    counter = { dmg: cDmg, hit: cHit };
  }
  const notes = [];
  if (hill) notes.push('hill +2 ATK');
  if (charge) notes.push('charge +4');
  if (flank) notes.push('flank +' + flank);
  if (tDef) notes.push(terrainAt(def.x, def.y).name.toLowerCase() + ' +' + tDef + ' DEF');
  if (def.shield) notes.push('shield +' + def.shield + ' DEF');
  return { dmg, hit, crit, counter, kill: dmg >= def.hp, notes };
}

function addLog(st, text) {
  st.log.push(text);
  if (st.log.length > 40) st.log.shift();
}
function addFloater(st, x, y, text, color, big) {
  st.floaters.push({ x, y, text, color, big: !!big, t: 0 });
}
function burst(st, x, y, color, n) {
  for (let i = 0; i < (n || 14); i++) {
    const a = st.rng() * Math.PI * 2, sp = 0.6 + st.rng() * 2.2;
    st.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2, t: 0, color, r: 2 + st.rng() * 3 });
  }
}

function checkEnd(st) {
  if (st.result) return true;
  if (enemiesLeft(st) === 0) {
    st.result = 'victory'; st.phase = 'over';
    addLog(st, 'The far bank is ours. VICTORY in round ' + st.round + '!');
    sfx('win'); return true;
  }
  if (alliesLeft(st) === 0) {
    st.result = 'defeat'; st.phase = 'over';
    addLog(st, 'The banner has fallen. DEFEAT.');
    sfx('lose'); return true;
  }
  if (st.round > MAX_ROUND) {
    st.result = 'defeat'; st.phase = 'over';
    addLog(st, 'Dusk falls and enemy horns answer. DEFEAT — too slow.');
    sfx('lose'); return true;
  }
  return false;
}

// Resolve one strike (and its counter). Returns a short report for the log.
function resolveStrike(st, atk, def, ability) {
  const f = forecast(st, atk, def, ability);
  atk.face = def.x >= atk.x ? 1 : -1;
  def.face = atk.x >= def.x ? 1 : -1;
  st.anim = { type: 'lunge', unit: atk.id, tx: def.x, ty: def.y, t: 0, dur: st.fast ? 0.16 : 0.34 };
  const roll = st.rng() * 100;
  if (roll > f.hit) {
    addFloater(st, def.x, def.y, 'MISS', '#cfd8ff', false);
    addLog(st, atk.name + ' strikes at ' + def.name + ' — missed (' + f.hit + '% to hit).');
    sfx('miss');
  } else {
    const crit = st.rng() * 100 < f.crit;
    const dmg = crit ? Math.round(f.dmg * 1.6) : f.dmg;
    def.hp = Math.max(0, def.hp - dmg);
    addFloater(st, def.x, def.y, (crit ? 'CRIT ' : '') + '-' + dmg, crit ? '#ffd23f' : '#ffffff', crit);
    burst(st, def.x, def.y, def.side === 'enemy' ? '#ff8a7a' : '#8ac6ff', crit ? 22 : 13);
    st.shake = crit ? 7 : 3.5;
    sfx(crit ? 'crit' : 'hit');
    addLog(st, atk.name + ' hits ' + def.name + ' for ' + dmg + (crit ? ' (critical!)' : '') +
      ' — ' + def.name + ' ' + def.hp + '/' + def.maxHp + ' HP.');
    if (ability && atk.cls === 'mage') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const v = unitAt(st, def.x + dx, def.y + dy);
        if (v && v.side !== atk.side && v !== def) {
          const splash = Math.max(1, Math.floor(dmg / 2));
          v.hp = Math.max(0, v.hp - splash);
          addFloater(st, v.x, v.y, '-' + splash, '#ffb37a', false);
          addLog(st, 'Ember Nova splashes ' + v.name + ' for ' + splash + ' — ' + v.hp + '/' + v.maxHp + ' HP.');
          if (v.hp <= 0) killUnit(st, v, atk);
        }
      }
    }
    if (def.hp <= 0) { killUnit(st, def, atk); return; }
  }
  if (f.counter && def.alive && atk.alive) {
    const cRoll = st.rng() * 100;
    if (cRoll > f.counter.hit) {
      addFloater(st, atk.x, atk.y, 'MISS', '#cfd8ff', false);
      addLog(st, def.name + ' counters — missed.');
    } else {
      atk.hp = Math.max(0, atk.hp - f.counter.dmg);
      addFloater(st, atk.x, atk.y, '-' + f.counter.dmg, '#ffb0a0', false);
      burst(st, atk.x, atk.y, '#ffb0a0', 10);
      addLog(st, def.name + ' counters ' + atk.name + ' for ' + f.counter.dmg +
        ' — ' + atk.name + ' ' + atk.hp + '/' + atk.maxHp + ' HP.');
      if (atk.hp <= 0) killUnit(st, atk, def);
    }
  }
}

function killUnit(st, u, killer) {
  u.alive = false; u.hp = 0; u.done = true;
  burst(st, u.x, u.y, u.side === 'enemy' ? '#e5484d' : '#3f8cff', 26);
  addFloater(st, u.x, u.y, 'FALLEN', u.side === 'enemy' ? '#ff9d9d' : '#9dc2ff', true);
  addLog(st, u.name + ' has fallen' + (killer ? ' to ' + killer.name : '') + '. ' +
    (u.side === 'enemy' ? enemiesLeft(st) + ' enemies remain.' : alliesLeft(st) + ' allies remain.'));
  if (u.side === 'enemy') st.kills++; else st.losses++;
  sfx('die');
}

function resolveHeal(st, healer, target) {
  const amount = Math.min(14, target.maxHp - target.hp);
  target.hp += amount;
  addFloater(st, target.x, target.y, '+' + amount + ' HP', '#7dffb0', true);
  burst(st, target.x, target.y, '#7dffb0', 16);
  addLog(st, healer.name + ' mends ' + target.name + ' for ' + amount + ' — ' + target.hp + '/' + target.maxHp + ' HP.');
  sfx('heal');
}

function endUnitTurn(st, u) {
  u.done = true; u.shield = u.shield; // shield lasts until its next turn starts
  st.abilityArmed = false; st.movedFrom = null; st.forecastTarget = null;
  if (checkEnd(st)) return;
  st.turnIdx++;
  let next = activeUnit(st);
  if (!next) {
    // New round: fort healing, shields drop, order rebuilt by speed.
    st.round++;
    if (checkEnd(st)) return;
    for (const v of st.units) {
      v.shield = 0;
      if (v.alive && terrainKeyAt(v.x, v.y) === 'F' && v.hp < v.maxHp) {
        v.hp = Math.min(v.maxHp, v.hp + 4);
        addLog(st, v.name + ' rests in the fort (+4 HP) — ' + v.hp + '/' + v.maxHp + '.');
      }
    }
    buildOrder(st);
    addLog(st, '— Round ' + st.round + ' of ' + MAX_ROUND + ' — ' + enemiesLeft(st) + ' enemies remain.');
    st.banner = 'ROUND ' + st.round; st.bannerT = 1.1;
    sfx('turn');
    next = activeUnit(st);
  }
  if (next) {
    next.movedTiles = 0;
    st.phase = 'move';
    st.cursor = { x: next.x, y: next.y };
    if (next.side === 'enemy') st.enemyTimer = st.fast ? 0.06 : 0.55;
  }
}
