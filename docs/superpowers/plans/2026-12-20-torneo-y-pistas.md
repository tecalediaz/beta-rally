# Torneo online y pistas corregidas — Plan de implementación

> **Para quien ejecute:** usar superpowers:subagent-driven-development o superpowers:executing-plans, tarea por tarea. Los pasos usan casillas `- [ ]`.

**Meta:** modo Torneo online (varias carreras con puntos) y pistas sin saltos mal puestos, sin atajos falsos, con caminos dobles en Y y con Extremo sin campo libre.

**Arquitectura:** la lógica pura del torneo (puntos, orden, grilla, vueltas) va en `public/cup.js`, con tests de Node. El anfitrión es autoritativo: calcula la tabla y la reparte con mensajes nuevos que `server.js` ya reenvía tal cual, así que el servidor no cambia. Las pistas se corrigen con datos (`TRACKS`) y dos cambios chicos en `buildTrack`, verificados con una auditoría numérica y un bot que maneja con la física real.

**Tecnología:** `public/index.html` (three.js r128 por CDN, un bloque `{ … }` sin globales), `server.js` sin dependencias, `node --test` (viene con Node, sin paquetes nuevos).

**Spec:** `docs/superpowers/specs/2026-12-20-torneo-y-pistas-design.md`

## Restricciones globales
- No se instalan paquetes. Gestor: el repo no tiene lockfile; solo `npm start` (`node server.js`), Node >= 18.
- Sin commits ni push hasta que el usuario lo pida (regla del usuario). Cada tarea termina con un **punto de control**: lista de archivos tocados y salida de la verificación. Mensajes sugeridos para cuando pida commitear, al final.
- Todo texto visible en español rioplatense.
- `server.js` no se toca. Mensajes que no sean `create`/`join` se reenvían con `m.f` = índice del emisor y `MAX_MSG` es 16 KB.
- La sesión de UI trabaja en el worktree `../beta-rally-ui` (rama `ui-redesign`) y mantiene los ids del DOM. Las pantallas nuevas se hacen en la Tarea 7, **después** de que el usuario decida unir esa rama a `main`.
- Reglas de pista, verbatim del spec: rampa con ≥ 40 m de recta antes y ≥ largo + vuelo a 38 m/s + 15 m después; aterrizaje a 30 y 38 m/s a < 4 m del eje; atajo si ahorra ≥ 1,5 s y entra/sale con < 35°; Y: ramas con igual ángulo de salida (< 10° de diferencia), sin cartel, rama de la `via` entre 90 % y 115 % de la principal, separación máxima ~35 m, diferencia de tiempo ≤ 0,5 s.
- Puntos 12-9-7-5-4-3-2, la última carrera vale doble, 25 s de gracia tras el primero, 20 s entre carreras.

## Revisión: casos que el spec no pone a prueba
1. Un jugador se va en plena carrera o con la tabla en pantalla (conserva puntos, deja de contar para la grilla); otro entra a mitad del torneo (empieza en 0, corre desde la siguiente). → Tareas 5 y 6.
2. Quedan menos de 2 jugadores: el torneo termina con podio parcial, no se cuelga. → Tarea 6.
3. Nadie termina, o dos jugadores empatan en distancia: orden estable, puntos por puesto. → Tarea 5.
4. `cres` repetido o tardío, o `rdy` de alguien que ya se fue: no suma dos veces. → Tarea 6.
5. Tomar cualquiera de las dos ramas de una Y deja el progreso en el mismo lugar y no suma vuelta de más. → Tarea 4.

## Archivos
- Crear `public/cup.js`: lógica pura del torneo. Navegador: `window.Cup`; Node: `module.exports`.
- Crear `test/cup.test.js`: tests de `cup.js` con `node:test`.
- Modificar `package.json`: script `"test": "node --test test/"`.
- Modificar `public/index.html`: datos `TRACKS`, `buildTrack`, `stepPlayer`, `placeGrid`, flujo y red.
- Fuera del repo (no se publica): `/private/tmp/claude-501/s/929015992665/scratchpad/audit/harness.js` y `audit.js`, la auditoría y el bot, que se cargan en la pestaña del navegador en `http://localhost:3000/`.

---

### Tarea 0: Auditoría y bot de prueba (fuera del repo)

**Archivos:** crear los dos de `scratchpad/audit/` de arriba.

