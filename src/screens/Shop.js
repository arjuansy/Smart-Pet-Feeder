import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH } from '../theme';
import { Screen, T, D, Chips, Sheet, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import PetAvatar from '../components/PetAvatar';
import PetFace from '../components/PetFace';
import PetBackdrop from '../components/PetBackdrop';
import { SHOP, SHOP_TABS } from '../data';
import { moodOf } from '../logic';

export default function Shop({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [tab, setTab] = useState('hat');
  const [tryItem, setTryItem] = useState(null);
  const [buyTarget, setBuyTarget] = useState(null);

  const previewPet = tryItem
    ? { ...p, eq: { ...p.eq, [tryItem.slot]: tryItem.k } }
    : p;

  const confirmBuy = () => {
    if (!buyTarget) return;
    A.buy(buyTarget.k);
    setTryItem(null);
    setBuyTarget(null);
  };

  return (
    <Screen theme="shop" go={go} back>
      <T style={st.h1}>Toko Aksesori</T>
      <T style={st.sub}>Ketuk kartu untuk mencoba dulu di panggung sebelum membeli</T>

      <View style={sh.stage}>
        <PetAvatar pet={previewPet} mood={moodOf(p)} wide />
        {tryItem ? (
          <View style={sh.tryPill}>
            <Icon name="sparkle" size={13} color={COLORS.amberText} />
            <Text style={sh.tryTxt}>Pratinjau: {tryItem.n}</Text>
            <Pressable
              onPress={() => setTryItem(null)}
              accessibilityRole="button"
              accessibilityLabel="Tutup pratinjau aksesori"
              style={sh.tryClose}
            >
              <Icon name="x" size={14} color={COLORS.ink} strokeWidth={2.6} />
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={[st.row, { marginBottom: SPACE.md, flexWrap: 'wrap' }]}>
        <View style={sh.coinBadge}>
          <Icon name="coin" size={14} color={COLORS.amberText} />
          <Text style={sh.coinTxt}>{S.coins} koin</Text>
        </View>
        <Chips
          items={SHOP_TABS}
          value={tab}
          onChange={v => { setTab(v); setTryItem(null); }}
        />
      </View>

      {tab === 'bg' && p.eq.bg ? (
        <GameButton
          variant="tertiary"
          icon="home"
          iconColor={COLORS.purpleText}
          style={{ marginBottom: SPACE.md }}
          onPress={() => { A.clearSlot('bg'); setTryItem(null); }}
        >
          Kembali ke Latar Halaman Bawaan
        </GameButton>
      ) : null}

      <View style={sh.grid}>
        {SHOP.filter(x => x.slot === tab).map(x => {
          const own = !!S.own[x.k];
          const on = p.eq[tab] === x.k;
          const isTrying = tryItem?.k === x.k;
          const previewEq = { ...p.eq, [x.slot]: x.k };

          return (
            <Pressable
              key={x.k}
              onPress={() => setTryItem(isTrying ? null : x)}
              accessibilityRole="button"
              accessibilityLabel={`Coba ${x.n}`}
              style={[
                sh.card,
                on && sh.cardOn,
                isTrying && !on && sh.cardTry,
              ]}
            >
              {own ? (
                <View style={sh.ownTag}>
                  <Text style={sh.ownTagT}>Dimiliki</Text>
                </View>
              ) : null}
              {x.slot === 'bg' ? (
                <View style={sh.bgSwatch}>
                  <PetBackdrop bgKey={x.k} still />
                  <PetFace type={p.type} breed={p.breed} size={44} mood="happy" eq={p.eq} />
                </View>
              ) : (
                <View style={[sh.itemPreview, { backgroundColor: `${x.accent}24` }]}>
                  <PetFace type={p.type} breed={p.breed} size={52} mood="happy" eq={previewEq} />
                </View>
              )}
              <D style={sh.itemName}>{x.n}</D>
              {own ? (
                <GameButton
                  variant="secondary"
                  tone={on ? 'sage' : 'lavender'}
                  icon={on ? 'check' : undefined}
                  style={{ alignSelf: 'stretch' }}
                  onPress={() => { A.equip(x.k); setTryItem(null); }}
                >
                  {on ? 'Dipakai' : 'Pakai'}
                </GameButton>
              ) : (
                <GameButton
                  variant="tertiary"
                  tone="yellow"
                  icon="coin"
                  iconColor={COLORS.amberText}
                  disabled={S.coins < x.p}
                  style={{ alignSelf: 'stretch' }}
                  onPress={() => setBuyTarget(x)}
                  accessibilityLabel={`Beli ${x.n} seharga ${x.p} koin`}
                >
                  {x.p}
                </GameButton>
              )}
            </Pressable>
          );
        })}
      </View>

      <Sheet visible={!!buyTarget} onClose={() => setBuyTarget(null)}>
        {buyTarget ? (
          <View>
            <View style={sh.confirmHead}>
              <View style={sh.confirmIc}>
                <Icon name="bag" size={20} color={COLORS.amberText} strokeWidth={2.4} />
              </View>
              <D style={sh.confirmTitle}>Konfirmasi Pembelian</D>
            </View>

            <View style={sh.confirmSummary}>
              <View style={sh.confirmRow}>
                <Text style={sh.confirmLbl}>Nama item</Text>
                <Text style={sh.confirmVal}>{buyTarget.n}</Text>
              </View>
              <View style={sh.confirmRow}>
                <Text style={sh.confirmLbl}>Harga</Text>
                <Text style={[sh.confirmVal, { color: COLORS.orangeText }]}>{buyTarget.p} koin</Text>
              </View>
              <View style={[sh.confirmRow, sh.confirmRowBorder]}>
                <Text style={sh.confirmLbl}>Sisa koin setelah beli</Text>
                <Text style={[sh.confirmVal, { color: COLORS.greenText }]}>
                  {Math.max(0, S.coins - buyTarget.p)} koin
                </Text>
              </View>
            </View>

            <View style={sh.confirmBtns}>
              <GameButton
                variant="tertiary"
                style={{ flex: 1 }}
                onPress={() => setBuyTarget(null)}
              >
                Batal
              </GameButton>
              <GameButton
                variant="primary"
                tone="orange"
                icon="coin"
                style={{ flex: 1.2 }}
                onPress={confirmBuy}
              >
                Ya, Beli
              </GameButton>
            </View>
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}

const sh = StyleSheet.create({
  stage: { marginVertical: SPACE.lg, alignItems: 'center' },
  tryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.yellowSoft,
    borderRadius: RADII.pill,
    paddingLeft: SPACE.lg,
    paddingRight: SPACE.xs,
    marginTop: -16,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  tryTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  tryClose: {
    minWidth: TOUCH.min,
    minHeight: TOUCH.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.yellowSoft,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  coinTxt: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  // Kartu item bisa ditekan untuk pratinjau -> outline 2px
  card: {
    width: '48.6%',
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.xl,
    padding: SPACE.md,
    alignItems: 'center',
    gap: SPACE.sm,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
  },
  cardOn: { backgroundColor: COLORS.shopActiveBg },
  cardTry: { backgroundColor: COLORS.shopTryBg },
  ownTag: {
    position: 'absolute',
    top: SPACE.sm,
    right: SPACE.sm,
    backgroundColor: COLORS.greenSoft,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    zIndex: 2,
  },
  ownTagT: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: COLORS.greenDark },
  itemPreview: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  bgSwatch: {
    width: 72,
    height: 72,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  itemName: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, textAlign: 'center' },
  confirmHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginBottom: SPACE.md },
  confirmIc: {
    width: 38,
    height: 38,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.yellowSoft,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmTitle: { fontSize: TYPO.size.xl, fontWeight: TYPO.weight.title },
  confirmSummary: {
    backgroundColor: SEMANTIC.surface.subtle,
    borderRadius: RADII.lg,
    padding: SPACE.lg,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    gap: SPACE.md,
  },
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACE.sm,
  },
  confirmRowBorder: {
    paddingTop: SPACE.md,
    borderTopWidth: BORDERS.card,
    borderTopColor: SEMANTIC.border.divider,
  },
  confirmLbl: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary },
  confirmVal: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, ...TYPO.num },
  confirmBtns: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.lg },
});
