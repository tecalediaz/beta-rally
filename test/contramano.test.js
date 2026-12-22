const test = require('node:test');
const assert = require('node:assert/strict');
const Contramano = require('../public/contramano.js');

// maneja m metros (negativo: en contra) de a pasos de 10 cm; devuelve cuántos pasos quedaron frenados
const manejar = (st, m) => { let n = 0; for (let i = 0; i < Math.round(Math.abs(m) * 10); i++) if (Contramano.paso(st, Math.sign(m) * 0.1)) n++; return n; };

test('ir para adelante nunca frena, por más larga que sea la carrera', () => {
  const st = Contramano.nuevo();
  assert.equal(manejar(st, 5000), 0);
});

test('se puede retroceder un poco para destrabarse, pero no más', () => {
  const st = Contramano.nuevo();
  manejar(st, 1000); // lo ya manejado no da crédito para volver
  assert.equal(manejar(st, -(Contramano.LIM - 1)), 0);
  assert.ok(manejar(st, -3) > 0);
});

test('en el límite sigue frenado hasta que va para adelante', () => {
  const st = Contramano.nuevo();
  manejar(st, -(Contramano.LIM + 5));
  assert.equal(Contramano.paso(st, -0.1), true);
  assert.equal(Contramano.paso(st, 0), false); // quieto no hay nada que frenar
  assert.equal(manejar(st, 5), 0);
  assert.equal(manejar(st, -4), 0); // recuperó 5 m, puede volver 4
  assert.ok(manejar(st, -3) > 0);
});

test('no se puede volver de a poquito', () => {
  const st = Contramano.nuevo();
  let neto = 0;
  for (let k = 0; k < 50; k++) {
    for (let i = 0; i < 100; i++) if (!Contramano.paso(st, -0.1)) neto -= 0.1;
    manejar(st, 2); neto += 2;
  }
  assert.ok(neto >= -Contramano.LIM - 0.01, String(neto));
});

test('en una curva cuenta los metros de la pista, no los que se ahorran yendo por adentro', () => {
  // curva de 30 m de radio con el centro del lado positivo: a 15 m para adentro se maneja la mitad
  const T = a => [Math.cos(a), Math.sin(a)], d = 0.1;
  const f = lat => Contramano.escala(T(-d), T(0), T(d), 2 * d * 30, lat);
  assert.ok(Math.abs(f(15) - 2) < 0.02, String(f(15)));
  assert.ok(Math.abs(f(-15) - 2 / 3) < 0.02, String(f(-15)));
  assert.equal(f(0), 1);
  assert.ok(f(29.9) <= 4 && f(200) <= 4 && f(200) > 0); // cerca del centro no se dispara ni cambia de signo
  assert.ok(Math.abs(Contramano.escala([1, 0], [1, 0], [1, 0], 4, 20) - 1) < 1e-9); // recta
});

test('si aparece en la ruta muy atrás de donde había llegado, hay que devolverlo', () => {
  const st = Contramano.nuevo(100); // muestras de 2 m
  assert.equal(Contramano.enRuta(st, 500, 2), false);
  assert.equal(Contramano.enRuta(st, 500 - (Contramano.VUELTA / 2 - 1), 2), false); // al salir de un atajo el avance puede bajar un poco
  assert.equal(Contramano.enRuta(st, 500 - (Contramano.VUELTA / 2 + 1), 2), true);
  assert.equal(st.tope, 500);
});

test('si el juego lo manda para atrás (lava, vacío), puede seguir desde ahí', () => {
  const st = Contramano.nuevo(500);
  assert.equal(Contramano.castigado(st, 510, 45), 465); // 510: se cayó más adelante de lo último que pisó en la ruta
  assert.equal(Contramano.enRuta(st, 465, 2), false);
});

test('tirarse al vacío varias veces no sirve para volver', () => {
  const st = Contramano.nuevo(500);
  let p = 500;
  for (let k = 0; k < 10; k++) { p = Contramano.castigado(st, p, 14); Contramano.enRuta(st, p, 2); p -= 5; }
  assert.equal(Contramano.castigado(st, p, 14), 486);
});
