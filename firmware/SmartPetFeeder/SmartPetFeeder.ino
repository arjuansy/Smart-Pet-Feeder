/*
 * Smart Pet Feeder — Firmware ESP32 (Terkorelasi Penuh dengan Aplikasi & Rangkaian Excel)
 * =======================================================================================
 * Fitur utama:
 * 1. WiFiManager AP ("SmartPetCare-Setup" / "12345678") + timeout koneksi 15 dtk + mDNS ("petfeeder.local")
 * 2. REST API terproteksi X-Token + dukungan CORS:
 *    - GET  /              : Info ringkas perangkat (IP, RSSI, uptime, jadwal, status sensor)
 *    - GET  /api/status    : Telemetry sensor real-time (sesuai device.js)
 *    - POST /api/feed      : Pemberian pakan manual 5–100 g + batas aman 150 g
 *    - POST /api/pump      : Pengisian air manual + anti dry-run + batas maks 15 dtk
 *    - GET  /api/schedule  : Daftar jadwal yang tersimpan di flash NVS
 *    - POST /api/schedule  : Sinkronisasi maks. 8 jadwal dari aplikasi ke RTC + NVS
 * 3. Eksekusi jadwal otomatis OFFLINE menggunakan RTC DS3231 (Harian / Hari kerja / Akhir pekan)
 * 4. Sinkronisasi jam NTP otomatis (WIB UTC+7) saat Wi-Fi terhubung jika RTC belum diset
 * 5. Sesuai Panduan_Rangkaian_Smart_Pet_Feeder.xlsx:
 *    - Servo MG996R 360° putar terus (1500 us berhenti, 1700 us berputar) di GPIO 27
 *    - Relay pompa 5V di GPIO 16 (Active LOW)
 *    - Float switch bawah (GPIO 33, INPUT_PULLUP) & atas (GPIO 34, pull-up luar 10k)
 *    - Tombol manual (GPIO 17): tekan singkat = beri pakan 20 g, tahan 5 dtk = reset Wi-Fi
 *    - LED status (GPIO 13): nyala = online, kedip cepat = feed/pump, kedip lambat = offline
 *
 * Library Arduino IDE yang dibutuhkan:
 * - WiFiManager (tzapu)
 * - RTClib (Adafruit)
 * - ArduinoJson (v7.x)
 * - ESP32Servo
 * - (Aktifkan setelah install library) HX711 Arduino Library (bogde) jika ENABLE_LOADCELL == 1
 */

#include <WiFi.h>
#include <WiFiManager.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <Wire.h>
#include <RTClib.h>
#include <ArduinoJson.h>
#include <ESP32Servo.h>
#include <time.h>

// ===================== SAKLAR MODULAR HARDWARE =====================
#define ENABLE_LOADCELL      0   // Ubah ke 1 setelah install library HX711 (bogde) & pasang load cell
#define ENABLE_WATER_SENSORS 1   // 1 = Float switch bawah (GPIO 33) & atas (GPIO 34) aktif
#define ENABLE_PUMP_RELAY    1   // 1 = Modul relay pompa 5V di GPIO 16 aktif
#define PUMP_ACTIVE_LOW      1   // 1 = Modul relay 5V aktif LOW (umum), ubah ke 0 jika aktif HIGH
#define SERVO_CONTINUOUS     1   // 1 = Servo MG996R 360° putar terus, 0 = Servo sudut 180° biasa

#if ENABLE_LOADCELL
#include <HX711.h>
HX711 scale;
#endif

// ===================== KONFIGURASI KEAMANAN & WAKTU =====================
const char* API_TOKEN = "rahasia123";   // Harus sama dengan API Token di Pengaturan aplikasi
const long  GMT_OFFSET_SEC = 7 * 3600;  // WIB (UTC+7); ubah ke 8*3600 (WITA) / 9*3600 (WIT)
const int   DAYLIGHT_OFFSET_SEC = 0;

