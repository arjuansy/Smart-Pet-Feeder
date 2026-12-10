// Avatar hewan FULL BODY bergaya Pixel-Art 16-bit (grid 28x38 crispEdges SVG).
// Mendukung lengkap 10 rangkaian pose:
// 'idle' (Diam), 'blink' (Kedip), 'walk' (Jalan), 'jump' (Lompat), 'wave' (Lambai),
// 'sleep' (Tidur), 'love' (Sayang), 'eat' (Makan + mangkuk merah), 'drink' (Minum + mangkuk biru), 'hungry' (Lapar).
// Dioptimalkan: 1 <Path> per warna + cache memori.
import React, { useMemo } from 'react';
import Svg, { Path, Ellipse } from 'react-native-svg';
import { buildHeadGrid } from './PetFace';
import { breedOf } from '../data';

export const PET_POSES = [
  'idle', 'blink', 'walk', 'jump', 'wave',
  'sleep', 'love', 'eat', 'drink', 'hungry',
];

const CAT_TORSO = [
  '........OOFFFFFFOO..........', // 20
  '.......OFFFMMMMFFFO.........', // 21
  '......OFFFFMMMMFFFFO........', // 22
  '......OFFFMMMMMMFFFO........', // 23
  '.....OFFFFMMMMMMFFFFO.......', // 24
  '.....OFFFFMMMMMMFFFFO.......', // 25
  '.....OSFFFMMMMMMFFFSO.......', // 26
  '.....OSFFFMMMMMMFFFSO.......', // 27
  '.....OSSFFMMMMMMFFSSO.......', // 28
  '.....OSSFFMMMMMMFFSSO.......', // 29
  '......OSFFMMMMMMFFSSO.......', // 30
  '......OOFFOFFFFOFFSOO.......', // 31
  '......OOFMOFFFFOMFOO........', // 32
  '......OOMMOFFFFOMMOO........', // 33
  '.......OOOO.OO.OOOO.........', // 34
  '............................', // 35
  '............................', // 36
];

const DOG_TORSO = [
  '.......OOOFFFFFFOOO.........', // 20
  '......OFFFMMMMMMFFFO........', // 21
  '.....OFFFFMMMMMMFFFFO.......', // 22
  '.....OFFFFMMMMMMFFFFO.......', // 23
  '....OFFFFFMMMMMMFFFFFO......', // 24
  '....OFFFFFMMMMMMFFFFFO......', // 25
  '....OSFFFFMMMMMMFFFFSO......', // 26
  '....OSFFFFMMMMMMFFFFSO......', // 27
  '....OSSFFFMMMMMMFFFSSO......', // 28
  '....OSSFFFMMMMMMFFFSSO......', // 29
  '.....OSFFFMMMMMMFFFSSO......', // 30
  '.....OOFFFOFFFFOFFFSOO......', // 31
  '.....OOFMMOFFFFOMMFOO.......', // 32
  '.....OOMMMOFFFFOMMMOO.......', // 33
  '......OOOOO.OO.OOOOO........', // 34
  '............................', // 35
  '............................', // 36
];

// Mangkuk makan merah/terakota (pose 'eat') & mangkuk air biru (pose 'drink') di depan cakar (y = 31..35)
const FOOD_BOWL = [
  { y: 30, row: '.........OOOOOOOOOO.........' },
  { y: 31, row: '........O1111111111O........' },
  { y: 32, row: '........O2222222222O........' },
  { y: 33, row: '.........O22222222O.........' },
  { y: 34, row: '.........O33333333O.........' },
  { y: 35, row: '..........OOOOOOOO..........' },
];

const WATER_BOWL = [
  { y: 30, row: '.........OOOOOOOOOO.........' },
  { y: 31, row: '........O4444444444O........' },
  { y: 32, row: '........O5555555555O........' },
  { y: 33, row: '.........O55555555O.........' },
  { y: 34, row: '.........O66666666O.........' },
  { y: 35, row: '..........OOOOOOOO..........' },
];

const CAT_TAILS = [
  [[20, 29], [21, 29], [22, 28], [22, 27], [22, 26], [22, 25], [22, 24], [22, 23], [23, 22]],
  [[20, 29], [21, 29], [22, 28], [23, 27], [23, 26], [23, 25], [23, 24], [24, 23], [24, 22]],
  [[20, 29], [21, 28], [22, 27], [22, 26], [22, 25], [22, 24], [23, 23], [23, 22], [22, 21]],
  [[20, 29], [21, 29], [21, 28], [21, 27], [21, 26], [21, 25], [21, 24], [22, 23], [22, 22]],
];

