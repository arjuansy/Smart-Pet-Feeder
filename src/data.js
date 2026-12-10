// Konstanta, design tokens, & katalog statis (12 jenis kucing + 13 jenis anjing).

export const SAFE_G = 150;
export const MIN_PORT_G = 10;
export const MAX_PORT_G = 100;
export const MAX_SCHED = 8;
export const MAX_PETS = 4;
export const QUICK_PORTIONS = [15, 30, 50, 80];
export const TYPES = { cat: 'Kucing', dog: 'Anjing' };

export const PALETTE = {
  ink: '#13182B',
  inkMuted: '#475569',
  inkSubtle: '#64748B',
  surface: '#FFFFFF',
  surfaceSoft: '#F1F5F9',
  border: 'rgba(19, 24, 43, 0.1)',
  primary: '#16A34A',
  primaryDark: '#15803D',
  primarySoft: '#DCFCE7',
  amber: '#F59E0B',
  amberBg: '#FEF3C7',
  amberInk: '#78350F',
  coral: '#FF6B1A',
  coralBg: '#FFEDD5',
  coralInk: '#9A3412',
  teal: '#0284C7',
  tealBg: '#E0F2FE',
  tealInk: '#075985',
  violet: '#6D28D9',
  violetBg: '#EDE9FE',
  indigo: '#4338CA',
  pink: '#EC4899',
};

export const THEMES = {
  home:  { bg: ['#F0F7FF', '#F8FAFC', '#F1F5F9'], fg: '#13182B', sub: '#475569', ac: '#16A34A' },
  feed:  { bg: ['#FFF5ED', '#FFFBF7', '#F8FAFC'], fg: '#1F130B', sub: '#6B442A', ac: '#FF6B1A' },
  water: { bg: ['#EDF9FF', '#F5FBFF', '#F8FAFC'], fg: '#0B2433', sub: '#3B647A', ac: '#0284C7' },
  sched: { bg: ['#FFFBEB', '#FFFDF5', '#F8FAFC'], fg: '#261A00', sub: '#6B5416', ac: '#D97706' },
  log:   { bg: ['#F3F0FF', '#FAF8FF', '#F8FAFC'], fg: '#1A1145', sub: '#4E437A', ac: '#6D28D9' },
  card:  { bg: ['#141B41', '#1E296B', '#0F1535'], fg: '#FFFFFF', sub: '#C7D2FE', ac: '#FACC15', dark: true },
  week:  { bg: ['#17133B', '#281F66', '#1B1445'], fg: '#FFFFFF', sub: '#DDD6FE', ac: '#38BDF8', dark: true },
  shop:  { bg: ['#FFF0F6', '#FFF8FA', '#F8FAFC'], fg: '#2E1020', sub: '#6E3B55', ac: '#EC4899' },
};

export const TABS = [
  ['home',  'Beranda', 'home',     { grad: ['#22C55E', '#15803D'], softBg: '#DCFCE7', iconColor: '#15803D' }],
  ['feed',  'Pakan',   'bowl',     { grad: ['#FF7A1A', '#EA580C'], softBg: '#FFEDD5', iconColor: '#EA580C' }],
  ['water', 'Air',     'droplet',  { grad: ['#0EA5E9', '#0369A1'], softBg: '#E0F2FE', iconColor: '#0284C7' }],
  ['sched', 'Jadwal',  'calendar', { grad: ['#FACC15', '#D97706'], softBg: '#FEF3C7', iconColor: '#B45309' }],
  ['log',   'Log',     'bell',     { grad: ['#8B5CF6', '#5B21B6'], softBg: '#EDE9FE', iconColor: '#6D28D9' }],
];