// ===================== PEMETAAN PIN ESP32 (SESUAI EXCEL) =====================
const int HOPPER_TRIG     = 26;  // HC-SR04 #1 stok pakan (Trig)
const int HOPPER_ECHO     = 25;  // HC-SR04 #1 stok pakan (Echo lewat pembagi 1k + 2k)
const int TANK_TRIG       = 23;  // HC-SR04 #2 tangki air (Trig)
const int TANK_ECHO       = 32;  // HC-SR04 #2 tangki air (Echo lewat pembagi 1k + 2k)
const int SERVO_PIN       = 27;  // Servo MG996R 360° putar terus

const int PUMP_PIN        = 16;  // Modul relay 5V pompa air (IN)
const int WATER_LOW_PIN   = 33;  // Float switch bawah (INPUT_PULLUP ke GND)
const int WATER_HIGH_PIN  = 34;  // Float switch atas (input-only + pull-up luar 10k ke 3V3)

const int HX711_DOUT_PIN  = 18;  // HX711 DT (jika ENABLE_LOADCELL == 1)
const int HX711_SCK_PIN   = 19;  // HX711 SCK

const int BUTTON_PIN      = 17;  // Tombol manual (INPUT_PULLUP ke GND)
const int LED_STATUS_PIN  = 13;  // LED status (lewat resistor 220 ohm ke GND)

// ===================== KALIBRASI & BATAS AMAN =====================
const int HOPPER_KOSONG_MM = 250;
const int HOPPER_PENUH_MM  = 50;
const int TANK_EMPTY_MM    = 150;
const int TANK_FULL_MM     = 30;

// Kalibrasi Servo MG996R 360° putar terus (mikrodetik)
const int SERVO_STOP_US    = 1500; // Berhenti (sesuaikan 1480-1520 jika masih merayap pelan)
const int SERVO_RUN_US     = 1700; // Berputar (ganti ke 1300 jika ingin putar arah sebaliknya)
// Cadangan jika SERVO_CONTINUOUS == 0 (servo 180° biasa)
const int SERVO_CLOSE_ANGLE = 0;
const int SERVO_OPEN_ANGLE  = 90;

// Orientasi Float Switch (ubah ke false jika kondisi pelampung terbalik saat dites)
const bool FLOAT_LOW_ACTIVE_LOW  = true; // true: LOW (saklar tutup ke GND) = air rendah
const bool FLOAT_HIGH_ACTIVE_LOW = true; // true: LOW (saklar tutup ke GND) = air penuh

const int MIN_PORT_G       = 5;
const int MAX_PORT_G       = 100;
const int MANUAL_FEED_G    = 20;     // Porsi default saat tombol manual GPIO 17 ditekan singkat
const int SAFE_BOWL_G      = 150;    // Batas aman pakan mangkuk (sesuai SAFE_G di aplikasi)
const unsigned long MS_PER_GRAM     = 100;   // Kalibrasi durasi putar servo per gram
const unsigned long MAX_FEED_MS     = 10000; // Maksimal servo berputar 10 detik
const unsigned long MAX_PUMP_MS     = 15000; // Maksimal pompa menyala 15 detik (anti banjir)
const unsigned long DEFAULT_PUMP_MS = 4000;  // Durasi isi air saat sensor air dimatikan

#if ENABLE_LOADCELL
const float HX711_CALIBRATION = 420.0f;      // Sesuaikan hasil kalibrasi load cell Anda
#endif

// ===================== STRUKTUR JADWAL OFFLINE =====================
const int MAX_SCHED = 8;

struct ScheduleItem {
  char timeStr[6];   // "HH:MM"
  uint8_t hour;
  uint8_t minute;
  uint8_t grams;
  bool enabled;
  char rep[16];      // "Harian" | "Hari kerja" | "Akhir pekan"
  int lastRunYmd;    // YYYYMMDD agar hanya berjalan 1x per hari
};

ScheduleItem schedules[MAX_SCHED];
int scheduleCount = 0;