const DOG_TAILS = [
  [[21, 29], [22, 28], [23, 27], [24, 26], [24, 25]],
  [[21, 28], [22, 27], [23, 26], [24, 25], [25, 24]],
  [[21, 28], [22, 26], [23, 25], [24, 24], [24, 23]],
  [[21, 29], [22, 29], [23, 28], [24, 27], [25, 26]],
];

const BODY_CACHE = new Map();
const MAX_CACHE = 220;

function paintTail(grid, isCat, frame) {
  const pts = (isCat ? CAT_TAILS : DOG_TAILS)[frame % 4];
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [x, y] of pts) {
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (ny >= 20 && ny < 37 && nx >= 0 && nx < 28 && grid[ny][nx] === '.') {
        grid[ny][nx] = 'O';
      }
    }
  }
  pts.forEach(([x, y], idx) => {
    if (y >= 20 && y < 37 && x >= 0 && x < 28) {
      grid[y][x] = idx >= pts.length - 2 ? 'F' : 'E';
    }
  });
}

function paintTorsoPattern(grid, pattern) {
  if (pattern === 'spot') {
    // Bintik khas Putih Kuping Hitam di sisi badan
    [[7, 25], [8, 25], [7, 26], [19, 27], [18, 28], [19, 28]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'S') grid[y][x] = 'E';
    });
  } else if (pattern === 'tabby') {
    // Garis belang halus di samping tubuh
    [[6, 24], [7, 24], [20, 24], [21, 24], [6, 27], [7, 27], [20, 27], [21, 27]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'S') grid[y][x] = 'E';
    });
  } else if (pattern === 'susu') {
    // Bercak krem hangat lembut di sisi tubuh kucing Susu
    [[6, 26], [7, 26], [6, 27], [7, 27], [8, 27], [7, 28]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'S') grid[y][x] = 'E';
    });
  }
}

function applyBodyPose(grid, pose, frame) {
  if (pose === 'walk') {
    const liftLeft = frame % 2 === 0;
    const xStart = liftLeft ? 6 : 16;
    const xEnd = liftLeft ? 11 : 21;
    for (let x = xStart; x <= xEnd; x++) {
      grid[34][x] = '.';
      grid[33][x] = grid[32][x] === 'O' || grid[32][x] === 'M' ? 'O' : '.';
      if (x >= xStart + 1 && x <= xEnd - 1) grid[32][x] = 'M';
    }
  } else if (pose === 'jump') {
    for (let x = 5; x <= 22; x++) {
      grid[34][x] = '.';
      if (grid[33][x] !== '.') grid[33][x] = 'O';
    }
    [[3, 24, 'O'], [4, 24, 'O'], [3, 25, 'O'], [4, 25, 'M'], [3, 26, 'O'], [4, 26, 'O']].forEach(([x, y, ch]) => {
      grid[y][x] = ch;
      grid[y][27 - x] = ch;
    });
  } else if (pose === 'wave') {
    const wy = frame % 2 === 0 ? 22 : 21;
    [[2, wy, 'O'], [3, wy, 'O'], [4, wy, 'O'], [2, wy + 1, 'O'], [3, wy + 1, 'M'], [4, wy + 1, 'F'], [3, wy + 2, 'O'], [4, wy + 2, 'O']].forEach(([x, y, ch]) => {
      if (grid[y] && x >= 0 && x < 28) grid[y][x] = ch;
    });
  } else if (pose === 'eat' || pose === 'drink') {
    const bowlRows = pose === 'eat' ? FOOD_BOWL : WATER_BOWL;
    for (const { y, row } of bowlRows) {
      for (let x = 0; x < 28 && x < row.length; x++) {
        if (row[x] !== '.') grid[y][x] = row[x];
      }
    }
  }
}

