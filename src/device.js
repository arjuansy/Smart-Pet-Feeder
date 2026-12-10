// Adapter perangkat terpadu: mendukung mode SIMULASI ('sim') maupun ESP32 HTTP lokal ('esp32').
import { SAFE_G, MIN_PORT_G, MAX_PORT_G } from './data';
import {
  getFeederStatus,
  sendFeedCommand,
  sendPumpCommand,
  syncSchedulesToEsp32,
} from '../services/esp32Api';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export const device = {
  async fetchStatus({ mode = 'sim', ip, token }) {
    if (mode !== 'esp32') return null;
    const raw = await getFeederStatus(ip, token);
    const bowl = Number.isFinite(Number(raw.bowl_weight_g)) ? Math.max(0, Math.round(Number(raw.bowl_weight_g))) : null;
    const hopper = Number.isFinite(Number(raw.hopper_pct)) && Number(raw.hopper_pct) >= 0
      ? clamp(Math.round(Number(raw.hopper_pct)), 0, 100)
      : null;
    const bw = raw.water_full ? 85 : raw.water_low ? 20 : 60;
    const tankEmpty = !!raw.tank_empty;
    const tank = tankEmpty ? 0 : (Number.isFinite(Number(raw.tank_mm)) ? clamp(Math.round(100 - Number(raw.tank_mm) / 3), 10, 100) : 80);
    return {
      bowl,
      hopper,
      bw,
      tank,
      tankEmpty,
      rssi: raw.rssi ?? null,
      rtcTime: raw.time || '',
      alerts: Array.isArray(raw.alerts) ? raw.alerts : [],
    };
  },

  async feed({ mode = 'sim', ip, token, pet, grams, emit }) {
    const target = clamp(Math.round(Number(grams || pet.port)), MIN_PORT_G, MAX_PORT_G);

    if (mode === 'esp32') {
      emit({ k: 'step', ok: true, t: `Menghubungi ESP32 (${ip}) untuk porsi ${target} g...` });
      if (pet.bowl >= SAFE_G) {
        emit({ k: 'step', ok: false, t: `Sisa pakan ≥ ${SAFE_G} g — pemberian ditunda agar tidak berlebih` });
        return { ok: false, reason: `Sisa mangkuk ${pet.bowl} g ≥ batas aman` };
      }
      try {
        emit({ k: 'grams', g: Math.round(target * 0.35), target });
        const res = await sendFeedCommand(ip, target, token);
        const actualG = Number(res.grams) || target;
        emit({ k: 'grams', g: actualG, target: actualG });
        emit({ k: 'step', ok: true, t: `Servo membuka ${res.open_ms || 0} ms untuk ${actualG} g` });
        return { ok: true, grams: actualG };
      } catch (err) {
        emit({ k: 'step', ok: false, t: err.message || 'Gagal menghubungi ESP32' });
        return { ok: false, reason: err.message || 'Gagal menghubungi ESP32' };
      }
    }

    // ---- Mode Simulasi ----
    await sleep(500);
    emit({ k: 'step', ok: true, t: `Cek bobot mangkuk (HX711): ${pet.bowl} g` });
    await sleep(650);
    if (pet.bowl >= SAFE_G) {
      emit({ k: 'step', ok: false, t: `Sisa pakan ≥ ${SAFE_G} g — pemberian ditunda agar tidak berlebih` });
      return { ok: false, reason: `Sisa mangkuk ${pet.bowl} g ≥ batas aman` };
    }
    emit({ k: 'step', ok: true, t: 'Servo MG996R memutar katup kincir' });
    for (let g = 0; g < target; g += 5) {
      emit({ k: 'grams', g, target });
      await sleep(95);
    }
    emit({ k: 'grams', g: target, target });
    emit({ k: 'step', ok: true, t: 'Target porsi tercapai, katup ditutup' });
    await sleep(450);
    return { ok: true, grams: target };
  },

  async pump({ mode = 'sim', ip, token, pet, tankEmpty, emit }) {
    if (mode === 'esp32') {
      emit({ k: 'step', ok: true, t: `Mengirim perintah pompa ke ESP32 (${ip})...` });
      if (tankEmpty) {
        emit({ k: 'step', ok: false, t: 'Sensor tangki: kosong — pompa dibatalkan (anti dry-run)' });
        return { ok: false, reason: 'tank' };
      }
      try {
        emit({ k: 'level', bw: Math.min(80, pet.bw + 20), s: 2 });
        const res = await sendPumpCommand(ip, token);
        const bw = clamp(Number(res.water_pct) || 80, 0, 100);
        const seconds = Number(res.seconds) || 4;
        emit({ k: 'level', bw, s: seconds });
        emit({ k: 'step', ok: true, t: `Pompa selesai (${seconds} dtk) · mangkuk ${bw}%` });
        return { ok: true, bw, tank: Math.max(0, pet.tank - 8), seconds };
      } catch (err) {
        emit({ k: 'step', ok: false, t: err.message || 'Gagal menjalankan pompa ESP32' });
        return { ok: false, reason: 'esp32' };
      }
    }

    // ---- Mode Simulasi ----
    await sleep(500);
    emit({ k: 'step', ok: true, t: `Sensor batas bawah mangkuk (GPIO 33): ${pet.bw}%` });
    await sleep(600);
    if (tankEmpty) {
      emit({ k: 'step', ok: false, t: 'Sensor tangki (GPIO 32): kosong — pompa tidak dinyalakan (anti dry-run)' });
      return { ok: false, reason: 'tank' };
    }
    if (pet.bw >= 80) {
      emit({ k: 'step', ok: true, t: 'Mangkuk sudah di batas atas 80% — tidak perlu diisi' });
      return { ok: false, reason: 'full' };
    }
    emit({ k: 'step', ok: true, t: 'Tangki terisi, pompa DC 5 V menyala' });
    let bw = pet.bw;
    let tank = pet.tank;
    let s = 0;
    while (bw < 80 && s < 15) {
      bw = Math.min(80, bw + 7);
      tank = Math.max(0, tank - 3);
      s++;
      emit({ k: 'level', bw, s });
      await sleep(230);
    }
    emit({ k: 'step', ok: true, t: 'Sensor batas atas 80% (GPIO 34) tercapai, pompa mati' });
    return { ok: true, bw, tank, seconds: s };
  },

  async syncSchedules({ mode = 'sim', ip, token, sched }) {
    if (mode !== 'esp32') return { ok: true, simulated: true };
    return syncSchedulesToEsp32(ip, sched, token);
  },
};
