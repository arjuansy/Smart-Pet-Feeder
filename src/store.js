// State aplikasi (Context). Semua perubahan lewat `commit` agar urutannya konsisten,
// termasuk saat mesin jadwal berjalan bersamaan dengan aksi pengguna.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { SHOP, MAX_PETS } from './data';
import {
  initState, fromSave, toSave, newPet, runSchedules, cleanName, hm, hms, dayKey, mins, minsOf, allClaimed,
} from './logic';
import { device } from './device';

const KEY = 'petfeeder.v3';
export const OFF_MSG = 'Offline: perintah jarak jauh belum bisa dikirim. Jadwal RTC tetap berjalan.';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const buzz = (kind = 'Success') => {
  try { Haptics.notificationAsync(Haptics.NotificationFeedbackType[kind]); } catch (e) { /* abaikan */ }
};

// Jam (dengan offset simulasi) yang berdetak tiap detik, hanya untuk komponen yang memakainya.
export function useClock() {
  const { S } = useApp();
  const [, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN(n => n + 1), 1000); return () => clearInterval(id); }, []);
  return new Date(Date.now() + S.toff);
}

export function AppProvider({ children }) {
  const [S, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const ref = useRef(null);
  const busy = useRef(false);
  const tm = useRef(null);

  const commit = useCallback(fn => {
    const n = fn(ref.current);
    if (n && n !== ref.current) { ref.current = n; setS(n); }
  }, []);
  const toast = useCallback(m => {
    setMsg(m); clearTimeout(tm.current); tm.current = setTimeout(() => setMsg(''), 3200);
  }, []);

  // muat data tersimpan
  useEffect(() => {
    (async () => {
      let st = initState();
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const loaded = raw && fromSave(JSON.parse(raw));
        if (loaded) st = loaded;
      } catch (e) { /* pakai data awal */ }
      ref.current = st; setS(st);
    })();
  }, []);

  // simpan setiap perubahan
  useEffect(() => {
    if (S) AsyncStorage.setItem(KEY, JSON.stringify(toSave(S))).catch(() => {});
  }, [S]);

  // mesin jadwal (simulasi RTC): cek tiap detik
  useEffect(() => {
    const id = setInterval(() => {
      const s = ref.current;
      if (!s || busy.current) return;
      const r = runSchedules(s, new Date(Date.now() + s.toff));
      if (r) { ref.current = r.state; setS(r.state); toast(r.msgs.join(' • ')); buzz(); }
    }, 1000);
    return () => clearInterval(id);
  }, [toast]);

  if (!S) return <Ctx.Provider value={null}>{children}</Ctx.Provider>;

  const cur = S.pets[S.pi];
  const now = () => new Date(Date.now() + ref.current.toff);
  const upPet = (id, fn) => commit(s => ({ ...s, pets: s.pets.map(p => (p.id === id ? fn(p) : p)) }));
  const upCur = fn => commit(s => ({ ...s, pets: s.pets.map((p, i) => (i === s.pi ? fn(p) : p)) }));
  const log = (p, i, t, d) => ({ ...p, logs: [{ i, t, d, w: hm(now()) }, ...p.logs].slice(0, 60) });

  const A = {
    S, cur, msg, toast, now,
    busy: () => busy.current,

    // ---- hewan ----
    switchPet: i => commit(s => (busy.current || i === s.pi ? s : { ...s, pi: i })),
    addPet: () => {
      if (ref.current.pets.length >= MAX_PETS) { toast('Maksimal 4 hewan.'); return false; }
      commit(s => {
        const nd = s.pets[s.pi].type === 'cat';
        const p = newPet({
          name: nd ? 'Buddy' : 'Mimi', type: nd ? 'dog' : 'cat', hopper: 90, bowl: 120, bw: 60, today: 0,
          port: nd ? 80 : 60, goal: nd ? 240 : 180, logs: [],
        });
        return { ...s, pets: [...s.pets, p], pi: s.pets.length };
      });
      return true;
    },
    delPet: () => {
      const name = ref.current.pets[ref.current.pi].name;
      commit(s => (s.pets.length < 2 ? s : { ...s, pets: s.pets.filter((_, i) => i !== s.pi), pi: Math.max(0, s.pi - 1) }));
      toast(`${name} dihapus.`);
    },
    saveProfile: ({ name, type, breed, port, goal }) => upCur(p => ({
      ...p, name: cleanName(name) || 'Mochi', type, breed, port, goal: Math.max(goal, port),
    })),
    pat: () => {
      upCur(p => ({ ...p, pats: p.pats + 1 }));
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (e) { /* abaikan */ }
    },

    // ---- misi, koin, toko ----
    claim: k => {
      const s = ref.current, p = s.pets[s.pi];
      if (p.claimed[k]) return;
      const claimed = { ...p.claimed, [k]: true };
      const st = allClaimed(claimed) && !s.streakDone;
      commit(x => ({
        ...x, coins: x.coins + 50, streak: x.streak + (st ? 1 : 0), streakDone: x.streakDone || st,
        pets: x.pets.map((q, i) => (i === x.pi ? log({ ...q, claimed }, '🪙', 'Misi diklaim', '+50 koin') : q)),
      }));
      toast(st ? `🔥 Semua misi tuntas! Streak ${s.streak + 1} hari.` : '+50 🪙 koin diklaim!');
      buzz();
    },
    buy: k => {
      const x = SHOP.find(i => i.k === k), s = ref.current;
      if (!x || s.own[k]) return;
      if (s.coins < x.p) { toast('Koin belum cukup. Selesaikan misi dulu ya!'); return; }
      commit(z => ({
        ...z, coins: z.coins - x.p, own: { ...z.own, [k]: true },
        pets: z.pets.map((q, i) => (i === z.pi ? log({ ...q, eq: { ...q.eq, [x.slot]: k } }, '🛍️', `Beli ${x.n}`, `-${x.p} koin`) : q)),
      }));
      toast(`${cur.name} sekarang memakai ${x.n}!`);
      buzz();
    },
    equip: k => {
      const x = SHOP.find(i => i.k === k);
      if (!x || !ref.current.own[k]) return;
      upCur(p => ({ ...p, eq: { ...p.eq, [x.slot]: p.eq[x.slot] === k ? '' : k } }));
    },

    // ---- jadwal ----
    toggleSched: i => upCur(p => ({ ...p, sched: p.sched.map((s, j) => (j === i ? { ...s, on: !s.on } : s)) })),
    delSched: i => upCur(p => ({ ...p, sched: p.sched.filter((_, j) => j !== i) })),
    addSched: (t, g, rep) => {
      const d = now();
      // jadwal untuk jam yang sudah lewat hari ini tidak langsung berjalan
      const item = { t, g, on: true, rep, d: mins(t) < minsOf(d) ? dayKey(d) : '' };
      upCur(p => log({ ...p, sched: [...p.sched, item].sort((a, b) => a.t.localeCompare(b.t)) }, '📅', `Jadwal baru ${t}`, `${g} g · ${rep}`));
      toast(ref.current.online ? 'Jadwal disimpan dan disinkron ke RTC perangkat.' : 'Disimpan di aplikasi, disinkron saat perangkat online.');
    },

    // ---- aksi ke perangkat ----
    feedManual: async emit => {
      const s = ref.current;
      if (busy.current) return false;
      if (!s.online) { toast(OFF_MSG); return false; }
      busy.current = true;
      const p0 = s.pets[s.pi], id = p0.id;
      try {
        const r = await device.feed({ pet: p0, emit });
        if (!r.ok) { upPet(id, p => log(p, '⛔', 'Pemberian ditunda', r.reason)); return false; }
        upPet(id, p => ({
          ...log(p, '🍖', `Pakan manual ${r.grams} g selesai`, `Dari aplikasi · mangkuk ${p.bowl + r.grams} g`),
          bowl: p.bowl + r.grams, today: p.today + r.grams, hopper: Math.max(0, p.hopper - 3),
        }));
        commit(x => ({ ...x, coins: x.coins + 20 }));
        emit({ k: 'step', ok: true, t: `Stok hopper diperbarui (VL53L0X): ${Math.max(0, p0.hopper - 3)}%` });
        await new Promise(res => setTimeout(res, 700));
        emit({ k: 'done', grams: r.grams, coins: 20 });
        buzz();
        return true;
      } finally { busy.current = false; }
    },
    pump: async emit => {
      const s = ref.current;
      if (busy.current) return false;
      if (!s.online) { toast(OFF_MSG); return false; }
      busy.current = true;
      const p0 = s.pets[s.pi], id = p0.id;
      try {
        const r = await device.pump({ pet: p0, tankEmpty: s.tankEmpty, emit });
        if (!r.ok) {
          if (r.reason === 'tank') upPet(id, p => log(p, '⛔', 'Pengisian air dibatalkan', 'Tangki kosong, isi ulang tangki'));
          return false;
        }
        upPet(id, p => ({
          ...log(p, '💧', 'Isi air manual selesai', `Pompa ${r.seconds} detik · mangkuk ${r.bw}%`), bw: r.bw, tank: r.tank,
        }));
        commit(x => ({ ...x, coins: x.coins + 10 }));
        emit({ k: 'step', ok: true, t: `+10 🪙 koin, ${p0.name} terhidrasi!` });
        buzz();
        return true;
      } finally { busy.current = false; }
    },

    // ---- simulasi ----
    setOnline: v => commit(s => ({ ...s, online: v })),
    setTankEmpty: v => commit(s => ({ ...s, tankEmpty: v })),
    realTime: () => { commit(s => ({ ...s, toff: 0 })); toast('Memakai jam asli.'); },
    jump: () => {
      const s = ref.current, p = s.pets[s.pi], d = now(), td = dayKey(d), nm = minsOf(d);
      const act = p.sched.filter(x => x.on && x.d !== td).map(x => mins(x.t));
      if (!act.length) { toast(`Tidak ada jadwal aktif yang belum jalan untuk ${p.name} hari ini.`); return; }
      const later = act.filter(m => m >= nm);
      const m = later.length ? Math.min(...later) : Math.min(...act);
      const t = new Date(d); t.setHours(Math.floor(m / 60), m % 60, 0, 0); t.setSeconds(-5);
      commit(x => ({ ...x, toff: t.getTime() - Date.now() }));
      toast(`Jam RTC dimajukan ke ${hms(t)}. Tunggu sekitar 5 detik.`);
    },
    resetAll: () => commit(s => ({
      ...initState(), online: s.online, tankEmpty: s.tankEmpty, pi: s.pi,
      pets: s.pets.map(p => newPet({ id: p.id, name: p.name, type: p.type, breed: p.breed })),
    })),
  };
  return <Ctx.Provider value={A}>{children}</Ctx.Provider>;
}
