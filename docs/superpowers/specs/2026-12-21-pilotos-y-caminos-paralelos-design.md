# Pilotos con características propias y caminos paralelos engañosos

## Para qué
Que elegir piloto cambie cómo se maneja, y que las divisiones de las pistas obliguen a pensar: dos caminos que se ven iguales, uno conviene y el otro no, y el mapa no ayuda.

## Objetivos
- Cada uno de los 13 pilotos maneja distinto, y se ve al elegirlo.
- Algunos pilotos tienen más ventajas que otros (Beta y Plomo, las protagonistas, un poco más).
- Súper turbo para todos.
- En las pistas con división, dos caminos paralelos largos que no se distinguen a simple vista.

## No objetivos
- No hay pilotos bloqueados ni mejoras que se compran.
- No se toca la red del torneo ni las reglas de puntos.

## Anti-objetivos
- Que un piloto sea inmanejable (con agarre 1 tiene que poder terminar en Muy difícil).
- Que el camino lento sea pura mala suerte: tiene que haber señales sutiles para el que mira bien.
- Que el camino lento se vea obvio (más angosto, charcos solo en un lado, el bueno derecho y el malo abierto).

## Pilotos

Cinco características del 1 al 5, con barras en la ficha del piloto:

| Característica | Qué hace en el juego (3 = como hoy) |
|---|---|
| Velocidad | velocidad máxima en camino: de −5 % (1) a +5 % (5) |
| Aceleración | empuje del acelerador: de −18 % a +18 % |
| Agarre | giro y agarre lateral: de −15 % a +15 %; con 1 y 2 la cola se va más al derrapar |
| Turbo | carga del turbo de derrape y fuerza del turbo: de −20 % a +25 % |
| Peso | cuánto frenan el barro, los charcos, la tierra fuera del camino y los choques: de +20 % (1) a −35 % (5) |

| Piloto | Vel | Acel | Agarre | Turbo | Peso | Suma | Detalle |
|---|---|---|---|---|---|---|---|
| Beta | 3 | 4 | 3 | 5 | 2 | 17 | Reina del derrape |
| Plomo | 4 | 3 | 4 | 3 | 2 | 16 | El más parejo |
| Toby | 4 | 3 | 3 | 2 | 3 | 15 | Todo terreno |
| Michi | 3 | 4 | 4 | 3 | 1 | 15 | Ágil |
| Rocco | 4 | 4 | 2 | 3 | 2 | 15 | Arranca fuerte |
| Sombra | 5 | 3 | 3 | 2 | 2 | 15 | Rapidísimo en recta |
| Dulce | 2 | 4 | 5 | 3 | 1 | 15 | La más precisa |
| Nala | 3 | 3 | 5 | 3 | 1 | 15 | Curvas perfectas |
| Copito | 2 | 5 | 3 | 3 | 1 | 14 | Salta 12 % más lejos |
| Rayo | 5 | 4 | 1 | 4 | 1 | 15 | Veloz pero dobla como puede |
| Bambú | 3 | 2 | 3 | 2 | 5 | 15 | No siente los badenes |
| Coco | 4 | 1 | 3 | 2 | 5 | 15 | Tanque: no lo frena nada |
| Rosita | 3 | 3 | 3 | 2 | 3 | 14 | El barro no la frena (le encanta) |

- La ficha aparece en la pestaña Piloto, debajo de la grilla: nombre, barras y una frase.
- Los rivales de la máquina usan las mismas características: su velocidad sale de Velocidad y Aceleración, y cuánto frenan en curva sale de Agarre.
- Súper turbo (8 toques de derrape en 3,2 s, dura 5 s, recarga 20 s) para todos los pilotos, igual.
- En multijugador cada uno maneja con su piloto. No cambia nada en la red: la física corre en cada compu.

## Caminos paralelos

- Nueve pistas tienen un tramo de dos caminos paralelos de 260 a 460 m: Duna, Extremo, Espejismo, Serpiente, Volcán, Laberinto, Montaña rusa, Arbolito y Estrella. Las divisiones en Y que se veían (Lobo, Duna, Espejismo, Serpiente, Laberinto, Montaña rusa, Raíces, Avenida y Centro) se sacaron; los atajos escondidos quedan como estaban. Raíces, Avenida y Centro no tienen ningún tramo plano con curvas suaves donde quepan dos ramas parejas, y en Lobo los pilares de los puentes caen sobre la rama, así que el tramo fue a Extremo, Volcán, Arbolito y Estrella. Ningún tramo pasa bajo un puente, sobre un badén, una rampa o un atajo escondido. Las ramas se separan suave, corren a 30 m entre ejes (26 m donde no entra más) y vuelven a juntarse. Las dos miden casi lo mismo: el tramo se elige con el giro total parejo y sin curvas que dejen la rama de adentro con menos de 12 m de radio.
- Las dos ramas se ven iguales: mismo ancho (16 m), mismos bordes, postes y líneas, y la misma forma de abrirse (las dos se separan del eje, ninguna sigue derecho).
- Entre las dos ramas hay una isla con árboles, rocas o edificios, según la pista, para que no se vea cuál conviene.
- Las trampas van en los dos lados y se ven parecidas. En el camino bueno son suaves: charcos bajos, ripio firme. En el malo frenan: barro hondo que hace patinar y ripio suelto con menos agarre. Medido con el bot: de 0,7 a 2,4 s según la pista.
- **El lado malo se sortea en cada carrera.** En multijugador sale de un número que manda el anfitrión al largar, así que es el mismo para todos. Memorizar la pista no alcanza.
- **Señales sutiles** para el que mira bien: el barro hondo es un poco más oscuro que el charco bajo, y en el camino bueno hay huellas de ruedas en el piso.
- **El mapa no ayuda:** el minimapa dibuja ese tramo como un solo camino.
- **Rivales de la máquina:** en Difícil y Muy difícil casi siempre agarran el bueno; en Fácil, al azar. Seguir a un buen rival es una estrategia.
- La rama de cada carrera cuenta igual para el progreso y las vueltas, como hoy.

## Lo que queda a criterio del que construye
- Los números exactos de cada característica dentro de los rangos de arriba, ajustados probando.
- La decoración de la isla en cada ambiente.
- Si una pista no tiene un tramo de 460 m que cumpla, se usa el más largo que entre (mínimo 260 m).

## Cómo se verifica
- Tests de la tabla de características: cada valor de 1 a 5 da los multiplicadores del rango.
- Auditoría de las 9 pistas: la diferencia de tiempo entre los dos lados con el lado malo en cada rama, ramas del mismo ancho, nada que pise otra parte del circuito.
- Un piloto con agarre 1 (Rayo) termina una vuelta en cada pista con el bot de prueba.
- Prueba en el navegador: la ficha en escritorio y en celular, y las ramas vistas desde el auto.
