// Conteo de vueltas. Una pista doble es un solo circuito cerrado de n muestras: el A va de 0 a mid-1 y el B
// de mid a n-1, y cada uno cuenta como una vuelta (A, B, A...). Con mid = 0 es una pista simple.
(() => {
const Vueltas = (() => {
  // vuelta (desde 1) de un auto con avance prog; 0 antes de cruzar la largada
  const vuelta = (prog, n, mid) => {
    const k = Math.floor(prog / n);
    return mid ? k * 2 + (prog - k * n >= mid ? 2 : 1) : k + 1;
  };
  // avance en el que termina una carrera de tantas vueltas
  const meta = (laps, n, mid) => (mid ? Math.floor(laps / 2) * n + (laps % 2 ? mid : 0) : laps * n);
  // circuito que toca: 0 = A, 1 = B
  const circuito = (prog, n, mid) => (mid ? (Math.max(1, vuelta(prog, n, mid)) - 1) % 2 : 0);
  return { vuelta, meta, circuito };
})();
if (typeof module !== 'undefined') module.exports = Vueltas; else window.Vueltas = Vueltas;
})();