// ===================== OBJEK & STATE GLOBAL =====================
WebServer server(80);
Servo servo;
RTC_DS3231 rtc;
Preferences prefs;

bool rtcOk = false;

bool feeding = false;
unsigned long feedStartMs = 0;
unsigned long feedDurationMs = 0;

bool pumping = false;
unsigned long pumpStartMs = 0;
unsigned long pumpDurationMs = 0;

unsigned long lastSchedCheckMs = 0;
unsigned long lastWifiCheckMs = 0;
unsigned long lastLedToggleMs = 0;
bool ledState = false;

// State tombol manual (debounce + deteksi tekan lama 5 detik untuk reset Wi-Fi)
bool btnWasPressed = false;
unsigned long btnPressStartMs = 0;
bool btnLongTriggered = false;

// ===================== UTILITAS CORS & AUTH =====================
void sendCorsHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type, X-Token");
}

void sendJson(int code, const JsonDocument& doc) {
  sendCorsHeaders();
  String out;
  serializeJson(doc, out);
  server.send(code, "application/json", out);
}

void sendJsonError(int code, const char* msg) {
  JsonDocument doc;
  doc["ok"] = false;
  doc["error"] = msg;
  sendJson(code, doc);
}

void handleOptions() {
  sendCorsHeaders();
  server.send(204);
}

bool checkAuth() {
  if (server.header("X-Token") != API_TOKEN) {
    sendJsonError(401, "unauthorized");
    return false;
  }
  return true;
}

// ===================== AKTUATOR SERVO & POMPA =====================
void servoStartFeed() {
#if SERVO_CONTINUOUS
  servo.writeMicroseconds(SERVO_RUN_US);
#else
  servo.write(SERVO_OPEN_ANGLE);
#endif
}

void servoStopFeed() {
#if SERVO_CONTINUOUS
  servo.writeMicroseconds(SERVO_STOP_US);
#else
  servo.write(SERVO_CLOSE_ANGLE);
#endif
}

void setPumpOutput(bool on) {
#if ENABLE_PUMP_RELAY
  if (PUMP_ACTIVE_LOW) {
    digitalWrite(PUMP_PIN, on ? LOW : HIGH);
  } else {
    digitalWrite(PUMP_PIN, on ? HIGH : LOW);
  }
#else
  (void)on;
#endif
}

// ===================== PEMBACAAN SENSOR =====================
int bacaJarakSekaliMm(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  unsigned long durasi = pulseIn(echo, HIGH, 25000);
  if (durasi == 0) return -1;
  return (int)(durasi * 0.343f / 2.0f);
}

// Median 3 sampel agar pembacaan ultrasonik stabil tanpa lonjakan noise
int bacaJarakMm(int trig, int echo) {
  int v[3];
  int valid = 0;
  for (int i = 0; i < 3; i++) {
    int d = bacaJarakSekaliMm(trig, echo);
    if (d > 0) v[valid++] = d;
    delay(15);
  }
  if (valid == 0) return -1;
  if (valid == 1) return v[0];
  if (valid == 2) return (v[0] + v[1]) / 2;
  if (v[0] > v[1]) { int t = v[0]; v[0] = v[1]; v[1] = t; }
  if (v[1] > v[2]) { int t = v[1]; v[1] = v[2]; v[2] = t; }
  if (v[0] > v[1]) { int t = v[0]; v[0] = v[1]; v[1] = t; }
  return v[1];
}

int hopperPersen() {
  int mm = bacaJarakMm(HOPPER_TRIG, HOPPER_ECHO);
  if (mm < 0) return -1;
  int pct = map(mm, HOPPER_KOSONG_MM, HOPPER_PENUH_MM, 0, 100);
  return constrain(pct, 0, 100);
}

int bacaBeratMangkukG() {
#if ENABLE_LOADCELL
  if (scale.is_ready()) {
    float g = scale.get_units(3);
    return g < 0 ? 0 : (int)round(g);
  }
#endif
  return 0;
}

