// No se puede correr en contra: se perdonan unos metros para destrabarse y ahí el auto se frena.
// Se cuentan los metros netos en contra según la dirección del camino por donde vas, no el avance en la vuelta,
// que puede pegar saltos al entrar o salir de un atajo.
(() => {
const Contramano = (() => {
  const LIM = 15; // metros que se pueden retroceder
  const VUELTA = 40; // metros de avance que se puede perder en la ruta: el avance salta un poco al salir de un atajo
  const nuevo = (prog = 0) => ({ m: 0, tope: prog, base: prog }); // en muestras de la pista: lo más lejos que llegó y desde dónde se mide si volvió
  // avance: metros de este paso a favor del camino (negativo: en contra); true = hay que frenarlo
  const paso = (st, avance) => {
    st.m = Math.max(0, st.m - avance);
    if (st.m <= LIM) return false;
    st.m = LIM;
    return true;
  };
  // metros de pista por cada metro manejado a lat metros del centro: yendo por adentro de una curva se avanza (o se vuelve) más.
  // a, t y b son las direcciones [x, z] un poco antes, acá y un poco después, separadas por largo metros
  const escala = (a, t, b, largo, lat) => {
    const curva = ((b[0] - a[0]) * -t[1] + (b[1] - a[1]) * t[0]) / largo;
    return 1 / Math.max(0.25, 1 - curva * lat);
  };
  // pisando la ruta: true si cruzó por el pasto a un tramo anterior y hay que devolverlo a la base
  const enRuta = (st, prog, seg) => {
    if ((st.base - prog) * seg > VUELTA) return true;
    st.base = Math.max(st.base, prog); st.tope = Math.max(st.tope, prog);
    return false;
  };
  // lava o vacío: adónde lo manda el juego, contando desde lo más lejos que llegó para que caerse no sirva para volver
  const castigado = (st, prog, atras) => (st.base = Math.max(prog, st.tope) - atras);
  return { LIM, VUELTA, nuevo, paso, escala, enRuta, castigado };
})();
if (typeof module !== 'undefined') module.exports = Contramano; else window.Contramano = Contramano;
})();