// 12 jenis kucing & 13 jenis anjing (termasuk Susu, Karamel, Tuksedo, Russian Blue, Sakura, Lavender,
// Shiba Inu, Putih Kuping Hitam, Labrador Cokelat, Samoyed, Cocker Spaniel, dan Mint Fantasi).
export const BREEDS = {
  cat: [
    { id: 'kampung',  label: 'Kampung / Domestik', fur: '#D4A574', hi: '#EAC59B', sh: '#AD7D4E', ear: '#9C6B3F', earIn: '#F3A6B8', muz: '#F4E3CA' },
    { id: 'susu',     label: 'Susu',               fur: '#FFFBF2', hi: '#FFFFFF', sh: '#E8D2B4', ear: '#DFC3A0', earIn: '#F7B4C4', muz: '#FFFFFF', pattern: 'susu' },
    { id: 'karamel',  label: 'Karamel',            fur: '#D98541', hi: '#F2A765', sh: '#AD6228', ear: '#9B511B', earIn: '#F4A5B5', muz: '#FBE6CA', pattern: 'tabby' },
    { id: 'tuksedo',  label: 'Tuksedo',            fur: '#2F313D', hi: '#474A5C', sh: '#1D1F28', ear: '#1F202A', earIn: '#8B707F', muz: '#FFFFFF', pattern: 'tuxedo' },
    { id: 'russian',  label: 'Russian Blue',       fur: '#8795A6', hi: '#AAB6C4', sh: '#616F80', ear: '#5A6778', earIn: '#D7A3B5', muz: '#C8D2DE', pattern: 'tabby' },
    { id: 'sakura',   label: 'Sakura',             fur: '#F8BBD0', hi: '#FFD8E6', sh: '#DC8BA8', ear: '#D17E9C', earIn: '#FFE4EE', muz: '#FFF0F5' },
    { id: 'lavender', label: 'Lavender',           fur: '#C9B6F2', hi: '#E1D5FB', sh: '#9D86D1', ear: '#8E76C4', earIn: '#F3C6DC', muz: '#F3EEFF' },
    { id: 'oranye',   label: 'Oranye',             fur: '#F59E3D', hi: '#FFBE6B', sh: '#CE761F', ear: '#BA6516', earIn: '#F7A8B8', muz: '#FDE7C4', pattern: 'tabby' },
    { id: 'hitam',    label: 'Hitam',              fur: '#3A3B45', hi: '#555766', sh: '#23242C', ear: '#22232B', earIn: '#7D6673', muz: '#636574' },
    { id: 'persia',   label: 'Persia / Anggora',   fur: '#F3ECE2', hi: '#FFFFFF', sh: '#D6C8B5', ear: '#DDD0BD', earIn: '#F7B4C4', muz: '#FFFBF5' },
    { id: 'siamese',  label: 'Siamese',            fur: '#EFE0C6', hi: '#FAF0DE', sh: '#CBB492', ear: '#5A4537', earIn: '#9E7668', muz: '#6B5344' },
    { id: 'abu',      label: 'Abu / British',      fur: '#97A1AC', hi: '#BCC4CD', sh: '#707A86', ear: '#687380', earIn: '#E6A8B8', muz: '#CFD6DE' },
  ],
  dog: [
    { id: 'shiba',     label: 'Shiba Inu',          fur: '#DF8238', hi: '#F5A45D', sh: '#B6601E', ear: '#A85416', earIn: '#F5B2BF', muz: '#FFF7EA', pointy: true },
    { id: 'dalmatian', label: 'Putih Kuping Hitam', fur: '#FAF8F4', hi: '#FFFFFF', sh: '#D7D3CA', ear: '#2B2A35', earIn: '#686675', muz: '#FFFFFF', pattern: 'spot' },
    { id: 'labcoklat', label: 'Labrador Cokelat',   fur: '#8C5A3C', hi: '#AA7352', sh: '#693F26', ear: '#5A341E', earIn: '#B98374', muz: '#B88664' },
    { id: 'samoyed',   label: 'Samoyed',            fur: '#F8F9FC', hi: '#FFFFFF', sh: '#D8DFEB', ear: '#E6EBF5', earIn: '#F5B6C6', muz: '#FFFFFF', pointy: true },
    { id: 'spaniel',   label: 'Cocker Spaniel',     fur: '#DEB37B', hi: '#F2CE9D', sh: '#B88B54', ear: '#9A6B39', earIn: '#D89C89', muz: '#F7E3C6' },
    { id: 'mint',      label: 'Mint Fantasi',       fur: '#AEE6C8', hi: '#CEF5DF', sh: '#7CC29E', ear: '#6CB590', earIn: '#F5C2D2', muz: '#E9FBF1', pointy: true },
    { id: 'kampung',   label: 'Kampung / Lokal',    fur: '#CF9E67', hi: '#E6BC89', sh: '#A67644', ear: '#87572A', earIn: '#D99B8A', muz: '#F2DEC0' },
    { id: 'golden',    label: 'Golden Retriever',   fur: '#E8B349', hi: '#F9CF74', sh: '#C48D25', ear: '#B57D1B', earIn: '#DF9F6B', muz: '#F8E3A8' },
    { id: 'husky',     label: 'Husky',              fur: '#7E8C9A', hi: '#A4B0BC', sh: '#576472', ear: '#4C5866', earIn: '#E5A8B5', muz: '#FFFFFF', pointy: true },
    { id: 'corgi',     label: 'Corgi',              fur: '#EB9D47', hi: '#FFC070', sh: '#C47726', ear: '#D98532', earIn: '#F7B2C0', muz: '#FFFFFF', pointy: true },
    { id: 'beagle',    label: 'Beagle',             fur: '#F7F3EC', hi: '#FFFFFF', sh: '#D9CFC0', ear: '#8A5628', earIn: '#C98A75', muz: '#EFE4D2' },
    { id: 'pug',       label: 'Pug',                fur: '#E6C696', hi: '#F5DFBA', sh: '#BE9B6B', ear: '#3B302A', earIn: '#6B5950', muz: '#52433B' },
    { id: 'labrador',  label: 'Labrador Hitam',     fur: '#373842', hi: '#525463', sh: '#202129', ear: '#1E1F26', earIn: '#6B5A62', muz: '#595B6B' },
  ],
};

