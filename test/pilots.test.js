// Tests de las características de los pilotos (public/pilots.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Pilots = require('../public/pilots.js');

const IDS = ['beta', 'plomo', 'toby', 'michi', 'rocco', 'sombra', 'dulce', 'nala', 'copito', 'rayo', 'bambu', 'coco', 'rosita'];
const sum = a => a.reduce((x, y) => x + y, 0);

test('los 13 pilotos tienen cinco características del 1 al 5', () => {
  assert.deepEqual(Object.keys(Pilots.STATS).sort(), [...IDS].sort());
  for (const id of IDS) {
    assert.equal(Pilots.STATS[id].length, 5, id);
    for (const v of Pilots.STATS[id]) assert.ok(Number.isInteger(v) && v >= 1 && v <= 5, id);
  }
});

test('Beta y Plomo tienen ventaja; el resto suma 14 o 15', () => {
  assert.equal(sum(Pilots.STATS.beta), 21);
  assert.equal(sum(Pilots.STATS.plomo), 16);
  for (const id of IDS.filter(i => i !== 'beta' && i !== 'plomo')) assert.ok([14, 15].includes(sum(Pilots.STATS[id])), id);
});

test('Beta es la mejor por poco: ninguno la supera en más de una característica', () => {
  for (const id of IDS.filter(i => i !== 'beta'))
    assert.ok(Pilots.STATS[id].filter((v, i) => v > Pilots.STATS.beta[i]).length <= 1, id);
});

test('todo en 3 maneja como hoy', () => {
  const m = Pilots.mult([3, 3, 3, 3, 3]);
  for (const k of ['v', 'a', 'turn', 'grip', 'ch', 'bt', 'mud', 'off', 'slow']) assert.equal(m[k], 1, k);
});

test('los extremos quedan dentro de los rangos del diseño', () => {
  const lo = Pilots.mult([1, 1, 1, 1, 1]), hi = Pilots.mult([5, 5, 5, 5, 5]);
  assert.ok(Math.abs(lo.v - 0.95) < 1e-9 && Math.abs(hi.v - 1.05) < 1e-9);
  assert.ok(Math.abs(lo.a - 0.82) < 1e-9 && Math.abs(hi.a - 1.18) < 1e-9);
  assert.ok(Math.abs(lo.turn - 0.85) < 1e-9 && Math.abs(hi.turn - 1.15) < 1e-9);
  assert.ok(Math.abs(lo.ch - 0.8) < 1e-9 && Math.abs(hi.ch - 1.25) < 1e-9);
  // peso: 1 frena más (+20 %), 5 frena mucho menos (−35 %)
  assert.ok(Math.abs(lo.mud - 1.2) < 1e-9 && Math.abs(hi.mud - 0.65) < 1e-9);
});

test('valores raros caen en 3', () => {
  assert.deepEqual(Pilots.mult(undefined), Pilots.mult([3, 3, 3, 3, 3]));
  assert.deepEqual(Pilots.mult([9, 0, 'x', null, 3]), Pilots.mult([3, 3, 3, 3, 3]));
});

test('detalles: Rosita barro, Copito salto, Bambú y Coco pegados', () => {
  assert.equal(Pilots.PERK.rosita, 'barro');
  assert.equal(Pilots.PERK.copito, 'salto');
  assert.equal(Pilots.PERK.bambu, 'pegado');
  assert.equal(Pilots.PERK.coco, 'pegado');
});

test('el súper turbo dura de 4,5 s (Turbo 1) a 6 s (Turbo 5)', () => {
  assert.equal(Pilots.supT([3, 3, 3, 1, 3]), 4.5);
  assert.equal(Pilots.supT([3, 3, 3, 3, 3]), 5.25);
  assert.equal(Pilots.supT([3, 3, 3, 5, 3]), 6);
  assert.equal(Pilots.supT(Pilots.STATS.beta), 6);
  assert.equal(Pilots.supT([3, 3, 3, 9, 3]), 5.25);
  assert.equal(Pilots.supT(undefined), 5.25);
});