bool bacaAirRendah() {
#if ENABLE_WATER_SENSORS
  int val = digitalRead(WATER_LOW_PIN);
  return FLOAT_LOW_ACTIVE_LOW ? (val == LOW) : (val == HIGH);
#else
  return false;
#endif
}

bool bacaAirPenuh() {
#if ENABLE_WATER_SENSORS
  int val = digitalRead(WATER_HIGH_PIN);
  return FLOAT_HIGH_ACTIVE_LOW ? (val == LOW) : (val == HIGH);
#else
  return false;
#endif
}

// ===================== WAKTU RTC & NTP =====================
String jamRtc() {
  if (!rtcOk) return "";
  DateTime n = rtc.now();
  char buf[20];
  snprintf(buf, sizeof(buf), "%04d-%02d-%02d %02d:%02d:%02d",
           n.year(), n.month(), n.day(), n.hour(), n.minute(), n.second());
  return String(buf);
}

void syncRtcFromNtp() {
  if (!rtcOk || WiFi.status() != WL_CONNECTED) return;
  configTime(GMT_OFFSET_SEC, DAYLIGHT_OFFSET_SEC, "pool.ntp.org", "time.google.com");
  struct tm tmNow;
  if (getLocalTime(&tmNow, 4000)) {
    rtc.adjust(DateTime(
      tmNow.tm_year + 1900,
      tmNow.tm_mon + 1,
      tmNow.tm_mday,
      tmNow.tm_hour,
      tmNow.tm_min,
      tmNow.tm_sec
    ));
    Serial.println("[RTC] Jam berhasil disinkronkan dari NTP.");
  } else {
    Serial.println("[RTC] Gagal ambil waktu NTP, memakai jam RTC yang ada.");
  }
}

// ===================== PERSISTENSI JADWAL (NVS) =====================
void saveSchedulesToNvs() {
  JsonDocument doc;
  JsonArray arr = doc.to<JsonArray>();
  for (int i = 0; i < scheduleCount; i++) {
    JsonObject o = arr.add<JsonObject>();
    o["t"] = schedules[i].timeStr;
    o["g"] = schedules[i].grams;
    o["on"] = schedules[i].enabled;
    o["rep"] = schedules[i].rep;
  }
  String raw;
  serializeJson(doc, raw);
  prefs.begin("petfeeder", false);
  prefs.putString("sched", raw);
  prefs.end();
}

bool parseScheduleArray(JsonArrayConst arr) {
  int count = 0;
  for (JsonObjectConst o : arr) {
    if (count >= MAX_SCHED) break;
    const char* tStr = o["t"] | "";
    int hh = -1, mm = -1;
    if (sscanf(tStr, "%d:%d", &hh, &mm) != 2 || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      continue;
    }
    int g = constrain((int)(o["g"] | 20), MIN_PORT_G, MAX_PORT_G);
    bool on = o["on"] | true;
    const char* rep = o["rep"] | "Harian";

    ScheduleItem& item = schedules[count++];
    snprintf(item.timeStr, sizeof(item.timeStr), "%02d:%02d", hh, mm);
    item.hour = (uint8_t)hh;
    item.minute = (uint8_t)mm;
    item.grams = (uint8_t)g;
    item.enabled = on;
    strlcpy(item.rep, rep, sizeof(item.rep));
    item.lastRunYmd = 0;
  }
  scheduleCount = count;
  return true;
}

void loadSchedulesFromNvs() {
  prefs.begin("petfeeder", true);
  String raw = prefs.getString("sched", "[]");
  prefs.end();

  JsonDocument doc;
  if (!deserializeJson(doc, raw) && doc.is<JsonArray>()) {
    parseScheduleArray(doc.as<JsonArrayConst>());
    Serial.printf("[NVS] Memuat %d jadwal tersimpan.\n", scheduleCount);
  }
}

