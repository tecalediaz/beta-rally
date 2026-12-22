// Tests del sorteo de los caminos paralelos (public/caminos.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Caminos = require('../public/caminos.js');

test('el lado malo es 0 o 1 y siempre el mismo con los mismos datos', () => {
  for (const seed of [0, 1, 7, 123456, 0x7fffffff, 0xffffffff, 2 ** 31 + 5])
    for (let sec = 0; sec < 3; sec++) for (let lap = 0; lap < 5; lap++) {
      const v = Caminos.badSide(seed, sec, lap, true);
      assert.ok(v === 0 || v === 1, `${seed} ${sec} ${lap}`);
      assert.equal(Caminos.badSide(seed, sec, lap, true), v);
    }
});

test('sin sorteo por vuelta no depende de la vuelta', () => {
  for (let seed = 0; seed < 50; seed++) for (let sec = 0; sec < 3; sec++) {
    const v = Caminos.badSide(seed * 7919, sec, 0, false);
    for (let lap = 1; lap < 6; lap++) assert.equal(Caminos.badSide(seed * 7919, sec, lap, false), v);
  }
});

test('con sorteo por vuelta cambia entre vueltas', () => {
  const seed = 987654321, v = [];
  for (let lap = 0; lap < 200; lap++) v.push(Caminos.badSide(seed, 1, lap, true));
  const ones = v.filter(x => x).length, changes = v.filter((x, i) => i && x !== v[i - 1]).length;
  assert.ok(ones > 60 && ones < 140, `unos: ${ones}`);
  assert.ok(changes > 60, `cambios: ${changes}`);
});

test('las semillas y los tramos reparten parejo', () => {
  for (let sec = 0; sec < 3; sec++) {
    let ones = 0; for (let s = 0; s < 400; s++) ones += Caminos.badSide((s * 2654435761) >>> 0, sec, 0, false);
    assert.ok(ones > 150 && ones < 250, `tramo ${sec}: ${ones}`);
  }
  let diff = 0; for (let s = 0; s < 200; s++) diff += Caminos.badSide(s, 0, 0, false) !== Caminos.badSide(s, 1, 0, false);
  assert.ok(diff > 60, `tramos distintos: ${diff}`);
});

test('la rama que dibuja el minimapa no sigue al lado malo', () => {
  let same = 0, ones = 0;
  for (let s = 0; s < 400; s++) { const m = Caminos.mapSide(s * 977, 0); assert.ok(m === 0 || m === 1); ones += m; same += m === Caminos.badSide(s * 977, 0, 0, false) }
  assert.ok(ones > 150 && ones < 250, `unos: ${ones}`);
  assert.ok(same > 150 && same < 250, `coincide: ${same}`);
});

test('un atajo solo cuenta si venís por su tramo de la pista', () => {
  const n = 1373, o = { a: 469, b: 557 };
  assert.equal(Caminos.enTramo(469, o, n), true);
  assert.equal(Caminos.enTramo(520, o, n), true);
  assert.equal(Caminos.enTramo(580, o, n), true);   // recién salido
  assert.equal(Caminos.enTramo(1311, o, n), false); // la otra vuelta, que pasa pegada
  assert.equal(Caminos.enTramo(100, o, n), false);
  assert.equal(Caminos.enTramo(1311 - n, o, n), false); // antes de la largada
});

test('un atajo que cruza la largada vale de los dos lados', () => {
  const o = { a: 980, b: 30 };
  assert.equal(Caminos.enTramo(995, o, 1000), true);
  assert.equal(Caminos.enTramo(10, o, 1000), true);
  assert.equal(Caminos.enTramo(500, o, 1000), false);
});
