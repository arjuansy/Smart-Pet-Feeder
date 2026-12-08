# Smart Pet Feeder — React Native (Expo)

Port dari prototipe HTML ke aplikasi React Native + Expo (JavaScript). Semua fitur prototipe ikut:
multi-hewan, avatar berekspresi (ras + aksesori), koin/streak/misi, toko, kartu hewan, laporan mingguan,
dan **pakan otomatis terjadwal** (termasuk saat offline).

## Menjalankan

```bash
npx create-expo-app@latest pet-feeder --template blank
cd pet-feeder

# salin App.js, folder src/ dan tests/ dari zip ini ke root proyek (timpa App.js bawaan)

npx expo install react-native-svg expo-linear-gradient expo-haptics \
  @react-native-async-storage/async-storage react-native-safe-area-context expo-status-bar

npx expo start      # scan QR dengan Expo Go
```

Zip ini sengaja **tanpa `package.json`**: `npx expo install` memilih versi paket yang cocok dengan SDK
Expo yang Anda pakai (SDK 58 saat ini). Semua paket di atas tersedia di Expo Go, jadi tidak perlu dev build.

## Struktur

```
App.js                      tab bar bawah, toast, pemilih layar
src/
  data.js                   ras, katalog toko, tema warna, misi, konstanta (150 g, maks 4 hewan)
  logic.js                  logika murni (tanpa React): mesin jadwal, level, laporan, simpan/muat
  device.js                 lapisan perangkat — SAAT INI SIMULASI (lihat bagian ESP32)
  store.js                  Context + penyimpanan AsyncStorage + mesin jadwal + semua aksi
  components/
    ui.js                   Screen, Btn, Chip, Card, Bar, Stats, Sheet, Stepper, ...
    PetFace.js              avatar SVG: ras, ekspresi (senang/lapar/haus/cinta), topi, syal
    PetAvatar.js            lingkaran avatar + latar + animasi naik-turun/goyang
    Hearts.js               hati melayang saat disayang
    ProfileModal.js         nama, jenis, ras, porsi, target harian, hapus hewan
    RunSheet.js             progres beri makan / isi air + layar sukses
    SimSheet.js             panel simulasi (offline, tangki kosong, percepat jam)
  screens/                  Home, Feed, Water, Schedule, Log, Card, Week, Shop
tests/logic.test.js         uji unit logika (npx tsx tests/logic.test.js)
```

## Peta dari prototipe HTML

| Prototipe | Di Expo |
|---|---|
| Beranda (avatar, pemilih hewan, misi) | `screens/Home.js`, `components/PetAvatar.js` |
| Pakan / Air + animasi | `screens/Feed.js`, `Water.js`, `components/RunSheet.js` |
| Jadwal + pakan otomatis | `screens/Schedule.js`, `logic.runSchedules`, tick 1 detik di `store.js` |
| Kartu hewan, Laporan mingguan, Toko | `screens/Card.js`, `Week.js`, `Shop.js` |
| Panel kiri "Simulasi kondisi" | `components/SimSheet.js` — buka lewat ⚙️ di layar Log atau tombol 🧪 di layar Jadwal |

Tambahan di versi Expo: aturan ulangi jadwal (Harian / Hari kerja / Akhir pekan) benar-benar dipakai mesin
jadwal, getaran (haptics) saat klaim/selesai, dan tombol Bagikan memakai menu berbagi bawaan ponsel.

## Menyambungkan ke ESP32

Semua perintah ke alat lewat `src/device.js` dengan dua fungsi: `feed({ pet, emit })` dan
`pump({ pet, tankEmpty, emit })`. Ganti isinya dengan klien MQTT (mis. `mqtt` lewat WebSocket) dan biarkan
bentuk antarmukanya sama, sehingga layar dan store tidak perlu diubah. Usulan topik:

| Arah | Topik | Isi |
|---|---|---|
| app → alat | `petfeeder/<deviceId>/cmd` | `{"cmd":"feed","grams":60}` / `{"cmd":"pump"}` |
| alat → app | `petfeeder/<deviceId>/ack` | progres gram/level → panggil `emit({k:'grams'|'level'|'step'})` |
| alat → app | `petfeeder/<deviceId>/telemetry` | bobot HX711, tinggi pelet VL53L0X, sensor air → gabungkan ke `pets[i]` |
| app → alat | `petfeeder/<deviceId>/schedule` (retained) | daftar jadwal untuk RTC DS3231 |

Penting: mesin jadwal di `logic.runSchedules` hanya **simulasi** supaya pakan otomatis bisa dicoba tanpa
alat dan hanya berjalan selama aplikasi terbuka. Di alat asli, jadwal harus dijalankan ESP32 + RTC
(sesuai desain offline-first di laporan teknis); aplikasi cukup mengirim jadwal dan menampilkan log.
Aturan keselamatan (sisa mangkuk ≥ 150 g, stok hopper habis, anti dry-run) juga harus ada di firmware.

## Pengujian

```bash
npx tsx tests/logic.test.js
```

10 kelompok uji: pakan otomatis sekali per hari, toleransi 5 menit, mangkuk ≥ 150 g ditunda, hopper habis,
offline, semua hewan dijalankan (bukan hanya yang aktif), ulangi hari kerja/akhir pekan, hitung mundur,
simpan/muat dengan pembersihan data tak valid, laporan mingguan.

## Catatan

- Data mingguan 6 hari sebelumnya (`WEEK_DEMO`), riwayat kalender di Beranda, dan jam favorit di laporan
  masih **data contoh**; ganti dengan riwayat nyata dari server/ESP32.
- Tersimpan di perangkat (AsyncStorage): profil hewan, ras, aksesori, jadwal, koin, koleksi toko.
  Data sensor, log, dan misi kembali ke data contoh saat aplikasi dibuka ulang (nanti datang dari alat).
- Belum ada: notifikasi push/lokal saat pakan keluar (`expo-notifications`), akun pengguna, dan
  sinkronisasi multi-ponsel. Pakan otomatis di aplikasi memunculkan toast di dalam aplikasi saja.
