// Reglas del modo El hueso: lo lleva uno, se lo robás chocándolo y gana quien más segundos lo tuvo.
// El anfitrión es el árbitro; los demás guardan una copia para mostrarla.
(() => {
const Hueso = (() => {
  const DUR = 120, SAFE = 2; // segundos de ronda y de protección después de cada robo
  const nuevo = (ids, h) => ({ h: ids.includes(h) ? h : ids[0], t: Object.fromEntries(ids.map(id => [id, 0])), left: DUR, safe: SAFE, over: false });
  const paso = (st, dt) => {
    if (st.over) return;
    const d = Math.min(dt, st.left);
    if (st.h in st.t) st.t[st.h] += d; // el invitado puede enterarse antes de que se fue el dueño
    st.left -= d; st.safe -= d;
    if (st.left <= 1e-9) { st.left = 0; st.over = true; }
  };
  // by le roba a from; from es quien lo tenía en la pantalla de by (si ya cambió, no vale)
  const robar = (st, by, from) => {
    if (st.over || st.safe > 0 || from !== st.h || by === st.h || !(by in st.t)) return false;
    st.h = by; st.safe = SAFE; return true;
  };
  // alguien se fue; r en [0,1) elige quién lo recibe si era el que lo tenía
  const salio = (st, id, r) => {
    delete st.t[id];
    const ids = Object.keys(st.t).map(Number);
    if (st.h === id && ids.length) { st.h = ids[Math.floor(r * ids.length)]; st.safe = SAFE; }
  };
  const tabla = st => Object.entries(st.t).map(([id, s]) => ({ id: +id, s })).sort((a, b) => b.s - a.s || a.id - b.id);
  // copia lo que manda el anfitrión, descartando lo que no tenga sentido
  const copiar = (st, m) => {
    if (m.h in st.t) st.h = +m.h;
    if (Number.isFinite(m.left)) st.left = Math.max(0, Math.min(DUR, m.left));
    for (const id in st.t) { const v = m.T ? m.T[id] : undefined; if (Number.isFinite(v)) st.t[id] = v; }
    if (m.over) st.over = true;
  };
  return { DUR, SAFE, nuevo, paso, robar, salio, tabla, copiar };
})();
if (typeof module !== 'undefined') module.exports = Hueso; else window.Hueso = Hueso;
})();
