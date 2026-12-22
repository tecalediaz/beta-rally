// Cortar una curva no sirve: si te metés en el pasto y volvés más adelante de lo que manejaste,
// volvés adonde saliste. El avance se cuenta en muestras de la pista; lo manejado, en metros.
(() => {
const Cortes = (() => {
  const GAIN = 12; // metros de regalo que se perdonan
  const BOCA = 10; // muestras de tolerancia en la entrada y la salida de un camino aparte
  const ENTRADA = 30; // metros de un atajo en los que todavía vale haberle errado a la boca
  // via: el camino aparte en el que vas ({ o, a, b, len, t }: a y b en muestras como el avance, len y t en metros); null en la ruta
  const nuevo = prog => ({ ok: prog, via: null, m: 0, deep: false });
  // metros que había que manejar para ir de donde saliste hasta donde volviste. En un atajo el avance corre más rápido
  // que las ruedas, así que ahí se mide con los metros del atajo.
  const falta = (st, prog, seg, via) => {
    const v = st.via;
    if (v && via && v.o === via.o && v.a === via.a) return via.t - v.t;
    if (!v && via && via.t <= ENTRADA && st.ok <= via.a + BOCA) return (via.a - st.ok) * seg + via.t;
    if (v && !via && prog >= v.b - BOCA) return v.len - v.t + (prog - v.b) * seg;
    return (prog - st.ok) * seg;
  };
  // avance adonde hay que devolver el auto si lo que va en el pasto ya es un corte; si no, null
  const castigo = (st, prog, seg, via = null) => (st.deep && falta(st, prog, seg, via) - st.m > GAIN ? st.ok : null);
  // un paso de física: on = sobre el camino o un atajo; deep = metido en el pasto; moved = metros de este paso
  const paso = (st, { on, deep, prog, seg, moved, via = null }) => {
    if (!on) { st.m += moved; if (deep) st.deep = true; return null; }
    const back = castigo(st, prog, seg, via);
    if (back == null) { st.ok = prog; st.via = via; }
    st.m = 0; st.deep = false;
    return back;
  };
  return { GAIN, nuevo, paso, castigo };
})();
if (typeof module !== 'undefined') module.exports = Cortes; else window.Cortes = Cortes;
})();
