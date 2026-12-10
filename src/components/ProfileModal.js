// Form profil hewan bergaya cozy krem memakai token theme.js:
// validasi inline pada nama hewan, outline 2px untuk input & pilihan ras, 1px untuk kotak pratinjau.
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH } from '../theme';
import { Sheet, D, Label, Chips, Stepper } from './ui';
import GameButton from './GameButton';
import { Icon } from './Icons';
import PetFace from './PetFace';
import { useApp } from '../store';
import { BREEDS, MIN_PORT_G, MAX_PORT_G } from '../data';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export default function ProfileModal({ visible, onClose }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [f, setF] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [nameErr, setNameErr] = useState('');

  useEffect(() => {
    if (visible) {
      setF({ name: p.name, type: p.type, breed: p.breed, port: p.port, goal: p.goal });
      setConfirm(false);
      setNameErr('');
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!f) return null;
  const set = patch => setF(x => ({ ...x, ...patch }));

  const onSave = () => {
    const trimmed = (f.name || '').trim();
    if (!trimmed) {
      setNameErr('Nama hewan tidak boleh kosong.');
      return;
    }
    setNameErr('');
    A.saveProfile({ ...f, name: trimmed });
    onClose();
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      {confirm ? (
        <View>
          <D style={pm.title}>Hapus {p.name}?</D>
          <D style={pm.desc}>Data, jadwal, dan aksesori hewan ini akan dihapus dari aplikasi.</D>
          <View style={pm.btnRow}>
            <GameButton variant="tertiary" style={{ flex: 1 }} onPress={() => setConfirm(false)}>
              Batal
            </GameButton>
            <GameButton
              variant="secondary"
              tone="pink"
              icon="trash"
              style={{ flex: 1 }}
              onPress={() => { A.delPet(); onClose(); }}
            >
              Ya, hapus
            </GameButton>
          </View>
        </View>
      ) : (
        <View>
          <D style={pm.title}>Profil hewan</D>
          <View style={pm.previewBox}>
            <PetFace type={f.type} breed={f.breed} size={92} eq={p.eq} />
          </View>

          <Label>Nama hewan</Label>
          <TextInput
            value={f.name}
            onChangeText={name => {
              set({ name });
              if (nameErr && name.trim()) setNameErr('');
            }}
            maxLength={14}
            placeholder="Nama hewan"
            placeholderTextColor={SEMANTIC.text.disabled}
            accessibilityLabel="Nama hewan"
            style={[pm.input, nameErr && pm.inputErr]}
          />
          {nameErr ? (
            <View accessibilityLiveRegion="polite" style={pm.errRow}>
              <Icon name="alert" size={13} color={SEMANTIC.text.danger} strokeWidth={2.5} />
              <Text style={pm.errTxt}>{nameErr}</Text>
            </View>
          ) : null}

          <Label>Jenis hewan</Label>
          <Chips
            items={[['cat', 'Kucing'], ['dog', 'Anjing']]}
            value={f.type}
            onChange={type => set({ type, breed: 'kampung' })}
          />

          <Label>Ras & gaya pixel-art</Label>
          <View style={pm.breedGrid}>
            {BREEDS[f.type].map(b => {
              const selected = f.breed === b.id;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => set({ breed: b.id })}
                  accessibilityRole="button"
                  accessibilityLabel={`Pilih ras ${b.label}`}
                  accessibilityState={{ selected }}
                  style={[pm.breedCard, selected && pm.breedCardOn]}
                >
                  <PetFace type={f.type} breed={b.id} size={42} />
                  <D style={pm.breedLbl} numberOfLines={2}>{b.label}</D>
                </Pressable>
              );
            })}
          </View>

          <Label>Porsi per sesi makan ({MIN_PORT_G}–{MAX_PORT_G} g)</Label>
          <Stepper
            value={`${f.port} g`}
            onMinus={() => set({ port: clamp(f.port - 5, MIN_PORT_G, MAX_PORT_G) })}
            onPlus={() => set({ port: clamp(f.port + 5, MIN_PORT_G, MAX_PORT_G) })}
          />

          <Label>Target pakan harian</Label>
          <Stepper
            value={`${f.goal} g`}
            onMinus={() => set({ goal: clamp(f.goal - 10, 50, 600) })}
            onPlus={() => set({ goal: clamp(f.goal + 10, 50, 600) })}
          />

          <View style={[pm.btnRow, { marginTop: SPACE.lg }]}>
            <GameButton variant="tertiary" style={{ flex: 1 }} onPress={onClose}>
              Batal
            </GameButton>
            <GameButton
              variant="primary"
              tone="orange"
              icon="check"
              style={{ flex: 1.2 }}
              onPress={onSave}
            >
              Simpan
            </GameButton>
          </View>

          {S.pets.length > 1 ? (
            <GameButton
              variant="secondary"
              tone="pink"
              icon="trash"
              style={{ marginTop: SPACE.md }}
              onPress={() => setConfirm(true)}
            >
              Hapus hewan ini
            </GameButton>
          ) : null}
        </View>
      )}
    </Sheet>
  );
}

const pm = StyleSheet.create({
  title: { fontSize: TYPO.size.xl, fontWeight: TYPO.weight.title, marginBottom: SPACE.sm },
  desc: { fontSize: TYPO.size.base, color: SEMANTIC.text.secondary, fontWeight: TYPO.weight.desc, marginBottom: SPACE.lg, lineHeight: 20 },
  previewBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SEMANTIC.surface.subtle,
    borderRadius: RADII.xl,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    paddingVertical: SPACE.md,
    marginTop: SPACE.sm,
  },
  input: {
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.md,
    paddingVertical: SPACE.md,
    paddingHorizontal: SPACE.lg,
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
  breedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  breedCard: {
    width: '31.2%',
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.xs,
    borderRadius: RADII.lg,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    gap: SPACE.xs,
  },
  breedCardOn: { backgroundColor: COLORS.yellowSoft },
  breedLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, textAlign: 'center' },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
});
