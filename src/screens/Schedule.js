import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useApp, useClock } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH } from '../theme';
import { Screen, T, D, Chip, Sheet, Stepper, Label, Chips, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import { TimeOfDayTag } from '../components/Decor';
import { MIN_PORT_G, MAX_PORT_G, MAX_SCHED } from '../data';
import { dayKey, hms, pad, REPS } from '../logic';

const SCHED_PASTELS = [
  { bg: COLORS.orangeSoft, ic: COLORS.orangeText },
  { bg: COLORS.blueSoft, ic: COLORS.blueText },
  { bg: COLORS.purpleSoft, ic: COLORS.purpleText },
  { bg: COLORS.yellowSoft, ic: COLORS.amberText },
];

const MINUTE_PRESETS = [0, 15, 30, 45];

function DeviceClockChip() {
  const d = useClock(1000);
  return (
    <View style={{ alignSelf: 'flex-start', marginTop: SPACE.md }}>
      <Chip icon="clock" tone="amber">Jam perangkat {hms(d)}</Chip>
    </View>
  );
}

// Pemilih angka waktu fleksibel: tombol +/- per 1 satuan dan bisa diketik langsung
function TimeStepper({ label, value, textValue, onChangeText, onBlur, onMinus, onPlus, hasError }) {
  return (
    <View style={[ss.timeBox, hasError && ss.timeBoxErr]}>
      <Pressable
        onPress={onMinus}
        accessibilityRole="button"
        accessibilityLabel={`Kurangi ${label} 1`}
        style={({ pressed }) => [ss.timeStepBtn, pressed && { opacity: 0.75 }]}
      >
        <Icon name="minus" size={16} color={COLORS.ink} strokeWidth={2.6} />
      </Pressable>
      <TextInput
        value={textValue}
        onChangeText={onChangeText}
        onBlur={onBlur}
        keyboardType="number-pad"
        maxLength={2}
        selectTextOnFocus
        accessibilityLabel={`${label} (ketik angka)`}
        style={ss.timeInput}
        placeholder={pad(value)}
        placeholderTextColor={SEMANTIC.text.disabled}
      />
      <Pressable
        onPress={onPlus}
        accessibilityRole="button"
        accessibilityLabel={`Tambah ${label} 1`}
        style={({ pressed }) => [ss.timeStepBtn, ss.timeStepBtnPlus, pressed && { opacity: 0.75 }]}
      >
        <Icon name="plus" size={16} color={COLORS.white} strokeWidth={2.6} />
      </Pressable>
    </View>
  );
}

function SchedSheet({ visible, onClose, defG, editing }) {
  const A = useApp();
  const [h, setH] = useState(21);
  const [m, setM] = useState(0);
  const [hText, setHText] = useState('21');
  const [mText, setMText] = useState('00');
  const [timeErr, setTimeErr] = useState('');
  const [g, setG] = useState(defG);
  const [rep, setRep] = useState('Harian');

  useEffect(() => {
    if (!visible) return;
    setTimeErr('');
    if (editing) {
      const [eh, em] = String(editing.item.t).split(':').map(Number);
      const nh = Number.isFinite(eh) ? eh : 21;
      const nm = Number.isFinite(em) ? em : 0;
      setH(nh);
      setM(nm);
      setHText(pad(nh));
      setMText(pad(nm));
      setG(Math.min(MAX_PORT_G, Math.max(MIN_PORT_G, editing.item.g || defG)));
      setRep(editing.item.rep || 'Harian');
    } else {
      setH(21);
      setM(0);
      setHText('21');
      setMText('00');
      setG(Math.min(MAX_PORT_G, Math.max(MIN_PORT_G, defG)));
      setRep('Harian');
    }
  }, [visible, editing, defG]);

  const applyHour = nextH => {
    const wrapped = ((nextH % 24) + 24) % 24;
    setH(wrapped);
    setHText(pad(wrapped));
    setTimeErr('');
  };

  const applyMinute = nextM => {
    const wrapped = ((nextM % 60) + 60) % 60;
    setM(wrapped);
    setMText(pad(wrapped));
    setTimeErr('');
  };

  const onHourChange = raw => {
    const digits = raw.replace(/[^0-9]/g, '').slice(0, 2);
    setHText(digits);
    if (digits !== '') {
      const parsed = Number(digits);
      if (parsed >= 0 && parsed <= 23) {
        setH(parsed);
        setTimeErr('');
      } else {
        setTimeErr('Jam harus antara 00 sampai 23.');
      }
    }
  };

  const onMinuteChange = raw => {
    const digits = raw.replace(/[^0-9]/g, '').slice(0, 2);
    setMText(digits);
    if (digits !== '') {
      const parsed = Number(digits);
      if (parsed >= 0 && parsed <= 59) {
        setM(parsed);
        setTimeErr('');
      } else {
        setTimeErr('Menit harus antara 00 sampai 59.');
      }
    }
  };

  const onHourBlur = () => {
    if (hText === '') {
      setHText(pad(h));
      return;
    }
    const parsed = Number(hText);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 23) {
      setH(parsed);
      setHText(pad(parsed));
      setTimeErr('');
    }
  };

  const onMinuteBlur = () => {
    if (mText === '') {
      setMText(pad(m));
      return;
    }
    const parsed = Number(mText);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 59) {
      setM(parsed);
      setMText(pad(parsed));
      setTimeErr('');
    }
  };

  const onSave = () => {
    const parsedH = hText === '' ? NaN : Number(hText);
    const parsedM = mText === '' ? NaN : Number(mText);
    if (!Number.isInteger(parsedH) || parsedH < 0 || parsedH > 23) {
      setTimeErr('Masukkan jam antara 00 sampai 23.');
      return;
    }
    if (!Number.isInteger(parsedM) || parsedM < 0 || parsedM > 59) {
      setTimeErr('Masukkan menit antara 00 sampai 59.');
      return;
    }
    setTimeErr('');
    const timeStr = `${pad(parsedH)}:${pad(parsedM)}`;
    const ok = editing
      ? A.editSched(editing.index, timeStr, g, rep)
      : A.addSched(timeStr, g, rep);
    if (ok) onClose();
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <D style={ss.sheetTitle}>{editing ? 'Ubah jadwal makan' : 'Jadwal makan baru'}</D>
      <Label>Jam & menit (ketik langsung atau tekan +/- per 1 menit)</Label>
      <View style={ss.timePickerRow}>
        <View style={{ flex: 1 }}>
          <Text style={ss.timeSubLbl}>Jam (00–23)</Text>
          <TimeStepper
            label="jam"
            value={h}
            textValue={hText}
            onChangeText={onHourChange}
            onBlur={onHourBlur}
            onMinus={() => applyHour(h - 1)}
            onPlus={() => applyHour(h + 1)}
            hasError={!!timeErr && (hText === '' || Number(hText) > 23)}
          />
        </View>
        <Text style={ss.timeColon}>:</Text>
        <View style={{ flex: 1 }}>
          <Text style={ss.timeSubLbl}>Menit (00–59)</Text>
          <TimeStepper
            label="menit"
            value={m}
            textValue={mText}
            onChangeText={onMinuteChange}
            onBlur={onMinuteBlur}
            onMinus={() => applyMinute(m - 1)}
            onPlus={() => applyMinute(m + 1)}
            hasError={!!timeErr && (mText === '' || Number(mText) > 59)}
          />
        </View>
      </View>

      {timeErr ? (
        <View accessibilityLiveRegion="polite" style={ss.errRow}>
          <Icon name="alert" size={13} color={SEMANTIC.text.danger} strokeWidth={2.5} />
          <Text style={ss.errTxt}>{timeErr}</Text>
        </View>
      ) : null}

      <View style={ss.presetRow}>
        {MINUTE_PRESETS.map(pm => {
          const active = m === pm && mText !== '';
          return (
            <Pressable
              key={pm}
              onPress={() => applyMinute(pm)}
              accessibilityRole="button"
              accessibilityLabel={`Atur menit ke ${pad(pm)}`}
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                ss.presetChip,
                active && ss.presetChipOn,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={[ss.presetChipT, active && { color: COLORS.white }]}>:{pad(pm)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Label>Target porsi ({MIN_PORT_G}–{MAX_PORT_G} g)</Label>
      <Stepper
        value={`${g} g`}
        onMinus={() => setG(Math.max(MIN_PORT_G, g - 5))}
        onPlus={() => setG(Math.min(MAX_PORT_G, g + 5))}
      />
      <Label>Ulangi</Label>
      <Chips items={REPS.map(r => [r, r])} value={rep} onChange={setRep} />
      <View style={[ss.rowGap, { marginTop: SPACE.lg, alignItems: 'center' }]}>
        <GameButton variant="tertiary" style={{ flex: 1 }} onPress={onClose}>
          Batal
        </GameButton>
        <GameButton variant="primary" tone="orange" icon="check" style={{ flex: 1.2 }} onPress={onSave}>
          {editing ? 'Perbarui' : 'Simpan'}
        </GameButton>
      </View>
    </Sheet>
  );
}

export default function Schedule({ go }) {
  const A = useApp();
  const { cur: p } = A;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const td = dayKey(A.now());

  const openAdd = () => { setEditing(null); setSheetOpen(true); };
  const openEdit = (item, index) => { setEditing({ item, index }); setSheetOpen(true); };

  const confirmDelete = () => {
    if (!delTarget) return;
    const { item, index } = delTarget;
    A.delSched(index);
    A.toast(`Jadwal ${item.t} dihapus.`);
    setDelTarget(null);
  };

  return (
    <Screen theme="sched" go={go}>
      <T style={st.h1}>Jadwal</T>
      <T style={st.sub}>
        Jadwal {p.name} ({p.sched.length}/{MAX_SCHED}) · ketuk baris untuk mengubah
      </T>

      <DeviceClockChip />

      {p.sched.map((s, i) => {
        const ran = s.d === td;
        const badge = ran ? { bg: COLORS.greenSoft, ic: COLORS.greenDark } : SCHED_PASTELS[i % SCHED_PASTELS.length];
        return (
          <View
            key={`${s.t}-${s.rep || 'Harian'}-${i}`}
            style={[ss.item, !s.on && ss.itemOff]}
          >
            <View style={ss.itemTop}>
              <Pressable
                onPress={() => openEdit(s, i)}
                accessibilityRole="button"
                accessibilityLabel={`Ubah jadwal ${s.t}`}
                style={ss.itemMain}
              >
                <View style={[ss.clockIc, { backgroundColor: badge.bg }]}>
                  <Icon name={ran ? 'check' : 'clock'} size={18} color={badge.ic} strokeWidth={2.4} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ss.timeRow}>
                    <D style={ss.timeTxt}>{s.t}</D>
                    <TimeOfDayTag time={s.t} />
                  </View>
                  <Text style={ss.metaTxt}>
                    {s.g} g · {s.rep || 'Harian'}{ran ? ' · Sudah jalan' : ''}
                  </Text>
                </View>
              </Pressable>
              <Switch
                value={s.on}
                onValueChange={() => A.toggleSched(i)}
                accessibilityLabel={`Aktifkan jadwal ${s.t}`}
                trackColor={{ false: COLORS.switchTrackOff, true: COLORS.sage }}
                thumbColor={s.on ? COLORS.greenText : COLORS.cream}
              />
            </View>

            <View style={ss.itemFooter}>
              <Pressable
                onPress={() => setDelTarget({ item: s, index: i })}
                accessibilityRole="button"
                accessibilityLabel={`Hapus jadwal ${s.t}`}
                style={({ pressed }) => [ss.delBtn, pressed && { opacity: 0.7 }]}
              >
                <Icon name="trash" size={14} color={COLORS.redDark} strokeWidth={2.3} />
                <Text style={ss.delTxt}>Hapus</Text>
              </Pressable>

              <Pressable
                onPress={() => openEdit(s, i)}
                accessibilityRole="button"
                accessibilityLabel={`Ubah jadwal ${s.t}`}
                style={({ pressed }) => [ss.editLink, pressed && { opacity: 0.7 }]}
              >
                <Text style={ss.editLinkTxt}>Ubah jadwal</Text>
                <Icon name="chevron-right" size={14} color={COLORS.ink} strokeWidth={2.3} />
              </Pressable>
            </View>
          </View>
        );
      })}

      {p.sched.length === 0 ? (
        <View style={ss.emptyBox}>
          <Icon name="calendar" size={24} color={COLORS.orangeText} />
          <Text style={ss.emptyTxt}>Belum ada jadwal. Tambahkan jam makan pertama {p.name}.</Text>
        </View>
      ) : null}

      <GameButton
        variant="primary"
        tone="orange"
        icon="plus"
        disabled={p.sched.length >= MAX_SCHED}
        style={{ marginTop: SPACE.lg }}
        onPress={openAdd}
      >
        {p.sched.length >= MAX_SCHED ? `Batas Maksimal (${MAX_SCHED} Jadwal)` : 'Tambah Jadwal'}
      </GameButton>

      <View style={ss.noteBox}>
        <Text style={ss.note}>
          Pakan keluar otomatis saat jam tiba walau Wi-Fi putus, selama sisa mangkuk di bawah 150 g dan hopper masih terisi.
        </Text>
      </View>

      <SchedSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        defG={p.port}
        editing={editing}
      />

      <Sheet visible={!!delTarget} onClose={() => setDelTarget(null)}>
        {delTarget ? (
          <View>
            <View style={ss.confirmHead}>
              <View style={ss.confirmIc}>
                <Icon name="trash" size={20} color={COLORS.redDark} strokeWidth={2.4} />
              </View>
              <D style={ss.sheetTitle}>Hapus jadwal makan?</D>
            </View>
            <View style={ss.confirmBox}>
              <Text style={ss.confirmMain}>
                {delTarget.item.t} · {delTarget.item.g} g ({delTarget.item.rep || 'Harian'})
              </Text>
              <Text style={ss.confirmSub}>
                Jadwal ini akan dihapus dari daftar makan otomatis {p.name}.
              </Text>
            </View>
            <View style={[ss.rowGap, { marginTop: SPACE.lg, alignItems: 'center' }]}>
              <GameButton
                variant="tertiary"
                style={{ flex: 1 }}
                onPress={() => setDelTarget(null)}
              >
                Batal
              </GameButton>
              <GameButton
                variant="secondary"
                tone="pink"
                icon="trash"
                style={{ flex: 1.2 }}
                onPress={confirmDelete}
              >
                Ya, Hapus
              </GameButton>
            </View>
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}

const ss = StyleSheet.create({
  sheetTitle: { fontSize: TYPO.size.xl, fontWeight: TYPO.weight.title },
  rowGap: { flexDirection: 'row', gap: SPACE.sm },
  timePickerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.xs },
  timeSubLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary, marginBottom: SPACE.xs },
  timeColon: { fontSize: TYPO.size.xxl, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, paddingBottom: SPACE.md },
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    padding: SPACE.xs,
  },
  timeBoxErr: { borderColor: SEMANTIC.border.danger },
  timeStepBtn: {
    width: TOUCH.min,
    height: TOUCH.min,
    borderRadius: RADII.sm,
    backgroundColor: SEMANTIC.surface.muted,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeStepBtnPlus: { backgroundColor: COLORS.ink },
  timeInput: {
    flex: 1,
    minHeight: TOUCH.min,
    textAlign: 'center',
    fontSize: TYPO.size.xl,
    fontWeight: TYPO.weight.title,
    color: SEMANTIC.text.primary,
    paddingHorizontal: SPACE.xs,
    ...TYPO.num,
  },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, marginTop: SPACE.xs },
  errTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.danger },
  presetRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.sm },
  presetChip: {
    flex: 1,
    minHeight: TOUCH.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.pill,
  },
  presetChipOn: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  presetChipT: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  item: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    paddingVertical: SPACE.md,
    paddingHorizontal: SPACE.lg,
    marginTop: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
  },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: TOUCH.min },
  itemOff: { opacity: 0.65 },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACE.md,
    paddingTop: SPACE.md,
    borderTopWidth: BORDERS.card,
    borderTopColor: SEMANTIC.surface.muted,
  },
  clockIc: {
    width: 40,
    height: 40,
    borderRadius: RADII.sm,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  timeTxt: { fontSize: TYPO.size.xl, fontWeight: TYPO.weight.title, ...TYPO.num },
  metaTxt: { fontSize: TYPO.size.sm, color: SEMANTIC.text.secondary, fontWeight: TYPO.weight.desc, marginTop: SPACE.xs, ...TYPO.num },
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: TOUCH.min,
    backgroundColor: SEMANTIC.surface.danger,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADII.sm,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
  },
  delTxt: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.dangerStrong },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    minHeight: TOUCH.min,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.sm,
  },
  editLinkTxt: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  emptyBox: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    padding: SPACE.xl,
    marginTop: SPACE.lg,
    alignItems: 'center',
    gap: SPACE.sm,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  emptyTxt: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary, textAlign: 'center' },
  noteBox: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    padding: SPACE.md,
    marginTop: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  note: { fontSize: TYPO.size.sm, color: SEMANTIC.text.secondary, lineHeight: 18, fontWeight: TYPO.weight.desc },
  confirmHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginBottom: SPACE.md },
  confirmIc: {
    width: 38,
    height: 38,
    borderRadius: RADII.sm,
    backgroundColor: SEMANTIC.surface.danger,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBox: {
    backgroundColor: SEMANTIC.surface.subtle,
    borderRadius: RADII.md,
    padding: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    gap: SPACE.xs,
  },
  confirmMain: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, ...TYPO.num },
  confirmSub: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary, lineHeight: 18 },
});
