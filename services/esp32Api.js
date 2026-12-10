// Layanan HTTP lokal ke ESP32 Smart Pet Feeder.
// IP dan API token dapat diatur langsung dari menu Perangkat ESP32 (disimpan di AsyncStorage).
export const DEFAULT_ESP32_IP = '192.168.1.15';
export const DEFAULT_ESP32_TOKEN = 'rahasia123';

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function cleanBase(ipAddress) {
  return String(ipAddress || DEFAULT_ESP32_IP)
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');
}

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    'X-Token': String(token || DEFAULT_ESP32_TOKEN).trim(),
  };
}

// GET /api/status -> { bowl_weight_g, hopper_pct, water_low, water_full, tank_empty, tank_mm, feeding, rssi, time, alerts }
export async function getFeederStatus(ipAddress = DEFAULT_ESP32_IP, token = DEFAULT_ESP32_TOKEN) {
  const response = await fetchWithTimeout(`http://${cleanBase(ipAddress)}/api/status`, {
    method: 'GET',
    headers: { 'X-Token': String(token || DEFAULT_ESP32_TOKEN).trim() },
  });
  if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
  return response.json();
}

// POST /api/feed -> { ok: true, grams, open_ms } (valid firmware: 5 - 100 g)
export async function sendFeedCommand(ipAddress = DEFAULT_ESP32_IP, grams = 20, token = DEFAULT_ESP32_TOKEN) {
  const g = Math.max(5, Math.min(100, Math.round(Number(grams) || 20)));
  const response = await fetchWithTimeout(`http://${cleanBase(ipAddress)}/api/feed`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ grams: g }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Gagal memberi pakan (HTTP ${response.status})`);
  }
  return data;
}

// POST /api/pump -> { ok: true, seconds, water_pct } (siap pakai saat endpoint pompa aktif di firmware)
export async function sendPumpCommand(ipAddress = DEFAULT_ESP32_IP, token = DEFAULT_ESP32_TOKEN) {
  const response = await fetchWithTimeout(`http://${cleanBase(ipAddress)}/api/pump`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ action: 'fill' }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Endpoint pompa belum tersedia (HTTP ${response.status})`);
  }
  return data;
}

// POST /api/schedule -> sinkronisasi jadwal ke RTC DS3231 pada ESP32
export async function syncSchedulesToEsp32(ipAddress = DEFAULT_ESP32_IP, schedules = [], token = DEFAULT_ESP32_TOKEN) {
  const payload = schedules.slice(0, 8).map(({ t, g, on, rep }) => ({
    t,
    g: Math.max(5, Math.min(100, Number(g) || 20)),
    on: !!on,
    rep: rep || 'Harian',
  }));
  const response = await fetchWithTimeout(`http://${cleanBase(ipAddress)}/api/schedule`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ schedules: payload }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Sinkron jadwal gagal (HTTP ${response.status})`);
  }
  return data;
}
