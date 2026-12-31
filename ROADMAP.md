# ROADMAP DE DESARROLLO: HORSEPOWER

## Especificaciones Técnicas Consolidadas
* **Stack Principal:** TypeScript con Bun (`strict: true`, sin Node ni Vite) + Three.js + Rapier3D (`@dimforge/rapier3d-compat`) + Zod + Bun.
* **Empaquetado Dual:** Build Web (desarrollo ágil en navegador) + Tauri v2 (ejecutable nativo ligero para Windows `.exe`).
* **Dirección visual objetivo** · Fantasía 3D luminosa inspirada en *The Legend of Zelda: Breath of the Wild*. Véase el [GDD](gdd.md).
  * Three.js a resolución nativa con antialiasing y salida sRGB. Modo cinematográfico HDR en el Valle Central, con opción de render directo. HUD HTML independiente.
  * Sol cálido, luz hemisférica de cielo y suelo, sombras locales suaves y bruma gradual. La atmósfera y la composición distinguen los biomas.
  * Física y animación de cuerpo completo a 60 Hz, con interpolación de poses y apoyo de los pies sobre el terreno.
* **Pipeline de Assets 3D y Animación:**
  * *Personajes, Jefes, Monstruos, Vehículo y Armas Modernas:* Modelado procedural orgánico en código (`CharacterCore.ts` + normal/depth maps procedurales 1024x1024) con `THREE.Skeleton` y `SkinnedMesh` compatible con Universal Animation Library (UAL 1 & 2).
  * *Arquitectura, árboles y utilería:* Conservar los materiales, texturas, geometría y proporciones originales de Quaternius y demás proveedores. Variar la selección, posición, orientación y escala uniforme de las instancias. Mantener los colisionadores separados.
  * *Animaciones:* Híbrido — clips UAL 1 & 2 para locomoción y combate cuerpo a cuerpo + animación procedural en tiempo real (IK superior para apuntado Twin-Stick 360°, retroceso, parpadeo/mirada dinámica `EyeController` y físicas vehiculares).

---

## FASE 1: Cimientos, Arquitectura y Pipeline Visual
**Estado** · 1a, 1b, 1d y 1e implementados en el [devmap](README.md). **1c implementada en el devmap**. Las seis paradas sirven para comparar muestras de los cinco biomas. El mundo continuo de 1,5 km² se construye en la fase 3.

**Preparación para la fase 2** · [Compilador de Quaternius](assets_raw/README.md) con 534 modelos y 89 clips, cinco presets de árboles y praderas con corte y LOD. La cámara de vehículo usa a Eelce como referencia de velocidad. El DEVMAP incluye locomoción UAL, salto automático, voltereta hacia delante, deslizamiento, escalada y rueda de estamina. La conducción, el combate y la integración completa de IK siguen en la fase 2.

**Objetivo:** Validar la arquitectura, los datos, la cámara y la nueva presentación del devmap antes de elegir el HUD.
* **1a — Inicializar el proyecto y empaquetado dual:** Configurar Bun + TypeScript estricto + Three.js + Rapier3D + Zod + estructura base `src-tauri/` lista para compilar a `.exe`.
* **1b — Diseñar la arquitectura modular:** Implementar en `src/core/` los sistemas desacoplados `EventBus`, `Engine` (paso fijo de 60 Hz y render interpolado), `PhysicsWorld`, `WorldStreamer`, `EntitySystem`, `UIManager` y `SaveSystem`.
* **1c — Render directo, fidelidad de modelos y atmósfera** · Render nativo por defecto, escala 0.75x opcional, tres calidades de sombras PCF y atmósfera por bioma.
* **1d — Crear la cámara dinámica:** Implementar `DynamicTopDownCamera` con interpolación suave y transición fluida entre `ON_FOOT`, `AIMING` (look-ahead hacia cursor) y `VEHICLE` (zoom abierto).
* **1e — Definir los esquemas de datos:** Crear y validar con Zod los archivos `items.json`, `weapons.json`, `enemies.json` y `quests.json`.

### Punto de partida de la fase 1.5

