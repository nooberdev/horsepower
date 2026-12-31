# Horsepower · Devmap y estudio

El juego abre en el valle de DEVMAP. El escenario de 160 × 160 m reúne el bosque al oeste, el pueblo al este, el pantano al sur y la sierra y el campamento árido al norte. En Ajustes puedes ir directamente a las seis paradas. El mundo abierto de 1,5 km² queda para la fase 3.

## Arranque

| Comando | Resultado |
| --- | --- |
| `bun install --frozen-lockfile` | Instala las dependencias |
| `bun run dev` | Devmap en [127.0.0.1:5186](http://127.0.0.1:5186/) y [estudio](http://127.0.0.1:5186/studio.html) |
| `bun run validate` | Valida los cuatro JSON y sus referencias con Zod |
| `bun run test` | Pruebas del motor, assets y personajes |
| `bun run build` | TypeScript estricto y web estática en `dist/web/` |
| `bun run preview` | Compila y sirve la web con Bun |
| `bun run desktop` | Inicia el servidor y la aplicación de desarrollo Tauri v2 |
| `bun run build:desktop` | Produce `src-tauri/target/release/horsepower.exe` en Windows |

Usa Bun 1.4.2 y un navegador con WebGL 2. La compilación nativa requiere Rust MSVC, las herramientas C++ de Visual Studio y WebView2. Cierra la aplicación antes de recompilar ese mismo ejecutable. El antiguo servidor `dist/horsepower.exe` es independiente. Los comandos web aceptan la variable `PORT`. El servidor de desarrollo regenera el bundle al cambiar fuentes, así que basta con recargar la página.

## Controles del devmap

| Entrada | Acción |
| --- | --- |
| WASD o flechas · X · Mayús | Caminar (1,55 m/s), trotar (4,82 m/s) o correr (7,5 m/s) |
| Mantener botón derecho | Mirar hacia el cursor y probar la cámara de apuntado con el cuerpo completo a 60 Hz |
| Espacio | Voltereta RollRM en la dirección de marcha o hacia delante en reposo (15 de estamina). Apuntando: hacia la mira rueda, de lado salta lateral (12) y hacia atrás o en reposo hace voltereta atrás (20). Levanta polvo y el pasto se dobla y vuelve a levantarse |
| Trotar o correr hacia una cornisa | Salto automático si la trayectoria está despejada y hay apoyo entre 24 cm y 1,65 m más abajo |
| Avanzar contra una pared · Espacio en agarre | Trepar con manos/pies fijos (IK de escalada). Lateral para moverte, retroceder para bajar; Espacio hacia arriba salta de agarre en agarre (18) y sin dirección te suelta. Al llegar arriba, la maniobra de borde te deja sobre la meseta |
| Ladera de más de 45° (noreste, x≈14, z≈−35) | Deslizarte cuesta abajo: inclina el stick hacia los lados para dirigirte y Espacio para saltar desde la pendiente |
| V · El Corcel | Alternar el encuadre de vehículo, su radio de interacción con el pasto y el tablero. Eelce sigue siendo la referencia de velocidad hasta 2.3 |
| Rueda · arrastrar botón central · R | Zoom, giro e inclinación, volver a la cámara base de 50° |
| C | Cortar en 1,25 m alrededor de Eelce |
| H · Esc · Inicio | Ocultar interfaz, cerrar ajustes, reiniciar pista |
| F8 | Recorrido de ida y vuelta en el valle. Descarta 2 s, mide 10 s y restaura la posición. El resultado queda en Ajustes |

En **Ajustes**, Medio usa sombras de 512 px, menos briznas y reflejos a un máximo de 12 Hz. Alto usa sombras de 1024 px, más detalle en la hierba y reflejos hasta 24 Hz. La resolución automática parte de un presupuesto de 960 × 540 o 1280 × 720 píxeles según la calidad y se ajusta según la cadencia de pantalla. También puedes fijarla en 0,75× o nativa, cambiar las sombras PCF hasta 2048 px y girar el sol. El HUD conserva la resolución de la ventana.

La física y la pose avanzan a 60 Hz. La marcha usa el desplazamiento horizontal resuelto por Rapier y la velocidad de referencia del clip UAL. La IK adapta los tobillos, las rodillas y la pelvis al apoyo. El render interpola el esqueleto entre pasos de simulación. A más de 9 m, la cámara mantiene activos los resortes del pelo y las correas y omite el trabajo fino del rostro y las demás telas. La frecuencia de pantalla aparece dentro de Ajustes. La rueda aparece al gastar estamina. El jadeo impide correr y escalar hasta recuperar 35 puntos. Prueba la pared con hiedra al sudoeste del pozo y las caras inclinadas de la roca al norte de la hoguera en la sierra.

## HUD Orgánico y voces · Fases 2.1–2.2a

El devmap usa un único HUD, el Orgánico ([`HUD.ts`](src/ui/HUD.ts)), que lee [`PlayerState`](src/player/PlayerState.ts) y la estamina de `Traversal`; no guarda datos propios: compara cada fotograma y solo toca lo que cambia. La barra superior del laboratorio de la Fase 2.1 (selector de cinco propuestas) ya no existe, y el botón de Ajustes (o **Esc**) abre el panel con el mapa, los efectos y las conversaciones.

Cada tramo del aro de La Caja Negra permite una invocación: el último tramo se vuelve ámbar y, con la carga por debajo del coste (20), el cubo se ilumina en coral. Los cuatro contadores indican chatarra, cables, pólvora y plástico. La rueda de estamina sigue a Eelce mientras se gasta o se recupera; si una acción pide más de lo disponible, la rueda se sacude y Eelce queda en jadeo hasta recuperar 35 puntos. Corazones, ruido estimado, objetivo y arma con su munición se actualizan en vivo desde el estado del jugador.

El minimapa circular sigue a Eelce y gira con la cámara. La flecha indica hacia dónde mira y la N marca el norte. **M** alterna entre los alrededores y la vista regional. **V** activa El Corcel: amplía el alcance local y muestra el tablero con velocidad y gasolina. **J** resalta el objetivo.

Para escuchar las voces fuera del juego, `bun run scripts/preview-voices.ts` genera [una muestra WAV](dist/inspection/hud/voces.wav) con Tarek, Eelce, Seraphina, Borin, Sir Vane y el cartel, en ese orden.

| Control | Prueba |
| --- | --- |
| Ajustes → Conversaciones · Intro · Esc | Hablar con Tarek, el cartel/Sir Vane, Eelce, Seraphina, Borin o los rumores; completar y avanzar la línea; cerrar sin confirmar. El botón circular repite la voz y **Silenciar voz** la apaga |
| Mayús + WASD · Espacio | Ver cómo la estamina sigue a Eelce al gastar y recuperar energía |
| Q · T | Cambiar entre Glock 9 mm, escopeta recortada y Hoja Sagrada, y recargar desde la reserva del calibre. La hoja no usa munición |
| V + WASD | Ver velocidad en km/h y gasto de gasolina por distancia en el tablero |
| M · J · H | Minimapa regional, resaltar el objetivo y ocultar/mostrar la interfaz |

En **Conversaciones → Cartel y Sir Vane**, termina la lectura y deja hablar al caballero. Cuando Eelce lo interrumpe, el cargador de la Glock pierde una bala y cambia el objetivo. Prueba **Rumores del valle** antes y después. Equipa la Hoja Sagrada y vuelve a hablar con Tarek para cambiar de lección. Las voces se generan localmente con Web Audio. El disparo libre, la invocación en Caja Negra y el desguace instantáneo llegan con el Nodo B (Fases 2.2b y 2.2c); `PlayerState` ya lleva las rondas, la reserva, la carga y los materiales.

Con el servidor en marcha y Playwright para Python instalado, `python scripts/check-hud.py` valida el HUD Orgánico definitivo en Edge (sin selector de propuestas) y guarda capturas en `dist/inspection/hud/`. `bun test tests/dialogues.test.ts` comprueba condiciones, prioridades, eventos, etiquetas, señales de voz e inventario.
## Valle Central · Fase 1.5

Los 50 × 50 m alrededor del cruce inicial son el área de referencia. El relieve de todo el DEVMAP usa muestras cada 50 cm y la misma diagonal de triángulo en Rapier y Three.js. Sigue el cauce al sureste del cruce o sube la colina del noroeste. Los senderos hundidos, la hierba y la ribera comparten coordenadas con el terreno. El río y las pozas usan reflejos planares, oleaje, espuma y luz en el fondo. En el pantano, sal por el hueco del lado este del puente para ver las ondas al caminar. El visor disuelve los fragmentos de árboles, rocas y edificios situados delante de Eelce.

En **Ajustes → Efectos**, Atmósfera y HDR combina haces entre copas, sombras de nubes, oclusión de contacto, brillo emisivo y gradación de color. El render directo se puede elegir a mano y se activa si falta soporte para destinos de color flotante. Si un shader falla al compilar o se pierde el contexto WebGL (por ejemplo, por falta de memoria de GPU en una Iris Xe), el log exacto del shader queda en la consola y la atmósfera/HDR se desactiva sola: la escena sigue en render directo en lugar de quedarse en blanco, a costa de recargar la página para recuperar los efectos. La iluminación usa una panorámica HDR procedural, sol orientable, ambiente interpolado por zona, ACES y salida sRGB. La profundidad de campo solo se activa en las cámaras de diálogo y cinemática. El corte manual con C usa un radio horizontal de 1,25 m y se conserva en las pendientes.

Para probar el salto, desde el cruce inicial desplázate unos dos metros al oeste y corre al sur junto al camino. El borde está en Z = 5,5 m. Durante la voltereta, los sensores de ataque quedan excluidos entre 0,08 y 0,35 s. Se mantienen los contactos sólidos. El combate sigue pendiente.

La captura `bun run scripts/check-valley.ts` compila una escena aislada en Chromium sin ventana. Usa Chrome para Windows o el ejecutable indicado en `CHROME`. Produce siete imágenes en `dist/inspection/valley-1.jpg` a `valley-7.jpg` y registra tiempos de simulación sin dibujo. Las imágenes 5 y 6 comparan el mismo trote con y sin el pase de atmósfera. La séptima usa cámara cinematográfica en la sierra para ver el enfoque, el núcleo y los faros de prueba junto a la fogata. Los tiempos de esta captura no son FPS de una partida.

Con FFmpeg disponible, `bun run scripts/check-valley.ts --clip` añade un recorrido determinista de seis segundos en `dist/inspection/valley-1.5-roll-rm.mp4`. Usa 360 pasos de física y animación, con un fotograma por paso. Incluye marcha, trote, voltereta, carrera, salto automático, aterrizaje y frenada entre árboles.

El guardado manual conserva el cuerpo, las velocidades, la cámara, la orientación, los cortes, la estamina y el estado de desplazamiento. Los guardados de la pista anterior conservan las coordenadas de Eelce y omiten las cajas retiradas. La web usa `localStorage` por origen y Tauri usa `%LOCALAPPDATA%/game.horsepower.aethelgard/partida.json`. El autoguardado de campaña llegará con la fase 3.

## Comprobación de DEVMAP

Pulsa **F8** para medir el valle a 2,8 m/s tras dos segundos de calentamiento. La muestra dura diez segundos. Registra resolución interna, FPS medios y p95 de tiempo por fotograma. Para reproducir las capturas con Edge y Python Playwright, inicia `bun run preview` y ejecuta `python scripts/check-devmap.py 0 1 2 3 4 5 0v 0a bench resolution=0.75 shadow=512 bench`. La variable WIDTH fija el ancho de ventana y PORT el puerto del servidor. Las pruebas de apoyo de `tests/locomotion.test.ts` estiman el desplazamiento horizontal de cada tobillo durante el contacto en línea recta.

## Compilación de assets

La web usa los módulos ya generados. Para regenerarlos, consulta [las fuentes y los formatos](assets_raw/README.md), ejecuta `bun run download-assets` si faltan los originales y luego `bun run compile-assets`. El catálogo tipado se encuentra en `src/assets/AssetRegistry.ts`.

```ts
import { animations, models } from './src/assets/AssetRegistry'
import { createGasCan, colliderDesc, createInstances } from './src/assets/models/Survival/GasCan'

const walk = (await animations.Walk()).default
const fuel = createGasCan()
const backpack = await (await models['Survival/Backpack']()).create()
// Tras inicializar PhysicsWorld
const shape = colliderDesc.create()
```

El registro permite importar por nombre. Para incluir solo unos pocos módulos en un bundle, impórtalos directamente como hace el devmap. `createInstances(matrices)` acepta matrices de colocación y devuelve un grupo con un InstancedMesh por primitiva. Los wrappers de modelos GLB devuelven promesas. Cada caja se calcula en las unidades del modelo con su centro local. Si una instancia se escala, aplica la misma escala a centro y semiextensiones antes de crear el collider.

En `src/assets/nature/`, `createProceduralTree(semilla, preset)` devuelve el árbol, su cilindro local, el reloj de viento compartido, una fábrica de instancias y la liberación de recursos. Actualiza `time.value` en segundos por variante. El cilindro envuelve el tronco inclinado, sin incluir ramas ni copa. `InstancedGrassSystem` recibe el color o mapa del suelo por parcela. Llama a `prepareLOD()` antes del primer render y a `update(segundos, cámara, jugador, vehículo)` por fotograma. La distribución usa matas de 0,55 a 0,95 m con claros, exclusión de senderos y hasta 40.000 briznas por parcela. DEVMAP comparte la máscara de césped entre suelo y vegetación en parcelas de 10 × 10 m. El presupuesto por parcela completa es de 18.600 briznas en el valle y bosque centrales y 9.200 en el resto. El nivel de detalle conserva una capa de pasto corto. Las instancias de decoración y sus colisiones se activan por celdas de 12 m en un radio nominal de 96 m. Un corte afecta también a las instancias temporalmente ocultas por LOD.

## Estudio de personajes

Los modelos se generan con Three.js. No requieren un cargador de modelos, imágenes ni llamadas de red. Cada instancia tiene su propia malla facial, sus huesos, sus controles de mirada y sus resortes.

| Personaje | Fábrica | Altura en pose A |
| --- | --- | --- |
| Eelce | `createEelceModel` | 1,75 m |
| Lady Seraphina, princesa Aurelia | `createLadySeraphinaModel` | 1,68 m |
| Borin | `createBorinModel` | 1,64 m |
| Lord Malakor | `createLordMalakorModel` | 2,10 m con los cuernos |
| Sir Vane | `createSirVaneModel` | 2,00 m con el yelmo |
| Aldeanos | `createVillager(seed, preset)` | 1,55–1,85 m |
| Guardia de Aethelgard | `createRoyalGuardModel` | 1,85 m o 2 m con penacho |
| Saqueador | `createScavengerBanditModel` | 1,73 m |
| Trasgo chatarrero | `createScrapGoblinModel` | 1,15 m |
| Gólem de anomalía | `createRustGolemModel` | 2,40 m |
| Limo estático | `createVoltSlimeModel` | 0,91 m con chispa |
| Guiverno de escoria | `createCinderWyvernModel` | 2,05 m |

Las cuatro fábricas nuevas están en `src/entities/models/characters/`. La altura se mide desde las suelas hasta el punto superior del modelo. Los dos yelmos tienen aberturas que permiten ver las expresiones de los ojos. En Malakor, cinco cadenas de dos huesos deforman los pliegues y el borde roto de la capa con el viento y los cambios de dirección. La simulación usa resortes sin colisión contra las piernas.

## Vista de estudio

El menú lateral **Personajes** y el selector superior usan `CharacterRegistry.ts`. **Atuendo** permite cambiar de variante. **Equipar** mezcla prendas de Eelce sin sustituir el esqueleto, reiniciar la mirada ni mover la cámara. **Animación → Visera** abre el casco de la guardia. **Rostro 90°** encuadra el perfil y **Mano** acerca la cámara a la mano izquierda. En **Luz**, el control **Entorno** regula la iluminación indirecta del estudio.

Los cuatro oficios empiezan con semillas distintas. Al introducir un entero en **Aldeanos [Seed]**, la identidad se mantiene entre oficios. Usa ↻ para generar otro aldeano.

```ts
import { createVillager } from './entities/models/VillagerGenerator'

const mercader = createVillager(1320, 'MERCHANT')
const devoto = createVillager(1340, {role:'CARGO_CULTIST', relic:'KEYBOARD', faceShape:'LONG'})
```

Los oficios disponibles son `PEASANT`, `MERCHANT`, `SCHOLAR_ALCHEMIST` y `CARGO_CULTIST`. `appearance` contiene los rasgos resueltos. El trasgo admite `POT` y `BATTERY`, el guardia `SOLDIER` y `CAPTAIN` y el saqueador `STOP_CONE` y `PLATE_STRAINER`. Activa **Idle** para el aleteo, la mandíbula y la cola. Las falanges del guiverno tensan la membrana y las del limo dirigen descargas. Los clips humanoides pueden necesitar ajustes para estas anatomías.

En **Visualización** puedes alternar **Estudio**, **Solo vértices**, **Alambre**, **Sin texturas**, **Sin iluminación**, **Arcilla**, **Normales** y **Esqueleto**. Las vistas de geometría siguen la pose animada. **Sin texturas** mantiene los colores de los vértices con luz. **Sin iluminación** conserva el mapa de color y elimina sombras y luces. **Arcilla** muestra el relieve en un material uniforme.

En el estudio, arrastra para girar, usa la rueda para cambiar el zoom y desplaza la cámara con el botón derecho. Los botones de cámara restablecen el encuadre.

En **Animación** elige **Pose A**, **Pose T** o **Idle**. **Idle** relaja los brazos y activa respiración y pequeños cambios de mirada. Para probar las cinco expresiones, abre **Rostro**, selecciona una expresión y activa **Seguir cursor**. Puedes disparar **Parpadear** incluso si desmarcas el parpadeo automático. El control de viento funciona en las tres poses.

En **Luz** puedes cambiar la dirección, altura, intensidad y color de la luz principal. La iluminación ambiental, el relleno y la contraluz siguen activos al bajar la intensidad a cero. Usa **Restablecer** para volver al estudio inicial. Prueba **Rostro** con la luz lateral y luego arrastra sobre el lienzo para ver los reflejos desde otro ángulo.

`bun run test` comprueba pivotes, dimensiones, independencia de instancias, continuidad de las muñecas, resortes, atributos geométricos y retargeting. La compilación web incluye el estudio en `dist/web/studio.html`.

## Integración

```ts
import { createEelceModel } from './entities/models/EelceModel'

const eelce = createEelceModel()
scene.add(eelce.root)
eelce.setOutfit('ROYAL_ENGINEER')
eelce.setPose('IDLE')
eelce.setExpression('NEUTRAL_SERIOUS')
eelce.wind.set(0.35, 0, -0.1)

// En el bucle del juego, justo antes de renderizar
function actualizar(dtEnSegundos: number) {
  eelce.update(dtEnSegundos)
}
```

La pose inicial es A, con 1,75 m de altura, ojos abiertos y expresión seria. El origen de `root` está entre las suelas, con +Y hacia arriba y +Z hacia delante. L indica el lado izquierdo anatómico (+X).

- `setPose('A' | 'T' | 'IDLE')` restablece los 19 huesos principales. Para reproducir una animación externa, elige A una vez, aplica tus rotaciones y llama a `update(dt)` después del mezclador. Idle controla el torso, los hombros, la cabeza y los brazos cada fotograma.
- `joints.head` y `skeleton.getBoneByName('Head')` referencian el mismo hueso. La tabla exportada `humanoidNames` recoge las equivalencias. Conserva las rotaciones de reposo al adaptar clips que se crearon en pose T. Las falanges se llaman `index_L_1`, `index_L_2`, `index_L_3`, etc. Las demás cadenas usan `thumb`, `middle`, `ring` y `little`.
- `setExpression` acepta `NEUTRAL_SERIOUS`, `SMUG`, `ANNOYED`, `NERVOUS` y `COMBAT`. El controlador interpola las cejas, el volumen de las mejillas, la línea de la boca, los párpados, las pestañas y las pupilas directamente sobre la malla.
- `eyes.lookAt(vectorMundial)` sigue un Vector3 por referencia. Pasa `null` para volver al frente o a las fijaciones de Idle. `eyes.autoBlink` controla el parpadeo automático y `eyes.blink()` dispara uno manual. `eyes.ambientLight` recibe una intensidad relativa de 0 a 2 para la dilatación pupilar.
- `wind` es un vector mundial de intensidad relativa. El visor usa 0,35 como brisa inicial. El método `update` ya incluye los resortes de pelo, cordones y amuleto. Usa `createEelceSecondaryMotion` por separado solo si controlas el resto de la animación directamente.

## Vestuario y animación externa

`CharacterCore.ts` contiene las superficies paramétricas, el pelo, las manos, la cara, el esqueleto y el material. En `EelceVariants.ts` cada atuendo implementa `Outfit`. Al cambiar, se desechan las geometrías de ropa y se vinculan las nuevas con las matrices originales de la pose A. Se conservan la cabeza, las córneas, las texturas y los huesos. Puedes pasar el mismo identificador a `createEelceModel(id)` o a `setOutfit(id)`.

| Identificador | Atuendo |
| --- | --- |
| DEFAULT_SURVIVOR | Superviviente |
| DEFAULT_NOCLOTHES | Solo bóxer |
| ROYAL_ENGINEER | Ingeniero real |
| TACTICAL_SCAVENGER | Chatarrero táctico |
| CEREMONIAL_PROPHET | Profeta ceremonial |
| BODY_BASE | Sin bóxer · Base anatómica estilizada |
| FOREST_RANGER | Explorador del bosque |
| CRIMSON_DUELIST | Duelista carmesí |
| SKY_COURIER | Correo de Aethelgard |

```ts
eelce.unequipPiece('shoulder')
eelce.equipPiece('shirt', 'CRIMSON_DUELIST')
eelce.equipPiece('shoes', 'ROYAL_ENGINEER')
const piezas = eelce.getEquipment()
eelce.setOutfit('DEFAULT_SURVIVOR')
```

Las ranuras son `headwear`, `shirt`, `collar`, `harness`, `shoulder`, `gloves`, `belt`, `pants` y `shoes`. Cada valor identifica el conjunto de origen o vale `null`. Al quitar el pantalón queda el bóxer salvo si se partió de `BODY_BASE`.

Para usar [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html), carga el GLB Standard de Unreal-Godot en una escena auxiliar sin transformar. Usa el esqueleto del maniquí y su mezclador. El adaptador calcula los cambios de rotación desde la pose de enlace y adapta el desplazamiento de la pelvis. Cubre el cuerpo y los dedos de las manos. No hay huesos independientes para los dedos de los pies ni corrección de contacto por IK.

```ts
import { createUALRetargeter } from './entities/models/UALRetarget'

const aplicarUAL = createUALRetargeter(maniqui.skeleton, eelce)
function animar(dt: number) {
  mezclador.update(dt)
  aplicarUAL()
  eelce.update(dt)
}
```

Para volver al movimiento propio de Eelce, deja de llamar a `aplicarUAL()` y usa `eelce.setPose('IDLE')`. La biblioteca externa es opcional y no se incluye en el visor.

## Materiales y liberación

El personaje utiliza `MeshStandardMaterial` con los atlas de CharacterCore. El pase transparente de las córneas comparte los atributos deformados de la cabeza. Los reflejos responden a la vista y a luces direccionales, puntuales y de foco. Activa las sombras en el renderer y en las luces que deban proyectarlas.

Los tres atlas procedurales de 1024 × 1024 contienen color sRGB, normales y acabado lineal. En el último, R codifica altura, G rugosidad y B metalicidad. Se reutiliza en `bumpMap`, `roughnessMap` y `metalnessMap`.

Crea una instancia por personaje para que las deformaciones faciales sean independientes. El visor utiliza un entorno de estudio filtrado con PMREM. En el juego asigna tu propia iluminación a `scene.environment` para que las lentes y los metales reflejen el escenario. Al retirar el modelo, llama a `scene.remove(eelce.root)` y `eelce.dispose()`.
