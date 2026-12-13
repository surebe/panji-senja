// PANJI SENJA — board geometry, terrain rules, unit classes and the one
// hand-built map: a river crossed by a single bridge, forest and hills on
// both banks, and the enemy captain holding the fort on the far side.
'use strict';

const VIEW_W = 1280, VIEW_H = 720;
const COLS = 11, ROWS = 7, TILE = 68;
const BOARD_X = 28, BOARD_Y = 118;
const PANEL_X = 792, PANEL_W = 460;
const MAX_ROUND = 12;

const TERRAIN = {
  '.': { name: 'Plain',  cost: 1, def: 0, avoid: 0,  note: 'Open ground. No bonus.' },
  'f': { name: 'Forest', cost: 2, def: 2, avoid: 15, note: 'Forest: +2 DEF, +15 avoid. Costs 2 to enter.' },
  'h': { name: 'Hill',   cost: 2, def: 1, avoid: 10, note: 'Hill: +1 DEF, +10 avoid, +2 ATK. Costs 2 to enter.' },
  '~': { name: 'River',  cost: 99, def: 0, avoid: 0, note: 'River: impassable. Cross at the bridge.' },
  '=': { name: 'Bridge', cost: 1, def: 0, avoid: 0,  note: 'Bridge: the only way across the river.' },
  'F': { name: 'Fort',   cost: 1, def: 3, avoid: 10, note: 'Fort: +3 DEF, +10 avoid, heals 4 HP each round.' },
};

// One dense map that ends: river down the middle, one bridge, fort beyond it.
const MAP_ROWS = [
  '..f....h..f',
  '.f...~~..f.',
  '....h~~....',
  '..f.==.F...',
  '....h~~..f.',
  '.f...~~.h..',
  '...f....f..',
];

const CLASSES = {
  knight:  { label: 'Knight',  hp: 36, atk: 12, def: 5, spd: 11, move: 4, rMin: 1, rMax: 1,
             ability: 'Shield Wall', abilityNote: '+4 DEF until next turn. Ends turn.',
             trait: 'Banner: acts first each round.' },
  lancer:  { label: 'Lancer',  hp: 29, atk: 11, def: 3, spd: 10, move: 6, rMin: 1, rMax: 1,
             ability: 'Charge', abilityNote: 'passive: +4 damage after moving 3+ tiles.',
             trait: 'Fastest legs on the field: MOVE 6.' },
  archer:  { label: 'Archer',  hp: 25, atk: 11, def: 2, spd: 9, move: 4, rMin: 2, rMax: 3,
             ability: 'Longshot', abilityNote: 'range 3-5, +2 ATK, -10 hit. Press A.',
             trait: 'Cannot strike adjacent tiles (range 2-3).' },
  mage:    { label: 'Mage',    hp: 23, atk: 13, def: 1, spd: 8, move: 4, rMin: 1, rMax: 2,
             ability: 'Ember Nova', abilityNote: 'splash half damage beside the target.',
             trait: 'Glass cannon: highest ATK, lowest DEF.' },
  cleric:  { label: 'Cleric',  hp: 26, atk: 7, def: 2, spd: 7, move: 4, rMin: 1, rMax: 2,
             ability: 'Mend', abilityNote: 'heal an ally 14 HP at range 1-2.',
             trait: 'Keeps the banner standing.' },
  wolf:    { label: 'Wolf',    hp: 20, atk: 9, def: 1, spd: 9, move: 6, rMin: 1, rMax: 1,
             ability: 'Rend', abilityNote: 'Fast and fragile.', trait: 'Runs down the wounded.' },
  brute:   { label: 'Brute',   hp: 36, atk: 13, def: 4, spd: 5, move: 3, rMin: 1, rMax: 1,
             ability: 'Slam', abilityNote: 'Slow wall of muscle.', trait: 'Holds the bridge.' },
  vex:     { label: 'Crossbow', hp: 24, atk: 10, def: 2, spd: 8, move: 4, rMin: 2, rMax: 3,
             ability: 'Bolt', abilityNote: 'Shoots from the trees.', trait: 'Range 2-3.' },
  shaman:  { label: 'Shaman',  hp: 25, atk: 11, def: 1, spd: 7, move: 4, rMin: 1, rMax: 2,
             ability: 'Hex / Mend', abilityNote: 'Hexes at range, mends wounded allies.', trait: 'Kill her first.' },
  captain: { label: 'Captain', hp: 40, atk: 14, def: 5, spd: 6, move: 4, rMin: 1, rMax: 1,
             ability: 'War Cry', abilityNote: 'The fort is his. Take it from him.', trait: 'Boss of the far bank.' },
};

// id, name, class, side, x, y
const ROSTER = [
  ['bram',    'Bram',    'knight',  'ally',  3, 3],
  ['sari',    'Sari',    'lancer',  'ally',  2, 2],
  ['lintang', 'Lintang', 'archer',  'ally',  1, 4],
  ['arka',    'Arka',    'mage',    'ally',  2, 4],
  ['nara',    'Nara',    'cleric',  'ally',  1, 3],
  ['rook',    'Rook',    'wolf',    'enemy', 7, 1],
  ['fang',    'Fang',    'wolf',    'enemy', 7, 5],
  ['vex',     'Vex',     'vex',     'enemy', 9, 2],
  ['mora',    'Mora',    'shaman',  'enemy', 9, 4],
  ['durgan',  'Durgan',  'captain', 'enemy', 7, 3],
  ['ghor',    'Ghor',    'brute',   'enemy', 6, 3],
];

const COLORS = {
  ink: '#1d1430', paper: '#fff3d6', gold: '#f2b544', goldDark: '#b97a1e',
  ally: '#3f8cff', allyDark: '#1d4e9e', enemy: '#e5484d', enemyDark: '#8e1f2f',
  moveBlue: 'rgba(38,104,255,0.46)', strikeRed: 'rgba(255,70,70,0.40)',
  healGreen: 'rgba(70,220,140,0.42)', panel: 'rgba(24,16,44,0.88)',
};