**Interfaces — produce** (en la pestaña, sobre `window.__G`, lo que expone el parche que ya se usó: `TRACKS, buildTrack, nearest, at, groundAt, SC, W` y getters de `cur, N, seg, PX, PZ, TX, TZ, TURN, H, BK, SPAN, SCUT, RAMPS, RIV`; se agregan `P`, `K`, `stepPlayer`, `setState(s)`):
- `audit.ramps(key): {i:number, frac:number, back:number, fwd:number, off30:number, off38:number, ok:boolean, why:string[]}[]`: aplica la regla de rampas del spec (recta = `|TURN| ≤ 0.12` por muestra).
- `audit.cuts(key): {a:number, b:number, gain:number, inDeg:number, outDeg:number, ok:boolean}[]`: `gain` en segundos con `bot.time`.
- `audit.forks(key): {a:number, b:number, ratio:number, sepMax:number, dDeg:number, dt:number, ok:boolean}[]`.
- `bot.time(key, pathOrNull, fromIdx, toIdx): number`: segundos que tarda un bot, con la física real (`stepPlayer(1/60)` con `K.up` y pure pursuit con 25 m de mirada, frenando por curvatura), en ir de `fromIdx` a `toIdx` por la ruta principal o por `pathOrNull` (un objeto de `SCUT`). Es la única fuente de tiempos.
- `audit.all(): {ramps, cuts, forks}[]` por pista, con `ok` agregado.

- [ ] **Paso 1: escribir el cargador y las cuatro funciones** con las firmas de arriba. El cargador hace `fetch('/index.html')`, reemplaza `rivalsVis(false);setNote();updateGo();\nrequestAnimationFrame(loop);` por la versión que asigna `window.__G`, y `document.write`.
- [ ] **Paso 2: correr `audit.all()` sobre las 19 pistas.** Resultado esperado (línea base del spec): rampas con `ok:false` en Raíces, Cascada, Lobo, Duna, Espejismo, Avenida, Centro, Extremo, Serpiente, Volcán, Rusa y Arbolito; los atajos con ganancia < 1,5 s de Duna, Espejismo, Avenida, Rascacielos, Puerto, Volcán, Glaciar, Serpiente, Rusa y Laberinto; 7 `forks` con `ratio` ≥ 1,3 (Lobo, Duna, Espejismo, Avenida, Centro, Serpiente, Laberinto). Guardar la salida como `baseline.json` en la misma carpeta.
- [ ] **Paso 3: punto de control.** Nada en el repo cambió.

---

### Tarea 1: Extremo sin campo libre

**Archivos:** modificar `public/index.html` (entrada `extremo` de `TRACKS`, línea ~426).

**Interfaces — consume:** `bot.time`, `P`, `K`, `stepPlayer`, `setState` de la Tarea 0. **Produce:** `TRACKS.extremo.free` indefinido.

- [ ] **Paso 1: test que falla** en el arnés, función `extremoHop()`: poner el auto fuera del camino en la fracción 0,76 de la ruta, apuntando al tramo de la fracción 0,26 (116 m en línea recta), acelerar 10 s con `stepPlayer(1/60)` y afirmar que `P.prog` nunca avanza más de 60 muestras desde la salida y que, si se aleja más de 36 m del camino cercano por más de 2,2 s, hay respawn.
- [ ] **Paso 2: correrlo.** Esperado: FALLA (el progreso salta ~976 m).
- [ ] **Paso 3: sacar `free:1` y cambiar `note`** a un texto sin "cortá por donde quieras", p. ej. «Curvas cerradas y saltos sobre el río: quedate en el camino». No tocar las líneas que usan `cur.free` (siguen sirviendo si alguna pista lo vuelve a usar).
- [ ] **Paso 4: correr `extremoHop()` y `audit.all()`.** Esperado: PASA, y el resto de las pistas igual que en `baseline.json`.
- [ ] **Paso 5: punto de control.** Archivos: `public/index.html`.

---

### Tarea 2: Saltos bien puestos en las 19 pistas

**Archivos:** modificar `public/index.html` (`buildTrack`: llamada `straight(c.f,24,.34)`; `TRACKS`: rampas `at`).

