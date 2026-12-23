// Tests del manejo semiasistido del súper turbo (public/turbo.js). Correr con: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const Turbo = require('../public/turbo.js');

const DT = 1 / 120;

test('la velocidad es constante: sube rápido hasta la del súper turbo y ahí se queda', () => {
  let v = 30, t = 0;
  while (v < Turbo.V) { v = Turbo.vel(v, DT); t += DT; }
  assert.ok(t < .5, 'tarda ' + t);
  assert.equal(Turbo.vel(v, DT), Turbo.V);
  assert.equal(Turbo.vel(Turbo.V + 20, DT), Turbo.V);
});

test('el volante automático toma una horquilla de 15 m de radio sin aflojar', () => {
  // círculo de radio 15 con centro en (15, 0); arranca en (0, 0) yendo para +z, que es doblar a la derecha
  let x = 0, z = 0, a = 0, peor = 0;
  for (let i = 0; i < 240; i++) {
    const ang = Math.atan2(z, 15 - x) + Turbo.MIRA / 15, tx = 15 - 15 * Math.cos(ang), tz = 15 * Math.sin(ang);
    a += Turbo.giro(Turbo.V, tx - x, tz - z, a) * DT;
    x += Math.sin(a) * Turbo.V * DT; z += Math.cos(a) * Turbo.V * DT;
    peor = Math.max(peor, Math.abs(Math.hypot(x - 15, z) - 15));
  }
  assert.ok(peor < 2, 'se abrió ' + peor);
});

test('mirando para atrás dobla con todo en vez de quedarse derecho', () => {
  assert.ok(Math.abs(Turbo.giro(Turbo.V, 0.01, -12, 0)) > 3);
});

test('con las flechas elegís por qué parte del camino ir, y al soltar te quedás en ese carril', () => {
  let c = 0;
  for (let i = 0; i < 60; i++) c = Turbo.carril(c, 1, DT, 6, 11);
  assert.ok(c < -4 && c >= -11, 'a la izquierda: ' + c);
  let d = -4;
  for (let i = 0; i < 120; i++) d = Turbo.carril(d, 0, DT, 6, 11);
  assert.equal(d, -4);
});

test('se puede pisar el pasto apretando, y al soltar volvés solo al camino', () => {
  let c = 0;
  for (let i = 0; i < 240; i++) c = Turbo.carril(c, -1, DT, 6, 11);
  assert.equal(c, 11);
  for (let i = 0; i < 240; i++) c = Turbo.carril(c, 0, DT, 6, 11);
  assert.equal(c, 6);
});

test('un choque no lo frena: lo desvía al costado de lo que tocó', () => {
  const a = Turbo.desviar(0, 0, -1); // de frente contra una pared
  assert.ok(Math.cos(a) <= 0 && Math.abs(Math.sin(a)) > .9);
  const b = Turbo.desviar(.3, -1, 0); // de refilón contra la pared derecha
  assert.ok(Math.sin(b) < 0 && Math.cos(b) > .9);
});
