# Torneo online y pistas corregidas — diseño

Aprobado por el usuario el 2026-12-20 ("sí me cierra el diseño"). Hosting: sigue en Render (decidido por el usuario).

## Por qué
Hoy una partida online es una sola carrera y termina. El usuario quiere ganas de seguir jugando: varias carreras, puntos, remontadas. Además, varias pistas tienen saltos mal puestos, atajos que no ahorran nada y caminos dobles que son un desvío lateral sin sentido, y Extremo deja cortar por cualquier parte del campo.

## Objetivos
1. Modo **Torneo** online de 2 a 7 jugadores: varias carreras seguidas con puntos acumulados, tabla entre carreras y podio final.
2. Pistas: sin saltos mal puestos, sin atajos falsos, caminos dobles en **Y** donde no se nota cuál rama conviene.
3. Extremo: no se puede cortar por el campo.

## No objetivos
- Rediseño de la interfaz y botón de pantalla completa: los lleva la sesión de UI en el worktree `beta-rally-ui` (rama `ui-redesign`).
- Bots en el torneo (en multijugador no hay bots hoy y sigue igual).
- Cuentas, ranking global, guardado entre sesiones.
- Cambiar el hosting.

## Antiobjetivos
- Que ganar la primera carrera deje el torneo decidido. Que un cambio de pista rompa la física o la IA de las demás.

## Restricciones
- Un solo archivo de cliente (`public/index.html`, three.js r128 por CDN) y un servidor Node sin dependencias (`server.js`). No se agregan paquetes.
- El servidor es un relevo sin estado: reenvía todo mensaje que no sea `create`/`join` al resto de la sala, con `f` = índice del emisor. Render free: 0,15 CPU, se duerme tras 15 min sin tráfico, un deploy reinicia el servicio y destruye las salas. Se acepta.
- No hay tests, lint ni typecheck en el proyecto. La verificación es la auditoría numérica de pistas en el navegador y partidas reales con dos pestañas.
- Sin commits ni push hasta que el usuario lo pida.

## Enfoques considerados
- **A. Estado del torneo en el servidor.** Server autoritativo, sobrevive a que el anfitrión se vaya. Pero la sala se destruye igual cuando el anfitrión sale, y obliga a tocar el relevo. Descartado.
- **B. Anfitrión autoritativo (elegido).** El anfitrión calcula puntos y reparte la tabla con mensajes nuevos; `server.js` no cambia. Mismo comportamiento que hoy si el anfitrión se va. Es una decisión mía; el usuario aprobó el diseño con "estado en el servidor" en mente, y esto lo simplifica sin cambiar lo que ve.
- **C. Torneo solo en el cliente, sin sincronizar.** Descartado: las tablas se desfasan.

## Torneo (Copa Beta)
- Se elige en el menú como tercer modo junto a "Contra la máquina" y "Con amigos". Usa la sala de "Con amigos" (código de 4 letras).
- **Formato:** copa de 4 carreras (el anfitrión puede elegir 3 a 5), con copas temáticas de pistas (Bosque, Desierto, Ciudad, Nieve, Navidad) o armada por el anfitrión.
- **Vueltas automáticas por pista** para que cada carrera dure unos 2:30 (mínimo 2 vueltas). Es decisión mía; reemplaza al "2 vueltas fijas" de la propuesta.
- **Puntos:** 12, 9, 7, 5, 4, 3, 2 por puesto. La última carrera vale doble.
- **Quién no termina:** a los 25 s de que llega el primero, el anfitrión cierra la carrera; los que faltan se ordenan por distancia recorrida y cobran por su puesto.
- **Desempate:** más victorias; si sigue igual, mejor puesto en la última carrera.
- **Entre carreras:** tabla con puntos de la carrera, total y subió/bajó; 20 s para ver la próxima pista; todos tocan "¡Listo!" y arranca cuando están todos o se acaba el tiempo.
- **Grilla invertida:** sale adelante el último de la tabla. Opción del anfitrión, activada por defecto. Es lo que mantiene la tensión.
- **Final:** podio con los 3 primeros y tabla completa.
- **Si alguien se va:** conserva sus puntos en la tabla (en gris) y deja de contar para la grilla. Si se va el anfitrión, la sala se cierra como hoy y se avisa.
- **Mensajes nuevos** (solo cliente, el servidor los reenvía tal cual): `cup` (configuración y pistas), `cres` (resultado de carrera y tabla; lleva `final` en la última), `rdy` (listo). El `go` existente suma la ronda y la grilla. Cada cliente sigue detectando su propia llegada y la manda en su estado (`d`, `tm`).

## Pistas
Reglas medibles con la auditoría que ya existe (la hago correr en el navegador sobre `buildTrack`):
- **Saltos:** recta de al menos 40 m antes de la rampa y de al menos largo de rampa + vuelo a 38 m/s + 15 m después; el aterrizaje a 30 y 38 m/s queda a menos de 4 m del eje del camino (el camino mide 16). Los saltos de río conservan su lógica. Las rampas que no cumplen se mueven a una recta que sí cumple o se sacan.
- **Atajos (`cut`):** se quedan solo si ahorran al menos 1,5 s por vuelta con el modelo de velocidad de la IA y entran y salen con menos de 35° de ángulo. Los demás se borran o se mueven.
- **Caminos dobles (`fork`) en Y:** las dos ramas salen del mismo punto y vuelven a juntarse en otro, con igual ángulo de salida (menos de 10° de diferencia) y sin cartel. La rama de la `via` mide entre 90 % y 115 % de la rama principal y se separa a lo sumo unos 35 m, para que se vean las dos. La rama corta lleva la trampa (más angosta, barro, un badén o una chicane); la larga es ancha y limpia. Diferencia de tiempo entre ramas: 0,5 s o menos.
- **Caminos ocultos que no ahorran nada** (serpiente, laberinto, rusa): se convierten en Y con trampa o se borran. Los ocultos que sí ahorran (volcán, glaciar, estrella) se revisan igual contra estas reglas.
- **Extremo:** se saca `free:1` y se cambia el texto de la pista. Pasa a usar las reglas de las demás (progreso local, 21 m/s fuera del camino, respawn a 36 m). Hoy los tramos están a 80–117 m entre sí y cruzar el campo salta hasta 976 m de ruta.

## Orden de trabajo
1. Extremo (cambio mínimo).
2. Saltos y atajos de las 19 pistas.
3. Caminos dobles en Y.
4. Torneo: primero lógica y red; las pantallas nuevas se hacen **después** de unir la rama `ui-redesign` a `main` (el usuario decide cuándo), para no pelear con el rediseño. Las pantallas reutilizan las hojas `.center/.box`.

## Quedó a criterio del que construye
Qué pistas forman cada copa, los números exactos de cada trampa y el texto de las pantallas.

## Mis decisiones, para que las revises
Anfitrión autoritativo; vueltas automáticas por largo de pista; grilla invertida activada por defecto; 25 s de gracia; umbrales de saltos y atajos; ramas de la Y de 90 %–115 %.
