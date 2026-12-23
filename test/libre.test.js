// Tests de andar libre por el mapa en El hueso (public/libre.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Libre = require('../public/libre.js');

const t = (j, d, h, lejos = 0) => ({ j, d, h, lejos });

test('debajo de un puente no te sube al puente', () => {
  assert.equal(Libre.tramo([t(10, 2, 7)], 0), null);
});

test('arriba del puente pisás el puente y no la ruta de abajo', () => {
  assert.equal(Libre.tramo([t(10, 2, 7), t(500, 1, 0)], 7).j, 10);
  assert.equal(Libre.tramo([t(10, 2, 7), t(500, 1, 0)], 0).j, 500);
});

test('en una hondonada pisás el fondo aunque pase un puente a ras del suelo', () => {
  assert.equal(Libre.tramo([t(10, 1, 0), t(500, 2, -6)], -6).j, 500);
  assert.equal(Libre.tramo([t(10, 1, 0), t(500, 2, -6)], 0).j, 10);
});

test('a la misma altura gana la ruta más cercana, y en la calle compartida la que ya venías siguiendo', () => {
  assert.equal(Libre.tramo([t(10, 6, 0), t(500, 3, 0)], 0).j, 500);
  assert.equal(Libre.tramo([t(10, 3, 0, 400), t(500, 3.1, 0, 2)], 0).j, 500);
});

test('el borde del mapa no se pasa: adentro no toca, afuera empuja para adentro', () => {
  const c = { x: 100, z: 50, r: 200 };
  assert.equal(Libre.borde(c, 100 + 197, 50), null);
  const b = Libre.borde(c, 100 + 205, 50);
  assert.deepEqual([b.nx, b.nz], [-1, 0].map(v => v + 0));
  assert.ok(Math.hypot(100 + 205 + b.nx * b.pen - 100, 0) < 200);
});

test('los edificios frenan en toda su planta, también girados', () => {
  const e = { x: 0, z: 0, sx: 10, sz: 24, r: 0 };
  assert.equal(Libre.caja(e, 0, 20), null);
  const p = Libre.caja(e, 0, 11);
  assert.ok(p && p.nz === 1 && 11 + p.pen > 13);
  const g = { ...e, r: Math.PI / 2 };
  assert.equal(Libre.caja(g, 0, 11), null);
  const q = Libre.caja(g, 11, 0);
  assert.ok(q && Math.abs(q.nx - 1) < 1e-9 && 11 + q.pen > 13);
});

test('trabado entre piedras: a los 3 s de acelerar sin moverte te deja pasar, y al salir vuelven a chocar', () => {
  const st = Libre.traba(), dt = 1 / 120;
  let t = 0;
  while (!Libre.trabado(st, 10, 10, true, dt) && t < 10) t += dt;
  assert.ok(Math.abs(t - 3) < .1, 'tardó ' + t);
  assert.equal(Libre.trabado(st, 12, 10, true, dt), true); // todavía adentro
  assert.equal(Libre.trabado(st, 10 + Libre.ZAFA + 1, 10, true, dt), false);
});

test('andando o parado sin acelerar nunca atraviesa nada', () => {
  const a = Libre.traba(), b = Libre.traba(), dt = 1 / 120;
  for (let i = 0; i < 1200; i++) {
    assert.equal(Libre.trabado(a, i * .1, 0, true, dt), false);
    assert.equal(Libre.trabado(b, 5, 5, false, dt), false);
  }
});
