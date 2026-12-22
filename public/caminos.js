// Caminos paralelos: qué lado es el malo en cada tramo (y en cada vuelta, si la pista lo pide) y qué rama dibuja
// el minimapa cuando miente. Sale todo de la semilla de la carrera, así en multijugador todos ven lo mismo.
(() => {
const Caminos = (() => {
  // mezcla de enteros de 32 bits: cambia un bit de la entrada y cambia la mitad de la salida
  const mix = (a, b, c) => {
    let h = (a >>> 0) ^ Math.imul((b | 0) + 0x632be5ab, 0x9e3779b1) ^ Math.imul((c | 0) + 0x2545f491, 0x85ebca77);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16;
    return h >>> 0;
  };
  const badSide = (seed, sec, lap, perLap) => mix(seed, sec, perLap ? (lap | 0) + 1 : 0) >>> 31;
  const mapSide = (seed, sec) => mix(seed, (sec | 0) + 1000, 77) >>> 31;
  // ¿la muestra i de la pista cae en el tramo que saltea el atajo o (de o.a a o.b, con margen)? Si no, aunque pase pegado
  // (la otra vuelta de una pista doble) no estás en él.
  const MARGEN = 40;
  const enTramo = (i, o, n) => ((i - o.a + MARGEN) % n + n) % n <= ((o.b - o.a) % n + n) % n + 2 * MARGEN;
  return { badSide, mapSide, enTramo };
})();
if (typeof module !== 'undefined') module.exports = Caminos; else window.Caminos = Caminos;
})();
