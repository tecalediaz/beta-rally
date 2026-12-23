// Súper turbo: velocidad constante y manejo semiasistido. El auto sigue solo la forma del camino, sin frenar, y las
// flechas eligen por qué parte ir. Ángulos en radianes como los del auto (0 = +z); el carril, en metros a la derecha del eje.
(() => {
const Turbo = (() => {
  const V = 75; // m/s, 270 km/h
  const ACEL = 110; // m/s², para llegar enseguida
  const MIRA = 11; // metros adelante a los que apunta
  const GIRO = 7; // rad/s como mucho
  const CORRE = 15, VUELVE = 9; // m/s de costado: apretando, y al volver solo al camino
  const vel = (v, dt) => Math.min(V, v + ACEL * dt);
  // cuánto girar para pasar por el punto que está a (dx, dz): el arco de círculo que lleva justo ahí
  const giro = (v, dx, dz, a) => {
    const e = Math.atan2(dx, dz) - a, err = Math.atan2(Math.sin(e), Math.cos(e));
    if (Math.abs(err) > 1.5) return Math.sign(err) * GIRO;
    return Math.max(-GIRO, Math.min(GIRO, 2 * v * Math.sin(err) / Math.max(4, Math.hypot(dx, dz))));
  };
  // si: 1 izquierda, -1 derecha, 0 suelto. borde: hasta dónde te deja quedarte; max: hasta dónde llegás apretando
  const carril = (c, si, dt, borde, max) => {
    if (si) return Math.max(-max, Math.min(max, c - si * CORRE * dt));
    return Math.abs(c) <= borde ? c : Math.sign(c) * Math.max(borde, Math.abs(c) - VUELVE * dt);
  };
  // rumbo después de tocar algo cuya cara mira para (nx, nz): sigue de largo por el costado
  const desviar = (a, nx, nz) => {
    const fx = Math.sin(a), fz = Math.cos(a), n = fx * nx + fz * nz;
    let tx = fx - nx * n, tz = fz - nz * n; const l = Math.hypot(tx, tz);
    if (l < .05) { tx = nz; tz = -nx; } else { tx /= l; tz /= l; }
    return Math.atan2(tx + nx * .06, tz + nz * .06);
  };
  return { V, MIRA, vel, giro, carril, desviar };
})();
if (typeof module !== 'undefined') module.exports = Turbo; else window.Turbo = Turbo;
})();
