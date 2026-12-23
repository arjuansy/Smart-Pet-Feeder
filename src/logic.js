// Logika murni (tanpa React/React Native) supaya mudah diuji.
import { SAFE_G, MAX_SCHED, MISSIONS, WEEK_DEMO, DAY_NAMES } from './data';

export const pad = n => String(n).padStart(2, '0');
export const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const hms = d => `${hm(d)}:${pad(d.getSeconds())}`;
export const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const mins = t => { const [h, m] = String(t).split(':'); return +h * 60 + +m; };
export const minsOf = d => d.getHours() * 60 + d.getMinutes();
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const cleanName = n => String(n || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function parseDayKey(k) {
  const parts = String(k || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function dayDiff(fromKey, toDate) {
  const prev = parseDayKey(fromKey);
  if (!prev) return 1;
  const cur = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((cur - prev) / 86400000);
}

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
  history: {}, // { 'YYYY-M-D': totalGrams }
  logs: [{ i: '🍖', t: 'Pakan 60 g selesai', d: 'Jadwal 07:00 · mangkuk 48 g', w: '07:01' }],
  ...o,
});

export const initState = () => ({
  pets: [newPet()], pi: 0, coins: 120, streak: 3, streakDone: false, own: {},
  online: true, tankEmpty: false, toff: 0, lastDay: dayKey(new Date()),
  deviceCfg: { mode: 'sim', ip: '192.168.1.15', token: 'rahasia123', rssi: null, lastSync: '' },
  envCfg: { mode: 'day', weather: 'clear' },
  audioCfg: { bgm: true, sfx: true },
});

export const tankPct = (S, p) => (S.tankEmpty ? 0 : p.tank);
export const moodOf = p => (p.bowl < 60 ? 'hungry' : p.bw < 30 ? 'thirsty' : 'happy');

// Reset progres harian otomatis saat tanggal berganti + simpan riwayat kemarin & cek streak
export function rolloverDay(S, d) {
  const td = dayKey(d);
  if (S.lastDay === td) return null;
  const gap = dayDiff(S.lastDay, d);
  const keepStreak = gap === 1 && !!S.streakDone;
  return {
    ...S,
    lastDay: td,
    streak: keepStreak ? S.streak : 0,
    streakDone: false,
    pets: S.pets.map(p => {
      const nextHist = { ...(p.history || {}) };
      if (S.lastDay) nextHist[S.lastDay] = p.today;
      // Simpan maksimal 14 hari terakhir
      const keys = Object.keys(nextHist).sort().slice(-14);
      const pruned = {};
      keys.forEach(k => { pruned[k] = nextHist[k]; });
      return {
        ...p,
        today: 0,
        pats: 0,
        claimed: {},
        history: pruned,
        sched: p.sched.map(s => ({ ...s, d: '' })),
      };
    }),
  };
}

export function hasDuplicateSched(sched, t, rep, ignoreIdx = -1) {
  return sched.some((s, i) => i !== ignoreIdx && s.t === t && (s.rep || 'Harian') === (rep || 'Harian'));
}

// Ceklis 7 hari (Sen..Min) di Beranda berbasis history nyata (null = belum ada data)
export function weekChecks(p, d) {
  const ti = (d.getDay() + 6) % 7; // 0=Sen .. 6=Min
  const hist = p.history || {};
  return [0, 1, 2, 3, 4, 5, 6].map(idx => {
    if (idx === ti) return p.today >= p.goal * 0.9 ? 'ok' : 'today';
    if (idx > ti) return 'future';
    const past = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (ti - idx));
    const k = dayKey(past);
    if (typeof hist[k] === 'number') return hist[k] >= p.goal * 0.9 ? 'ok' : 'miss';
    return 'none';
  });
}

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