**Interfaces — consume:** `audit.ramps`. **Produce:** `RAMP_NEED(c): number`, en muestras, = `ceil((L + vuelo38(h,L) + 15) / seg) + 20` con `L` y `h` de la rampa (`c.L||cur.rampL||11`, `c.h||cur.rampH||2.3`); `vuelo38` es el alcance a 38 m/s con la misma gravedad (26) y `vy = min(20, h/L·v)` que usa `vertical()`.

- [ ] **Paso 1: test que falla:** `audit.ramps(k).every(r=>r.ok)` para las 19 pistas.
- [ ] **Paso 2: correrlo.** Esperado: FALLA con la lista de la línea base.
- [ ] **Paso 3: en `buildTrack`, cambiar `straight(c.f,24,.34)` por `straight(c.f, RAMP_NEED(c), .22)`.** Así las rampas por fracción buscan una recta que cumpla la regla en vez de la primera libre. Si una no encuentra lugar, queda sin rampa (el código ya hace `continue`).
- [ ] **Paso 4: correr `audit.ramps` y arreglar a mano lo que siga en rojo:** las rampas de río con lugar fijo (`at`) de Extremo, Volcán (las tres), Rusa y Estrella. Mover `at` hasta que `off30` y `off38` sean < 4 m; si no hay forma, borrar la rampa. Las rampas ocultas sobre una bifurcación se revisan en la Tarea 4.
- [ ] **Paso 5: ninguna rampa a menos de 16 muestras de `a` o `b` de una bifurcación** (el código ya marca esa zona como `busy`; confirmarlo con `audit.ramps` y `RAMPS`).
- [ ] **Paso 6: manejar una vuelta con el bot en 3 pistas** (Duna, Volcán, Arbolito) y verificar que no hay `respawn` por saltos.
- [ ] **Paso 7: punto de control.** Archivos: `public/index.html`; `audit.ramps` verde en las 19.

---

### Tarea 3: Atajos que valen la pena

**Archivos:** modificar `public/index.html` (`cur.shortcuts` y `forks` con `kind:'cut'` en `TRACKS`; bloque «atajos» de `buildTrack`).

**Interfaces — consume:** `audit.cuts`. **Produce:** el filtro del generador automático: aceptar un candidato solo si el ángulo de entrada y de salida es < 35°. Hoy el segundo valor (`ali`) de las cuatro pasadas `[rat,ali,nm,bk]` es 0,3 y 0,12 (unos 72° y 83°): cambiarlo a 0,82 (~35°) en las cuatro.

- [ ] **Paso 1: test que falla:** todo atajo de `audit.cuts(k)` tiene `ok:true` (`gain ≥ 1.5` y `inDeg, outDeg < 35`).
- [ ] **Paso 2: correrlo.** Esperado: FALLA con los 11 de la línea base.
- [ ] **Paso 3: filtro del generador** como arriba, y a los `cut` manuales (`forks` con `kind:'cut'`: serpiente, volcán, glaciar, laberinto ×2, rusa, estrella) ajustarles `a/ao/b/bo/via` hasta cumplir, o borrarlos.
- [ ] **Paso 4: correr `audit.cuts`.** Esperado: PASA. Una pista que se quede sin atajos está bien (`cur.shortcuts` puede ser 0).
- [ ] **Paso 5: punto de control.**

---

### Tarea 4: Caminos dobles en Y

**Archivos:** modificar `public/index.html` (`buildTrack`, bloque «bifurcaciones»; entradas `forks` de `TRACKS`; `miniBase`).

**Interfaces — produce:** una forma nueva de definir una bifurcación, junto a la vieja (`via`), que sigue valiendo:
`{a, b, ao?, bo?, side: 1|-1, bulge: number, trap?: 'narrow'|'mud'|'whoops'|'chicane', on?: 'main'|'path', w?, hide?}` → la rama se calcula como la ruta principal entre `a+ao` y `b+bo`, desplazada de costado `side · bulge · sin²(π t)` (`t` de 0 a 1). Con `bulge ≤ 35` m, las dos ramas salen con la misma dirección y se separan de a poco. `trap` se aplica a la rama `on` (`'path'` por defecto): `narrow` = `w` 10; `mud` = charcos en esa rama (`PUD`); `whoops` = badenes (`ws`); `chicane` = dos puntos `via` extra que zigzaguean. **Sin cartel** (no se llama a la rama «ATAJO»; las `hide` siguen ocultas del minimapa).