// ===================== LOGIKA EKSEKUSI PAKAN, POMPA, TOMBOL & LED =====================
bool mulaiBeriPakan(int grams, unsigned long& outOpenMs, String& errOut) {
  if (feeding) {
    errOut = "busy";
    return false;
  }
  if (grams < MIN_PORT_G || grams > MAX_PORT_G) {
    errOut = "grams harus 5-100";
    return false;
  }
  int bowlG = bacaBeratMangkukG();
  if (bowlG >= SAFE_BOWL_G) {
    errOut = "Sisa mangkuk >= 150 g (batas aman)";
    return false;
  }

  unsigned long openMs = (unsigned long)grams * MS_PER_GRAM;
  if (openMs > MAX_FEED_MS) openMs = MAX_FEED_MS;

  servoStartFeed();
  feeding = true;
  feedStartMs = millis();
  feedDurationMs = openMs;
  outOpenMs = openMs;
  Serial.printf("[FEED] Mulai %d g, servo berputar %lu ms\n", grams, openMs);
  return true;
}

void handleFeedingLoop() {
  if (feeding && (millis() - feedStartMs >= feedDurationMs)) {
    servoStopFeed();
    feeding = false;
    Serial.println("[FEED] Selesai, servo berhenti.");
  }
}

void handlePumpingLoop() {
  if (!pumping) return;
  bool reachedTop = bacaAirPenuh();
  bool timedOut = (millis() - pumpStartMs >= pumpDurationMs);
  if (reachedTop || timedOut) {
    setPumpOutput(false);
    pumping = false;
    Serial.printf("[PUMP] Berhenti (%s).\n", reachedTop ? "mangkuk penuh" : "durasi selesai");
  }
}

void handleButtonLoop() {
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);
  unsigned long now = millis();

  if (pressed && !btnWasPressed) {
    btnWasPressed = true;
    btnPressStartMs = now;
    btnLongTriggered = false;
  } else if (pressed && btnWasPressed) {
    // Tahan tombol manual selama 5 detik -> reset Wi-Fi & buka portal setup
    if (!btnLongTriggered && (now - btnPressStartMs >= 5000)) {
      btnLongTriggered = true;
      Serial.println("[BTN] Tahan 5 dtk -> Reset kredensial Wi-Fi & restart...");
      WiFiManager wm;
      wm.resetSettings();
      delay(300);
      ESP.restart();
    }
  } else if (!pressed && btnWasPressed) {
    unsigned long held = now - btnPressStartMs;
    btnWasPressed = false;
    // Tekan singkat (50 ms - 2000 ms) -> beri pakan manual 20 g
    if (!btnLongTriggered && held >= 50 && held < 2000) {
      unsigned long openMs = 0;
      String err;
      if (mulaiBeriPakan(MANUAL_FEED_G, openMs, err)) {
        Serial.printf("[BTN] Tombol manual ditekan -> beri pakan %d g\n", MANUAL_FEED_G);
      } else {
        Serial.printf("[BTN] Gagal beri pakan manual: %s\n", err.c_str());
      }
    }
  }
}

void handleLedLoop() {
  unsigned long now = millis();
  if (feeding || pumping) {
    // Kedip cepat (150 ms) saat servo atau pompa aktif
    if (now - lastLedToggleMs >= 150) {
      lastLedToggleMs = now;
      ledState = !ledState;
      digitalWrite(LED_STATUS_PIN, ledState ? HIGH : LOW);
    }
  } else if (WiFi.status() == WL_CONNECTED) {
    // Nyala solid saat online & standby
    if (!ledState) {
      ledState = true;
      digitalWrite(LED_STATUS_PIN, HIGH);
    }
  } else {
    // Kedip lambat (1500 ms) saat mode offline RTC
    if (now - lastLedToggleMs >= 1500) {
      lastLedToggleMs = now;
      ledState = !ledState;
      digitalWrite(LED_STATUS_PIN, ledState ? HIGH : LOW);
    }
  }
}

