# Pistas mentales y súper turbo — plan

> **Para agentes:** SUB-SKILL REQUERIDA: superpowers:executing-plans (o subagent-driven-development). Pasos con casillas `- [ ]`.

**Objetivo:** 5 pistas nuevas para pensar y con algo de locura, piezas generales para armarlas (varios tramos paralelos, lado malo por vuelta, minimapa que miente, niebla) y un súper turbo que no te tire de la pista.

**Arquitectura:** todo el juego vive en `public/index.html`. La lógica pura que se puede testear va a módulos chicos como `public/pilots.js`. Las pistas se definen en `TRACKS` con puntos de control y se ajustan con el bot de auditoría (scratchpad, `loader.js` + `audit.js` + `views.js` servidos en el puerto 3200).

**Stack:** three.js r128 por CDN, Node sin dependencias, `npm test` (`node --test`). No hay lint ni typecheck.

**Diseño:** `docs/superpowers/specs/2026-12-21-pistas-mentales-y-super-turbo-design.md`

## Restricciones globales
- No instalar paquetes. No commitear ni pushear sin pedido. Commits convencionales.
- Las 19 pistas existentes se juegan igual: mismo lugar de sus tramos paralelos, sorteo una vez por carrera.
- Súper turbo: 8 toques de derrape en 3,2 s, recarga 20 s, duración 4,5 s (Turbo 1) a 6 s (Turbo 5).
- Cada pista nueva: 2,2 a 3,6 km, saltos que aterrizan en recta, nada que se pise salvo el puente previsto.

## Foco de revisión
1. Un auto que está en vuelta distinta que el jugador (rival o rival online) ve el lado malo de su vuelta, no el del jugador.
2. Varios tramos en una pista: ninguno pisa al otro ni a sus ramas, atajos, rampas, badenes, puentes.
3. Súper turbo activado justo antes de un salto, dentro de un atajo, en una cornisa y sobre hielo.
4. Invitado en multijugador con semilla grande (32 bits): misma secuencia de lados malos que el anfitrión.
5. Minimapa de Ocho: se redibuja en cada carrera con la rama sorteada, y nunca muestra un camino que no existe.

---

### Tarea 1: reglas puras (sorteo por vuelta y duración del turbo)
**Archivos:** crear `public/caminos.js`, modificar `public/pilots.js`, tests `test/caminos.test.js`, `test/pilots.test.js`.
**Produce:** `Caminos.badSide(seed:number, sec:number, lap:number, perLap:boolean) → 0|1`; `Pilots.supT(st:number[]) → segundos`.
- [ ] Test: `badSide` da 0 o 1; mismo resultado con los mismos argumentos; con `perLap=false` no depende de `lap`; con `perLap=true` en 200 vueltas da los dos valores y no es siempre igual a la vuelta anterior; semillas de 32 bits funcionan.
- [ ] Test: `supT([..turbo 1..])===4.5`, `supT(turbo 5)===6`, `supT(turbo 3)===5.25`, valor inválido → 5.25.
- [ ] Correr `npm test`: fallan.
- [ ] Implementar (hash entero de seed, sec, lap; `supT=4.5+(t-1)*.375`).
- [ ] `npm test`: pasan.

### Tarea 2: varios tramos paralelos y lado malo por vuelta
**Archivos:** `public/index.html`.
**Consume:** `Caminos.badSide`. **Produce:** `PARS` (lista de tramos `{a,b,L,side,hf,trap,br,o,items,tracks,mat,sec}`), `parView(lap)`, `trapBad(p,lap)`, `parSeed` de 32 bits.
- [ ] `cur.par` acepta un objeto o una lista. La búsqueda se repite por tramo, excluyendo ±40 muestras alrededor de los tramos ya puestos y chocando también contra sus ramas. Memo por pista guarda la lista.
- [ ] Todo lo que usaba `PAR` recorre `PARS`: dibujo de la rama, fardos, isla, trampas, huellas, minimapa, rivales (`aiPO`, `aiAt`, elección por tramo y vuelta).
- [ ] Trampas: cada charco y ripio sabe su tramo y lado; `trapBad(p,lap)` decide si frena. El jugador usa su vuelta; cada rival la suya. `parView(lap)` pinta lo que ve el jugador y se llama al largar y cuando el jugador cambia de vuelta.
- [ ] `parSeed` pasa a 32 bits: `startRace` lo sortea en solo; `goMP` lo manda en `ps`; el invitado lo lee `m.ps>>>0`. `cur.parLap` activa el sorteo por vuelta.
- [ ] Verificar: las 9 pistas existentes ponen su tramo en el mismo lugar que antes (comparar `a`, `L`, `hf`, `side` con los valores de `main`), vueltas completas, `npm test`.