- [ ] **Paso 1: test que falla:** `audit.forks(k).every(f=>f.ok)` para las pistas con `forks` no `cut`, con `ok` = `ratio` entre 0,90 y 1,15, `sepMax` ≤ 35, `dDeg` < 10 y `|dt|` ≤ 0,5 s (`bot.time` por cada rama), **y** el test de progreso: con `bot` por cada rama, `P.prog` termina entre `b-5` y `b+5` muestras y nunca supera `b+5` antes de llegar.
- [ ] **Paso 2: correrlo.** Esperado: FALLA en las 11 de la línea base.
- [ ] **Paso 3: implementar el generador `side/bulge`** en `buildTrack`: generar la polilínea `pl` (hoy sale de la `CatmullRomCurve3` de `via`) desplazando las muestras de la ruta principal; el resto (`mkPath`, `mark`, `SCUT.push`) queda igual. Alcanza con ~10 líneas dentro del `for(const f of cur.forks||[])`.
- [ ] **Paso 4: implementar `trap`.** Reusar los mecanismos que ya existen para charcos, badenes y ancho (`w` en `mkPath`); un solo punto de entrada que lea `f.trap`.
- [ ] **Paso 5: pasar cada bifurcación a `side/bulge`**, en este orden: Raíces, Lobo, Duna, Espejismo, Avenida, Centro; después las ocultas Serpiente, Laberinto, Rusa. La trampa va en la rama más corta (la que dé `ratio < 1` o la que el bot haga más rápida). Si una pista no admite una Y que cumpla, borrar la bifurcación y decirlo.
- [ ] **Paso 6: Volcán y Glaciar** (ocultas, ya ahorran ~3 s): revisarlas contra las reglas de atajo de la Tarea 3; no se convierten en Y.
- [ ] **Paso 7: rampas sobre ramas** (Lobo `ramp:.5`, Serpiente, Rusa, Estrella): correr `audit.ramps` con la rama y aplicar la regla de aterrizaje.
- [ ] **Paso 8: verificar visualmente** el minimapa y la vista aérea de 3 pistas (Raíces, Lobo, Duna): dos caminos que salen y se juntan, sin cartel.
- [ ] **Paso 9: correr `audit.all()`.** Esperado: todo `ok`. **Punto de control.**

---

### Tarea 5: Lógica pura del torneo (`cup.js`) con tests

**Archivos:** crear `public/cup.js`, `test/cup.test.js`; modificar `package.json` (`"test": "node --test test/"`).

**Interfaces — produce** (`Row = {id:number, char:string, total:number, wins:number, lastPlace:number, gone:boolean}`; `lastPlace` 0 = todavía no corrió):
- `Cup.POINTS: number[]` = `[12,9,7,5,4,3,2]`.
- `Cup.points(place:number, isLast:boolean): number` — `place` desde 1; mayor que 7 da 0; `isLast` duplica.
- `Cup.lapsFor(lengthM:number): number` — `clamp(round(4500 / lengthM), 2, 4)`.
- `Cup.newTable(players:{id:number,char:string}[]): Row[]`.
- `Cup.addPlayer(table:Row[], p:{id:number,char:string}): Row[]` — agrega con 0 puntos si no está; si estaba `gone`, lo pone en `false`.
- `Cup.markGone(table:Row[], id:number): Row[]`.
- `Cup.finishOrder(racers:{id:number,done:boolean,time:number,prog:number}[]): number[]` — ids: los que terminaron por `time` ascendente, después los demás por `prog` descendente; empate estable (orden de entrada).
- `Cup.record(table:Row[], order:number[], isLast:boolean): {table:Row[], gains:Record<number,number>}` — suma `points(place,isLast)` a cada id de `order` que esté en la tabla (los ids ajenos se ignoran), `wins` +1 al primero, `lastPlace` = puesto; los `gone` no puntúan salvo que estén en `order`. No muta la entrada.
- `Cup.standings(table:Row[]): Row[]` — `total` desc, `wins` desc, `lastPlace` asc (0 cuenta como peor), `id` asc.
- `Cup.gridSlots(ids:number[], standingsIds:number[], inverted:boolean): Record<number,number>` — casilleros 0..n-1 compactos aunque los ids tengan huecos; sin inversión o en la primera carrera (`standingsIds` vacío): por `id` ascendente; con inversión: el último de `standingsIds` va al casillero 0.

