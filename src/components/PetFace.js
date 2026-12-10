// Avatar kepala hewan bergaya Pixel-Art 16-bit (grid 24x26 crispEdges SVG).
// Juga mengekspor `buildHeadGrid` untuk dipakai bersama oleh `PetBody.js` (versi full-body).
import React, { useMemo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { breedOf } from '../data';

const CAT_BASE_0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '...OO..............OO...',
  '..OEEO............OEEO..',
  '..OEIEO..OOOOOO..OEIEO..',
  '..OEIIEOOHHHHHHOOEIIEO..',
  '..OEEFFHHFFFFFFHHFFEEO..',
  '..OFFFFHFFFFFFFFHFFFFO..',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFFMMMMMMMMFFFFFFO.',
  '.OFFFFFMMMMMMMMMMFFFFFO.',
  'Q.OFFFFMMMMMMMMMMFFFFO.Q',
  '.OFSFFFMMMMMMMMMMFFFSFO.',
  'Q.OSSFFMMMMMMMMMMFFSSO.Q',
  '...OSSSFFMMMMMMFFSSSO...',
  '....OOSSSSSSSSSSSSOO....',
  '......OOOOOOOOOOOO......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const CAT_BASE_1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '...OO...................',
  '..OEEO............OOO...',
  '..OEIEO..OOOOOO..OEEEO..',
  '..OEIIEOOHHHHHHOOEIIEO..',
  '..OEEFFHHFFFFFFHHFFEEO..',
  '..OFFFFHFFFFFFFFHFFFFO..',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFFMMMMMMMMFFFFFFO.',
  'Q.OFFFFMMMMMMMMMMFFFFO.Q',
  '.OFFFFFMMMMMMMMMMFFFFFO.',
  'Q.OSFFFMMMMMMMMMMFFFSO.Q',
  '..OSSFFMMMMMMMMMMFFSSO..',
  '...OSSSFFMMMMMMFFSSSO...',
  '....OOSSSSSSSSSSSSOO....',
  '......OOOOOOOOOOOO......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const DOG_FLOPPY_0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........OOOOOOOO........',
  '......OOHHHHHHHHOO......',
  '....OOFHHFFFFFFHHFOO....',
  '..OOEOFFFFFFFFFFFFOEOO..',
  '.OEEEOFFFFFFFFFFFFOEEEO.',
  '.OEEEOFFFFFFFFFFFFOEEEO.',
  '.OEEEOFFFFFFFFFFFFOEEEO.',
  '.OEEEOFFFFMMMMFFFFOEEEO.',
  '.OEEEOFFFMMMMMMFFFOEEEO.',
  '.OEEEOFFMMMMMMMMFFOEEEO.',
  '.OEEEOFFMMMMMMMMFFOEEEO.',
  '..OOEOSSMMMMMMMMSSOEOO..',
  '....O.OSSSSSSSSSSO.O....',
  '.......OOSSSSSSOO.......',
  '.........OOOOOO.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const DOG_FLOPPY_1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........OOOOOOOO........',
  '......OOHHHHHHHHOO......',
  '..OOOOFFHFFFFFFHFFOOOO..',
  '.OEEEOFFFFFFFFFFFFOEEEO.',
  'OEEEEOFFFFFFFFFFFFOEEEEO',
  'OEEEEOFFFFFFFFFFFFOEEEEO',
  'OEEEEOFFFFFFFFFFFFOEEEEO',
  '.OEEEOFFFFMMMMFFFFOEEEO.',
  '.OEEEOFFFMMMMMMFFFOEEEO.',
  '..OOEOFFMMMMMMMMFFOEOO..',
  '....O.OFFMMMMMMFFO.O....',
  '.....OOSSMMMMMMSSOO.....',
  '......OSSSSSSSSSSO......',
  '.......OOSSSSSSOO.......',
  '.........OOOOOO.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const DOG_POINTY_0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '....OO............OO....',
  '...OEEO..........OEEO...',
  '...OEIEO........OEIEO...',
  '..OEEIIO.OOOOOO.OIIEEO..',
  '..OEEIIOOHHHHHHOOIIEEO..',
  '..OEEFFHHFFFFFFHHFFEEO..',
  '..OFFFFFFFFFFFFFFFFFFO..',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFMMMMMMMMMMFFFFFO.',
  '.OFFFFMMMMMMMMMMMMFFFFO.',
  '.OFFFFMMMMMMMMMMMMFFFFO.',
  '.OFSFFMMMMMMMMMMMMFFSFO.',
  '..OSSFFMMMMMMMMMMFFSSO..',
  '...OSSSFFMMMMMMFFSSSO...',
  '....OOSSSSSSSSSSSSOO....',
  '......OOOOOOOOOOOO......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const DOG_POINTY_1 = [
  '........................',
  '........................',
  '........................',
  '....OO............OO....',
  '...OEEO..........OEEO...',
  '...OEIEO........OEIEO...',
  '..OEEIIO........OIIEEO..',
  '..OEEIIO.OOOOOO.OIIEEO..',
  '..OEEFFOOHHHHHHOOFFEEO..',
  '..OEEFFHHFFFFFFHHFFEEO..',
  '..OFFFFFFFFFFFFFFFFFFO..',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFFFFFFFFFFFFFFFFO.',
  '.OFFFFFMMMMMMMMMMFFFFFO.',
  '.OFFFFMMMMMMMMMMMMFFFFO.',
  '.OFFFFMMMMMMMMMMMMFFFFO.',
  '.OFSFFMMMMMMMMMMMMFFSFO.',
  '..OSSFFMMMMMMMMMMFFSSO..',
  '...OSSSFFMMMMMMFFSSSO...',
  '....OOSSSSSSSSSSSSOO....',
  '......OOOOOOOOOOOO......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

function buildFaceOverlays(isCat, mood, frame, blink) {
  const px = [];
  const put = (x, y, ch) => px.push([x, y, ch]);

  if (mood === 'love') {
    const dy = frame === 1 ? -1 : 0;
    [[6, 11 + dy], [8, 11 + dy], [6, 12 + dy], [7, 12 + dy], [8, 12 + dy], [7, 13 + dy]].forEach(([x, y]) => {
      put(x, y, 'R');
      put(23 - x, y, 'R');
    });
  } else if (mood === 'jump' || (mood === 'eating' && frame === 1)) {
    [[6, 12], [7, 11], [8, 12]].forEach(([x, y]) => {
      put(x, y, 'K');
      put(23 - x, y, 'K');
    });
  } else if (blink) {
    [[6, 12], [7, 12], [8, 12]].forEach(([x, y]) => {
      put(x, y, 'K');
      put(23 - x, y, 'K');
    });
  } else {
    [[7, 11, 'K'], [8, 11, 'W'], [7, 12, 'K'], [8, 12, 'K']].forEach(([x, y, ch]) => {
      put(x, y, ch);
      put(23 - x, y, ch);
    });
    if (mood === 'hungry') {
      const browY = frame === 1 ? 10 : 9;
      put(6, browY, 'K'); put(7, 10, 'K'); put(8, 10, 'K');
      put(17, browY, 'K'); put(16, 10, 'K'); put(15, 10, 'K');
    }
  }

  if (mood === 'happy' || mood === 'love' || mood === 'jump' || mood === 'eating' || mood === 'drinking') {
    put(5, 14, 'B'); put(6, 14, 'B');
    put(17, 14, 'B'); put(18, 14, 'B');
  }
  if (mood === 'thirsty') {
    const sy = frame === 1 ? 10 : 9;
    put(18, sy, 'U');
    put(18, sy + 1, 'U');
  }

  if (isCat) {
    put(11, 14, 'N'); put(12, 14, 'N');
  } else {
    put(10, 14, 'K'); put(11, 14, 'K'); put(12, 14, 'K'); put(13, 14, 'K');
    put(11, 15, 'K'); put(12, 15, 'K');
  }

  if (mood === 'hungry') {
    put(10, 17, 'K'); put(11, 16, 'K'); put(12, 16, 'K'); put(13, 17, 'K');
  } else if (mood === 'thirsty' || mood === 'drinking') {
    put(10, 16, 'K'); put(11, 16, 'K'); put(12, 16, 'K'); put(13, 16, 'K');
    put(10, 17, 'K'); put(11, 17, 'T'); put(12, 17, 'T'); put(13, 17, 'K');
    put(11, 18, 'T'); put(12, 18, 'T');
    if (frame === 1) {
      put(11, 19, 'T'); put(12, 19, 'T');
    }
  } else if (mood === 'eating') {
    if (frame === 0) {
      put(10, 16, 'K'); put(11, 16, 'K'); put(12, 16, 'K'); put(13, 16, 'K');
      put(10, 17, 'K'); put(11, 17, 'T'); put(12, 17, 'T'); put(13, 17, 'K');
      put(11, 18, 'K'); put(12, 18, 'K');
    } else {
      put(9, 16, 'K'); put(10, 17, 'K'); put(11, 16, 'K');
      put(12, 16, 'K'); put(13, 17, 'K'); put(14, 16, 'K');
    }
  } else {
    put(9, 16, 'K'); put(10, 17, 'K'); put(11, 16, 'K');
    put(12, 16, 'K'); put(13, 17, 'K'); put(14, 16, 'K');
  }

  return px;
}

const HAT_PIXELS = {
  party: [
    '...........YY...........',
    '..........YYYY..........',
    '...........OO...........',
    '..........OAAO..........',
    '.........OAWWAO.........',
    '........OAAAAAAO........',
    '.......OAAWWWWAAO.......',
    '.......OOOOOOOOOO.......',
  ],
  chef: [
    '........OOOOOOOO........',
    '......OOWWWWWWWWOO......',
    '.....OWWWWWWWWWWWWO.....',
    '.....OWWWGWWWWGWWWO.....',
    '......OWWWWWWWWWWO......',
    '.......OWWWWWWWWO.......',
    '.......OGGGGGGGGO.......',
    '.......OOOOOOOOOO.......',
  ],
  wizard: [
    '............OO..........',
    '...........OPPO.........',
    '..........OPPPO.........',
    '.........OPPYPPO........',
    '........OPPPPPPPO.......',
    '.......OPPPPPPPPPO......',
    '.....OOPPPPPPPPPPOO.....',
    '....OOOOOOOOOOOOOOOO....',
  ],
  crown: [
    '........................',
    '........................',
    '.......OO..OO..OO.......',
    '.......OYOOYYOOYO.......',
    '.......OYYOYYOYYO.......',
    '.......OYYYRRYYYO.......',
    '.......OYYYYYYYYO.......',
    '.......OOOOOOOOOO.......',
  ],
};

const SCARF_PIXELS = {
  scarf: [
    { y: 19, row: '.....OOOOOOOOOOOOOO.....' },
    { y: 20, row: '....OCCCCCCCCCCCCCCO....' },
    { y: 21, row: '....OCCCCCCCCCCDDCCO....' },
    { y: 22, row: '.....OOOOOOOOOOCDDCO....' },
    { y: 23, row: '..............OCDDCO....' },
    { y: 24, row: '..............OCCCCO....' },
    { y: 25, row: '...............OOOO.....' },
  ],
  bow: [
    { y: 19, row: '.......OOO....OOO.......' },
    { y: 20, row: '......OPPPOPPOPPPO......' },
    { y: 21, row: '......OPPPODDOPPPO......' },
    { y: 22, row: '.......OOO.OO.OOO.......' },
  ],
};

export function buildHeadGrid(type, breed, mood, eq, frame = 0, blink = false) {
  const b = breedOf(type, breed);
  const isCat = type === 'cat';
  const f = frame ? 1 : 0;
  const base = isCat
    ? (f ? CAT_BASE_1 : CAT_BASE_0)
    : b.pointy
      ? (f ? DOG_POINTY_1 : DOG_POINTY_0)
      : (f ? DOG_FLOPPY_1 : DOG_FLOPPY_0);

  const grid = base.map(r => r.split(''));

  // Corak khas ras (tabby, tuksedo, spot putih kuping hitam, susu)
  if (b.pattern === 'tabby') {
    [[10, 8], [13, 8], [10, 9], [13, 9], [11, 9], [12, 9]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'H') grid[y][x] = 'E';
    });
  } else if (b.pattern === 'tuxedo') {
    [[11, 10], [12, 10], [11, 11], [12, 11], [10, 12], [11, 12], [12, 12], [13, 12]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'H') grid[y][x] = 'M';
    });
  } else if (b.pattern === 'spot') {
    [[5, 10], [6, 10], [5, 11], [17, 10], [18, 10], [18, 11]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'H') grid[y][x] = 'E';
    });
  } else if (b.pattern === 'susu') {
    [[5, 9], [6, 9], [5, 10], [17, 10], [18, 10]].forEach(([x, y]) => {
      if (grid[y]?.[x] === 'F' || grid[y]?.[x] === 'H') grid[y][x] = 'E';
    });
  }

  for (const [x, y, ch] of buildFaceOverlays(isCat, mood, f, blink)) {
    if (grid[y] && x >= 0 && x < 24) grid[y][x] = ch;
  }

  const scarfKey = eq?.scarf;
  if (scarfKey === 'bow') {
    for (const { y, row } of SCARF_PIXELS.bow) {
      for (let x = 0; x < 24; x++) if (row[x] !== '.') grid[y][x] = row[x];
    }
  } else if (scarfKey === 'sred' || scarfKey === 'sblue') {
    for (const { y, row } of SCARF_PIXELS.scarf) {
      for (let x = 0; x < 24; x++) if (row[x] !== '.') grid[y][x] = row[x];
    }
  }

  const hatRows = eq?.hat ? HAT_PIXELS[eq.hat] : null;
  if (hatRows) {
    hatRows.forEach((row, y) => {
      for (let x = 0; x < 24; x++) if (row[x] !== '.') grid[y][x] = row[x];
    });
  }

  const scarfMain = scarfKey === 'sblue' ? '#2563EB' : '#E11D48';
  const scarfDark = scarfKey === 'sblue' ? '#1D4ED8' : '#BE123C';
  const palette = {
    O: '#1E1B2E',
    F: b.fur,
    H: b.hi || b.fur,
    S: b.sh || b.ear,
    E: b.ear,
    I: b.earIn || '#F3A6B8',
    M: b.muz,
    B: '#FF9BB3',
    N: '#F47292',
    K: '#1E1B2E',
    W: '#FFFFFF',
    Q: '#475569',
    U: '#38BDF8',
    R: '#F43F5E',
    T: '#FF6B9D',
    Y: '#FACC15',
    A: '#F43F5E',
    G: '#E2E8F0',
    P: '#7C3AED',
    D: '#5B21B6',
    C: scarfMain,
  };
  if (scarfKey === 'sred' || scarfKey === 'sblue') palette.D = scarfDark;

  return { grid, palette };
}

