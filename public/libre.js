// Andar libre por todo el mapa (El hueso): qué ruta estás pisando cuando hay varias una arriba de la otra,
// el borde del mapa y los edificios. x, z, largos y alturas en metros.
(() => {
const Libre = (() => {
  const ESCALON = 1.5; // lo que el auto puede subir de golpe; más alto que eso, está arriba tuyo
  const AUTO = 1.4; // medio auto
  // rutas: las que pasan por donde estás, { j: muestra, d: distancia al eje, h: altura, lejos: muestras hasta donde venías }.
  // Gana la más alta que tengas bajo las ruedas; a la misma altura, la más cercana. null: estás en el suelo.
  const tramo = (rutas, y) => {
    const ok = rutas.filter(t => t.h <= y + ESCALON);
    if (!ok.length) return null;
    const alto = Math.max(...ok.map(t => t.h));
    return ok.filter(t => t.h > alto - 1).reduce((a, t) => (Math.abs(t.d - a.d) < .5 ? (t.lejos < a.lejos ? t : a) : t.d < a.d ? t : a));
  };
  // c: { x, z, r }, el círculo del mapa. Devuelve para dónde y cuánto empujar al auto, o null si no lo toca
  const borde = (c, x, z) => {
    const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), pen = d + AUTO - c.r;
    return pen > 0 ? { nx: dx / d, nz: dz / d, pen } : null;
  };
  // e: { x, z, sx, sz, r }, la planta de un edificio girado r
  const caja = (e, x, z) => {
    const c = Math.cos(e.r), s = Math.sin(e.r), dx = x - e.x, dz = z - e.z, u = dx * c - dz * s, v = dx * s + dz * c;
    const pu = e.sx / 2 + AUTO - Math.abs(u), pv = e.sz / 2 + AUTO - Math.abs(v);
    if (pu <= 0 || pv <= 0) return null;
    const a = pu < pv ? Math.sign(u) || 1 : 0, b = pu < pv ? 0 : Math.sign(v) || 1;
    return { nx: a * c + b * s, nz: b * c - a * s, pen: Math.min(pu, pv) };
  };
  // Encerrado entre piedras y árboles: si apretás ESPERA segundos sin alejarte más de QUIETO metros, pasás entre ellos hasta
  // quedar a ZAFA metros de ahí. true: en este paso no chocan
  const ESPERA = 3, QUIETO = 5, ZAFA = 9;
  const traba = () => ({ x: NaN, z: NaN, t: 0 });
  const trabado = (st, x, z, aprieta, dt) => {
    const pasa = st.t >= ESPERA;
    if (!(Math.hypot(x - st.x, z - st.z) <= (pasa ? ZAFA : QUIETO))) { st.x = x; st.z = z; st.t = 0; }
    else if (aprieta) st.t += dt;
    return st.t >= ESPERA;
  };
  return { ESCALON, AUTO, ZAFA, tramo, borde, caja, traba, trabado };
})();
if (typeof module !== 'undefined') module.exports = Libre; else window.Libre = Libre;
})();
