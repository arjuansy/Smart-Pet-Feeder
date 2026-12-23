// Panel Pengaturan terpusat memakai token theme.js:
// validasi inline IP & token ESP32, tabular-nums pada jam RTC, dan grid spasi 4/8pt.
import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH } from '../theme';
import { Sheet, D, Chips, Label } from './ui';
import GameButton from './GameButton';
import { Icon } from './Icons';
import { useApp, useClock } from '../store';
import { SAFE_G, MAX_SCHED } from '../data';
import { hms } from '../logic';

const DAY_MODES = [
  ['day', 'Siang'],
  ['night', 'Malam'],
  ['auto', 'Otomatis'],
];

const WEATHERS = [
  ['clear', 'Cerah'],
  ['cloudy', 'Berawan'],
  ['rain', 'Hujan'],
  ['sunset', 'Senja'],
  ['snow', 'Salju'],
];

const DEVICE_SPECS = [
  ['Pengendali utama', 'ESP32 (Wi-Fi lokal)'],
  ['Timbangan mangkuk', `Load cell + HX711 (5–100 g · batas aman ${SAFE_G} g)`],
  ['Sensor stok pakan', 'VL53L0X (pengukur jarak hopper)'],
  ['Pompa & sensor air', 'Pompa DC 5 V · XKC-Y25-V non-kontak (maks. 15 dtk)'],
  ['Jam jadwal offline', `RTC DS3231 (maks. ${MAX_SCHED} jadwal per hewan)`],
];