// Cek kecocokan hari pengulangan: "Harian" | "Hari kerja" | "Akhir pekan"
bool matchRepeatDay(const char* rep, uint8_t dow) {
  if (strcmp(rep, "Hari kerja") == 0) return (dow >= 1 && dow <= 5);
  if (strcmp(rep, "Akhir pekan") == 0) return (dow == 0 || dow == 6);
  return true; // default "Harian"
}

void handleOfflineSchedulesLoop() {
  if (!rtcOk || feeding || scheduleCount == 0) return;
  if (millis() - lastSchedCheckMs < 1000) return;
  lastSchedCheckMs = millis();

  DateTime n = rtc.now();
  int todayYmd = n.year() * 10000 + n.month() * 100 + n.day();
  int nowMins = n.hour() * 60 + n.minute();
  uint8_t dow = n.dayOfTheWeek();

  for (int i = 0; i < scheduleCount; i++) {
    ScheduleItem& s = schedules[i];
    if (!s.enabled || s.lastRunYmd == todayYmd) continue;
    if (!matchRepeatDay(s.rep, dow)) continue;

    int schedMins = s.hour * 60 + s.minute;
    if (nowMins >= schedMins && (nowMins - schedMins) <= 5) {
      int hop = hopperPersen();
      if (hop == 0) {
        Serial.printf("[SCHED] %s dilewati: stok hopper kosong.\n", s.timeStr);
        s.lastRunYmd = todayYmd;
        continue;
      }
      unsigned long openMs = 0;
      String err;
      if (mulaiBeriPakan(s.grams, openMs, err)) {
        s.lastRunYmd = todayYmd;
        Serial.printf("[SCHED] Menjalankan jadwal %s (%d g, %s)\n", s.timeStr, s.grams, s.rep);
        break;
      } else {
        Serial.printf("[SCHED] %s ditunda: %s\n", s.timeStr, err.c_str());
        s.lastRunYmd = todayYmd;
      }
    }
  }
}

// ===================== HTTP ROUTE HANDLERS =====================
void handleRoot() {
  sendCorsHeaders();
  String s = "Smart Pet Feeder ESP32 aktif\n";
  s += "IP: " + WiFi.localIP().toString() + "\n";
  s += "RSSI: " + String(WiFi.RSSI()) + " dBm\n";
  s += "RTC: " + (rtcOk ? jamRtc() : String("tidak terdeteksi")) + "\n";
  s += "Jadwal tersimpan: " + String(scheduleCount) + "/" + String(MAX_SCHED) + "\n";
  s += "Uptime: " + String(millis() / 1000) + " detik\n";
  server.send(200, "text/plain", s);
}

void handleNotFound() {
  if (server.method() == HTTP_OPTIONS) {
    handleOptions();
    return;
  }
  sendJsonError(404, "Endpoint tidak ditemukan");
}

// GET /api/status -> format 100% sesuai src/device.js & services/esp32Api.js
void handleStatus() {
  if (!checkAuth()) return;

  JsonDocument doc;
  int pct = hopperPersen();
  delay(40);
  int jarakTangki = bacaJarakMm(TANK_TRIG, TANK_ECHO);
  bool tankKosong = (jarakTangki < 0 || jarakTangki >= TANK_EMPTY_MM);
  int bowlG = bacaBeratMangkukG();
  bool wLow = bacaAirRendah();
  bool wFull = bacaAirPenuh();

  doc["bowl_weight_g"]   = bowlG;
  doc["hopper_pct"]      = pct;
  doc["water_low"]       = wLow;
  doc["water_full"]      = wFull;
  doc["tank_empty"]      = tankKosong;
  doc["tank_mm"]         = jarakTangki;
  doc["feeding"]         = feeding;
  doc["pumping"]         = pumping;
  doc["schedules_count"] = scheduleCount;
  doc["rssi"]            = WiFi.RSSI();
  doc["time"]            = jamRtc();

  JsonArray alerts = doc["alerts"].to<JsonArray>();
  if (pct < 0) alerts.add("hopper_sensor_error");
  else if (pct <= 15) alerts.add("hopper_low");
  if (tankKosong) alerts.add("tank_empty");
  if (bowlG >= SAFE_BOWL_G) alerts.add("bowl_full");
  if (!rtcOk) alerts.add("rtc_error");

  sendJson(200, doc);
}

