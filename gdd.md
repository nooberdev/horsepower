# GAME DESIGN DOCUMENT (GDD): HORSEPOWER

## 1. Visión General y Ficha Técnica
* **Título:** Horsepower
* **Género:** Aventura de Acción y Exploración en Mundo Abierto (Acción-Aventura / Sin niveles ni XP).
* **Duración Objetivo:** 20–25 horas (12–15h campaña principal semi-abierta + 8–10h misiones secundarias, contratos, brechas y jefes opcionales).
* **Perspectiva y Cámara:** Vista cenital inclinada dinámica (`DynamicTopDownCamera`, FOV 30°–35°, ángulo base ~50°). Baja el ángulo y desplaza el encuadre hacia el cursor al apuntar armas de fuego (`AIMING`) o aleja el zoom al conducir a alta velocidad (`VEHICLE`).
* **Dirección artística:** Fantasía 3D limpia y luminosa inspirada en *The Legend of Zelda: Breath of the Wild*. Desde la cámara inclinada, el jugador debe poder seguir un sendero, distinguir a Eelce bajo los árboles y reconocer un enemigo al fondo del claro.
* **Modelos 3D:** Conservar geometría, proporciones, normales, texturas y materiales originales, incluidos los árboles y props de Quaternius. Sin tintes, contornos añadidos ni sustituciones de sombreado. Componer cada lugar mediante selección de modelos, distribución, orientación y escala uniforme. Mantener la línea de visión con el encuadre y la disposición del entorno.
* **Luz y profundidad:** Sol cálido lateral, relleno suave del cielo y rebote del suelo. Las sombras anclan personajes y vegetación sin ocultar detalles. La bruma toma el color del horizonte y separa los planos lejanos. Al abrir la cámara en vehículo, mantener despejada la carretera hasta la siguiente maniobra.
* **Movimiento:** Física, animación y apoyo de pies a 60 Hz, con cámara y poses interpoladas. Fase 1.5 cerrada. La optimización y la verificación de los 60 FPS sostenidos en Alto se difieren a la fase 6.
* **Escala del Mundo:** 1.5 km² continuos (`1225m x 1225m`) divididos en chunks dinámicos con 5 biomas interconectados + 18 Brechas Temporales subterráneas.
* **Plataformas:** Web (Bun/Navegador) + PC Escritorio nativo Windows (`.exe` vía Tauri v2).
## Especificaciones Técnicas Consolidadas
* **Runtime, Bundler y Tooling:** **Bun** (`bun install`, `bun test`, `bun build` con bundling, tree-shaking y minificación) + **TypeScript** (`strict: true`).
* **Motor Gráfico y Físicas:** **Three.js** + **Rapier3D** (`@dimforge/rapier3d-compat` en WebAssembly precompilado) + **Zod** (validación estricta de datos).
* **Presentación:** Render atmosférico HDR o directo con escala automática, 0,75× o 1,0× y sombras suaves. La interfaz se dibuja en HTML/CSS a la resolución de la ventana, independiente de la escala del mundo 3D.
* **Empaquetado Dual:**
  * *Build Web:* Bundle estático generado con `bun build` para pruebas instantáneas en navegador.
  * *Build PC Escritorio (`.exe`):* **Tauri v2** (backend Rust compilado en AOT nativo `release` + WebView2 en Windows con acceso directo al sistema de archivos para guardados rápidos).

---

## 2. Premisa, Meta-Historia y Tono Narrativo

### 2.1 El Accidente y el Objetivo Real
Un joven común del siglo XXI cae por accidente dentro de un mundo de alta fantasía medieval gobernado por reglas estrictas de videojuego. Al analizar las anomalías del entorno, descubre que **está atrapado dentro de la lógica de este mundo como si fuera un juego**, y que la única forma de abrir la brecha de regreso a su universo real es **"pasárselo"**: reunir los **4 Núcleos del Estabilizador Temporal** y derrotar al jefe final, **Lord Malakor**.
* Por esta razón, el protagonista no actúa como un héroe noble y paciente: tiene prisa, trata las misiones épicas como trámites burocráticos, puentea acertijos antiguos y se salta los monólogos de los villanos a tiros.

