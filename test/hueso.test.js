// Tests de las reglas del modo El hueso (public/hueso.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Hueso = require('../public/hueso.js');

const ids = [0, 1, 2];

test('arranca con el elegido, todos en cero y con protección', () => {
  const st = Hueso.nuevo(ids, 1);
  assert.equal(st.h, 1);
  assert.deepEqual(st.t, { 0: 0, 1: 0, 2: 0 });
  assert.equal(st.left, Hueso.DUR);
  assert.equal(st.safe, Hueso.SAFE);
  assert.equal(st.over, false);
});

test('suma tiempo solo el que lo tiene y la ronda termina a los DUR segundos', () => {
  const st = Hueso.nuevo(ids, 2);
  for (let i = 0; i < 2000; i++) Hueso.paso(st, 0.1);
  assert.equal(st.over, true);
  assert.equal(st.left, 0);
  assert.ok(Math.abs(st.t[2] - Hueso.DUR) < 1e-6, String(st.t[2]));
  assert.equal(st.t[0], 0);
});

test('se roba chocando al que lo tiene, pero no durante la protección', () => {
  const st = Hueso.nuevo(ids, 0);
  assert.equal(Hueso.robar(st, 1, 0), false);
  Hueso.paso(st, Hueso.SAFE + 0.1);
  assert.equal(Hueso.robar(st, 1, 0), true);
  assert.equal(st.h, 1);
  assert.equal(Hueso.robar(st, 0, 1), false); // recién robado: protegido
});

test('no vale robarle a quien no lo tiene, robarse a uno mismo, ni un desconocido', () => {
  const st = Hueso.nuevo(ids, 0);
  Hueso.paso(st, 5);
  assert.equal(Hueso.robar(st, 1, 2), false); // el que tenía ya no es (aviso viejo)
  assert.equal(Hueso.robar(st, 0, 0), false);
  assert.equal(Hueso.robar(st, 7, 0), false);
  assert.equal(st.h, 0);
});

test('terminada la ronda no se puede robar', () => {
  const st = Hueso.nuevo(ids, 0);
  Hueso.paso(st, Hueso.DUR);
  assert.equal(Hueso.robar(st, 1, 0), false);
});

test('si se va el que lo tiene, pasa a otro con protección; si se va otro, sigue igual', () => {
  const st = Hueso.nuevo(ids, 0);
  Hueso.paso(st, 10);
  Hueso.salio(st, 2, 0.9);
  assert.equal(st.h, 0);
  assert.equal(2 in st.t, false);
  Hueso.salio(st, 0, 0);
  assert.equal(st.h, 1);
  assert.equal(st.safe, Hueso.SAFE);
  assert.equal(0 in st.t, false);
});

test('la tabla ordena por segundos con el hueso', () => {
  const st = Hueso.nuevo(ids, 0);
  Hueso.paso(st, 3);
  Hueso.robar(st, 2, 0);
  Hueso.paso(st, 8);
  assert.deepEqual(Hueso.tabla(st).map(r => r.id), [2, 0, 1]);
});

test('lo que llega por la red se limpia antes de usarlo', () => {
  const st = Hueso.nuevo(ids, 0);
  Hueso.copiar(st, { h: 1, left: 50, T: { 0: 4.5, 1: 'x', 9: 100 } });
  assert.equal(st.h, 1);
  assert.equal(st.left, 50);
  assert.deepEqual(st.t, { 0: 4.5, 1: 0, 2: 0 });
  Hueso.copiar(st, { h: 9, left: -3, T: null, over: 1 });
  assert.equal(st.h, 1);
  assert.equal(st.left, 0);
  assert.equal(st.over, true);
});

test('si el dueño ya no está, el reloj corre igual y no aparece una fila fantasma', () => {
  const st = Hueso.nuevo(ids, 1);
  delete st.t[1]; // el invitado se entera de que se fue antes de que el anfitrión reasigne
  Hueso.paso(st, 1);
  assert.deepEqual(Object.keys(st.t), ['0', '2']);
  assert.equal(st.left, Hueso.DUR - 1);
  assert.ok(Hueso.tabla(st).every(r => Number.isFinite(r.s)));
});

test('si el elegido se fue antes de largar, el hueso lo tiene alguien que está', () => {
  const st = Hueso.nuevo([0, 2], 1);
  assert.equal(st.h, 0);
  Hueso.paso(st, Hueso.SAFE + 0.1);
  assert.equal(Hueso.robar(st, 2, 0), true);
});
