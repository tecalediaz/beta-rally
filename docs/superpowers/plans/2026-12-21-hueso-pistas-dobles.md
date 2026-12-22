# El hueso y pistas dobles — Plan

**Goal:** implementar el diseño `../specs/2026-12-21-hueso-pistas-dobles-design.md`.
**Architecture:** reglas puras en `public/*.js` (con tests de `node --test`); geometría y enganches en `public/index.html`.
**Tech Stack:** JS sin dependencias, three.js r128.

## Global Constraints
- Sin dependencias nuevas; `server.js` no cambia.
- Sin commits ni push sin permiso del usuario.
- Textos en español rioplatense.
- Las pistas actuales no pierden rampas, atajos ni charcos.
- Verificación: `npm test` (no hay lint ni typecheck) y carreras reales en el navegador.

## Review Focus
1. Manejar normal o abrirse en una curva nunca castiga; el súper turbo en automático tampoco.
2. Cortar por el pasto, respawn (R, lejos, agua) o cruzar la meta cortando no regala avance.
3. Pista doble: 2, 3 y 5 vueltas, torneo y máquina cuentan bien; la valla nunca cierra el camino propio.
4. El hueso: alguien se va (incluido el que lo tiene), entra a mitad, fin de ronda igual en todos.
5. Cambiar de modo entre rondas (hueso ↔ carrera ↔ torneo) no deja restos en HUD, menú ni botones.

### Task 1: Cortar curvas
`public/cortes.js`: `Cortes.GAIN=12`, `nuevo(prog)→{ok,m,deep}`, `paso(st,{on,deep,prog,seg,moved})→number|null`,
`castigo(st,prog,seg)→number|null`. Test `test/cortes.test.js`. En `index.html`: `P.cut` en `placeGrid`,
paso en `stepPlayer`, `respawn` aplica el castigo, la meta no cuenta con castigo pendiente.
`deep` = a más de `W/2+3.5` del eje y lejos de todo atajo/rama.

### Task 2: Súper turbo
Constante `SUPV=75` (techo de `supV`, `SUPCAP` y la corrección de rumbo), curvas `9.4/dh`, mirar hasta 150 m,
frenar más fuerte durante el súper. Verificar con el arnés que ninguna pista tenga caídas ni castigos nuevos.

### Task 3: Atajos tramposos
`forks` con `trap:1` (kind `cut`, sin `hide`, árboles/rocas que tapan el rodeo). Buscar los puntos con el arnés;
verificar con el bot: la trampa pierde 2–4 s contra la ruta.

### Task 4: Túneles
Ubicación automática después de armar los atajos (`cur.tunnels`, por defecto 1; 0 lo apaga), mallas, choque con
las paredes, sin postes ni fardos adentro, techo oculto en cámara «arriba».

### Task 5: Pistas dobles
`public/vueltas.js`: `vuelta(prog,n,mid)`, `meta(laps,n,mid)` (`mid=0` es pista simple). Test `test/vueltas.test.js`.
En `index.html`: campo `doble`, muestra `MID`, tramo compartido sin geometría repetida, vallas, HUD, minimapa,
máquina, resultados, largo para el torneo. Pistas `nudo` y `gemelas` con sus botones.

### Task 6: El hueso
`public/hueso.js`: `DUR=120`, `SAFE=2`, `nuevo(ids,h)`, `paso(st,dt)`, `robar(st,by,from)→bool`, `salio(st,id,h)`,
`tabla(st)`. Test `test/hueso.test.js`. En `index.html`: botón de modo, mensajes `go{bone,h}`, `bone`, `steal`,
HUD, hueso 3D sobre el auto, resultados, `left`.

### Task 7: Verificación y revisión
`npm test`, carreras reales, celular, dos jugadores contra el servidor local y un revisor nuevo sobre `git diff`.