### 2.2 El Nacimiento de "Eelce Nayrim" y el Síndrome del Inventor Profético
* **El Nombre Improvisado:** Tras despertar en la isla tutorial y matar de un tiro a su primer jefe frente a los testigos del reino de **Aethelgard**, los nobles le exigen su nombre con reverencia. Entrando en pánico y leyendo de reojo un cartel que decía *"El Elegido"*, balbucea lo primero que le sale: **"Eelce... Eelce Nayrim"**. Para la corte suena a un título ancestral; para el jugador es una deformación nerviosa de *"El Elegido"*.
* **Profecías de Kínder e Inventos Obvios:** Gracias a su apariencia anómala (pelo blanco puro, ojos azul-cian luminosos y ropa urbana moderna) y a conocimientos básicos de colegio/kínder, los sabios y la realeza lo veneran como el **"Héroe Inventor Revolucionario"**:
  * "Profetiza" eclipses, mareas, ciclos solares, higiene básica (hervir el agua para frenar plagas) y la caída de imperios vecinos reciclando la historia de Roma de primaria.
  * Introduce conceptos triviales (poleas, destilación de crudo, gatos hidráulicos, pólvora casera, circuitos simples) que Borin y los alquimistas tratan como revelaciones divinas.

### 2.3 La Profecía Malinterpretada (Lore)
Escrita mil años atrás por monjes que presenciaron ecos de la fractura temporal:
> *"Cuando el cielo se rasgue con el rugido de mil truenos sin lluvia, descenderá el heraldo sin corona, vestido con la piel muerta de bestias de humo. No portará la hoja sagrada ni el escudo del alba, sino la caja negra del juicio y la vara de trueno que escupe plomo invisible. Domará al corcel de hierro que bebe sangre negra de la tierra y ruge como diez dragones. Reunirá los cuatro corazones de luz rota para cerrar la herida del tiempo... o dejará que el mundo arda mientras busca un lugar donde haya señal."*

### 2.4 Prólogo, cinco actos y epílogo DLC

| Tramo | Hito jugable | Qué cambia en Aethelgard |
| --- | --- | --- |
| Prólogo 0 | Despertar en la isla, interrumpir a Sir Vane y abrir el puente | Los testigos creen haber visto al Elegido. Se activa La Caja Negra. |
| Acto I | Dar un nombre a la corte, poner en marcha El Corcel y recuperar el primer núcleo | Seraphina ofrece contratos, Borin abre el taller y Tarek exige una demostración sin pistola. |
| Acto II | Recuperar un segundo núcleo en otra región | Los rumores mezclan las dos hazañas y atribuyen a Eelce conocimientos proféticos. |
| Acto III | Reunir tres núcleos distintos | Los registros del accidente revelan cómo funciona el Estabilizador. Malakor intenta cerrar los accesos restantes. |
| Acto IV | Encontrar el cuarto núcleo y montar el Estabilizador | Se abre la ruta a la Ciudadela y Eelce conoce el coste de volver a casa. |
| Acto V | Derrotar a Lord Malakor en la Fisura Central y decidir qué hacer con el paso | El jugador puede regresar a su universo o quedarse en Aethelgard como falso profeta. Los créditos cierran la campaña. |
| Epílogo DLC | Retomar la partida tras los créditos | El desenlace y las personas a las que ayudó Eelce determinan las consecuencias que se exploran. Es una continuación opcional. |

En **I–IV** el jugador elige libremente entre sierra, bosque, pantano y llanura. El acto avanza al obtener un núcleo nuevo y las banderas identifican cuáles se han reunido. Los números de núcleo del mapa identifican su origen geográfico. Las 18 Brechas Temporales ofrecen mejoras opcionales y cuentan aparte.

---

