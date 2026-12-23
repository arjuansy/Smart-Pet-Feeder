Paket Efek Suara (SFX) — Smart Pet Feeder (Cozy 16-bit)
=======================================================
Salin semua file .mp3 ini ke folder `assets/sounds/` di project Expo kamu:

1. ui_tap.mp3          -> Klik tombol / navigasi tab
2. feed_kibble.mp3     -> Tombol beri pakan / kibble jatuh
3. water_pour.mp3      -> Tombol isi air / pompa aktif
4. pet_happy_coin.mp3  -> Hewan senang / dapat koin & streak
5. esp32_connected.mp3 -> Koneksi ESP32 berhasil (Online)
6. alert_empty.mp3     -> Peringatan tangki/hopper kosong atau error

Contoh pemakaian cepat di Expo (expo-av):
  npx expo install expo-av

  import { Audio } from 'expo-av';
  const { sound } = await Audio.Sound.createAsync(require('./assets/sounds/feed_kibble.mp3'));
  await sound.playAsync();
