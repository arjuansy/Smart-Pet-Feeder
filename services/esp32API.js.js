// Sesuaikan dengan IP yang muncul di Serial Monitor ESP32
export const DEFAULT_ESP32_IP = "192.168.1.15";

// Harus sama persis dengan const char* API_TOKEN di SmartPetFeeder.ino
const API_TOKEN = "rahasia123";

// Helper fetch dengan batas waktu agar aplikasi tidak hang saat ESP32 offline
async function fetchWithTimeout(url, options = {}, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

// Mengambil data sensor dari endpoint GET /api/status
export async function getFeederStatus(ipAddress = DEFAULT_ESP32_IP) {
  const cleanIp = ipAddress.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const response = await fetchWithTimeout(`http://${cleanIp}/api/status`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`HTTP Error ${response.status}`);
  }

  // Mengembalikan JSON:
  // { bowl_weight_g, hopper_pct, water_low, water_full, tank_empty, tank_mm, feeding, rssi, time, alerts }
  return await response.json();
}

// Mengirim perintah pakan ke endpoint POST /api/feed
export async function sendFeedCommand(ipAddress = DEFAULT_ESP32_IP, grams = 20) {
  const cleanIp = ipAddress.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const response = await fetchWithTimeout(`http://${cleanIp}/api/feed`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Token": API_TOKEN,
    },
    body: JSON.stringify({ grams: Number(grams) }),
  });

  const data = await response.json();

  if (!response.ok) {
    // Menangani error 401 (unauthorized), 409 (busy), atau 400 (grams harus 5-100)
    throw new Error(data?.error || `Gagal memberi pakan (HTTP ${response.status})`);
  }

  return data; // { ok: true, grams, open_ms }
}