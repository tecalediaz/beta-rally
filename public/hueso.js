// Reglas del modo El hueso: lo lleva uno, se lo robás chocándolo y gana quien más segundos suma.
// Nadie queda sin chances: el que va atrás suma doble, y si se acaba el tiempo con el hueso en manos de uno que va atrás
// hay alargue hasta que pasa al primero (gana él) o el primero lo recupera (gana el primero).
// El anfitrión es el árbitro; los demás guardan una copia para mostrarla.
(() => {
const Hueso = (() => {
  const DUR = 120, SAFE = 2; // segundos de ronda y de protección después de cada robo
  const BARRO = { n: 5, dura: 7, carga: 8 }; // cuántos barros, segundos que frenan y segundos de recarga
  const VENTAJA = 0.1; // con cuánto hay que ganar: online los segundos viajan redondeados
  const nuevo = (ids, h) => ({ h: ids.includes(h) ? h : ids[0], t: Object.fromEntries(ids.map(id => [id, 0])), left: DUR, safe: SAFE, x: 0, over: false }); // x: segundos de alargue
  // lo máximo que sumó otro que no es el que tiene el hueso
  const rival = st => Math.max(-1, ...Object.keys(st.t).filter(id => +id !== st.h).map(id => st.t[id]));
  const alargue = st => !st.over && st.left <= 0;
  // cuánto suma por segundo el que tiene el hueso: 1 si va primero, 2 si va atrás, y en el alargue 1 más cada 10 s
  const ritmo = st => (st.t[st.h] < rival(st) ? 2 + Math.floor(st.x / 10) : 1);
  const paso = (st, dt) => {
    if (st.over) return;
    const extra = alargue(st), d = extra ? dt : Math.min(dt, st.left);
    if (st.h in st.t) st.t[st.h] += d * ritmo(st); // el invitado puede enterarse antes de que se fue el dueño
    if (extra) st.x += d; else st.left -= d;
    st.safe -= d;
    if (st.left <= 1e-9) { st.left = 0; st.over = st.t[st.h] >= rival(st) + VENTAJA; }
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
    if (Number.isFinite(m.x)) st.x = Math.max(0, m.x);
    st.over = !!m.over; // si el invitado la cerró antes de tiempo, manda el anfitrión
  };
  // segundos que faltan para poder usar el súper turbo: con barro encima no anda. carga: lo que le falta cargar; barro: lo que te queda
  const sinTurbo = (carga, barro) => Math.max(0, carga, barro);
  return { DUR, SAFE, BARRO, nuevo, ritmo, alargue, paso, robar, salio, tabla, copiar, sinTurbo };
})();
if (typeof module !== 'undefined') module.exports = Hueso; else window.Hueso = Hueso;
})();
