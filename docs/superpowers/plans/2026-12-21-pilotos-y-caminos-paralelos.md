# Pilotos y caminos paralelos — plan

> Ejecución en línea (como el plan anterior). Spec: `docs/superpowers/specs/2026-12-21-pilotos-y-caminos-paralelos-design.md`.

## Restricciones globales
- Sin paquetes nuevos; `npm test` (`node --test`). Sin commits hasta que el usuario lo pida.
- Textos en español rioplatense. `server.js` solo cambia por el nombre Dulce.

## Tarea 1: `public/pilots.js` con tests
- `Pilots.STATS[id] = [vel, acel, agarre, turbo, peso]` y `Pilots.PERK[id]` (`barro`, `salto`, `pegado`).
- `Pilots.mult(st)` → `{v, a, turn, grip, ch, bt, mud, off, slow}`; con todo en 3 da 1; rangos del spec.
- Tests: nivel 3 neutro, extremos dentro de rango, los 13 pilotos con valores del 1 al 5, sumas del spec (Beta 17, Plomo 16).

## Tarea 2: física y rivales
- `stepPlayer` usa los multiplicadores; `vertical` acepta `o.gmul` (salto) y `o.stick` (pegado).
- `stepAI`: velocidad, aceleración y curva según las características del rival.
- Súper turbo para todos (`driftTap`).

## Tarea 3: ficha del piloto
- Debajo de la grilla en la pestaña Piloto: nombre, cinco barras y una frase. Escritorio y celular.

## Tarea 4: caminos paralelos
- `cur.par = {a, b, side}` reemplaza las Y en 9 pistas. Antes de las tangentes, la ruta principal se corre −15·e(t) y la rama queda a +15·e(t) del eje original (30 m entre ejes), con e(t) suave en el primer y último 18 %.
- Rama de 16 m con los mismos bordes, postes y textura; isla con árboles, rocas o edificios donde e > 0,6; el tramo entero queda `busy` (sin rampas ni badenes).
- Minimapa: no dibuja la rama.

## Tarea 5: trampas sorteadas
- Charcos y ripio espejados en las dos ramas. `parApply(seed)` elige el lado malo: ahí charcos hondos (más oscuros) y ripio suelto; en el otro, charcos bajos sin efecto y huellas de ruedas.
- Solo: sorteo al largar. Multijugador: el anfitrión manda `ps` en `go`.
- Rivales: eligen rama con probabilidad de acierto según dificultad (50 → 95 %).

## Tarea 6: verificación
- Auditoría: en cada una de las 9 pistas, tiempo del bot por el lado bueno contra el malo (objetivo ≈ 2 s), rama sin pisar otra parte del circuito, ramas del mismo ancho.
- Rayo termina una vuelta por pista con el bot.
- Capturas desde el auto y ficha en 1440×900, 390×844 y 844×390. `npm test`.
