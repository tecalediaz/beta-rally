// Torneo: reglas de puntos, vueltas, orden de llegada, tabla y grilla. Sin estado ni red: el juego y los tests lo usan igual.
(() => {
const Cup = (() => {
  const POINTS = [12, 9, 7, 5, 4, 3, 2];

  // place desde 1; la última carrera vale doble
  const points = (place, isLast) => (POINTS[place - 1] || 0) * (isLast ? 2 : 1);

  // vueltas según el largo de la pista, para que todas las carreras duren parecido
  const lapsFor = lengthM => Math.max(2, Math.min(4, Math.round(4500 / lengthM)));

  const row = p => ({ id: p.id, char: p.char, total: 0, wins: 0, lastPlace: 0, gone: false });
  const newTable = players => players.map(row);

  const addPlayer = (table, p) => table.some(r => r.id === p.id)
    ? table.map(r => r.id === p.id ? { ...r, gone: false } : r)
    : [...table, row(p)];

  const markGone = (table, id) => table.map(r => r.id === id ? { ...r, gone: true } : r);

  // los que terminaron, por tiempo; después los demás, por lo que avanzaron (empate: orden de entrada)
  const finishOrder = racers => {
    const idx = racers.map((r, i) => ({ r, i }));
    const done = idx.filter(x => x.r.done).sort((a, b) => a.r.time - b.r.time || a.i - b.i);
    const rest = idx.filter(x => !x.r.done).sort((a, b) => b.r.prog - a.r.prog || a.i - b.i);
    return [...done, ...rest].map(x => x.r.id);
  };

  const record = (table, order, isLast) => {
    const gains = {};
    const ids = order.filter(id => table.some(r => r.id === id));
    const out = table.map(r => {
      const place = ids.indexOf(r.id) + 1;
      if (!place) return { ...r };
      const g = points(place, isLast);
      gains[r.id] = g;
      return { ...r, total: r.total + g, wins: r.wins + (place === 1 ? 1 : 0), lastPlace: place };
    });
    return { table: out, gains };
  };

  const worst = p => p || Infinity;
  const standings = table => [...table].sort((a, b) =>
    b.total - a.total || b.wins - a.wins || worst(a.lastPlace) - worst(b.lastPlace) || a.id - b.id);

  // casilleros 0..n-1 sin huecos; con grilla invertida, el último de la tabla larga adelante
  const gridSlots = (ids, standingsIds, inverted) => {
    let order = [...ids].sort((a, b) => a - b);
    if (inverted && standingsIds.length) {
      const ranked = [...standingsIds].reverse().filter(id => ids.includes(id));
      order = [...ranked, ...order.filter(id => !ranked.includes(id))];
    }
    return Object.fromEntries(order.map((id, slot) => [id, slot]));
  };

  // lo que llega del anfitrión se vuelve a armar con números enteros y textos simples (va a la pantalla)
  const int = v => Number.isFinite(+v) ? Math.trunc(+v) : 0;
  const cleanTable = t => (Array.isArray(t) ? t : []).filter(r => r && typeof r === 'object').map(r => ({
    id: int(r.id), char: typeof r.char === 'string' ? r.char : '', total: int(r.total), wins: int(r.wins), lastPlace: int(r.lastPlace), gone: !!r.gone }));
  const cleanGains = g => Object.fromEntries(Object.entries(g && typeof g === 'object' ? g : {})
    .filter(([k]) => Number.isInteger(+k)).map(([k, v]) => [k, int(v)]));

  // el anfitrión reenvía la copa cuando alguien entra: si es la misma copa, se actualiza la tabla y se conserva el estado local
  const resync = (prev, m) => !prev || !Array.isArray(m.tracks) || prev.tracks.join() !== m.tracks.join() ? null
    : { ...prev, table: cleanTable(m.table) };

  return { POINTS, points, lapsFor, newTable, addPlayer, markGone, finishOrder, record, standings, gridSlots, cleanTable, cleanGains, resync };
})();
if (typeof module !== 'undefined') module.exports = Cup; else window.Cup = Cup;
})();
