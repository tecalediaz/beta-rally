// Tests del conteo de vueltas, simple y en pistas dobles (public/vueltas.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Vueltas = require('../public/vueltas.js');

const N = 1000, MID = 450; // circuito A: muestras 0..449; circuito B: 450..999

test('pista simple: una vuelta cada N muestras y la meta a laps*N', () => {
  assert.equal(Vueltas.vuelta(-10, N, 0), 0);
  assert.equal(Vueltas.vuelta(0, N, 0), 1);
  assert.equal(Vueltas.vuelta(999, N, 0), 1);
  assert.equal(Vueltas.vuelta(1000, N, 0), 2);
  assert.equal(Vueltas.meta(3, N, 0), 3000);
});

test('pista doble: cada circuito es una vuelta, A, B, A...', () => {
  assert.equal(Vueltas.vuelta(-10, N, MID), 0);
  assert.equal(Vueltas.vuelta(0, N, MID), 1);
  assert.equal(Vueltas.vuelta(449, N, MID), 1);
  assert.equal(Vueltas.vuelta(450, N, MID), 2);
  assert.equal(Vueltas.vuelta(999, N, MID), 2);
  assert.equal(Vueltas.vuelta(1000, N, MID), 3);
  assert.equal(Vueltas.vuelta(1450, N, MID), 4);
});

test('la meta cae justo donde termina la última vuelta', () => {
  assert.equal(Vueltas.meta(1, N, MID), 450);
  assert.equal(Vueltas.meta(2, N, MID), 1000);
  assert.equal(Vueltas.meta(3, N, MID), 1450);
  assert.equal(Vueltas.meta(5, N, MID), 2450);
  for (const laps of [1, 2, 3, 4, 5]) {
    const m = Vueltas.meta(laps, N, MID);
    assert.equal(Vueltas.vuelta(m - 1, N, MID), laps);
    assert.equal(Vueltas.vuelta(m, N, MID), laps + 1);
  }
});

test('qué circuito toca: 0 es A y 1 es B; en la grilla ya toca A', () => {
  assert.equal(Vueltas.circuito(-30, N, MID), 0);
  assert.equal(Vueltas.circuito(10, N, MID), 0);
  assert.equal(Vueltas.circuito(500, N, MID), 1);
  assert.equal(Vueltas.circuito(1010, N, MID), 0);
  assert.equal(Vueltas.circuito(500, N, 0), 0);
});