* **Render y composición.** Three.js presenta directamente el mundo y mantiene el HUD a resolución nativa. El agua comparte una reflexión local. La cámara conserva la interpolación continua.
* **Fidelidad de los recursos.** Los 534 modelos y 89 clips se recompilaron con imágenes compartidas a tamaño original. Las pruebas comparan geometría, materiales y mapas del árbol CommonTree1, el barril y la pared de yeso con sus glTF de origen. Se mantienen los árboles procedurales de perfil irregular y las praderas interactivas.
* **Movimiento.** Las marchas avanzan según la distancia horizontal resuelta por Rapier. La fase 1.5b sustituye la antigua cadencia del torso de 15/24 FPS.
* **Medición anterior al aumento de densidad.** En Edge con Iris Xe, a 1280 × 720 y sombras medias, los recorridos de 2,2 s a pie dieron 60 FPS redondeados en las seis paradas, con p95 de 16,8–17,0 ms entre cuadros de animación del navegador. En el valle, cámara de vehículo a 60 FPS y apuntado a 58 FPS. El bosque alcanzó 1,14 millones de triángulos y el pueblo 231 llamadas en el pase principal. Repetir con trayectos largos, giros bajo copas y combate antes de extrapolar al mundo completo. Véase [cómo medir](README.md#comprobación-de-devmap).

---

## FASE 1.5 — Dirección artística y calidad cinematográfica

**Cerrada por decisión de dirección.** Los **50 × 50 m** alrededor del cruce del Valle Central quedan como referencia jugable. El objetivo de **60 FPS sostenidos en el preset Alto** se traslada a **6b**. Las mediciones de web y escritorio se conservan en el [informe de 1.5](FASE-1.5.md).

* **1.5a — Identidad visual y referencias.** Fantasía luminosa, praderas en movimiento, composición legible desde arriba y profundidad por capas. Unificar paleta, escala, materiales y contraste de Eelce con el entorno.
* **1.5b — Animación.** Cuerpo completo, rostro y ropa a 60 Hz. Mezclas suaves, pasos según desplazamiento real, IK de pies y pelvis en pendientes. Revisar giros, frenadas, apuntado y aterrizajes en movimiento.
* **1.5c — Terreno 3D.** Colinas, senderos hundidos y cauce. Una misma cuadrícula define la malla, el heightfield de Rapier y el apoyo de vegetación y utilería. Mezclar materiales de detalle por superficie.
* **1.5d — Praderas densas.** Cubierta baja, matas altas y flores. Conservar claros, interacción, cortes y continuidad al cambiar de LOD.
* **1.5e — Árboles, vegetación y materiales.** Variar copas, estratos y siluetas. Integrar raíces, troncos y rocas respetando los recursos originales.
* **1.5f — Iluminación cinematográfica.** Sol, luz indirecta, sombras de contacto, contraluz y separación atmosférica. Mantener legible a Eelce en sombra.
* **1.5g — Posprocesado.** Evaluar color, exposición, antialiasing y brillo selectivo con comparativas de nitidez y coste.
* **1.5h — Agua y humedad.** Integrar orillas, profundidad, reflejos, ondas y transición a suelo húmedo.
* **1.5i — Viento y ambiente dinámico.** Coordinar ráfagas en hierba, copas y ropa. Añadir polen y partículas con intensidad y distancia controladas.
* **1.5j — Cámara, físicas y oclusiones.** Disolver obstáculos entre cámara y personaje. Escalada solo en superficies autorizadas, cornisa con apoyo y espacio libre, límites y utilería sin agarre, piedras decorativas sin colisión.
* **1.5k — Composición del Valle Central.** Recorrer los 50 × 50 m a pie y apuntando. Afinar senderos, agua, encuadres, hitos y transiciones desde todos los ángulos.
* **1.5l — Optimización y validación.** Conservar la ruta F8 y las mediciones de referencia para repetirlas en 6b.
* **1.5m — Extensión a los demás biomas.** Tras aprobar el valle, aplicar sus criterios de calidad al bosque, pueblo, pantano, sierra y llanura preservando la identidad de cada zona.

### Avance del DEVMAP

* **Base técnica implementada (1.5b, 1.5c y 1.5j).** Las pruebas de regresión cubren la malla y el heightfield, el apoyo en pendientes, la interpolación del torso, los agarres, las cornisas y las 91 piedras decorativas. La disolución se comprueba también en una vista de la sierra.
* **Cohesión visual (1.5d–1.5i).** Pradera de 50 × 50 m, árboles y sotobosque, viento, cauce y orillas. Integración de materiales en los primeros 25 cm, detalle en piedra y madera, pelo plateado de Eelce, haces volumétricos entre copas, polen, sombras de nubes, brillo selectivo y gradación HDR.
* **Movilidad del valle (1.5b y 1.5j).** Espacio usa RollRM, conserva el impulso de carrera, levanta polvo y da inmunidad breve a sensores de ataque. Solo C corta pasto. El salto se activa al trotar o correr hacia una caída corta con trayectoria y aterrizaje válidos. El acceso al sur del cruce permite probarlo junto al sendero.
* **Referencia de composición (1.5k–1.5m).** Comparar las [vistas del valle](README.md#valle-central--fase-15) con las transiciones de los cinco biomas durante la fase 3.

---

## FASE 2: Vertical Slice — Jugabilidad Núcleo, Intro Satírica y Conducción
**Objetivo:** Validar que moverse, disparar, usar La Caja Negra, conducir y jugar la intro sea divertido antes de construir el mapa entero.

**Activa** · Los bloques se ejecutan en el orden 2.1–2.3. El HUD Orgánico quedó elegido en 2.1 y es el definitivo desde 2.2a.
* **2a — Controlador de Eelce:** Movimiento 360°, sprint, dash con invulnerabilidad corta, escalada de salientes bajos y rueda radial de Stamina junto al personaje.
* **2b — Integración de Rig Híbrido y UAL:** Conectar los esqueletos `THREE.Skeleton` de `CharacterCore.ts` con clips UAL 1 & 2 + IK superior procedural para apuntado Twin-Stick 360° y expresiones faciales.
* **2c — Sistema de combate híbrido:** Espada/machete con combos y hitbox física + armas de fuego Twin-Stick (pistola 9mm, escopeta) con proyectiles físicos, retroceso, recarga, tiempo bala y propagación de ruido.
* **2d — Artefacto Invocador («La Caja Negra»):** UI rápida para invocar un objeto moderno aleatorio gastando batería/maná, equiparlo o desguazarlo al instante en `chatarra`, `cables`, `polvora` y `plastico`.
* **2e — Vehículo («El Corcel»):** Físicas sim-arcade en Rapier3D (suspensión, derrape con freno de mano, inercia, consumo de gasolina, daño por choque frontal, faros funcionales, pinzas de batería y atropello con knockback).
* **2f — Isla Tutorial y Primer Catálogo (25 ítems):** Construir la *Isla del Claro Profético* con el tutorial natural en el suelo, la Hoja Sagrada (daño 2), la Glock 9mm y la ejecución automática de **Sir Vane**, más los primeros 25 objetos invocables.

### Fase 2.1 — HUD Orgánico, diálogos y voz

**Completada.** El laboratorio comparativo (selector de cinco propuestas) se eliminó en 2.2a: queda un solo HUD, el Orgánico. [Controles y recorrido de prueba](README.md#hud-orgánico-y-voces--fases-21-22a).

* **2.1a · HUD Orgánico definitivo ([HUD.ts](src/ui/HUD.ts) + [HUD.css](src/ui/HUD.css)).** HTML/CSS nativo a 1080p sobre la misma escena, leyendo PlayerState y Traversal sin guardar datos propios. Corazones, estamina proyectada junto a Eelce, arma y balas, batería y cuatro materiales, ruido, objetivo, velocímetro, gasolina, retrato y expresión, tanto al sol como en sombra.
* **2.1b · [Diálogos](src/dialogues/) y [voz](src/audio/VoiceSynthEngine.ts).** Bun importa TOML y Zod valida las condiciones, la prioridad, las líneas y los efectos. Probar la interrupción de Sir Vane, las lecciones de Tarek y los rumores del valle. Los cinco perfiles solicitados y una voz adicional para Sir Vane se muestran sobre el HUD único.
* **Alcance de las pruebas.** Movimiento, proyección y cámara proceden del DEVMAP. Q/T cambian y recargan el arma desde el catálogo; el consumo del Corcel se ve en el tablero. El disparo libre, el desguace y la invocación pertenecen a 2.2b/2.2c (Nodo B).

### Fase 2.2 — Movilidad BotW/GASP/ALS, Combate Híbrido y La Caja Negra

**Objetivo** · Implementar todas las mecánicas jugables de Eelce sobre el HUD Orgánico. **2.2a implementada:** estamina radial con jadeo, escalada con IK y salto de agarre, deslizamiento dirigible con salto desde la pendiente, voltereta atrás y salto lateral al apuntar, polvo/piedras/aliento/sonidos/temblor, y curso de práctica en el noreste del cruce (muros escalables x≈5,7 y 9,7, z=−30; ladera de scree x≈14, z≈−35) verificado en imagen. 2.2b y 2.2c continúan en el Nodo B.

* **2.2a — Locomoción Completa (BotW + GASP + ALS).** Movimiento 360° sin patinaje (stride matching), sprint con la rueda radial de Stamina, escalada libre en superficies, deslizamiento en pendientes (SLIDE_START/LOOP), voltereta evasiva, salto automático en bordes y clips adicionales generados para completar transiciones.

* **2.2b — Combate Híbrido Twin-Stick.** Overlay Layering superior para apuntar en 360° mientras corres, combos de espada con hitboxes físicos, pistola Glock 9mm y escopeta con tiempo bala (gastando Stamina), retroceso, recarga y propagación real de ruido.

* **2.2c — Artefacto Invocador («La Caja Negra») y Primeros 25 Ítems.** Invocación aleatoria gastando batería/maná, uso directo con durabilidad y desguace instantáneo en chatarra, cables, polvora y plastico.

### Fase 2.3 — Modelado Artesanal de la Isla Inicial, Cinemática de Apertura y El Corcel

**Objetivo** · Construir un inicio digno de juego terminado en La Isla del Claro Profético y conectar la salida al reino.

* **2.3a — Esculpido Artesanal de la Isla del Claro Profético.** Modelar la isla con terreno natural (acantilados, playas, sendero hacia el puente de Aethelgard, el cráter humeante, el pedestal de la Hoja Sagrada, árboles y props originales de Quaternius, praderas y luz de mañana sobre el agua). Revisar el recorrido al pedestal bajo las copas y medir el coste de los reflejos solo cuando el agua sea visible.

* **2.3b — Cinemática Inicial y Tutorial Natural (Sir Vane).** Secuencia de cámara al despertar bajo el rayo de luz, grabados sutiles en el suelo para controles sin pausas invasivas, lectura del cartel profético, entrada dramática de Sir Vane con barra de jefe y su ejecución automática de un tiro cortando la música operística, más el saqueo de la llave del portón.

* **2.3c — Vehículo («El Corcel»).** Físicas sim-arcade en Rapier3D (suspensión, derrape, consumo de gasolina, faros, pinzas de batería y atropello) listo al cruzar el puente hacia el Valle Central.

---

## FASE 3: Mundo Abierto de 1.5 km², Clima y Economía
**Objetivo:** Construir el mapa continuo de 1225m x 1225m con streaming fluido y sistemas ambientales activos.
* **3a — Sistema de chunks:** Dividir el mundo en celdas (16x16 chunks de ~76.5m) con carga/descarga dinámica en segundo plano, frustum culling y GPU Instancing para vegetación, rocas y escombros. Pasar de activar grupos y colisiones a cargar y liberar recursos por celda. Compartir mallas y materiales originales, anticipar celdas al conducir y medir memoria y picos de tiempo al cruzar límites.
* **3b — Construir los cinco biomas y sus transiciones:** Interpolar luz del cielo y bruma según la posición entre las zonas de la sección 6.1 del GDD. Probar bosque denso a pie, pantano con reflejos y llanura a velocidad máxima.
  * *Valle Central y Bastión:* Pueblo medieval con carretera asfaltada anómala (modelos CC0 originales).
  * *Sierra Volcánica/Industrial (Norte):* Caminos en zigzag, minas y búnker científico enterrado.
  * *Bosque Ancestral Denso (Oeste):* Barreras naturales que impiden el paso de autos y obligan a explorar a pie.
  * *Pantano y Autopista Inundada (Sur):* Agua poco profunda, rampas de salto sobre puentes caídos y campamentos de chatarra.
  * *Llanura Árida / Cráter Mayor (Este):* Zona abierta para persecuciones vehiculares y cráteres temporales.
* **3c — Ciclo día/noche y clima dinámico:** Transición solar/nocturna con impacto en sigilo y uso de faros + lluvia dinámica que apaga fuego y electrifica charcos al interactuar con baterías o armas/limos eléctricos. Coordinar exposición, sombras y visibilidad con la hora y el clima. Repetir los recorridos de día, de noche y con lluvia.
* **3d — Guardado y muerte:** Autoguardado continuo + fogatas/parquímetros temporales; pérdida parcial recuperable de chatarra y munición al morir.
* **3e — HUD Orgánico (2.1/2.2a).** Conectar el diseño aprobado con el inventario, las misiones y el sigilo del mundo persistente. Extender el minimapa circular de Orgánico del DEVMAP al mundo abierto y vincular sus marcadores a las misiones.
* **3f — Interiores y mazmorras aislados al estilo Zelda clásico.** Conservar la entrada y la orientación exterior, fundir a negro y cargar una escena local con cámara, iluminación, física y salas propias. Suspender el exterior. Comprobar entrada, salida, muerte y carga desde dentro sin duplicar recompensas ni perder el Corcel aparcado.

---

## FASE 4: Inteligencia Artificial, Taller de Borin y 18 Brechas Temporales
**Objetivo:** Poblar el reino de peligro táctico, progresión de equipo y puzzles físicos.
* **4a — IA enemiga táctica:** Percepción por cono de visión y radio de ruido (disparos y motor alertan campamentos). Comportamientos diferenciados para Guardia Real, Magos, Gremio de Carroñeros (escudos de puerta de nevera) y los 4 arquetipos de monstruos (`ScrapGoblin`, `RustGolem`, `VoltSlime`, `CinderWyvern`).
* **4b — Economía dual y crafteo con Borin:** Trueque con oro medieval en comercios locales + taller de Borin para mejorar blindaje, motor/tanque/batería del Corcel, cargadores y filtros de La Caja Negra usando chatarra.
* **4c — Crear 18 Brechas Temporales.** Mini-mazmorras aisladas sobre la infraestructura de 3f. Combinar llaves, atajos, circuitos, plataformas y combate por salas. Conectar la batería del Corcel desde el umbral exterior cuando proceda. Entregar un único Orbe por brecha para ampliar Corazones o Stamina.
* **4d — Completar el catálogo de contenido:** Expandir a 80+ objetos invocables, 20 armas (medievales y modernas) y recetas de mejora.

---

## FASE 5: Campaña Principal (20–25 h), Jefes Multifase y Lore
**Objetivo:** Integrar la historia completa con sátira ácida, humor negro y combates de jefe memorables.
* **5a — Prólogo 0, cinco actos y epílogo DLC.** Seguir la [estructura del GDD](gdd.md#24-prólogo-cinco-actos-y-epílogo-dlc).
  * **Prólogo 0** · Isla del Claro Profético, cartel, Sir Vane y salida por el puente.
  * **I–IV** · Un acto por núcleo distinto, en orden libre. Introducir en el valle el nombre improvisado, los contratos de Seraphina, el taller de Borin y a **Tarek**, anciano enano de carácter agresivo que entrena a Eelce en combate cuerpo a cuerpo y desprecia las armas de fuego. Validar los 24 órdenes posibles y adaptar los rumores a los hechos.
  * **V** · Con los cuatro núcleos, entrar en la Ciudadela, enfrentarse a Malakor en la Fisura Central y resolver el regreso o la permanencia en Aethelgard.
  * **Epílogo DLC** · Continuación opcional que lee el final elegido y sus consecuencias tras los créditos. La historia principal concluye en V.
* **5b — Crear jefes y mini-jefes:** 4 jefes principales multifase (mezclando persecución vehicular con disparos desde el auto y duelos donde el jefe bloquea balas con magia/escudos gigantes) + 6 mini-jefes opcionales de humor negro (ej. un inquisidor que venera una fotocopiadora industrial).
* **5c — Escribir la campaña y el lore:** Guion completo para 20–25 horas de contenido, 25+ misiones secundarias y contratos de Lady Seraphina, más archivos de lore dispersos (grabaciones del accidente temporal y crónicas medievales malinterpretando objetos modernos).

---

## FASE 6: Audio Dinámico, Pulido, Optimización y Build PC
**Objetivo:** Cerrar una experiencia fluida a 60 FPS estables, sin bugs bloqueantes y lista para distribuir.
* **6a — Sistema de audio dinámico.** Mezclar las voces de 2.1 con música por bioma y nivel de alerta, transiciones entre laúd medieval y ritmos modernos y efectos espaciales 3D.
* **6b — Optimización final y objetivo diferido de 1.5.** Verificar **60 FPS sostenidos en Alto** en web y Tauri. Repetir F8 y rutas por bioma, transiciones e interiores. Documentar equipo, resolución, FPS, p95 y memoria. Ajustar visibilidad, hierba, sombras y reflejos sin alterar modelos originales. Reutilizar proyectiles, partículas y enemigos.
* **6c — Suite de pruebas automatizadas:** Tests de validación para inventario, desguace, guardado/carga, progresión de misiones y detección de soft-locks en las 18 Brechas Temporales.
* **6d — Empaquetado final:** Compilación web optimizada y generación del ejecutable nativo para Windows (`.exe` vía Tauri v2) con soporte completo para teclado/ratón y mando (Gamepad API).
