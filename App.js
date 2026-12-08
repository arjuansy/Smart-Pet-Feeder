import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  DEFAULT_ESP32_IP,
  getFeederStatus,
  sendFeedCommand,
} from "./services/esp32Api";

export default function App() {
  const [ipAddress, setIpAddress] = useState(DEFAULT_ESP32_IP);
  const [activeIp, setActiveIp] = useState(DEFAULT_ESP32_IP);
  const [sensorData, setSensorData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isFeedingReq, setIsFeedingReq] = useState(false);

  const loadSensorData = useCallback(async () => {
    try {
      const data = await getFeederStatus(activeIp);
      setSensorData(data);
      setConnected(true);
      setErrorMsg("");
    } catch (err) {
      setConnected(false);
      setErrorMsg(
        err.name === "AbortError"
          ? "Timeout: ESP32 tidak merespons. Cek IP & jaringan Wi-Fi."
          : `Gagal terhubung ke ${activeIp} (${err.message})`
      );
    }
  }, [activeIp]);

  // Polling data sensor setiap 3 detik
  useEffect(() => {
    loadSensorData();
    const interval = setInterval(loadSensorData, 3000);
    return () => clearInterval(interval);
  }, [loadSensorData]);

  const handleApplyIp = () => {
    if (!ipAddress.trim()) {
      Alert.alert("IP Kosong", "Masukkan alamat IP lokal ESP32 terlebih dahulu.");
      return;
    }
    setActiveIp(ipAddress.trim());
  };

  const handleFeed = async (grams) => {
    setIsFeedingReq(true);
    try {
      const res = await sendFeedCommand(activeIp, grams);
      Alert.alert(
        "Berhasil",
        `Servo membuka selama ${res.open_ms} ms untuk ${res.grams} gram.`
      );
      loadSensorData();
    } catch (err) {
      Alert.alert("Gagal Memberi Pakan", err.message);
    } finally {
      setIsFeedingReq(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Smart Pet Feeder</Text>

        {/* Pengaturan Koneksi IP ESP32 */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Koneksi Wi-Fi ESP32</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: connected ? "#dcfce7" : "#fee2e2" },
              ]}
            >
              <Text
                style={{
                  color: connected ? "#166534" : "#991b1b",
                  fontWeight: "700",
                  fontSize: 12,
                }}
              >
                {connected ? "TERHUBUNG" : "TERPUTUS"}
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Alamat IP Lokal ESP32:</Text>
          <View style={styles.ipRow}>
            <TextInput
              style={styles.input}
              value={ipAddress}
              onChangeText={setIpAddress}
              placeholder="Contoh: 192.168.1.15"
              keyboardType="numeric"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.connectBtn} onPress={handleApplyIp}>
              <Text style={styles.connectBtnText}>Sambungkan</Text>
            </TouchableOpacity>
          </View>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {connected && sensorData ? (
            <Text style={styles.metaText}>
              Sinyal Wi-Fi: {sensorData.rssi} dBm | Waktu RTC:{" "}
              {sensorData.time || "RTC tidak terbaca"}
            </Text>
          ) : null}
        </View>

        {/* Data Sensor Realtime */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pembacaan Sensor</Text>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Sisa Pakan (Hopper)</Text>
            <Text style={styles.statValue}>
              {sensorData
                ? sensorData.hopper_pct < 0
                  ? "Sensor Error"
                  : `${sensorData.hopper_pct}%`
                : "-"}
            </Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Tangki Air</Text>
            <Text style={styles.statValue}>
              {sensorData
                ? `${sensorData.tank_empty ? "Kosong" : "Tersedia"} (${
                    sensorData.tank_mm
                  } mm)`
                : "-"}
            </Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Berat Mangkuk</Text>
            <Text style={styles.statValue}>
              {sensorData ? `${sensorData.bowl_weight_g} g` : "-"}
            </Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Status Servo</Text>
            <Text style={styles.statValue}>
              {sensorData
                ? sensorData.feeding
                  ? "Sedang Memberi Pakan..."
                  : "Standby (Tertutup)"
                : "-"}
            </Text>
          </View>

          {sensorData?.alerts?.length > 0 ? (
            <View style={styles.alertBox}>
              <Text style={styles.alertTitle}>Peringatan Sensor:</Text>
              <Text style={styles.alertText}>
                {sensorData.alerts.join(", ")}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Kontrol Servo Pakan */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Beri Pakan Manual</Text>
          <Text style={styles.metaText}>
            Rentang valid sesuai firmware: 5 – 100 gram
          </Text>

          {isFeedingReq ? (
            <ActivityIndicator size="small" color="#2563eb" style={{ marginTop: 12 }} />
          ) : (
            <View style={styles.feedBtnRow}>
              {[10, 25, 50].map((gram) => (
                <TouchableOpacity
                  key={gram}
                  style={[
                    styles.feedBtn,
                    (!connected || sensorData?.feeding) && styles.feedBtnDisabled,
                  ]}
                  disabled={!connected || sensorData?.feeding}
                  onPress={() => handleFeed(gram)}
                >
                  <Text style={styles.feedBtnText}>{gram}g</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f1f5f9" },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 22, fontWeight: "700", color: "#0f172a", marginTop: 8 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1e293b", marginBottom: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  label: { fontSize: 13, color: "#475569", marginBottom: 6 },
  ipRow: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#f8fafc",
  },
  connectBtn: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 14,
    justifyContent: "center",
    borderRadius: 8,
  },
  connectBtnText: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  errorText: { color: "#dc2626", fontSize: 12, marginTop: 8 },
  metaText: { color: "#64748b", fontSize: 12, marginTop: 8 },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  statLabel: { fontSize: 14, color: "#475569" },
  statValue: { fontSize: 14, fontWeight: "600", color: "#0f172a" },
  alertBox: {
    marginTop: 10,
    backgroundColor: "#fef3c7",
    padding: 10,
    borderRadius: 8,
  },
  alertTitle: { fontSize: 12, fontWeight: "700", color: "#92400e" },
  alertText: { fontSize: 12, color: "#92400e", marginTop: 2 },
  feedBtnRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  feedBtn: {
    flex: 1,
    backgroundColor: "#16a34a",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  feedBtnDisabled: { backgroundColor: "#94a3b8" },
  feedBtnText: { color: "#ffffff", fontWeight: "700", fontSize: 15 },
});