const isValidIPv4 = val => {
  const parts = String(val || '').trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every(p => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
};

const Row = ({ label, value, onChange }) => (
  <View style={ss.switchRow}>
    <D style={ss.switchLbl}>{label}</D>
    <Switch
      value={value}
      onValueChange={onChange}
      accessibilityLabel={label}
      trackColor={{ false: COLORS.switchTrackOff, true: COLORS.sage }}
      thumbColor={value ? COLORS.greenText : COLORS.cream}
    />
  </View>
);

function SimClockRow() {
  const d = useClock(1000);
  return (
    <View style={ss.clockRow}>
      <Icon name="clock" size={15} color={COLORS.orangeText} />
      <D style={ss.clockTxt}>Jam perangkat (RTC): {hms(d)}</D>
    </View>
  );
}

export default function SimSheet({ visible, onClose }) {
  const A = useApp();
  const { S } = A;

  const env = S.envCfg || { mode: 'day', weather: 'clear' };
  const audio = S.audioCfg || { bgm: true, sfx: true };
  const [mode, setMode] = useState(S.deviceCfg?.mode || 'sim');
  const [ip, setIp] = useState(S.deviceCfg?.ip || '192.168.1.15');
  const [token, setToken] = useState(S.deviceCfg?.token || 'rahasia123');
  const [ipErr, setIpErr] = useState('');
  const [tokenErr, setTokenErr] = useState('');
  const [testing, setTesting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (visible) {
      setMode(S.deviceCfg?.mode || 'sim');
      setIp(S.deviceCfg?.ip || '192.168.1.15');
      setToken(S.deviceCfg?.token || 'rahasia123');
      setIpErr('');
      setTokenErr('');
      setConfirmReset(false);
    }
  }, [visible, S.deviceCfg]);

  if (!visible) return null;

  const onSaveAndTest = async () => {
    const cleanIp = ip.trim();
    const cleanToken = token.trim();

    if (mode === 'esp32') {
      let hasErr = false;
      if (!isValidIPv4(cleanIp)) {
        setIpErr('Format IP tidak valid. Contoh: 192.168.1.15');
        hasErr = true;
      } else {
        setIpErr('');
      }
      if (!cleanToken) {
        setTokenErr('API Token tidak boleh kosong.');
        hasErr = true;
      } else {
        setTokenErr('');
      }
      if (hasErr) return;
    }

    const cfg = { mode, ip: cleanIp || '192.168.1.15', token: cleanToken || 'rahasia123' };
    A.saveDeviceConfig(cfg);
    if (mode === 'esp32') {
      setTesting(true);
      await A.refreshDevice(cfg, false);
      setTesting(false);
    } else {
      A.toast('Mode Simulasi aktif.');
    }
  };

  const onConfirmReset = () => {
    A.resetAll();
    setConfirmReset(false);
    A.toast('Data contoh berhasil direset ke kondisi awal.');
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={ss.head}>
        <Icon name="sliders" size={18} color={COLORS.ink} />
        <D style={ss.title}>Pengaturan</D>
      </View>

      <View style={ss.sectionBox}>
        <D style={ss.secTitle}>Latar & Cuaca Aplikasi</D>
        <Label>Mode Waktu</Label>
        <Chips
          items={DAY_MODES}
          value={env.mode}
          onChange={m => A.setEnvConfig({ mode: m })}
        />
        <Label>Kondisi Cuaca</Label>
        <Chips
          items={WEATHERS}
          value={env.weather}
          onChange={w => A.setEnvConfig({ weather: w })}
        />
      </View>

      <View style={ss.sectionBox}>
        <D style={ss.secTitle}>Suara & Musik</D>
        <Row label="Musik latar (BGM)" value={audio.bgm !== false} onChange={v => A.setAudioConfig({ bgm: v })} />
        <Row label="Efek suara (SFX)" value={audio.sfx !== false} onChange={v => A.setAudioConfig({ sfx: v })} />
      </View>

      <Label>Sumber data perangkat</Label>
      <Chips
        items={[['sim', 'Mode Simulasi'], ['esp32', 'ESP32 Nyata']]}
        value={mode}
        onChange={m => { setMode(m); setIpErr(''); setTokenErr(''); A.saveDeviceConfig({ mode: m }); }}
      />

      {mode === 'esp32' ? (
        <View style={ss.sectionBox}>
          <D style={ss.secTitle}>Koneksi ESP32 Lokal</D>
          <Label>Alamat IP Lokal ESP32</Label>
          <TextInput
            value={ip}
            onChangeText={val => {
              setIp(val);
              if (ipErr && isValidIPv4(val)) setIpErr('');
            }}
            placeholder="192.168.1.15"
            placeholderTextColor={SEMANTIC.text.disabled}
            keyboardType="numeric"
            autoCapitalize="none"
            accessibilityLabel="Alamat IP Lokal ESP32"
            style={[ss.input, ipErr && ss.inputErr]}
          />
          {ipErr ? (
            <View accessibilityLiveRegion="polite" style={ss.errRow}>
              <Icon name="alert" size={13} color={SEMANTIC.text.danger} strokeWidth={2.5} />
              <Text style={ss.errTxt}>{ipErr}</Text>
            </View>
          ) : null}

          <Label>API Token (X-Token di firmware)</Label>
          <TextInput
            value={token}
            onChangeText={val => {
              setToken(val);
              if (tokenErr && val.trim()) setTokenErr('');
            }}
            placeholder="rahasia123"
            placeholderTextColor={SEMANTIC.text.disabled}
            autoCapitalize="none"
            secureTextEntry
            accessibilityLabel="API Token ESP32"
            style={[ss.input, tokenErr && ss.inputErr]}
          />
          {tokenErr ? (
            <View accessibilityLiveRegion="polite" style={ss.errRow}>
              <Icon name="alert" size={13} color={SEMANTIC.text.danger} strokeWidth={2.5} />
              <Text style={ss.errTxt}>{tokenErr}</Text>
            </View>
          ) : null}

          <GameButton
            variant="primary"
            tone="orange"
            icon="wifi"
            loading={testing}
            style={{ marginTop: SPACE.lg }}
            onPress={onSaveAndTest}
          >
            Simpan & Tes Koneksi ESP32
          </GameButton>
          {S.deviceCfg?.lastSync ? (
            <Text style={ss.metaTxt}>
              Sinkron terakhir: {S.deviceCfg.lastSync}
              {S.deviceCfg.rssi !== null ? ` · Sinyal ${S.deviceCfg.rssi} dBm` : ''}
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={ss.sectionBox}>
          <D style={ss.secTitle}>Kontrol Mode Demo / Simulasi</D>
          <Row label="Simulasi perangkat offline (Wi-Fi putus)" value={!S.online} onChange={v => A.setOnline(!v)} />
          <Row label="Simulasi tangki air kosong" value={S.tankEmpty} onChange={A.setTankEmpty} />
          <SimClockRow />
          <View style={{ gap: SPACE.md, marginTop: SPACE.md }}>
            <GameButton variant="secondary" tone="yellow" icon="chevron-right" onPress={A.jump}>
              Lompat ke jadwal berikutnya
            </GameButton>
            <GameButton variant="tertiary" icon="clock" iconColor={COLORS.purpleText} onPress={A.realTime}>
              Pakai jam asli
            </GameButton>

            {confirmReset ? (
              <View style={ss.resetConfirm}>
                <View style={ss.resetHead}>
                  <Icon name="alert" size={16} color={COLORS.redDark} strokeWidth={2.5} />
                  <Text style={ss.resetTitle}>Yakin reset data contoh?</Text>
                </View>
                <Text style={ss.resetDesc}>
                  Progres pakan, koin, misi, aksesori, dan riwayat simulasi akan kembali ke data awal.
                </Text>
                <View style={ss.resetRow}>
                  <GameButton variant="tertiary" style={{ flex: 1 }} onPress={() => setConfirmReset(false)}>
                    Batal
                  </GameButton>
                  <GameButton variant="secondary" tone="pink" icon="trash" style={{ flex: 1 }} onPress={onConfirmReset}>
                    Ya, Reset
                  </GameButton>
                </View>
              </View>
            ) : (
              <GameButton variant="secondary" tone="pink" icon="trash" onPress={() => setConfirmReset(true)}>
                Reset data contoh
              </GameButton>
            )}
          </View>
        </View>
      )}

      <View style={ss.sectionBox}>
        <D style={ss.secTitle}>Info Perangkat</D>
        {DEVICE_SPECS.map(([k, v]) => (
          <View key={k} style={ss.infoRow}>
            <Text style={ss.infoKey}>{k}</Text>
            <Text style={ss.infoVal}>{v}</Text>
          </View>
        ))}
      </View>

      <GameButton variant="tertiary" style={{ marginTop: SPACE.lg }} onPress={onClose}>
        Tutup
      </GameButton>
    </Sheet>
  );
}

const ss = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginBottom: SPACE.sm },
  title: { fontSize: TYPO.size.xl, fontWeight: TYPO.weight.title },
  sectionBox: {
    marginTop: SPACE.md,
    padding: SPACE.lg,
    borderRadius: RADII.lg,
    backgroundColor: SEMANTIC.surface.subtle,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    gap: SPACE.xs,
  },
  infoRow: {
    paddingTop: SPACE.sm,
    marginTop: SPACE.xs,
    borderTopWidth: BORDERS.card,
    borderTopColor: SEMANTIC.border.divider,
  },
  infoKey: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary },
  infoVal: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.primary, marginTop: SPACE.xs },
  secTitle: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.title, marginBottom: SPACE.xs },
  input: {
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.md,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    minHeight: TOUCH.min,
    fontSize: TYPO.size.base,
    fontWeight: TYPO.weight.label,
    color: SEMANTIC.text.primary,
  },
  inputErr: {
    borderColor: SEMANTIC.border.danger,
  },
  errRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    marginTop: SPACE.xs,
  },
  errTxt: {
    fontSize: TYPO.size.xs,
    fontWeight: TYPO.weight.label,
    color: SEMANTIC.text.danger,
  },
  metaTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary, marginTop: SPACE.sm, textAlign: 'center', ...TYPO.num },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: SPACE.xs },
  switchLbl: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, flex: 1, paddingRight: SPACE.md },
  clockRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.sm },
  clockTxt: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, ...TYPO.num },
  resetConfirm: {
    backgroundColor: SEMANTIC.surface.danger,
    borderRadius: RADII.lg,
    padding: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    gap: SPACE.sm,
  },
  resetHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  resetTitle: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.title, color: SEMANTIC.text.dangerStrong },
  resetDesc: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.primary, lineHeight: 18 },
  resetRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.xs },
});
