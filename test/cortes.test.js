// Tests de la regla contra cortar curvas (public/cortes.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Cortes = require('../public/cortes.js');

const seg = 2; // metros por muestra
const paso = (st, o) => Cortes.paso(st, { seg, on: false, deep: false, moved: 0, prog: st.ok, ...o });

test('manejando por el camino no pasa nada', () => {
  const st = Cortes.nuevo(0);
  for (let p = 1; p <= 500; p++) assert.equal(paso(st, { on: true, prog: p, moved: 2 }), null);
  assert.equal(st.ok, 500);
});

test('cortar por el pasto devuelve al punto donde salió', () => {
  const st = Cortes.nuevo(100);
  paso(st, { deep: true, prog: 110, moved: 10 });
  paso(st, { deep: true, prog: 130, moved: 10 });
  // volvió 30 muestras (60 m) más adelante habiendo manejado 30 m
  assert.equal(paso(st, { on: true, prog: 130, moved: 10 }), 100);
  assert.equal(st.ok, 100);
});

test('abrirse (manejar más de lo que avanza) no se castiga', () => {
  const st = Cortes.nuevo(100);
  paso(st, { deep: true, prog: 110, moved: 40 });
  assert.equal(paso(st, { on: true, prog: 120, moved: 10 }), null);
  assert.equal(st.ok, 120);
});

test('pisar la banquina sin meterse en el pasto no se castiga aunque acorte', () => {
  const st = Cortes.nuevo(0);
  paso(st, { prog: 20, moved: 5 });
  assert.equal(paso(st, { on: true, prog: 40, moved: 5 }), null);
});

test('hasta GAIN metros de regalo se perdonan', () => {
  const st = Cortes.nuevo(0);
  paso(st, { deep: true, prog: 5, moved: 10 });
  assert.equal(paso(st, { on: true, prog: (10 + Cortes.GAIN) / seg, moved: 0 }), null);
});

test('castigo avisa mientras todavía está en el pasto (respawn y meta)', () => {
  const st = Cortes.nuevo(100);
  paso(st, { deep: true, prog: 130, moved: 5 });
  assert.equal(Cortes.castigo(st, 130, seg), 100);
  assert.equal(Cortes.castigo(st, 103, seg), null);
});

test('después de un corte castigado el siguiente paso arranca limpio', () => {
  const st = Cortes.nuevo(100);
  paso(st, { deep: true, prog: 130, moved: 5 });
  paso(st, { on: true, prog: 130 });
  assert.equal(paso(st, { on: true, prog: 101, moved: 2 }), null);
  assert.equal(st.ok, 101);
});

// un atajo de 100 m que vale por 120 muestras de 2 m de ruta (240 m): el avance corre 2,4 veces lo manejado
const atajo = t => ({ o: 'atajo', a: 100, b: 220, len: 100, t });
const on = prog => ({ on: true, deep: false, prog, seg: 2, moved: 1, via: null });
const enAtajo = t => ({ on: true, deep: false, prog: 100 + Math.round(t * 1.2), seg: 2, moved: 1, via: atajo(t) });
const pasto = (prog, moved) => ({ on: false, deep: true, prog, seg: 2, moved, via: null });

test('abrirse dentro de un atajo y volver a él no castiga', () => {
  const st = Cortes.nuevo(100);
  Cortes.paso(st, enAtajo(10));
  Cortes.paso(st, pasto(130, 30));
  assert.equal(Cortes.paso(st, enAtajo(42)), null);
});

test('cortar una panza del mismo atajo sí castiga', () => {
  const st = Cortes.nuevo(100);
  Cortes.paso(st, enAtajo(10));
  Cortes.paso(st, pasto(130, 20));
  assert.equal(Cortes.paso(st, enAtajo(70)), 112);
});

test('cruzar el pasto desde la ruta hasta la punta de un atajo sí castiga', () => {
  const st = Cortes.nuevo(90);
  Cortes.paso(st, on(90));
  Cortes.paso(st, pasto(100, 20));
  assert.equal(Cortes.paso(st, enAtajo(90)), 90);
});

test('errarle a la boca del atajo y entrar unos metros después no castiga', () => {
  const st = Cortes.nuevo(95);
  Cortes.paso(st, on(95));
  Cortes.paso(st, pasto(105, 28));
  assert.equal(Cortes.paso(st, enAtajo(20)), null);
});

test('salir del atajo pasado su final y volver a la ruta no castiga si manejaste lo que faltaba', () => {
  const st = Cortes.nuevo(100);
  Cortes.paso(st, enAtajo(80));
  Cortes.paso(st, pasto(215, 25));
  assert.equal(Cortes.paso(st, on(222)), null);
});

test('meterse desde el pasto lejos de la boca del atajo sí castiga', () => {
  const st = Cortes.nuevo(101);
  Cortes.paso(st, on(101));
  Cortes.paso(st, pasto(110, 25));
  assert.equal(Cortes.paso(st, enAtajo(39)), 101);
});