- [ ] **Paso 1: escribir `test/cup.test.js`** con estos nombres y afirmaciones:
  - `puntos por puesto`: `points(1,false)=12`, `points(7,false)=2`, `points(8,false)=0`, `points(1,true)=24`.
  - `vueltas automáticas`: `lapsFor(1137)=4`, `lapsFor(1491)=3`, `lapsFor(1952)=2`, `lapsFor(3131)=2`.
  - `orden de llegada`: dos que terminaron (tiempos 70 y 65) delante de dos que no (prog 800 y 900) da `[B,A,D,C]`; dos con el mismo `prog` conservan el orden de entrada.
  - `record con un solo corredor o ninguno`: `order=[]` no cambia puntos; `order=[7]` con 7 fuera de la tabla se ignora.
  - `desempate`: mismos puntos, más victorias gana; mismas victorias, mejor `lastPlace`; `lastPlace 0` pierde.
  - `jugador que se fue conserva puntos`: `markGone` y `record` posterior no le suma, `standings` lo incluye.
  - `entra a mitad`: `addPlayer` lo suma con 0 y en `standings` queda último.
  - `grilla compacta`: `gridSlots([0,2,5],[2,0,5],true)` da `{5:0, 0:1, 2:2}`; sin inversión da `{0:0, 2:1, 5:2}`; primera carrera con `inverted=true` y `standingsIds=[]` da `{0:0, 2:1, 5:2}`.
- [ ] **Paso 2: `npm test`.** Esperado: FALLA («Cannot find module» / `Cup` no definido).
- [ ] **Paso 3: implementar `public/cup.js`** con las firmas de arriba; cierre con `if(typeof module!=='undefined')module.exports=Cup;else window.Cup=Cup;`.
- [ ] **Paso 4: `npm test`.** Esperado: todos pasan.
- [ ] **Paso 5: agregar `<script src="cup.js"></script>` en `public/index.html`** justo antes del bloque `{ … }` principal, y confirmar en el navegador que `window.Cup.points(1,false)===12`. **Punto de control.**

---

### Tarea 6: Torneo — flujo y red (sin pantallas)

**Archivos:** modificar `public/index.html` (variables de torneo, `setMode`, `goMP`, `onNet`, `netState`, `placeGrid`, `results`, bucle `loop`).

**Interfaces — consume:** `Cup` de la Tarea 5, `lapsFor` con `trackLen(key)`. **Produce:**
- `trackLen(key:string): number` — largo en metros: `new THREE.CatmullRomCurve3(pts, true, 'centripetal').getLength() * SC`, igual que las miniaturas.
- Estado: `let cup=null` o `{tracks:string[], laps:number[], inv:boolean, r:number, table:Row[], lastR:number, ready:Set<number>, closeT:number|null, grid:Record<number,number>}`.
- `cupStart(tracks:string[], inv:boolean): void` (anfitrión): arma `cup`, `table = Cup.newTable(...)`, manda `cup` y arranca la ronda 0.
- `cupClose(): void` (anfitrión): `order = Cup.finishOrder(...)` con los datos de `ranking()`, `Cup.record`, y manda `cres`.
- `onCres(m): void` (todos, el anfitrión también): ignora si `m.r <= cup.lastR`; aplica tabla, muestra resultados.
- `cupNext(): void` (anfitrión): `goMP()` con la ronda siguiente.
- Mensajes (JSON, el servidor los reenvía sin tocar): `{t:'cup', tracks, laps, inv}` anfitrión→todos; `{t:'go', track, laps, r, grid}` (el `go` existente más `r` y `grid: Record<id,slot>`); `{t:'cres', r, order:number[], gains:Record<number,number>, table:Row[], final:boolean}`; `{t:'rdy'}` invitado→anfitrión.
- `placeGrid()` usa `cup.grid[id] ?? id` como casillero en el modo torneo.