// Hitung jam makan paling sering dari log nyata (fallback ke jadwal aktif pertama)
function favoriteHour(p) {
  const counts = {};
  (p.logs || []).forEach(l => {
    if (l.i === '🍖' && l.w && /^\d\d:/.test(l.w)) {
      const h = `${l.w.slice(0, 2)}:00`;
      counts[h] = (counts[h] || 0) + 1;
    }
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (top) return top[0];
  const firstSched = (p.sched || []).find(s => s.on);
  return firstSched ? firstSched.t : '18:00';
}

export function weekSummary(p, d) {
  const t = d.getDay();
  const hist = p.history || {};
  let hasRealHistory = false;
  const past6 = WEEK_DEMO.map((demoG, i) => {
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (6 - i));
    const k = dayKey(dt);
    const has = typeof hist[k] === 'number';
    if (has) hasRealHistory = true;
    return { d: DAY_NAMES[(t + 1 + i) % 7], g: has ? hist[k] : demoG, real: has };
  });
  const days = past6.concat([{ d: DAY_NAMES[t], g: p.today, now: true, real: true }]);
  const sum = days.reduce((a, x) => a + x.g, 0);
  const low = days.slice(0, 6).reduce((a, x) => (x.g < a.g ? x : a));
  return {
    days, sum, avg: Math.round(sum / 7), low,
    ok: days.filter(x => x.g >= p.goal * 0.9).length,
    refills: (p.logs || []).filter(l => l.i === '💧').length,
    favHour: favoriteHour(p),
    hasRealHistory,
    kg: (sum / 1000).toFixed(2).replace('.', ','),
    ins: low.g < p.goal * 0.7
      ? `Hari ${low.d} porsi hanya ${low.g} g. Perhatikan nafsu makan ${p.name}.`
      : `Pola makan ${p.name} stabil minggu ini. Pertahankan!`,
  };
}
export const weekText = (p, d) => {
  const w = weekSummary(p, d);
  return `Laporan mingguan ${p.name}: ${w.kg} kg pakan, rata-rata ${w.avg} g/hari. #SmartPetFeeder`;
};

export const missionDone = (p, m) => { const [v, g] = m.v(p); return v >= g; };
export const allClaimed = claimed => MISSIONS.every(m => claimed[m.k]);

// ---- Penyimpanan (v5: progres harian, riwayat, & konfigurasi perangkat ESP32) ----
export const toSave = S => ({
  v: 5,
  lastDay: S.lastDay || dayKey(new Date()),
  streak: S.streak,
  streakDone: !!S.streakDone,
  deviceCfg: S.deviceCfg || { mode: 'sim', ip: '192.168.1.15', token: 'rahasia123', rssi: null, lastSync: '' },
  envCfg: S.envCfg || { mode: 'day', weather: 'clear' },
  audioCfg: S.audioCfg || { bgm: true, sfx: true },
  pets: S.pets.map(p => ({
    id: p.id, name: p.name, type: p.type, breed: p.breed, port: p.port, goal: p.goal, eq: p.eq,
    today: p.today, pats: p.pats, claimed: p.claimed,
    hopper: p.hopper, bowl: p.bowl, tank: p.tank, bw: p.bw,
    history: p.history || {},
    sched: p.sched.slice(0, MAX_SCHED).map(({ t, g, on, rep, d }) => ({ t, g, on, rep, d: d || '' })),
    logs: (p.logs || []).slice(0, 40),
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
      port: clamp(+p.port || 60, 10, 100),
      goal: clamp(+p.goal || 180, 50, 600),
      eq: { hat: String(eq.hat || ''), scarf: String(eq.scarf || ''), bg: String(eq.bg || '') },
    };
    if (typeof p.today === 'number' && Number.isFinite(p.today)) o.today = clamp(p.today, 0, 2000);
    if (typeof p.pats === 'number' && Number.isFinite(p.pats)) o.pats = clamp(p.pats, 0, 999);
    if (p.claimed && typeof p.claimed === 'object') o.claimed = p.claimed;
    if (p.history && typeof p.history === 'object') o.history = p.history;
    if (typeof p.hopper === 'number' && Number.isFinite(p.hopper)) o.hopper = clamp(p.hopper, 0, 100);
    if (typeof p.bowl === 'number' && Number.isFinite(p.bowl)) o.bowl = clamp(p.bowl, 0, 500);
    if (typeof p.tank === 'number' && Number.isFinite(p.tank)) o.tank = clamp(p.tank, 0, 100);
    if (typeof p.bw === 'number' && Number.isFinite(p.bw)) o.bw = clamp(p.bw, 0, 100);
    if (Array.isArray(p.logs)) {
      o.logs = p.logs
        .slice(0, 40)
        .filter(l => l && typeof l.t === 'string')
        .map(l => ({ i: String(l.i || '🔔'), t: String(l.t), d: String(l.d || ''), w: String(l.w || '') }));
    }
    if (Array.isArray(p.sched)) {
      o.sched = p.sched.slice(0, MAX_SCHED)
        .filter(s => s && /^\d\d:\d\d$/.test(String(s.t)))
        .map(s => ({
          t: String(s.t), g: clamp(+s.g || 60, 10, 100), on: !!s.on, d: String(s.d || ''),
          rep: REPS.includes(s.rep) ? s.rep : 'Harian',
        }));
    }
    return newPet(o);
  });
  const base = initState();
  const rawCfg = x.deviceCfg && typeof x.deviceCfg === 'object' ? x.deviceCfg : {};
  const rawEnv = x.envCfg && typeof x.envCfg === 'object' ? x.envCfg : {};
  const rawAudio = x.audioCfg && typeof x.audioCfg === 'object' ? x.audioCfg : {};
  const state = {
    ...base,
    pets,
    pi: clamp(+x.pi || 0, 0, pets.length - 1),
    own: x.own && typeof x.own === 'object' ? x.own : {},
    coins: Math.max(0, +x.coins || 0),
    streak: typeof x.streak === 'number' && Number.isFinite(x.streak) ? Math.max(0, x.streak) : base.streak,
    streakDone: !!x.streakDone,
    lastDay: typeof x.lastDay === 'string' && x.lastDay ? x.lastDay : base.lastDay,
    deviceCfg: {
      mode: rawCfg.mode === 'esp32' ? 'esp32' : 'sim',
      ip: String(rawCfg.ip || base.deviceCfg.ip),
      token: String(rawCfg.token || base.deviceCfg.token),
      rssi: typeof rawCfg.rssi === 'number' ? rawCfg.rssi : null,
      lastSync: String(rawCfg.lastSync || ''),
    },
    envCfg: {
      mode: ['day', 'night', 'auto'].includes(rawEnv.mode) ? rawEnv.mode : 'day',
      weather: ['clear', 'cloudy', 'rain', 'sunset', 'snow'].includes(rawEnv.weather) ? rawEnv.weather : 'clear',
    },
    audioCfg: {
      bgm: rawAudio.bgm !== false,
      sfx: rawAudio.sfx !== false,
    },
  };
  return rolloverDay(state, new Date()) || state;
}