### Tarea 3: minimapa que miente y niebla
**Archivos:** `public/index.html`.
- [ ] `cur.mapLie`: el minimapa dibuja cada tramo por una sola rama (ruta corrida o rama), sorteada con un bit de `parSeed` independiente del lado malo; se redibuja al largar.
- [ ] `cur.fogNear`, `cur.fogFar`: reemplazan 140 y 560 en `THREE.Fog`.
- [ ] `cur.noMap`: oculta el recuadro del minimapa en esa pista (y lo vuelve a mostrar en las demás).
- [ ] Verificar en el navegador con una pista de prueba temporal.

### Tarea 4: súper turbo
**Archivos:** `public/index.html` (y estilos del botón).
**Consume:** `Pilots.supT`.
- [ ] Piloto automático: si estás en un camino de `SCUT` (atajo, bifurcación o rama), apunta a ese camino; si no, a la ruta. Distancia de mira = entre 18 y 40 m según velocidad. Si el jugador dobla, manda su dirección (no la mezcla 40/60 de hoy).
- [ ] Velocidad tope por peligro: lista precomputada en `buildTrack` de velocidad segura por muestra (rampas, badenes, ríos, cornisas sin baranda, lava) y por camino con rampa; el turbo toma el mínimo de lo que tiene adelante. Los valores se ajustan con el bot.
- [ ] Duración `Pilots.supT(P.d.st)`.
- [ ] Indicador en `#bDrift`: puntitos de toques (0 a 8), estado andando con barra que baja, recarga con barra que sube, «listo» marcado. En teclado igual (el botón se ve en pantalla). Se actualiza en el bucle sin tocar el DOM si no cambió.
- [ ] Verificar: bot que activa el turbo en 40 puntos de cada una de las 24 pistas (y dentro de cada atajo): sin respawns, sin salir del camino más de 1 s; `npm test`; captura del botón en escritorio y celular.

### Tarea 5: las cinco pistas
**Archivos:** `public/index.html` (`TRACKS`), `server.js` si valida ids de pista.
- [ ] Encrucijada (bosque): 3 tramos `par` con `parLap:1`, saltos, charcos.
- [ ] Oasis (desierto): 2 atajos escondidos (uno con rampa sobre río al final, otro seguro), 1 tramo paralelo.
- [ ] Ocho (ciudad): ocho con puente (`elev`), 1 tramo paralelo con `mapLie`.
- [ ] Niebla (nieve): `fogNear/fogFar` cortos, `noMap:1`, hielo, lomas (`whoops`), 1 tramo paralelo con `parLap:1`, 1 atajo.
- [ ] Caldera (volcán): `cliff`, rampas sobre lava, lago de lava, atajo por el borde del lago, 1 tramo paralelo.
- [ ] Para cada una: `audit.all` ok (salvo la diferencia buscada de los tramos), tramos parejos sin trampas (< 0,5 s), vuelta completa por bueno y por malo, súper turbo sin respawns, vista desde el auto, largo entre 2,2 y 3,6 km.

### Tarea 6: cierre
- [ ] Ayuda del juego: mencionar el indicador del súper turbo.
- [ ] `npm test`, consola limpia, partida real en el navegador en cada pista nueva.
- [ ] Revisión final del branch con un revisor nuevo; arreglar Críticos e Importantes.