## 3. Secuencia de apertura del prólogo 0
**Ubicación:** *La Isla del Claro Profético* (isla mediana conectada por un único puente al Valle Central).
1. **Despertar e Interacción Natural:** Eelce despierta tirado en el césped bajo un rayo de luz divina exagerado. Al tocar cualquier tecla, aparecen grabados sutiles en el suelo enseñando movimiento (`WASD` / Stick) y esquive (`ESPACIO`) sin pausar el juego ni mostrar ventanas invasivas.
2. **El Botín Conveniente:** Sobre un pedestal musgoso brilla la **"Hoja Sagrada del Alba"** (espada oxidada con 2 de daño real). Medio metro más allá, en un pequeño cráter humeante, yace una **Glock 9mm** con 7 balas.
3. **El Cartel:** Un letrero gótico junto al puente proclama: *"AQUÍ YACE EL CENTRO PROFÉTICO. DONDE EL ELEGIDO DESPERTARÁ JUNTO A LA HOJA DIVINA PARA SALVAR EL REINO."*
4. **La Emboscada de Sir Vane:** Al cerrar el cartel, tiembla la cámara y desciende **Sir Vane, el Verdugo del Crepúsculo**, con música operística y una barra de jefe gigante (`LVL ?? — CAMPEÓN DE MALAKOR`). Comienza un monólogo épico de tres minutos sobre el honor y el destino. Sin pedir confirmación al jugador, Eelce levanta la pistola con total flojera y lo ejecuta de un disparo limpio al visor del casco. La música se corta con un sonido de disco rayado.
5. **Lección y Salida:** El juego enseña discretamente el apuntado Twin-Stick, el conteo estricto de munición y el saqueo de cadáveres (llave del portón + nota: *"No olvides darles el discurso completo antes de atacar"*). Al cruzar el puente hacia Aethelgard, se activa **La Caja Negra**.

---

## 4. Elenco de Personajes, Tropas y Bestiario

### 4.1 Protagonista y Variaciones de Atuendo
* **Eelce Nayrim:** Joven de 17–18 años, carismático y pragmático, pelo blanco despeinado hasta los hombros, ojos azul-cian brillante, expresión seria/confiada.
  * *Atuendos intercambiables:* `DEFAULT_SURVIVOR` (hoodie oscuro + hombrera de cuero + rodilleras + tenis), `ROYAL_ENGINEER` (túnica azul/oro de Aethelgard sobre la sudadera + gafas de latón), `TACTICAL_SCAVENGER` (chaleco kevlar + señal de tránsito como hombrera), `CEREMONIAL_PROPHET` (capa blanca/cian de "El Hilo Blanco" llevada con desgano).

### 4.2 Personajes Principales
* **Lady Seraphina / Princesa Aurelia (La Regente):** Heredera de Aethelgard. Pragmática y estresada, ve a Eelce como una anomalía peligrosamente útil. Financia la destilación de petróleo crudo mediante alquimistas reales y emite contratos a cambio de que Eelce resuelva crisis sin demoler el patrimonio histórico (trato que siempre incumple).
* **Borin (El Herrero Arcanista):** Artesano robusto cubierto de hollín con gafas de soldador. Aplica ingeniería inversa a los objetos modernos que Eelce desguaza para mejorar armas de fuego, fabricar munición híbrida, blindar el vehículo y añadir filtros a La Caja Negra.
* **Tarek, maestro de armas.** Anciano enano de cejas blancas, voz áspera y temperamento agresivo. En el patio del Bastión enseña guardia, esquiva, contraataque y combos cuerpo a cuerpo. Detesta que Eelce resuelva los duelos a tiros. Si lo ve con una pistola se burla de su puntería y le exige que desenvaine. Con la Hoja del Alba aprovecha el poco daño de la espada para enseñarle a medir la distancia. Sus lecciones son opcionales y ahorran munición.
* **Lord Malakor (Antagonista Principal):** Señor de la guerra oscuro de 2.10m con armadura gótica negra/carmesí y runas púrpuras. Obsesionado con profecías milenarias y duelos honorables; sufre crisis existenciales cada vez que Eelce ignora las reglas caballerescas.
* **Sir Vane (Jefe del Tutorial):** Caballero verdugo gigante y arrogante que muere de un solo disparo en el prólogo por hablar demasiado.

### 4.3 Facciones, Aldeanos y Bestiario de Monstruos
* **Aldeanos Modulares (`VillagerGenerator`):** Campesinos, mercaderes, alquimistas eruditos y los **Cultistas de la Chatarra** (aldeanos que veneran teclados viejos, retrovisores y cables como reliquias sagradas).
* **Guardia Real de Aethelgard:** Soldados y capitanes con armadura de placas pulidas que intentan mantener el orden frente a los experimentos de Eelce.
* **Gremio de Carroñeros:** Bandidos oportunistas que saquean cráteres temporales y usan puertas de nevera como escudos antidisturbios, señales de "STOP" como hombreras y motosierras sin cadena como garrotes.
* **Monstruos de la Fractura Temporal:**
  * *Trasgo Chatarrero (`ScrapGoblin`):* Criatura pequeña y veloz que usa ollas o baterías viejas de auto como caparazón protector.
  * *Gólem de Anomalía (`RustGolem`):* Coloso elemental de 2.40m formado por rocas rúnicas fusionadas con bloques de motor oxidados y un núcleo energético cian.
  * *Limo Estático (`VoltSlime`):* Masa gelatinosa translúcida con una batería de coche y cables chispeantes flotando en su interior; electrifica el agua al contacto.
  * *Guiverno de Escoria (`CinderWyvern`):* Depredador reptiliano alado de la sierra volcánica con escamas incandescentes y aguijón metálico.

