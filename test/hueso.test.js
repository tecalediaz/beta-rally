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

// ronda de dos con el tiempo ya jugado: 0 lleva a, 1 lleva b, el hueso lo tiene h y quedan left segundos
const ronda = (a, b, h, left) => Object.assign(Hueso.nuevo([0, 1], h), { t: { 0: a, 1: b }, left, safe: 0 });
const correr = (st, seg) => { for (let i = 0; i < seg * 100 && !st.over; i++) Hueso.paso(st, 0.01); };

test('el que va atrás suma doble; el que va primero, normal', () => {
  const atras = ronda(80, 0, 1, 40), primero = ronda(80, 0, 0, 40);
  correr(atras, 10); correr(primero, 10);
  assert.ok(Math.abs(atras.t[1] - 20) < 0.1, String(atras.t[1]));
  assert.ok(Math.abs(primero.t[0] - 90) < 0.1, String(primero.t[0]));
  assert.equal(Hueso.ritmo(Hueso.nuevo(ids, 0)), 1); // al arrancar nadie va atrás
});

test('si se acaba el tiempo y lo tiene uno que va atrás, hay alargue hasta que lo pasa', () => {
  const st = ronda(80, 10, 1, 1);
  correr(st, 2);
  assert.equal(st.over, false);
  assert.equal(Hueso.alargue(st), true);
  correr(st, 60);
  assert.equal(st.over, true);
  assert.equal(Hueso.tabla(st)[0].id, 1);
});

test('en el alargue, si el que va primero lo recupera, gana en el acto', () => {
  const st = ronda(80, 10, 1, 1);
  correr(st, 5);
  assert.equal(Hueso.robar(st, 0, 1), true);
  Hueso.paso(st, 0.01);
  assert.equal(st.over, true);
  assert.equal(Hueso.tabla(st)[0].id, 0);
});

test('si se acaba el tiempo y lo tiene el que va primero, termina sin alargue', () => {
  const st = ronda(80, 30, 0, 1);
  correr(st, 2);
  assert.equal(st.over, true);
  assert.equal(Hueso.alargue(st), false);
});

test('el alargue se acelera y nunca se hace eterno', () => {
  const st = ronda(119, 0, 1, 0.01);
  correr(st, 45);
  assert.equal(st.over, true);
  const siete = Object.assign(Hueso.nuevo([0, 1, 2, 3, 4, 5, 6], 1), { t: { 0: 110, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, left: 0.01 });
  let seg = 0; // peor caso: se lo van robando entre los que van atrás
  for (; !siete.over && seg < 600; seg += 2.1) { correr(siete, 2.1); Hueso.robar(siete, siete.h % 6 + 1, siete.h); }
  assert.ok(seg < 120, String(seg));
});

test('manda el anfitrión: si el invitado cerró la ronda antes de tiempo, la reabre', () => {
  const st = ronda(80, 10, 0, 0.01);
  Hueso.paso(st, 0.02);
  assert.equal(st.over, true);
  Hueso.copiar(st, { h: 1, left: 0, x: 12, T: { 0: 80, 1: 11 }, over: 0 });
  assert.equal(st.over, false);
  assert.equal(st.h, 1);
  assert.equal(Hueso.ritmo(st), 3);
});

test('el que da vuelta la ronda gana por al menos una décima, para que todos vean el mismo ganador', () => {
  const st = ronda(80, 79, 1, 0.01);
  correr(st, 30);
  assert.equal(st.over, true);
  const visto = Hueso.nuevo([0, 1], 1);
  Hueso.copiar(visto, { h: 1, left: 0, T: { 0: +st.t[0].toFixed(2), 1: +st.t[1].toFixed(2) }, over: 1 });
  assert.equal(Hueso.tabla(visto)[0].id, 1);
  assert.notEqual(st.t[0].toFixed(1), st.t[1].toFixed(1));
});

test('en El hueso hay 5 barros, duran más y se recargan antes que en las carreras (3, 4,5 s y 15 s)', () => {
  assert.equal(Hueso.BARRO.n, 5);
  assert.ok(Hueso.BARRO.dura > 4.5 && Hueso.BARRO.carga < 15);
  // uno solo no puede tener embarrado sin parar al que lleva el hueso
  assert.ok(Hueso.BARRO.carga > Hueso.BARRO.dura);
});

test('embarrado no hay súper turbo: vuelve recién cuando se va el barro y terminó de cargar', () => {
  assert.equal(Hueso.sinTurbo(0, 0), 0);
  assert.equal(Hueso.sinTurbo(0, 7), 7);
  assert.equal(Hueso.sinTurbo(12, 7), 12);
  assert.equal(Hueso.sinTurbo(3, 7), 7);
  assert.equal(Hueso.sinTurbo(-.01, -.01), 0);
});