// POST /api/feed -> { "grams": 20 } => { "ok": true, "grams": 20, "open_ms": 2000 }
void handleFeed() {
  if (!checkAuth()) return;

  JsonDocument req;
  DeserializationError err = deserializeJson(req, server.arg("plain"));
  int grams = err ? 0 : (req["grams"] | 0);

  unsigned long openMs = 0;
  String errMsg;
  if (!mulaiBeriPakan(grams, openMs, errMsg)) {
    int statusCode = (errMsg == "busy") ? 409 : 400;
    sendJsonError(statusCode, errMsg.c_str());
    return;
  }

  JsonDocument res;
  res["ok"] = true;
  res["grams"] = grams;
  res["open_ms"] = openMs;
  sendJson(200, res);
}

// POST /api/pump -> { "action": "fill" } => { "ok": true, "seconds": 4, "water_pct": 80 }
void handlePump() {
  if (!checkAuth()) return;
  if (pumping) {
    sendJsonError(409, "Pompa sedang berjalan");
    return;
  }

  int jarakTangki = bacaJarakMm(TANK_TRIG, TANK_ECHO);
  bool tankKosong = (jarakTangki < 0 || jarakTangki >= TANK_EMPTY_MM);
  if (tankKosong) {
    sendJsonError(409, "Tangki air kosong — pompa dibatalkan (anti dry-run)");
    return;
  }
  if (bacaAirPenuh()) {
    sendJsonError(409, "Mangkuk air sudah penuh");
    return;
  }

  unsigned long durMs = ENABLE_WATER_SENSORS ? MAX_PUMP_MS : DEFAULT_PUMP_MS;
  setPumpOutput(true);
  pumping = true;
  pumpStartMs = millis();
  pumpDurationMs = durMs;
  Serial.printf("[PUMP] Mulai mengisi air (maks %lu ms)\n", durMs);

  JsonDocument res;
  res["ok"] = true;
  res["seconds"] = (int)(durMs / 1000);
  res["water_pct"] = 80;
  sendJson(200, res);
}

// GET /api/schedule -> melihat jadwal tersimpan di ESP32
void handleGetSchedule() {
  if (!checkAuth()) return;

  JsonDocument doc;
  doc["ok"] = true;
  JsonArray arr = doc["schedules"].to<JsonArray>();
  for (int i = 0; i < scheduleCount; i++) {
    JsonObject o = arr.add<JsonObject>();
    o["t"] = schedules[i].timeStr;
    o["g"] = schedules[i].grams;
    o["on"] = schedules[i].enabled;
    o["rep"] = schedules[i].rep;
  }
  sendJson(200, doc);
}

// POST /api/schedule -> { "schedules": [{ "t": "07:00", "g": 50, "on": true, "rep": "Harian" }] }
void handlePostSchedule() {
  if (!checkAuth()) return;

  JsonDocument req;
  DeserializationError err = deserializeJson(req, server.arg("plain"));
  if (err || !req["schedules"].is<JsonArray>()) {
    sendJsonError(400, "Format schedules tidak valid");
    return;
  }

  parseScheduleArray(req["schedules"].as<JsonArrayConst>());
  saveSchedulesToNvs();
  Serial.printf("[SCHED] Disinkronkan dari aplikasi: %d jadwal.\n", scheduleCount);

  JsonDocument res;
  res["ok"] = true;
  res["count"] = scheduleCount;
  sendJson(200, res);
}

