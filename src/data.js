// Konstanta & katalog statis (ras, toko, tema, misi). Tidak ada import React di sini.

export const SAFE_G = 150; // batas aman sisa pakan di mangkuk (gram)
export const MAX_PETS = 4;
export const TYPES = { cat: 'Kucing', dog: 'Anjing' };

export const THEMES = {
  home: { bg: ['#b9e86a', '#eef7a6'], fg: '#22420f', ac: '#e59f00' },
  feed: { bg: ['#ff5a2e', '#ff5a2e'], fg: '#ffffff', ac: '#ff5a2e' },
  water: { bg: ['#33b8d4', '#33b8d4'], fg: '#ffffff', ac: '#1f9bb8' },
  sched: { bg: ['#ffe980', '#ffe980'], fg: '#4a3a00', ac: '#d19a00' },
  log: { bg: ['#b7a5ff', '#b7a5ff'], fg: '#2a1b6b', ac: '#6a4fe0' },
  card: { bg: ['#3d5afe', '#1a237e'], fg: '#ffffff', ac: '#3d5afe' },
  week: { bg: ['#7c3aed', '#ec4899'], fg: '#ffffff', ac: '#7c3aed' },
  shop: { bg: ['#ffd1dc', '#ffe9a8'], fg: '#5a2a1a', ac: '#e0663a' },
};

export const TABS = [
  ['home', 'Beranda', '🏠'],
  ['feed', 'Pakan', '🍖'],
  ['water', 'Air', '💧'],
  ['sched', 'Jadwal', '📅'],
  ['log', 'Log', '🔔'],
];

export const BREEDS = {
  cat: [
    { id: 'kampung', label: 'Kampung / Domestik', fur: '#c9a27a', ear: '#a8794a', muz: '#e8d3b5' },
    { id: 'oranye', label: 'Oranye', fur: '#f4a640', ear: '#d9822b', muz: '#fbe0b8' },
    { id: 'hitam', label: 'Hitam', fur: '#34343a', ear: '#1c1c20', muz: '#55555c' },
    { id: 'persia', label: 'Persia / Anggora', fur: '#f3ece2', ear: '#e2d3bd', muz: '#fffaf3' },
    { id: 'siamese', label: 'Siamese', fur: '#efe0c8', ear: '#5a4636', muz: '#8a7260' },
    { id: 'abu', label: 'Abu / British', fur: '#9aa3ad', ear: '#6f7985', muz: '#c3cad2' },
  ],
  dog: [
    { id: 'kampung', label: 'Kampung / Lokal', fur: '#c8a06a', ear: '#8a5a2b', muz: '#ecd5ad' },
    { id: 'golden', label: 'Golden Retriever', fur: '#e5b44f', ear: '#c08a25', muz: '#f3d98f' },
    { id: 'husky', label: 'Husky', fur: '#8f9aa6', ear: '#5c6672', muz: '#ffffff', pointy: true },
    { id: 'corgi', label: 'Corgi', fur: '#e9a14f', ear: '#e9a14f', muz: '#ffffff', pointy: true },
    { id: 'beagle', label: 'Beagle', fur: '#ffffff', ear: '#8a5a2b', muz: '#f1e4d0' },
    { id: 'pug', label: 'Pug', fur: '#e8c99b', ear: '#3a2f2a', muz: '#6a5a4e' },
    { id: 'labrador', label: 'Labrador Hitam', fur: '#34343a', ear: '#1c1c20', muz: '#55555c' },
  ],
};
export const breedOf = (type, id) => {
  const list = BREEDS[type] || BREEDS.cat;
  return list.find(b => b.id === id) || list[0];
};

// Latar avatar (gradien) per aksesori "bg"
export const BG = {
  garden: ['#bfe9ff', '#b6f08a'],
  sunset: ['#ffb36b', '#ff6f91', '#7a4fd6'],
  space: ['#3b2a8c', '#0b0b2e'],
};

export const SHOP_TABS = [['hat', 'Topi'], ['scarf', 'Syal'], ['bg', 'Latar']];
export const SHOP = [
  { k: 'party', slot: 'hat', n: 'Topi Pesta', p: 40, e: '🎉' },
  { k: 'chef', slot: 'hat', n: 'Topi Koki', p: 60, e: '🍳' },
  { k: 'wizard', slot: 'hat', n: 'Topi Penyihir', p: 80, e: '🧙' },
  { k: 'crown', slot: 'hat', n: 'Mahkota', p: 150, e: '👑' },
  { k: 'sred', slot: 'scarf', n: 'Syal Merah', p: 30, e: '🧣' },
  { k: 'sblue', slot: 'scarf', n: 'Syal Biru', p: 30, e: '🧣' },
  { k: 'bow', slot: 'scarf', n: 'Dasi Kupu-kupu', p: 50, e: '🎀' },
  { k: 'garden', slot: 'bg', n: 'Taman', p: 70, e: '🌳' },
  { k: 'sunset', slot: 'bg', n: 'Senja', p: 90, e: '🌇' },
  { k: 'space', slot: 'bg', n: 'Luar Angkasa', p: 120, e: '🚀' },
];

export const MISSIONS = [
  { k: 'feed', t: 'Penuhi target pakan harian', v: p => [p.today, p.goal], u: ' g' },
  { k: 'water', t: 'Isi air mangkuk sampai 80%', v: p => [p.bw, 80], u: '%' },
  { k: 'pat', t: 'Sayangi avatar 3 kali', v: p => [p.pats, 3], u: 'x' },
];

// Data contoh 6 hari sebelumnya untuk Laporan Mingguan (hari ini memakai data asli).
// Ganti dengan riwayat nyata dari server/ESP32 saat sudah terhubung.
export const WEEK_DEMO = [172, 120, 180, 176, 168, 181];
export const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
