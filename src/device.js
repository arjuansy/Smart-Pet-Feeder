// Lapisan perangkat. Sekarang berisi SIMULASI (mock) yang meniru alur ESP32 di laporan teknis.
// Saat perangkat asli siap, ganti isi `device` ini dengan klien MQTT dengan bentuk antarmuka yang sama:
//
//   feed({ pet, emit })            -> publish  petfeeder/<deviceId>/cmd   {"cmd":"feed","grams":60}
//                                     subscribe petfeeder/<deviceId>/ack  (progres gram -> emit({k:'grams'}))
//   pump({ pet, tankEmpty, emit }) -> publish  petfeeder/<deviceId>/cmd   {"cmd":"pump"}
//   telemetri (bobot HX711, VL53L0X, sensor air) -> subscribe petfeeder/<deviceId>/telemetry
//                                     lalu gabungkan ke state lewat aksi di store.js
//
// Jadwal (RTC DS3231) sebaiknya dikirim ke perangkat (petfeeder/<deviceId>/schedule, retained)
// agar pakan keluar walau ponsel/Wi-Fi mati. Mesin jadwal di logic.js hanya untuk simulasi.
import { SAFE_G } from './data';

const sleep = ms => new Promise(r => setTimeout(r, ms));

export const device = {
  async feed({ pet, emit }) {
    await sleep(600);
    emit({ k: 'step', ok: true, t: `Cek bobot mangkuk (HX711): ${pet.bowl} g` });
    await sleep(800);
    if (pet.bowl >= SAFE_G) {
      emit({ k: 'step', ok: false, t: 'Sisa pakan ≥ 150 g — pemberian ditunda agar tidak berlebih' });
      return { ok: false, reason: `Sisa mangkuk ${pet.bowl} g ≥ batas aman` };
    }
    emit({ k: 'step', ok: true, t: 'Servo MG996R memutar katup kincir' });
    for (let g = 0; g < pet.port; g += 5) { emit({ k: 'grams', g, target: pet.port }); await sleep(110); }
    emit({ k: 'grams', g: pet.port, target: pet.port });
    emit({ k: 'step', ok: true, t: 'Target porsi tercapai, katup ditutup' });
    await sleep(500);
    return { ok: true, grams: pet.port };
  },

  async pump({ pet, tankEmpty, emit }) {
    await sleep(600);
    emit({ k: 'step', ok: true, t: `Sensor batas bawah mangkuk (GPIO 33): ${pet.bw}%` });
    await sleep(700);
    if (tankEmpty) {
      emit({ k: 'step', ok: false, t: 'Sensor tangki (GPIO 32): kosong — pompa tidak dinyalakan (anti dry-run)' });
      return { ok: false, reason: 'tank' };
    }
    if (pet.bw >= 80) {
      emit({ k: 'step', ok: true, t: 'Mangkuk sudah di batas atas 80% — tidak perlu diisi' });
      return { ok: false, reason: 'full' };
    }
    emit({ k: 'step', ok: true, t: 'Tangki terisi, pompa DC 5 V menyala' });
    let bw = pet.bw, tank = pet.tank, s = 0;
    while (bw < 80 && s < 15) { // batas waktu aman 15 detik
      bw = Math.min(80, bw + 7); tank = Math.max(0, tank - 3); s++;
      emit({ k: 'level', bw, s });
      await sleep(260);
    }
    emit({ k: 'step', ok: true, t: 'Sensor batas atas 80% (GPIO 34) tercapai, pompa mati' });
    return { ok: true, bw, tank, seconds: s };
  },
};
