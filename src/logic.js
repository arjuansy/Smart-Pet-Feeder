// Logika murni (tanpa React/React Native) supaya mudah diuji.
import { SAFE_G, MISSIONS, WEEK_DEMO, DAY_NAMES } from './data';

export const pad = n => String(n).padStart(2, '0');
export const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const hms = d => `${hm(d)}:${pad(d.getSeconds())}`;
export const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const mins = t => { const [h, m] = String(t).split(':'); return +h * 60 + +m; };
export const minsOf = d => d.getHours() * 60 + d.getMinutes();
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const cleanName = n => String(n || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export const REPS = ['Harian', 'Hari kerja', 'Akhir pekan'];
export const repOk = (s, d) => {
  const wd = d.getDay();
  if (s.rep === 'Hari kerja') return wd >= 1 && wd <= 5;
  if (s.rep === 'Akhir pekan') return wd === 0 || wd === 6;
  return true;
};

const defSched = () => [7, 12, 18].map(h => ({ t: `${pad(h)}:00`, g: 60, on: true, d: '', rep: 'Harian' }));

export const newPet = (o = {}) => ({
  id: uid(), name: 'Mochi', type: 'cat', breed: 'kampung',
  hopper: 72, bowl: 48, tank: 80, bw: 28, port: 60, goal: 180, today: 60, pats: 0,
  claimed: {}, eq: { hat: '', scarf: '', bg: '' }, sched: defSched(),
  logs: [{ i: '🍖', t: 'Pakan 60 g selesai', d: 'Jadwal 07:00 · mangkuk 48 g', w: '07:01' }],
  ...o,
});

export const initState = () => ({
  pets: [newPet()], pi: 0, coins: 120, streak: 3, streakDone: false, own: {},
  online: true, tankEmpty: false, toff: 0, // toff = selisih jam simulasi (ms)
});

export const tankPct = (S, p) => (S.tankEmpty ? 0 : p.tank);
export const moodOf = p => (p.bowl < 60 ? 'hungry' : p.bw < 30 ? 'thirsty' : 'happy');

export function nextTxt(p, d) {
  const nm = minsOf(d), td = dayKey(d);
  let best = null;
  p.sched.forEach(s => {
    if (!s.on) return;
    let df = mins(s.t) - nm;
    if (df < 0 && df >= -5 && s.d !== td && repOk(s, d)) df = 0;
    else if (df < 0 || (df === 0 && s.d === td) || !repOk(s, d)) df += 1440;
    if (best === null || df < best.df) best = { df, t: s.t };
  });
  if (!best) return 'tidak ada jadwal aktif';
  const { df, t } = best;
  const left = df < 1 ? 'sebentar lagi' : df < 60 ? `${df} mnt lagi` : `${Math.floor(df / 60)} j ${df % 60} mnt lagi`;
  return `${t} (${left})`;
}

// Jalankan semua jadwal yang jatuh tempo untuk SEMUA hewan.
// Mengembalikan null jika tidak ada yang jalan, atau { state, msgs }.
export function runSchedules(S, d) {
  const nm = minsOf(d), td = dayKey(d), msgs = [];
  const pets = S.pets.map(p => ({ ...p, sched: p.sched.map(s => ({ ...s })), logs: [...p.logs] }));
  let coins = S.coins, hit = 0;
  const md = S.online ? '' : ' · offline';
  for (const p of pets) {
    for (const s of p.sched) {
      const df = nm - mins(s.t);
      if (!s.on || s.d === td || df < 0 || df > 5 || !repOk(s, d)) continue;
      s.d = td; hit++;
      const w = hm(d);
      if (p.hopper <= 3) {
        p.logs.unshift({ i: '⛔', t: `Jadwal ${s.t} dilewati`, d: 'Stok hopper habis' + md, w });
        msgs.push(`⛔ ${p.name}: stok pakan habis, jadwal ${s.t} dilewati`);
        continue;
      }
      if (p.bowl >= SAFE_G) {
        p.logs.unshift({ i: '⛔', t: `Jadwal ${s.t} ditunda`, d: `Sisa mangkuk ${p.bowl} g ≥ batas aman` + md, w });
        msgs.push(`⛔ ${p.name}: mangkuk masih ${p.bowl} g, pemberian ${s.t} ditunda`);
        continue;
      }
      p.bowl += s.g; p.today += s.g; p.hopper = Math.max(0, p.hopper - 3); coins += 10;
      p.logs.unshift({ i: '🍖', t: `Pakan otomatis ${s.g} g`, d: `Jadwal ${s.t} · mangkuk ${p.bowl} g` + md, w });
      msgs.push(`🍖 ${p.name} diberi makan ${s.g} g otomatis (jadwal ${s.t})`);
    }
    p.logs = p.logs.slice(0, 60);
  }
  return hit ? { state: { ...S, pets, coins }, msgs } : null;
}

export function lvl(S, p) {
  const x = Math.round(S.coins / 2) + S.streak * 30 + p.pats * 15 + Math.round(p.today / 3);
  return { l: 1 + Math.floor(x / 60), p: Math.round(((x % 60) / 60) * 100) };
}
export const cardStats = (S, p) => [
  ['🍖', 'Nafsu makan', Math.min(100, Math.round((p.today / p.goal) * 100))],
  ['💧', 'Hidrasi', Math.min(100, Math.round((p.bw / 80) * 100))],
  ['📅', 'Konsistensi', Math.min(100, S.streak * 15)],
  ['💕', 'Kasih sayang', Math.min(100, 40 + p.pats * 20)],
];
export const badges = (S, p, L) => [
  ['🔥', 'Streak 3 hari', S.streak >= 3],
  ['🍖', 'Pemakan Lahap', p.today >= p.goal],
  ['💧', 'Raja Hidrasi', p.bw >= 80],
  ['💕', 'Disayang', p.pats >= 3],
  ['🪙', 'Kolektor 200', S.coins >= 200],
  ['🌟', 'Level 5', L.l >= 5],
];

export function weekSummary(p, d) {
  const t = d.getDay();
  const days = WEEK_DEMO.map((g, i) => ({ d: DAY_NAMES[(t + 1 + i) % 7], g }))
    .concat([{ d: DAY_NAMES[t], g: p.today, now: true }]);
  const sum = days.reduce((a, x) => a + x.g, 0);
  const low = days.slice(0, 6).reduce((a, x) => (x.g < a.g ? x : a));
  return {
    days, sum, avg: Math.round(sum / 7), low,
    ok: days.filter(x => x.g >= p.goal * 0.9).length,
    refills: 9 + p.logs.filter(l => l.t === 'Isi air manual selesai').length,
    kg: (sum / 1000).toFixed(2).replace('.', ','),
    ins: low.g < p.goal * 0.7
      ? `Hari ${low.d} porsi hanya ${low.g} g. Perhatikan nafsu makan ${p.name}.`
      : `Pola makan ${p.name} stabil minggu ini. Pertahankan!`,
  };
}
export const weekText = (p, d) => {
  const w = weekSummary(p, d);
  return `📊 Laporan mingguan ${p.name}: ${w.kg} kg pakan, rata-rata ${w.avg} g/hari. 🐾 #SmartPetFeeder`;
};

export const missionDone = (p, m) => { const [v, g] = m.v(p); return v >= g; };
export const allClaimed = claimed => MISSIONS.every(m => claimed[m.k]);

// ---- Penyimpanan ----
export const toSave = S => ({
  v: 3,
  pets: S.pets.map(p => ({
    id: p.id, name: p.name, type: p.type, breed: p.breed, port: p.port, goal: p.goal, eq: p.eq,
    sched: p.sched.map(({ t, g, on, rep }) => ({ t, g, on, rep })),
  })),
  pi: S.pi, own: S.own, coins: S.coins,
});

export function fromSave(x) {
  if (!x || !Array.isArray(x.pets) || !x.pets.length) return null;
  const pets = x.pets.slice(0, 4).map(p => {
    const eq = p.eq || {};
    const o = {
      id: String(p.id || uid()),
      name: cleanName(p.name) || 'Mochi',
      type: p.type === 'dog' ? 'dog' : 'cat',
      breed: String(p.breed || 'kampung'),
      port: clamp(+p.port || 60, 10, 200),
      goal: clamp(+p.goal || 180, 50, 600),
      eq: { hat: String(eq.hat || ''), scarf: String(eq.scarf || ''), bg: String(eq.bg || '') },
    };
    if (Array.isArray(p.sched)) {
      o.sched = p.sched.slice(0, 8)
        .filter(s => s && /^\d\d:\d\d$/.test(String(s.t)))
        .map(s => ({
          t: String(s.t), g: clamp(+s.g || 60, 10, 200), on: !!s.on, d: '',
          rep: REPS.includes(s.rep) ? s.rep : 'Harian',
        }));
    }
    return newPet(o);
  });
  const base = initState();
  return {
    ...base, pets,
    pi: clamp(+x.pi || 0, 0, pets.length - 1),
    own: x.own && typeof x.own === 'object' ? x.own : {},
    coins: Math.max(0, +x.coins || 0),
  };
}
