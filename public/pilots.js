// Pilotos: cinco características del 1 al 5 y lo que cada una cambia en el manejo. Sin estado: el juego y los tests lo usan igual.
(() => {
const Pilots = (() => {
  // [velocidad, aceleración, agarre, turbo, peso]
  const STATS = {
    beta:   [4, 5, 4, 5, 3],
    plomo:  [4, 3, 4, 3, 2],
    toby:   [4, 3, 3, 2, 3],
    michi:  [3, 4, 4, 3, 1],
    rocco:  [4, 4, 2, 3, 2],
    sombra: [5, 3, 3, 2, 2],
    dulce:  [2, 4, 5, 3, 1],
    nala:   [3, 3, 5, 3, 1],
    copito: [2, 5, 3, 3, 1],
    rayo:   [5, 4, 1, 4, 1],
    bambu:  [3, 2, 3, 2, 5],
    coco:   [4, 1, 3, 2, 5],
    rosita: [3, 3, 3, 2, 3],
  };
  // detalle propio: el barro no la frena, salta más lejos, casi no siente los badenes
  const PERK = { rosita: 'barro', copito: 'salto', bambu: 'pegado', coco: 'pegado' };
  const LINE = {
    beta: 'Reina del derrape: su turbo carga rapidísimo.',
    plomo: 'El más parejo: rápido y prolijo en las curvas.',
    toby: 'Todo terreno: aguanta la tierra y los golpes.',
    michi: 'Ágil: sale rápido y dobla fino, pero es livianito.',
    rocco: 'Arranca fuerte, aunque en las curvas se le va la cola.',
    sombra: 'Rapidísimo en recta.',
    dulce: 'La más precisa: dobla como sobre rieles.',
    nala: 'Curvas perfectas sin perder velocidad.',
    copito: 'Sale como un rayo y salta más lejos que nadie.',
    rayo: 'El más veloz en recta, pero dobla como puede.',
    bambu: 'Pesado y tranquilo: no siente los badenes.',
    coco: 'Un tanque: tarda en arrancar, pero no lo frena nada.',
    rosita: 'Pareja en todo, y el barro le encanta: no la frena.',
  };
  const NAMES = ['Velocidad', 'Aceleración', 'Agarre', 'Turbo', 'Peso'];
  const lvl = v => Number.isInteger(v) && v >= 1 && v <= 5 ? v : 3;
  // tramos distintos para abajo y para arriba de 3: lo = cambio en nivel 1, hi = cambio en nivel 5
  const span = (s, lo, hi) => s < 3 ? 1 + (3 - s) / 2 * lo : 1 + (s - 3) / 2 * hi;
  const mult = st => {
    const [v, a, g, t, w] = (Array.isArray(st) ? st : []).concat([3, 3, 3, 3, 3]).slice(0, 5).map(lvl);
    const turn = span(g, -.15, .15), boost = span(t, -.2, .25), heavy = span(w, .2, -.35);
    return { v: span(v, -.05, .05), a: span(a, -.18, .18), turn, grip: turn, ch: boost, bt: boost, mud: heavy, off: heavy, slow: heavy };
  };
  // súper turbo: dura de 4,5 s (Turbo 1) a 6 s (Turbo 5)
  const supT = st => 4.5 + (lvl(Array.isArray(st) ? st[3] : 0) - 1) * .375;
  return { STATS, PERK, LINE, NAMES, mult, supT };
})();
if (typeof module !== 'undefined') module.exports = Pilots; else window.Pilots = Pilots;
})();