export const breedOf = (type, id) => {
  const list = BREEDS[type] || BREEDS.cat;
  return list.find(b => b.id === id) || list[0];
};

export const BG = {
  garden: ['#60C5FF', '#C2F0FF'],
  sunset: ['#5B21B6', '#F43F5E', '#FB923C'],
  space:  ['#090D24', '#1E1B4B', '#312E81'],
  beach:  ['#38BDF8', '#7DD3FC'],
  room:   ['#FFE8CC', '#FFD8A8'],
};

export const SHOP_TABS = [['hat', 'Topi'], ['scarf', 'Syal'], ['bg', 'Latar']];
export const SHOP = [
  { k: 'party',  slot: 'hat',   n: 'Topi Pesta',     p: 40,  e: '🎉', accent: '#F43F5E' },
  { k: 'chef',   slot: 'hat',   n: 'Topi Koki',      p: 60,  e: '🍳', accent: '#0284C7' },
  { k: 'wizard', slot: 'hat',   n: 'Topi Penyihir',  p: 80,  e: '🧙', accent: '#7C3AED' },
  { k: 'crown',  slot: 'hat',   n: 'Mahkota',        p: 150, e: '👑', accent: '#F59E0B' },
  { k: 'sred',   slot: 'scarf', n: 'Syal Merah',     p: 30,  e: '🧣', accent: '#E11D48' },
  { k: 'sblue',  slot: 'scarf', n: 'Syal Biru',      p: 30,  e: '🧣', accent: '#2563EB' },
  { k: 'bow',    slot: 'scarf', n: 'Dasi Kupu-kupu', p: 50,  e: '🎀', accent: '#9333EA' },
  { k: 'garden', slot: 'bg',    n: 'Taman Pohon',    p: 70,  e: '🌳', accent: '#16A34A' },
  { k: 'sunset', slot: 'bg',    n: 'Bukit Senja',    p: 90,  e: '🌇', accent: '#F97316' },
  { k: 'beach',  slot: 'bg',    n: 'Pantai Tropis',  p: 100, e: '🏝️', accent: '#0EA5E9' },
  { k: 'room',   slot: 'bg',    n: 'Kamar Hangat',   p: 85,  e: '🏡', accent: '#D97706' },
  { k: 'space',  slot: 'bg',    n: 'Luar Angkasa',   p: 120, e: '🚀', accent: '#4338CA' },
];

export const MISSIONS = [
  { k: 'feed',  t: 'Penuhi target pakan harian', v: p => [p.today, p.goal], u: ' g', icon: 'bowl' },
  { k: 'water', t: 'Isi air mangkuk sampai 80%', v: p => [p.bw, 80],        u: '%',  icon: 'droplet' },
  { k: 'pat',   t: 'Sayangi avatar 3 kali',      v: p => [p.pats, 3],       u: 'x',  icon: 'heart' },
];

export const WEEK_DEMO = [172, 120, 180, 176, 168, 181];
export const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