const FACE_CACHE = new Map();
const MAX_FACE_CACHE = 160;

function compileFacePaths(type, breed, mood, eq, frame = 0, blink = false) {
  const hat = eq?.hat || '';
  const scarf = eq?.scarf || '';
  const key = `${type}|${breed}|${mood}|${hat}|${scarf}|${frame}|${blink ? 1 : 0}`;
  if (FACE_CACHE.has(key)) return FACE_CACHE.get(key);

  const { grid, palette } = buildHeadGrid(type, breed, mood, { hat, scarf }, frame, blink);
  const byColor = new Map();
  for (let y = 0; y < grid.length; y++) {
    let x = 0;
    while (x < 24) {
      const ch = grid[y][x];
      const fill = palette[ch];
      if (ch === '.' || !fill) { x++; continue; }
      let len = 1;
      while (x + len < 24 && grid[y][x + len] === ch) len++;
      const seg = `M${x} ${y}h${len}v1.03h-${len}z`;
      byColor.set(fill, (byColor.get(fill) || '') + seg);
      x += len;
    }
  }
  const paths = Array.from(byColor.entries()).map(([fill, d]) => ({ fill, d }));
  if (FACE_CACHE.size >= MAX_FACE_CACHE) {
    FACE_CACHE.delete(FACE_CACHE.keys().next().value);
  }
  FACE_CACHE.set(key, paths);
  return paths;
}

const PetFace = React.memo(function PetFace({
  type = 'cat',
  breed = 'kampung',
  size = 110,
  mood = 'happy',
  eq,
  frame = 0,
  blink = false,
}) {
  const hat = eq?.hat || '';
  const scarf = eq?.scarf || '';
  const paths = useMemo(
    () => compileFacePaths(type, breed, mood, { hat, scarf }, frame, blink),
    [type, breed, mood, hat, scarf, frame, blink],
  );

  return (
    <Svg width={size} height={size * (26 / 24)} viewBox="0 0 24 26">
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

export default PetFace;
