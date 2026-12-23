// Manajer audio (BGM looping + 6 efek suara 16-bit) berbasis expo-audio (kompatibel Expo SDK 58).
// Memakai pool satu AudioPlayer per efek suara agar hemat memori dan tidak bocor di Android.
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const BGM_SOURCE = require('../assets/audio/bgm_cozy.mp3');

const SFX_SOURCES = {
  tap: require('../assets/audio/ui_tap.mp3'),
  feed: require('../assets/audio/feed_kibble.mp3'),
  water: require('../assets/audio/water_pour.mp3'),
  happy: require('../assets/audio/pet_happy_coin.mp3'),
  connected: require('../assets/audio/esp32_connected.mp3'),
  alert: require('../assets/audio/alert_empty.mp3'),
};

const SFX_VOLUMES = {
  tap: 0.45,
  feed: 0.85,
  water: 0.85,
  happy: 0.8,
  connected: 0.75,
  alert: 0.85,
};

let cfg = { bgm: true, sfx: true };
let modeReady = false;
let bgmPlayer = null;
const sfxPool = {};

async function ensureAudioMode() {
  if (modeReady) return;
  modeReady = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'mixWithOthers',
    });
  } catch (e) {
    /* abaikan jika platform tidak mendukung mode audio */
  }
}

function getBgmPlayer() {
  if (!bgmPlayer) {
    try {
      const p = createAudioPlayer(BGM_SOURCE);
      p.loop = true;
      p.volume = 0.32;
      bgmPlayer = p;
    } catch (e) {
      return null;
    }
  }
  return bgmPlayer;
}

export async function initAudio(initialCfg) {
  if (initialCfg) {
    cfg = {
      bgm: initialCfg.bgm !== false,
      sfx: initialCfg.sfx !== false,
    };
  }
  await ensureAudioMode();
  const p = getBgmPlayer();
  if (!p) return;
  try {
    if (cfg.bgm) {
      p.play();
    } else {
      p.pause();
    }
  } catch (e) {
    /* abaikan */
  }
}

export function setAudioConfig(nextCfg) {
  cfg = {
    bgm: nextCfg?.bgm !== false,
    sfx: nextCfg?.sfx !== false,
  };
  const p = getBgmPlayer();
  if (!p) return;
  try {
    if (cfg.bgm) {
      p.play();
    } else {
      p.pause();
    }
  } catch (e) {
    /* abaikan */
  }
}

export function handleAppStateAudio(nextState) {
  if (!bgmPlayer) return;
  try {
    if (nextState === 'active') {
      if (cfg.bgm) bgmPlayer.play();
    } else {
      bgmPlayer.pause();
    }
  } catch (e) {
    /* abaikan */
  }
}

export function playSfx(name) {
  if (!cfg.sfx) return;
  const src = SFX_SOURCES[name];
  if (!src) return;
  try {
    let p = sfxPool[name];
    if (!p) {
      p = createAudioPlayer(src);
      p.loop = false;
      p.volume = SFX_VOLUMES[name] ?? 0.75;
      sfxPool[name] = p;
    }
    const seekRes = p.seekTo(0);
    if (seekRes && typeof seekRes.then === 'function') {
      seekRes.then(() => {
        try { p.play(); } catch (e) { /* abaikan */ }
      }).catch(() => {
        try { p.play(); } catch (e) { /* abaikan */ }
      });
    } else {
      p.play();
    }
  } catch (e) {
    /* abaikan */
  }
}

export function releaseAudio() {
  try {
    if (bgmPlayer) {
      bgmPlayer.pause();
      if (typeof bgmPlayer.remove === 'function') bgmPlayer.remove();
      bgmPlayer = null;
    }
    Object.keys(sfxPool).forEach(k => {
      const p = sfxPool[k];
      if (p && typeof p.remove === 'function') p.remove();
      delete sfxPool[k];
    });
  } catch (e) {
    /* abaikan */
  }
}