export function compileFullBodyPaths(type, breed, mood, eq, frame = 0, blink = false, pose = 'idle') {
  const hat = eq?.hat || '';
  const scarf = eq?.scarf || '';
  const f4 = ((frame % 4) + 4) % 4;
  const cacheKey = `${type}|${breed}|${mood}|${hat}|${scarf}|${f4}|${blink ? 1 : 0}|${pose}`;
  if (BODY_CACHE.has(cacheKey)) return BODY_CACHE.get(cacheKey);

  const isCat = type === 'cat';
  const f2 = f4 % 2;
  const b = breedOf(type, breed);
  const grid = Array.from({ length: 37 }, () => Array(28).fill('.'));

  const bodyRows = isCat ? CAT_TORSO : DOG_TORSO;
  bodyRows.forEach((row, dy) => {
    const y = 20 + dy;
    for (let x = 0; x < 28 && x < row.length; x++) {
      if (row[x] !== '.') grid[y][x] = row[x];
    }
  });

  paintTorsoPattern(grid, b.pattern);
  paintTail(grid, isCat, pose === 'sleep' ? 0 : f4);
  applyBodyPose(grid, pose, f4);

  // Pemetaan ekspresi wajah untuk seluruh 10 pose rangkaian referensi
  const effectiveBlink = pose === 'sleep' || pose === 'blink' ? true : blink;
  const effectiveMood =
    pose === 'jump'
      ? 'jump'
      : pose === 'love'
        ? 'love'
        : pose === 'eat'
          ? 'eating'
          : pose === 'drink'
            ? 'drinking'
            : pose === 'hungry'
              ? 'hungry'
              : mood;

  const { grid: headGrid, palette } = buildHeadGrid(
    type,
    breed,
    effectiveMood,
    { hat, scarf },
    pose === 'jump' ? 1 : f2,
    effectiveBlink,
  );

  // Warna tambahan mangkuk makan (1,2,3) & mangkuk air (4,5,6)
  const fullPalette = {
    ...palette,
    '1': '#C97B4B', // kibble di atas mangkuk makan
    '2': '#D95B43', // bodi mangkuk makan merah terakota
    '3': '#A63A2B', // bayangan bawah mangkuk makan
    '4': '#BAE6FD', // permukaan air biru muda
    '5': '#38BDF8', // bodi mangkuk air biru cerah
    '6': '#0284C7', // bayangan bawah mangkuk air
  };

  const headYOff = pose === 'sleep' ? 1 : 0;
  for (let y = 0; y < headGrid.length; y++) {
    const ty = y + headYOff;
    if (ty < 0 || ty >= 37) continue;
    for (let x = 0; x < 24; x++) {
      const ch = headGrid[y][x];
      if (ch !== '.') grid[ty][x + 2] = ch;
    }
  }

  const byColor = new Map();
  for (let y = 0; y < grid.length; y++) {
    let x = 0;
    while (x < 28) {
      const ch = grid[y][x];
      const fill = fullPalette[ch];
      if (ch === '.' || !fill) { x++; continue; }
      let len = 1;
      while (x + len < 28 && grid[y][x + len] === ch) len++;
      const seg = `M${x} ${y}h${len}v1.04h-${len}z`;
      byColor.set(fill, (byColor.get(fill) || '') + seg);
      x += len;
    }
  }

  const paths = Array.from(byColor.entries()).map(([fill, d]) => ({ fill, d }));
  if (BODY_CACHE.size >= MAX_CACHE) {
    BODY_CACHE.delete(BODY_CACHE.keys().next().value);
  }
  BODY_CACHE.set(cacheKey, paths);
  return paths;
}

const PetBody = React.memo(function PetBody({
  type = 'cat',
  breed = 'kampung',
  size = 156,
  mood = 'happy',
  eq,
  frame = 0,
  blink = false,
  pose = 'idle',
  shadow = true,
}) {
  const hat = eq?.hat || '';
  const scarf = eq?.scarf || '';
  const paths = useMemo(
    () => compileFullBodyPaths(type, breed, mood, { hat, scarf }, frame, blink, pose),
    [type, breed, mood, hat, scarf, frame, blink, pose],
  );

  const w = size * (28 / 38);
  const h = size;

  return (
    <Svg width={w} height={h} viewBox="0 0 28 38">
      {shadow ? (
        <Ellipse cx="14" cy="35.3" rx="9" ry="2" fill="rgba(19, 24, 43, 0.2)" />
      ) : null}
      {paths.map(p => (
        <Path
          key={p.fill}
          d={p.d}
          fill={p.fill}
          shapeRendering="crispEdges"
        />
      ))}
    </Svg>
  );
});

export default PetBody;
