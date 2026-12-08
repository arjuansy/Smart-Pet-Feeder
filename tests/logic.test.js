// Uji logika murni. Jalankan:  npx tsx tests/logic.test.js
import assert from 'node:assert/strict';
import {
  newPet, initState, runSchedules, nextTxt, repOk, toSave, fromSave, weekSummary, lvl, cleanName,
} from '../src/logic.js';

const at = (h, m, s = 0, day = new Date(2026, 10, 26)) => { const d = new Date(day); d.setHours(h, m, s, 0); return d; }; // Kamis 26 Nov 2026
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok  ', name); };

t('jadwal 12:00 memberi makan otomatis sekali saja', () => {
  const S = initState();
  const r = runSchedules(S, at(12, 0, 1));
  assert.ok(r);
  const p = r.state.pets[0];
  assert.equal(p.bowl, 108); assert.equal(p.today, 120); assert.equal(p.hopper, 69);
  assert.equal(r.state.coins, S.coins + 10);
  assert.match(p.logs[0].t, /Pakan otomatis 60 g/);
  assert.equal(runSchedules(r.state, at(12, 0, 2)), null); // tidak dobel
  assert.equal(S.pets[0].bowl, 48); // state asal tidak diubah (immutable)
});

t('mangkuk >= 150 g menunda pemberian', () => {
  const S = initState(); S.pets[0].bowl = 150;
  const r = runSchedules(S, at(12, 0, 1));
  assert.equal(r.state.pets[0].bowl, 150);
  assert.match(r.state.pets[0].logs[0].t, /ditunda/);
});

t('stok hopper habis melewati jadwal', () => {
  const S = initState(); S.pets[0].hopper = 3;
  const r = runSchedules(S, at(12, 0, 1));
  assert.match(r.state.pets[0].logs[0].t, /dilewati/);
});

t('offline tetap jalan dan ditandai', () => {
  const S = initState(); S.online = false;
  const r = runSchedules(S, at(12, 0, 1));
  assert.equal(r.state.pets[0].bowl, 108);
  assert.match(r.state.pets[0].logs[0].d, /offline/);
});

t('semua hewan dijalankan, bukan hanya yang aktif', () => {
  const S = initState();
  S.pets.push(newPet({ name: 'Buddy', type: 'dog', bowl: 120 }));
  const r = runSchedules(S, at(12, 0, 1));
  assert.equal(r.state.pets[0].bowl, 108); assert.equal(r.state.pets[1].bowl, 180);
  assert.equal(r.state.coins, S.coins + 20);
});

t('toleransi 5 menit; lewat dari itu tidak jalan', () => {
  assert.ok(runSchedules(initState(), at(12, 5, 0)));
  assert.equal(runSchedules(initState(), at(12, 6, 0)), null);
  assert.equal(runSchedules(initState(), at(11, 59, 59)), null);
});

t('ulangi: hari kerja / akhir pekan', () => {
  const sab = new Date(2026, 10, 28), kam = new Date(2026, 10, 26);
  assert.equal(repOk({ rep: 'Hari kerja' }, sab), false);
  assert.equal(repOk({ rep: 'Hari kerja' }, kam), true);
  assert.equal(repOk({ rep: 'Akhir pekan' }, sab), true);
  const S = initState(); S.pets[0].sched.forEach(s => { s.rep = 'Hari kerja'; });
  assert.equal(runSchedules(S, at(12, 0, 1, sab)), null);
});

t('nextTxt menghitung mundur', () => {
  const p = newPet();
  assert.equal(nextTxt(p, at(11, 0)), '12:00 (60 mnt lagi)'.replace('60 mnt', '1 j 0 mnt'));
  assert.match(nextTxt(p, at(12, 0, 1)), /sebentar lagi/);
  assert.match(nextTxt(p, at(20, 0)), /^07:00 \(11 j 0 mnt lagi\)$/);
  p.sched.forEach(s => { s.on = false; });
  assert.equal(nextTxt(p, at(8, 0)), 'tidak ada jadwal aktif');
});

t('simpan & muat: bersihkan data tak valid', () => {
  const S = initState();
  S.pets[0].name = 'Mochi'; S.pets[0].eq.hat = 'crown'; S.coins = 77; S.own = { crown: true };
  const back = fromSave(JSON.parse(JSON.stringify(toSave(S))));
  assert.equal(back.pets[0].eq.hat, 'crown'); assert.equal(back.coins, 77); assert.equal(back.pets[0].sched.length, 3);
  const dirty = fromSave({ pets: [{ name: '<b>"Rex"</b>', type: 'x', port: -5, goal: 99999, sched: [{ t: 'abc' }, { t: '09:30', g: 90, on: 1 }] }], pi: 9, coins: -3 });
  assert.equal(dirty.pets[0].name, 'bRex/b'); assert.equal(dirty.pets[0].type, 'cat');
  assert.equal(dirty.pets[0].port, 10); assert.equal(dirty.pets[0].goal, 600);
  assert.deepEqual(dirty.pets[0].sched.map(s => s.t), ['09:30']);
  assert.equal(dirty.pi, 0); assert.equal(dirty.coins, 0);
  assert.equal(fromSave(null), null); assert.equal(fromSave({ pets: [] }), null);
});

t('laporan mingguan & level', () => {
  const p = newPet({ today: 60 });
  const w = weekSummary(p, at(12, 0));
  assert.equal(w.days.length, 7); assert.equal(w.days[6].g, 60);
  assert.match(w.ins, /porsi hanya/);
  assert.equal(weekSummary(newPet({ today: 175, goal: 100 }), at(12, 0)).low.g, 120);
  assert.ok(lvl(initState(), p).l >= 1);
  assert.equal(cleanName('  A<>&"\'`B  '), 'AB');
});

console.log(`\n${n} kelompok uji lulus`);