---

## 5. Mecánicas Principales y Bucle de Juego

### 5.1 Core Gameplay Loop
`Explorar 1.5 km²` → `Invocar basura moderna con La Caja Negra` → `Decidir: Equipar/Usar o Desguazar en materiales` → `Combatir (Híbrido) / Resolver Brechas` → `Mejorar equipo con Borin y ampliar Corazones/Stamina`.

### 5.2 El Artefacto Invocador ("La Caja Negra")
Dispositivo temporal en el brazalete/mochila de Eelce que consume carga de batería o cristales de maná para materializar un **objeto moderno aleatorio**:
* **Uso Directo (Durabilidad/Cargas limitadas):** Tostadora (arma contundente o electrocución en charcos), extintor (apaga fuego y ciega enemigos), escopeta recortada, bate de aluminio, granada de humo, bidón de gasolina, microondas, etc.
* **Desguace Instantáneo:** Romper cualquier objeto invocado (o encontrado) para extraer 4 recursos base: **Chatarra metálica**, **Cables/Electrónica**, **Pólvora/Químicos** y **Plástico/Goma**.

### 5.3 Combate Híbrido Twin-Stick (Sin Niveles ni XP)
* **Sentido Común Balístico:** Un tiro limpio en punto débil elimina enemigos ligeros al instante; enemigos con armadura pesada o escudos de nevera requieren calibre grueso, explosivos o flanqueo.
* **Armas Medievales:** Espadas, machetes, lanzas y hachas. Silenciosas, fáciles de reponer y útiles para ahorrar balas.
* **Armas Modernas:** Pistolas, escopetas, rifles y explosivos. Letales y con apuntado Twin-Stick 360° (más tiempo bala gastando Stamina), pero con munición muy escasa y **propagación real de ruido** que alerta a campamentos enteros.

### 5.4 El Vehículo ("El Corcel")
Auto compacto/todoterreno rescatado del accidente con físicas sim-arcade en Rapier3D (inercia, suspensión, derrape con freno de mano y daño estructural por choque):
* **Utilidades Tácticas:** Atropellar patrullas con knockback, iluminar zonas nocturnas/subterráneas con los faros, saltar puentes rotos y conectar pinzas de su batería a mecanismos antiguos para darles corriente.
* **Restricciones:** Consume gasolina real (comprada/destilada o saqueada) y **no puede entrar en zonas densas** (Bosque Ancestral, interiores, escaladas), forzando la exploración a pie.

### 5.5 Progresión Estilo *Breath of the Wild* y Economía Dual
* **Corazones y Stamina:** Se amplían entregando **Orbes Temporales** obtenidos al superar las **18 Brechas Temporales** (mini-mazmorras de físicas y combate). La Stamina rige sprint, dash con invulnerabilidad, escalada corta y apuntado en cámara lenta.
* **Economía Dual:** **Oro medieval** (para posadas, flechas, mapas y suministros básicos) + **Chatarra/Baterías** (moneda exclusiva en el taller de Borin para blindaje, cargadores, motor/tanque del Corcel y filtros de La Caja Negra).
* **Guardado y Muerte:** Autoguardado continuo + puntos de descanso en fogatas/parquímetros temporales. Al morir se pierde parcialmente chatarra y munición, recuperables en el punto de caída.

---

## 6. Diseño del Mundo (1.5 km² / 1225m x 1225m) y Clima

