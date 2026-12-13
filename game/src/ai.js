// PANJI SENJA — enemy AI. Each enemy scores every square it can reach and
// every strike from there (kill > damage > wounded target > good terrain),
// the shaman mends instead when an ally is badly hurt, and everyone else
// advances on the nearest ally. Positioning matters because the AI uses it.
'use strict';

function planEnemyTurn(st, u) {
  const tiles = reachableTiles(st, u);
  // Shaman: mend the most wounded ally she can reach.
  if (u.cls === 'shaman') {
    let bestHeal = null;
    for (const t of tiles) {
      for (const v of healTargetsFrom(st, u, t.x, t.y)) {
        const missing = v.maxHp - v.hp;
        if (missing >= 8 && (!bestHeal || missing > bestHeal.missing)) {
          bestHeal = { tile: t, target: v, missing };
        }
      }
    }
    if (bestHeal) return { tile: bestHeal.tile, heal: bestHeal.target };
  }
  let best = null;
  for (const t of tiles) {
    const moved = t.path.length - 1;
    for (const v of targetsFrom(st, u, t.x, t.y, false)) {
      const saved = { x: u.x, y: u.y, movedTiles: u.movedTiles };
      u.x = t.x; u.y = t.y; u.movedTiles = moved;
      const f = forecast(st, u, v, false);
      u.x = saved.x; u.y = saved.y; u.movedTiles = saved.movedTiles;
      let score = f.dmg * (f.hit / 100) * 10;
      if (f.kill) score += 500;
      score += (1 - v.hp / v.maxHp) * 60;          // finish the wounded
      if (v.cls === 'cleric') score += 45;          // hunt the healer
      if (v.cls === 'mage' || v.cls === 'archer') score += 25;
      score += terrainAt(t.x, t.y).def * 9 + terrainAt(t.x, t.y).avoid * 0.4;
      if (f.counter) score -= f.counter.dmg * (f.counter.hit / 100) * 7;
      if (!best || score > best.score) best = { tile: t, target: v, score };
    }
  }
  if (best) return best;
  // No strike in reach: advance toward the nearest ally, prefer good terrain.
  let bestTile = tiles[0], bestScore = -1e9;
  for (const t of tiles) {
    let nearest = 1e9;
    for (const v of st.units) {
      if (v.alive && v.side !== u.side) nearest = Math.min(nearest, manhattan(t.x, t.y, v.x, v.y));
    }
    const score = -nearest * 20 + terrainAt(t.x, t.y).def * 6 + (t.path.length - 1);
    if (score > bestScore) { bestScore = score; bestTile = t; }
  }
  return { tile: bestTile, target: null };
}

function runEnemyTurn(st, u) {
  const plan = planEnemyTurn(st, u);
  const from = { x: u.x, y: u.y };
  u.movedTiles = plan.tile.path.length - 1;
  u.x = plan.tile.x; u.y = plan.tile.y;
  if (u.x !== from.x) u.face = u.x > from.x ? 1 : -1;
  st.anim = { type: 'move', unit: u.id, path: plan.tile.path, t: 0, dur: st.fast ? 0.14 : 0.42,
              then: () => {
                if (plan.heal) resolveHeal(st, u, plan.heal);
                else if (plan.target && plan.target.alive) resolveStrike(st, u, plan.target, false);
                else addLog(st, u.name + ' advances' + (plan.tile.x === from.x && plan.tile.y === from.y ? ' and holds.' : '.'));
                endUnitTurn(st, u);
              } };
  sfx('move');
}