// ===================== SETUP & LOOP =====================
void setup() {
  Serial.begin(115200);
  delay(200);

  // Inisialisasi LED Status & Tombol Manual
  pinMode(LED_STATUS_PIN, OUTPUT);
  digitalWrite(LED_STATUS_PIN, LOW);
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  // Inisialisasi Servo (langsung berhenti di 1500 us untuk servo 360°)
  servo.setPeriodHertz(50);
  servo.attach(SERVO_PIN, 500, 2400);
  servoStopFeed();

  // Inisialisasi Pompa (posisi mati)
#if ENABLE_PUMP_RELAY
  pinMode(PUMP_PIN, OUTPUT);
  setPumpOutput(false);
#endif

  // Inisialisasi Sensor Ultrasonik & Float Switch
  pinMode(HOPPER_TRIG, OUTPUT);
  pinMode(HOPPER_ECHO, INPUT);
  pinMode(TANK_TRIG, OUTPUT);
  pinMode(TANK_ECHO, INPUT);
#if ENABLE_WATER_SENSORS
  pinMode(WATER_LOW_PIN, INPUT_PULLUP); // GPIO 33 pakai pull-up internal
  pinMode(WATER_HIGH_PIN, INPUT);       // GPIO 34 pakai pull-up eksternal 10k ke 3V3
#endif

  // Inisialisasi Load Cell HX711 (opsional)
#if ENABLE_LOADCELL
  scale.begin(HX711_DOUT_PIN, HX711_SCK_PIN);
  scale.set_scale(HX711_CALIBRATION);
  scale.tare();
#endif

  // Inisialisasi RTC DS3231 & muat jadwal offline dari NVS
  Wire.begin(21, 22);
  rtcOk = rtc.begin();
  Serial.printf("[RTC] Status: %s\n", rtcOk ? jamRtc().c_str() : "tidak terdeteksi");
  loadSchedulesFromNvs();

  // Koneksi Wi-Fi via WiFiManager (timeout konek 15 dtk, portal 180 dtk)
  WiFiManager wm;
  wm.setConnectTimeout(15);
  wm.setConfigPortalTimeout(180);
  if (!wm.autoConnect("SmartPetCare-Setup", "12345678")) {
    Serial.println("[WIFI] Belum terhubung, perangkat lanjut berjalan dalam mode offline RTC.");
  } else {
    Serial.print("[WIFI] Terhubung. IP: ");
    Serial.println(WiFi.localIP());
    if (rtcOk && (rtc.lostPower() || rtc.now().year() < 2024)) {
      syncRtcFromNtp();
    }
    if (MDNS.begin("petfeeder")) {
      MDNS.addService("http", "tcp", 80);
      Serial.println("[MDNS] http://petfeeder.local aktif");
    }
  }

  // Kumpulkan header X-Token agar terbaca oleh WebServer
  const char* headerKeys[] = {"X-Token"};
  server.collectHeaders(headerKeys, 1);

  server.on("/", HTTP_GET, handleRoot);
  server.on("/api/status", HTTP_GET, handleStatus);
  server.on("/api/feed", HTTP_POST, handleFeed);
  server.on("/api/pump", HTTP_POST, handlePump);
  server.on("/api/schedule", HTTP_GET, handleGetSchedule);
  server.on("/api/schedule", HTTP_POST, handlePostSchedule);

  server.on("/api/status", HTTP_OPTIONS, handleOptions);
  server.on("/api/feed", HTTP_OPTIONS, handleOptions);
  server.on("/api/pump", HTTP_OPTIONS, handleOptions);
  server.on("/api/schedule", HTTP_OPTIONS, handleOptions);

  server.onNotFound(handleNotFound);
  server.begin();
  Serial.println("[HTTP] Server siap menerima perintah dari aplikasi.");
}

void loop() {
  server.handleClient();
  handleFeedingLoop();
  handlePumpingLoop();
  handleButtonLoop();
  handleLedLoop();
  handleOfflineSchedulesLoop();

  // Reconnect Wi-Fi ringan tiap 30 detik jika terputus (tanpa memblokir jadwal offline)
  if (WiFi.status() != WL_CONNECTED && (millis() - lastWifiCheckMs >= 30000)) {
    lastWifiCheckMs = millis();
    WiFi.reconnect();
  }
}