### 6.1 Distribución de los 5 Biomas (Regla de los 15 Segundos)
1. **Valle Central y Bastión de Aethelgard (Centro — 25%):** Pueblo medieval cruzado por una carretera asfaltada anómala. Sede del Castillo, Lady Seraphina y el taller de Borin.
2. **Sierra Volcánica / Industrial (Norte — 20%):** Caminos en zigzag para subir en auto, minas antiguas y un búnker científico enterrado (**Núcleo 1**).
3. **Bosque Ancestral Denso (Oeste — 20%):** Vegetación cerrada y ruinas élficas donde **el auto no cabe**; combate táctico a pie, sigilo y emboscadas (**Núcleo 2**).
4. **Pantano y Autopista Inundada (Sur — 20%):** Agua poco profunda, puentes colapsados con rampas de salto y campamentos fortificados de Carroñeros (**Núcleo 3**).
5. **Llanura Árida / Cráter Mayor (Este — 15%):** Terreno abierto de alta velocidad para persecuciones vehiculares y el mayor cráter de anomalía (**Núcleo 4**).

#### Luz y atmósfera de los cinco biomas

| Zona | Aspecto diurno | Referencia de visibilidad |
| --- | --- | --- |
| Valle Central | Luz dorada sobre los campos y horizonte azul claro | La carretera conduce la mirada al bastión. |
| Sierra Volcánica | Luz rasante y bruma de ceniza a distancia | Las curvas se distinguen de la ladera. |
| Bosque Ancestral | Claros de sol entre copas y sombras frescas con luz de cielo | Se distinguen Eelce y los enemigos al pasar de sol a sombra. |
| Pantano | Luz difusa, bruma húmeda y reflejos suaves | El borde del agua y las rampas se leen incluso a contraluz. |
| Llanura Árida | Sol intenso y polvo cálido en la lejanía | Se reconocen obstáculos y bordes del cráter a velocidad de persecución. |

La luz y la bruma cambian gradualmente entre regiones. La hora y la lluvia modulan estas condiciones sin saltos al cruzar una celda.

### 6.2 Ciclo Día/Noche y Clima Sistémico
* **Día/Noche Dinámico:** De noche baja la visibilidad enemiga (facilita el sigilo) pero exige usar los faros del Corcel o linternas.
* **Lluvia Dinámica:** Extingue incendios automáticamente y convierte los charcos en trampas conductoras al usar baterías del auto o armas/objetos eléctricos (`VoltSlime`, tostadoras, cables).

### 6.3 Interiores y mazmorras aislados al estilo Zelda clásico

Al cruzar una puerta, un breve fundido separa el mundo abierto de una escena independiente. Casas, talleres y mazmorras tienen escala interior, encuadre, iluminación, sonido y colisiones propios. Se suspende la simulación exterior y se conserva la puerta de retorno. El Corcel queda estacionado fuera. Al salir se recuperan el exterior y la orientación hacia el camino.

Las mazmorras enlazan salas reconocibles mediante puertas, llaves, interruptores y atajos de vuelta al vestíbulo. Una sala enseña una regla física y la siguiente la combina con combate o exploración. Una instalación que necesite la batería del Corcel recibe la corriente por un borne exterior. Las **18 Brechas Temporales** son la variante breve de esta estructura.

El guardado distingue ubicación exterior, interior, sala y entrada segura. Conserva cofres abiertos, puertas, mecanismos permanentes y Orbes entregados. Un reinicio de sala puede recolocar piezas móviles para desatascar un acertijo. La salida debe seguir disponible tras morir, guardar o cargar.

## 7. HUD y conversaciones · Fase 2.1

El laboratorio compara **Orgánico**, **Táctico**, **Real y chatarra**, **Cinemático** y **Pro** sobre una misma escena. La vida se lee arriba a la izquierda. La estamina acompaña a Eelce al correr, trepar, rodar y recuperarse. El arma distingue cargador y reserva. La Caja Negra muestra carga, chatarra, cables, pólvora y plástico. El ruido, el objetivo y el tablero del Corcel reaccionan a la actividad. En Pro solo queda la vida en reposo.

Las conversaciones TOML seleccionan el nodo válido de mayor prioridad según acto, banderas, objetos y etapa de misión. El retrato refleja la emoción. Texto y voz fonética comparten pausas y cambios de velocidad. El cartel llama a Sir Vane, el monólogo se corta a mitad de palabra y el contador registra un solo disparo. El patio de Tarek y los chismes del Valle Central reaccionan a lo que acaba de ocurrir.