- [ ] **Paso 1: test que falla** en el arnés, con dos pestañas en la misma sala (bot en cada una, 1 vuelta, pistas más cortas): `cupStart(['espejismo','avenida','puerto'], true)` en el anfitrión; al terminar la ronda 0, en las dos pestañas `cup.table` es idéntica, suma 12+9 puntos al primero y segundo, y `cup.r===1`.
- [ ] **Paso 2: correrlo.** Esperado: FALLA (`cupStart` no existe).
- [ ] **Paso 3: modo.** `setMode('torneo')` pone `mp=true` y una bandera `cupMode`; `connect`, `create`, `join` funcionan igual que «amigo».
- [ ] **Paso 4: anfitrión.** En `netState` y en el chequeo de llegada propio, la primera llegada arma `cup.closeT = 25`; el bucle la descuenta; `cupClose()` corre cuando llegaron todos los que no están `gone`, o `closeT` llega a 0. Los que no terminaron quedan por `prog`.
- [ ] **Paso 5: invitados.** `onCres` fuerza `state='done'` a quien sigue corriendo; `rdy` solo cuenta si el emisor está en `table` y no `gone`; el anfitrión arranca la siguiente ronda con todos listos o a los 20 s. Último puesto de la última ronda: `final:true`.
- [ ] **Paso 6: salidas y entradas.** En `onNet` `left`: `Cup.markGone`; si el anfitrión se fue, `cup=null` y se avisa; si quedan menos de 2 no `gone`, `cupClose()` con `final:true`. En `peer` durante un torneo: `Cup.addPlayer`, corre desde la próxima ronda.
- [ ] **Paso 7: pruebas de la lista de revisión,** en el arnés con dos o tres pestañas: (a) un invitado se va a mitad de ronda → conserva puntos; entra otro → aparece con 0; (b) se van todos menos uno → podio parcial; (c) mandar dos veces el mismo `cres` → la tabla no cambia; (d) nadie termina → a los 25 s tras el primero, o al acabarse, cierra; no cuelga.
- [ ] **Paso 8: `npm test` y el test del Paso 1.** Esperado: pasan. **Punto de control.**

---

### Tarea 7: Torneo — pantallas (después de unir `ui-redesign`)

**Prerrequisito:** el usuario decide cuándo unir `refs/heads/ui-redesign` a `main`. Esta tarea no empieza antes.

**Archivos:** modificar `public/index.html` (HTML de la hoja nueva, chip de modo, selector de copa, CSS mínimo reutilizando `.center/.box`).

**Interfaces — consume:** `cup`, `onCres`, `cupNext`, `cupStart` de la Tarea 6. **Produce:** chip `data-v="torneo"` en `#optMode`; hoja `#cup` con la tabla (puesto, nombre, puntos de la carrera, total, ▲▼), cuenta de 20 s, botón «¡Listo!»; podio de 3 en el final; selector de copas.

- [ ] **Paso 1: leer los ids y clases actuales tras el merge** (la sesión de UI puede haberlos movido) y reusar el estilo de `results`.
- [ ] **Paso 2: copas** como constante `CUPS`: Bosque `[raices,cascada,lobo,rusa]`, Desierto `[duna,canon,espejismo,serpiente]`, Ciudad `[avenida,puerto,rascacielos,centro]`, Nieve `[glaciar,arbolito,estrella]`, Extremo `[extremo,vertigo,volcan,laberinto]`, y «Armar copa»: el anfitrión toca de 3 a 5 pistas del selector que ya existe. Opción «Grilla invertida» (activada).
- [ ] **Paso 3: hoja de posiciones** entre carreras y **podio** final, con los textos en español rioplatense.
- [ ] **Paso 4: probar en escritorio (1440×900) y celular (390×844 y 844×390)** con dos pestañas: ver el flujo completo, que los botones se alcancen con el pulgar y que no se tape el HUD.
- [ ] **Paso 5: punto de control.**

---

### Tarea 8: Verificación final

- [ ] **Paso 1: `npm test`** pasa y `audit.all()` da todo `ok`.
- [ ] **Paso 2: torneo real de punta a punta** con dos pestañas (copa de 3 pistas, 1 vuelta forzada solo para la prueba): puntos bien sumados, grilla invertida, final con podio.
- [ ] **Paso 3: carga:** repetir `scratchpad/loadtest.js 10 15` con el servidor sin cambios (CPU ≈ 7 % de un núcleo).
- [ ] **Paso 4: reportar** en una frase qué no se verificó (no hay lint ni typecheck en el proyecto; no se probó con jugadores reales ni en celular físico).

## Commits sugeridos (solo cuando el usuario lo pida)
`fix: Extremo sin campo libre` · `fix: saltos y atajos de todas las pistas` · `feat: caminos dobles en Y con trampas` · `feat: lógica y tests del torneo` · `feat: torneo online con puntos y grilla invertida` · `feat: pantallas del torneo`. Cada uno termina con la línea `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
