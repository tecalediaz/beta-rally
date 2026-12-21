# Cinco pistas mentales y súper turbo mejorado — diseño

## Para qué
Pedido: «crea 5 pistas nuevas con todo lo que te dije y veníamos trabajando con las pistas. Totalmente mentales». «Mentales» quiere decir las dos cosas: pistas para pensar (decisiones, engaños, memoria) con algo de locura (saltos, cornisas, lava). También: «mejora lo que es el superturbo beta, creo que tiene cosas para corregir pero miralo vos y hazlo».

Lo que se viene trabajando y estas pistas tienen que juntar: caminos paralelos que se ven iguales y cuyo lado malo se sortea; atajos escondidos; saltos que aterrizan en recta; peralte; puentes y cornisas; charcos, hielo y ripio; que haya que usar la cabeza.

## Objetivos
- 5 pistas nuevas, una por ambiente, cada una con una idea central que obliga a pensar y algo loco.
- Súper turbo que no te tire de la pista, que siga el camino por donde vas y que se vea cuándo está listo.

## No objetivos
- No cambiar las 19 pistas que ya existen (salvo lo que el nuevo código general de caminos paralelos tenga que tocar sin cambiar cómo se juegan).
- No agregar modos de juego nuevos.

## Anti-objetivos
- Una pista donde siempre conviene lo mismo: se aprende una vez y deja de ser mental.
- Trampas injustas: caer a la lava sin haber tenido cómo saberlo, o un desvío del mapa que lleva a un callejón sin salida.
- Que el súper turbo pase a ser una forma de no manejar: sigue siendo 5 s por cada 20 s.

## Enfoques considerados
1. **Pistas nuevas usando solo lo que ya existe** (un tramo paralelo por pista, atajos, saltos). Barato, pero son variaciones de lo mismo: no alcanza para «mentales».
2. **Pistas nuevas más cuatro piezas nuevas chicas y generales** (varios tramos paralelos por pista, lado malo que cambia en cada vuelta, minimapa que miente, niebla). Cada pieza sirve para una idea central y queda disponible para cualquier pista. **Elegido**: es lo que propuse y aprobaste.
3. **Mecánicas grandes nuevas** (bucles, caminos que se mueven, compuertas). Más espectacular, pero mucho riesgo de física rota y de multijugador desparejo.

## Las cinco pistas
1. **Encrucijada** (bosque): tres tramos de dos caminos por vuelta; el lado malo de cada tramo se vuelve a sortear en cada vuelta. Además saltos y charcos comunes.
2. **Oasis** (desierto): dos atajos escondidos. Uno ahorra mucho pero termina en un salto sobre el río que, encarado muy rápido o torcido, te moja; el otro es seguro y ahorra poco. Más un tramo paralelo.
3. **Ocho** (ciudad): un ocho que se cruza por un puente, con un tramo de dos avenidas iguales. El minimapa dibuja ese tramo como un desvío por una sola de las dos avenidas, elegida al azar en cada carrera: a veces es la buena y a veces la mala, así que no sirve de guía.
4. **Niebla** (nieve): niebla cerrada (se ve poco más que la curva siguiente), sin minimapa, hielo, lomas que esconden la curva, un atajo escondido y un tramo paralelo cuyo lado malo cambia en cada vuelta. Hay que memorizar el trazado y leer el tramo cada vez.
5. **Caldera** (volcán): cornisas sin baranda, saltos sobre ríos de lava y un atajo escondido por el borde del lago de lava, más corto pero sin margen. Más un tramo paralelo.

Cada pista: entre 2,2 y 3,6 km, saltos que aterrizan en recta, sin tramos que se pisen salvo en el puente previsto. Se agregan al selector de pistas y a «Copa a medida»; sus vueltas salen de la regla de la copa por largo.

## Piezas nuevas generales
- **Varios tramos paralelos por pista**: la búsqueda actual se repite para cada tramo pedido, sin que se pisen entre sí ni con atajos, rampas, badenes o puentes.
- **Lado malo por vuelta** (opción de la pista): el lado malo de cada tramo sale de la semilla de la carrera, el número de tramo y la vuelta. Cada auto lo vive según su propia vuelta: se ve y frena según la vuelta en que va el jugador; los rivales eligen y frenan según la suya. En multijugador todos tienen la misma secuencia porque la semilla la manda el anfitrión. Las pistas existentes siguen sorteando una vez por carrera.
- **Minimapa que miente** (opción de la pista): dibuja el tramo pasando por una sola de las dos ramas, elegida al azar en cada carrera, sin relación con cuál es la mala.
- **Niebla** (opción de la pista): cerca y lejos de la niebla por pista (hoy fijos en 140 y 560 m).
- **Sin minimapa** (opción de la pista): el recuadro del minimapa no se muestra en esa pista.

## Súper turbo
- El piloto automático sigue el camino por donde vas: ruta principal, rama de un tramo paralelo, atajo o bifurcación. **Si doblás, manda tu dirección**: así elegís rama o te metés en un atajo con el turbo andando, y el piloto automático sigue el camino nuevo.
- Mira más lejos cuanto más rápido va, para no zigzaguear.
- Antes de un salto, un río, una cornisa sin baranda o un tramo con lava, baja a una velocidad segura para aterrizar en el camino. Vale también en los atajos arriesgados: el súper turbo nunca te tira a la lava. Guardarlo para el atajo es una estrategia válida, pero tiene costo: 5 s cada 20 s, y el atajo aparece una vez por vuelta.
- El botón de derrape (y su versión de teclado en pantalla) muestra los toques que llevás, que está andando, cuánto le falta para estar listo y cuándo está listo.
- La característica Turbo de cada piloto cambia la duración: de 4,5 s (Turbo 1) a 6 s (Turbo 5). La recarga sigue en 20 s.
- Se sigue activando igual: 8 toques de derrape en 3,2 s.

## Lo que queda a criterio del que construye
- El trazado exacto de cada pista (puntos de control), sus saltos, peraltes, charcos y decoración, ajustados con la auditoría.
- Las velocidades seguras del súper turbo, medidas con el bot.
- Cómo se dibuja el indicador en el botón, siguiendo el estilo actual.

## Cómo se verifica
- Tests: la función del lado malo por vuelta da 0 o 1, es la misma para la misma semilla y cambia entre vueltas; la duración del súper turbo por nivel de Turbo.
- Auditoría de las 5 pistas: saltos y atajos ok, tramos paralelos parejos (sin trampas, menos de 0,5 s de diferencia entre ramas), vueltas completas por el camino bueno y por el malo.
- Súper turbo activado en muchos puntos de las 24 pistas: no tira a la lava ni al vacío ni fuera del camino, y dentro de un atajo lo sigue.
- Prueba en el navegador: cada pista vista desde el auto, el minimapa de Ocho, la niebla, el indicador del botón en escritorio y celular.
