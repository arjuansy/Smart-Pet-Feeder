// State aplikasi (Context). Menyatukan state profil hewan, state fisik perangkat bersama (1 ESP32),
// mesin jadwal RTC, persistensi AsyncStorage, dan sinkronisasi HTTP ESP32.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { SHOP, MAX_PETS, MAX_SCHED, MIN_PORT_G, MAX_PORT_G } from './data';
import {
  initState, fromSave, toSave, newPet, runSchedules, rolloverDay, hasDuplicateSched,
  cleanName, hm, hms, dayKey, mins, minsOf, allClaimed,
} from './logic';
import { device } from './device';
import { initAudio, setAudioConfig as applyAudioConfig, handleAppStateAudio, playSfx } from './audio';

const KEY = 'petfeeder.v3';
export const OFF_MSG = 'Offline: perintah jarak jauh belum bisa dikirim. Jadwal RTC tetap berjalan.';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const buzz = (kind = 'Success') => {
  try { Haptics.notificationAsync(Haptics.NotificationFeedbackType[kind]); } catch (e) { /* abaikan */ }
};

export function useClock(intervalMs = 1000) {
  const { S } = useApp();
  const [, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN(n => n + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return new Date(Date.now() + S.toff);
}

// Terapkan pembacaan sensor fisik ke seluruh profil hewan (1 perangkat ESP32 = 1 hopper, 1 tangki, 1 mangkuk)
function applySharedHw(pets, hw) {
  return pets.map(p => ({
    ...p,
    hopper: hw.hopper !== undefined && hw.hopper !== null ? hw.hopper : p.hopper,
    bowl: hw.bowl !== undefined && hw.bowl !== null ? hw.bowl : p.bowl,
    tank: hw.tank !== undefined && hw.tank !== null ? hw.tank : p.tank,
    bw: hw.bw !== undefined && hw.bw !== null ? hw.bw : p.bw,
  }));
}

export function AppProvider({ children }) {
  const [S, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [refreshing, setRefreshing] = useState(false);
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

  // Muat data tersimpan
  useEffect(() => {
    (async () => {
      let st = initState();
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const loaded = raw && fromSave(JSON.parse(raw));
        if (loaded) st = loaded;
      } catch (e) { /* pakai data awal */ }
      ref.current = st; setS(st);
      initAudio(st.audioCfg || { bgm: true, sfx: true });
    })();
  }, []);

  // Jeda BGM otomatis saat aplikasi ke background & lanjutkan saat dibuka lagi
  useEffect(() => {
    const sub = AppState.addEventListener('change', handleAppStateAudio);
    return () => sub.remove();
  }, []);

  // Simpan perubahan dengan debounce 400ms agar ketukan cepat tidak memblokir JS bridge
  useEffect(() => {
    if (!S) return undefined;
    const id = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(toSave(S))).catch(() => {});
    }, 400);
    return () => clearTimeout(id);
  }, [S]);

  // Sinkronisasi status perangkat (Pull-to-Refresh & polling saat mode ESP32)
  const refreshDevice = useCallback(async (overrideCfg, silent = false) => {
    const s = ref.current;
    if (!s) return false;
    const cfg = overrideCfg || s.deviceCfg;
    if (cfg.mode !== 'esp32') {
      if (!silent) toast('Mode simulasi aktif — sensor menggunakan data lokal.');
      return true;
    }
    if (!silent) setRefreshing(true);
    try {
      const st = await device.fetchStatus(cfg);
      if (st) {
        const nowStr = hm(new Date());
        commit(x => ({
          ...x,
          online: true,
          tankEmpty: st.tankEmpty,
          deviceCfg: { ...x.deviceCfg, ...cfg, rssi: st.rssi, lastSync: nowStr },
          pets: applySharedHw(x.pets, st),
        }));
      }
      if (!silent) {
        toast('Data sensor ESP32 diperbarui.');
        playSfx('connected');
      }
      return true;
    } catch (err) {
      commit(x => ({ ...x, online: false }));
      if (!silent) {
        toast(err.name === 'AbortError' ? 'Timeout: ESP32 tidak merespons.' : `ESP32 offline (${err.message})`);
        playSfx('alert');
      }
      return false;
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, [commit, toast]);

  // Polling otomatis tiap 5 detik hanya ketika mode ESP32 aktif
  useEffect(() => {
    if (!S || S.deviceCfg?.mode !== 'esp32') return undefined;
    refreshDevice(S.deviceCfg, true);
    const id = setInterval(() => {
      if (!busy.current) refreshDevice(ref.current?.deviceCfg, true);
    }, 5000);
    return () => clearInterval(id);
  }, [S?.deviceCfg?.mode, S?.deviceCfg?.ip, S?.deviceCfg?.token, refreshDevice]);

  // Mesin jadwal (simulasi RTC) + deteksi pergantian hari otomatis
  useEffect(() => {
    const id = setInterval(() => {
      let s = ref.current;
      if (!s || busy.current) return;
      const nowDate = new Date(Date.now() + s.toff);
      const rolled = rolloverDay(s, nowDate);
      if (rolled) {
        s = rolled;
        ref.current = s;
        setS(s);
      }
      if (s.deviceCfg?.mode === 'esp32') return; // jadwal fisik dieksekusi langsung oleh RTC ESP32
      const r = runSchedules(s, nowDate);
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
  const pushSchedulesIfEsp32 = () => {
    const st = ref.current;
    if (st?.deviceCfg?.mode === 'esp32') {
      device.syncSchedules({ ...st.deviceCfg, sched: st.pets[st.pi].sched }).catch(() => {});
    }
  };

  const A = {
    S, cur, msg, toast, now, refreshing, refreshDevice,
    busy: () => busy.current,

    // ---- suasana latar (siang/malam & cuaca) ----
    setEnvConfig: patch => {
      commit(s => ({
        ...s,
        envCfg: { ...(s.envCfg || { mode: 'day', weather: 'clear' }), ...patch },
      }));
    },

    // ---- musik latar (BGM) & efek suara (SFX) ----
    setAudioConfig: patch => {
      const next = { ...(ref.current?.audioCfg || { bgm: true, sfx: true }), ...patch };
      commit(s => ({ ...s, audioCfg: next }));
      applyAudioConfig(next);
    },

    // ---- konfigurasi perangkat ESP32 ----
    saveDeviceConfig: patch => {
      commit(s => ({
        ...s,
        deviceCfg: { ...s.deviceCfg, ...patch },
        online: patch.mode === 'sim' ? true : s.online,
      }));
    },

    // ---- hewan ----
    switchPet: i => commit(s => (busy.current || i === s.pi ? s : { ...s, pi: i })),
    addPet: () => {
      if (ref.current.pets.length >= MAX_PETS) { toast('Maksimal 4 hewan.'); return false; }
      commit(s => {
        const refPet = s.pets[s.pi];
        const nd = refPet.type === 'cat';
        const p = newPet({
          name: nd ? 'Buddy' : 'Mimi',
          type: nd ? 'dog' : 'cat',
          hopper: refPet.hopper, bowl: refPet.bowl, tank: refPet.tank, bw: refPet.bw,
          today: 0, port: nd ? 75 : 50, goal: nd ? 240 : 180, logs: [],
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
    saveProfile: ({ name, type, breed, port, goal }) => {
      const safePort = Math.max(MIN_PORT_G, Math.min(MAX_PORT_G, Number(port) || 50));
      upCur(p => ({
        ...p,
        name: cleanName(name) || 'Mochi',
        type, breed,
        port: safePort,
        goal: Math.max(goal, safePort),
      }));
    },
    pat: () => {
      upCur(p => ({ ...p, pats: p.pats + 1 }));
      playSfx('happy');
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
      toast(st ? `Semua misi tuntas! Streak ${s.streak + 1} hari.` : '+50 koin diklaim!');
      playSfx('happy');
      buzz();
    },
    buy: k => {
      const x = SHOP.find(i => i.k === k), s = ref.current;
      if (!x || s.own[k]) return;
      if (s.coins < x.p) { playSfx('alert'); toast('Koin belum cukup. Selesaikan misi dulu ya!'); return; }
      commit(z => ({
        ...z, coins: z.coins - x.p, own: { ...z.own, [k]: true },
        pets: z.pets.map((q, i) => (i === z.pi ? log({ ...q, eq: { ...q.eq, [x.slot]: k } }, '🛍️', `Beli ${x.n}`, `-${x.p} koin`) : q)),
      }));
      toast(`${cur.name} sekarang memakai ${x.n}!`);
      playSfx('happy');
      buzz();
    },
    equip: k => {
      const x = SHOP.find(i => i.k === k);
      if (!x || !ref.current.own[k]) return;
      upCur(p => ({ ...p, eq: { ...p.eq, [x.slot]: p.eq[x.slot] === k ? '' : k } }));
    },
    clearSlot: slot => {
      if (!['hat', 'scarf', 'bg'].includes(slot)) return;
      upCur(p => ({ ...p, eq: { ...p.eq, [slot]: '' } }));
    },

    // ---- jadwal (maksimal 8 sesuai kapasitas RTC, otomatis sinkron ke ESP32) ----
    toggleSched: i => {
      upCur(p => ({ ...p, sched: p.sched.map((s, j) => (j === i ? { ...s, on: !s.on } : s)) }));
      pushSchedulesIfEsp32();
    },
    delSched: i => {
      upCur(p => ({ ...p, sched: p.sched.filter((_, j) => j !== i) }));
      pushSchedulesIfEsp32();
    },
    addSched: (t, g, rep) => {
      const p0 = ref.current.pets[ref.current.pi];
      if (p0.sched.length >= MAX_SCHED) {
        toast(`Maksimal ${MAX_SCHED} jadwal per hewan (batas memori RTC).`);
        return false;
      }
      if (hasDuplicateSched(p0.sched, t, rep)) {
        toast(`Jadwal ${t} (${rep}) sudah ada.`);
        return false;
      }
      const d = now();
      const safeG = Math.max(MIN_PORT_G, Math.min(MAX_PORT_G, Number(g) || 50));
      const item = { t, g: safeG, on: true, rep, d: mins(t) < minsOf(d) ? dayKey(d) : '' };
      upCur(p => log({ ...p, sched: [...p.sched, item].sort((a, b) => a.t.localeCompare(b.t)) }, '📅', `Jadwal baru ${t}`, `${safeG} g · ${rep}`));
      pushSchedulesIfEsp32();
      toast(ref.current.online ? 'Jadwal disimpan dan siap disinkron ke RTC.' : 'Disimpan lokal, disinkron saat perangkat online.');
      return true;
    },
    editSched: (idx, t, g, rep) => {
      const p0 = ref.current.pets[ref.current.pi];
      if (hasDuplicateSched(p0.sched, t, rep, idx)) {
        toast(`Jadwal ${t} (${rep}) sudah ada.`);
        return false;
      }
      const d = now();
      const safeG = Math.max(MIN_PORT_G, Math.min(MAX_PORT_G, Number(g) || 50));
      upCur(p => {
        const next = p.sched
          .map((s, j) => (j === idx ? { ...s, t, g: safeG, rep, d: mins(t) < minsOf(d) ? dayKey(d) : '' } : s))
          .sort((a, b) => a.t.localeCompare(b.t));
        return log({ ...p, sched: next }, '📅', `Jadwal diubah ke ${t}`, `${safeG} g · ${rep}`);
      });
      pushSchedulesIfEsp32();
      toast('Jadwal diperbarui.');
      return true;
    },

    // ---- aksi ke perangkat (dengan dukungan Quick Feed & shared hardware state) ----
    feedManual: async (emit, customGrams) => {
      const s = ref.current;
      if (busy.current) return false;
      if (!s.online) { playSfx('alert'); toast(OFF_MSG); return false; }
      busy.current = true;
      playSfx('feed');
      const p0 = s.pets[s.pi], id = p0.id;
      const grams = Math.max(MIN_PORT_G, Math.min(MAX_PORT_G, Number(customGrams || p0.port)));
      try {
        const r = await device.feed({ ...s.deviceCfg, pet: p0, grams, emit });
        if (!r.ok) { playSfx('alert'); upPet(id, p => log(p, '⛔', 'Pemberian ditunda', r.reason)); return false; }
        const nextBowl = p0.bowl + r.grams;
        const nextHopper = Math.max(0, p0.hopper - 3);
        commit(x => ({
          ...x,
          coins: x.coins + 20,
          pets: applySharedHw(
            x.pets.map(p => (p.id === id
              ? { ...log(p, '🍖', `Pakan manual ${r.grams} g selesai`, `Dari aplikasi · mangkuk ${nextBowl} g`), today: p.today + r.grams }
              : p)),
            { bowl: nextBowl, hopper: nextHopper },
          ),
        }));
        emit({ k: 'step', ok: true, t: `Stok hopper diperbarui (VL53L0X): ${nextHopper}%` });
        await new Promise(res => setTimeout(res, 650));
        emit({ k: 'done', grams: r.grams, coins: 20 });
        playSfx('happy');
        buzz();
        return true;
      } finally { busy.current = false; }
    },
    pump: async emit => {
      const s = ref.current;
      if (busy.current) return false;
      if (!s.online) { playSfx('alert'); toast(OFF_MSG); return false; }
      busy.current = true;
      playSfx('water');
      const p0 = s.pets[s.pi], id = p0.id;
      try {
        const r = await device.pump({ ...s.deviceCfg, pet: p0, tankEmpty: s.tankEmpty, emit });
        if (!r.ok) {
          playSfx('alert');
          if (r.reason === 'tank') upPet(id, p => log(p, '⛔', 'Pengisian air dibatalkan', 'Tangki kosong, isi ulang tangki'));
          return false;
        }
        commit(x => ({
          ...x,
          coins: x.coins + 10,
          pets: applySharedHw(
            x.pets.map(p => (p.id === id
              ? log(p, '💧', 'Isi air manual selesai', `Pompa ${r.seconds} detik · mangkuk ${r.bw}%`)
              : p)),
            { bw: r.bw, tank: r.tank },
          ),
        }));
        emit({ k: 'step', ok: true, t: `+10 koin, ${p0.name} terhidrasi!` });
        await new Promise(res => setTimeout(res, 550));
        emit({ k: 'done', bw: r.bw, seconds: r.seconds, coins: 10 });
        playSfx('happy');
        buzz();
        return true;
      } finally { busy.current = false; }
    },

    // ---- simulasi ----
    setOnline: v => commit(s => ({ ...s, online: v })),
    setTankEmpty: v => commit(s => ({ ...s, tankEmpty: v })),
    realTime: () => { commit(s => ({ ...s, toff: 0 })); toast('Memakai jam asli.'); },
    jump: () => {
      const s = ref.current, p = s.pets[s.pi], d = now(), td = dayKey(d), nm = mins(d);
      const act = p.sched.filter(x => x.on && x.d !== td).map(x => mins(x.t));
      if (!act.length) { toast(`Tidak ada jadwal aktif yang belum jalan untuk ${p.name} hari ini.`); return; }
      const later = act.filter(m => m >= nm);
      const m = later.length ? Math.min(...later) : Math.min(...act);
      const t = new Date(d); t.setHours(Math.floor(m / 60), m % 60, 0, 0); t.setSeconds(-5);
      commit(x => ({ ...x, toff: t.getTime() - Date.now() }));
      toast(`Jam RTC dimajukan ke ${hms(t)}. Tunggu sekitar 5 detik.`);
    },
    resetAll: () => commit(s => ({
      ...initState(), online: s.online, tankEmpty: s.tankEmpty, pi: s.pi, deviceCfg: s.deviceCfg,
      pets: s.pets.map(p => newPet({ id: p.id, name: p.name, type: p.type, breed: p.breed })),
    })),
  };
  return <Ctx.Provider value={A}>{children}</Ctx.Provider>;
}
