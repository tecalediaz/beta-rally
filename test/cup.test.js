// Tests de la lógica pura del torneo (public/cup.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Cup = require('../public/cup.js');

const totals = table => Object.fromEntries(table.map(r => [r.id, r.total]));

test('puntos por puesto', () => {
  assert.equal(Cup.points(1, false), 12);
  assert.equal(Cup.points(7, false), 2);
  assert.equal(Cup.points(8, false), 0);
  assert.equal(Cup.points(1, true), 24);
});

test('vueltas automáticas', () => {
  assert.equal(Cup.lapsFor(1137), 4);
  assert.equal(Cup.lapsFor(1491), 3);
  assert.equal(Cup.lapsFor(1952), 2);
  assert.equal(Cup.lapsFor(3131), 2);
});

test('orden de llegada', () => {
  const A = 1, B = 2, C = 3, D = 4;
  const order = Cup.finishOrder([
    { id: A, done: true, time: 70, prog: 0 },
    { id: B, done: true, time: 65, prog: 0 },
    { id: C, done: false, time: 0, prog: 800 },
    { id: D, done: false, time: 0, prog: 900 },
  ]);
  assert.deepEqual(order, [B, A, D, C]);
  // dos con el mismo prog conservan el orden de entrada
  assert.deepEqual(Cup.finishOrder([
    { id: 5, done: false, time: 0, prog: 500 },
    { id: 3, done: false, time: 0, prog: 500 },
  ]), [5, 3]);
});

test('record con un solo corredor o ninguno', () => {
  const table = Cup.newTable([{ id: 0, char: 'beta' }, { id: 1, char: 'luna' }]);
  const none = Cup.record(table, [], false);
  assert.deepEqual(totals(none.table), { 0: 0, 1: 0 });
  assert.deepEqual(none.gains, {});
  const stranger = Cup.record(table, [7], false);
  assert.deepEqual(totals(stranger.table), { 0: 0, 1: 0 });
  assert.equal(stranger.table.length, 2);
  // no muta la entrada
  Cup.record(table, [1, 0], false);
  assert.deepEqual(totals(table), { 0: 0, 1: 0 });
});

test('desempate', () => {
  const row = (id, total, wins, lastPlace) => ({ id, char: 'x', total, wins, lastPlace, gone: false });
  // mismos puntos: más victorias gana
  assert.deepEqual(Cup.standings([row(0, 20, 0, 1), row(1, 20, 1, 3)]).map(r => r.id), [1, 0]);
  // mismas victorias: mejor puesto en la última carrera
  assert.deepEqual(Cup.standings([row(0, 20, 1, 3), row(1, 20, 1, 2)]).map(r => r.id), [1, 0]);
  // lastPlace 0 (no corrió) pierde
  assert.deepEqual(Cup.standings([row(0, 20, 1, 0), row(1, 20, 1, 6)]).map(r => r.id), [1, 0]);
});

test('jugador que se fue conserva puntos', () => {
  let table = Cup.newTable([{ id: 0, char: 'beta' }, { id: 1, char: 'luna' }]);
  table = Cup.record(table, [1, 0], false).table;
  table = Cup.markGone(table, 1);
  const r = Cup.record(table, [0], false);
  assert.equal(r.table.find(x => x.id === 1).total, 12);
  assert.equal(r.gains[1], undefined);
  const st = Cup.standings(r.table);
  assert.deepEqual(st.map(x => x.id).sort(), [0, 1]);
  assert.equal(st.find(x => x.id === 1).gone, true);
});

test('entra a mitad', () => {
  let table = Cup.newTable([{ id: 0, char: 'beta' }, { id: 1, char: 'luna' }]);
  table = Cup.record(table, [0, 1], false).table;
  table = Cup.addPlayer(table, { id: 2, char: 'sol' });
  assert.equal(table.find(x => x.id === 2).total, 0);
  assert.equal(Cup.standings(table).at(-1).id, 2);
  // si estaba ido, vuelve
  table = Cup.addPlayer(Cup.markGone(table, 1), { id: 1, char: 'luna' });
  assert.equal(table.find(x => x.id === 1).gone, false);
  assert.equal(table.filter(x => x.id === 1).length, 1);
});

test('grilla compacta', () => {
  assert.deepEqual(Cup.gridSlots([0, 2, 5], [2, 0, 5], true), { 5: 0, 0: 1, 2: 2 });
  assert.deepEqual(Cup.gridSlots([0, 2, 5], [2, 0, 5], false), { 0: 0, 2: 1, 5: 2 });
  assert.deepEqual(Cup.gridSlots([0, 2, 5], [], true), { 0: 0, 2: 1, 5: 2 });
});

test('tabla del anfitrión saneada: solo números y textos simples', () => {
  const t = Cup.cleanTable([{ id: '1', char: 'beta', total: '<img src=x onerror=alert(1)>', wins: 2, lastPlace: 1, gone: 0 }, 'basura', null]);
  assert.deepEqual(t, [{ id: 1, char: 'beta', total: 0, wins: 2, lastPlace: 1, gone: false }]);
  assert.deepEqual(Cup.cleanGains({ 0: 12, 1: '<b>', x: 5 }), { 0: 12, 1: 0 });
});

test('re-sincronizar la copa conserva el estado local de la fecha', () => {
  const prev = { tracks: ['a', 'b', 'c'], r: 2, lastR: 1, open: false, nextT: 14, meReady: true, last: { order: [0, 1], gains: { 0: 12, 1: 9 } }, table: [] };
  const next = Cup.resync(prev, { tracks: ['a', 'b', 'c'], r: 2, table: [{ id: 0, char: 'beta', total: 21 }, { id: 5, char: 'toby', total: 0 }] });
  assert.equal(next.nextT, 14);
  assert.equal(next.meReady, true);
  assert.deepEqual(next.last.gains, { 0: 12, 1: 9 });
  assert.deepEqual(next.table.map(r => r.id), [0, 5]);
  assert.equal(Cup.resync(prev, { tracks: ['x', 'y', 'z'], r: 0, table: [] }), null); // otra copa: se arma de cero
  assert.equal(Cup.resync(null, { tracks: ['a'], r: 0, table: [] }), null);
});
