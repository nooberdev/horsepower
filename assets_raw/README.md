# Fuentes de Horsepower

Ejecuta `bun run download-assets` desde la raíz del proyecto para descargar los originales y `bun run compile-assets` para generar los módulos. Puedes descargar un pack concreto añadiendo su carpeta al primer comando. Los originales se conservan fuera de Git. Las fuentes son las ediciones públicas de Quaternius en CC0.

| Carpeta | Procedencia | Resultado |
| --- | --- | --- |
| ual1 | [Universal Animation Library Standard](https://store.godotengine.org/asset/quaternius/universal-animation-library/) | 46 clips |
| ual2 | [Universal Animation Library 2 Standard](https://quaternius.itch.io/universal-animation-library-2) | 43 clips |
| FantasyPropsMegakit | [Godot Asset Store](https://store.godotengine.org/asset/quaternius/fantasy-props-megakit/) | 94 modelos |
| MedievalVillageMegakit | [Godot Asset Store](https://store.godotengine.org/asset/quaternius/medieval-village-megakit/) | 176 modelos |
| StylizedNatureMegakit | [Godot Asset Store](https://store.godotengine.org/asset/quaternius/stylized-nature-megakit/) | 68 modelos |
| FarmBuildings | [Quaternius en itch.io](https://quaternius.itch.io/lowpoly-farm-buildings) | 13 modelos OBJ con MTL |
| MedievalWeapons | [Medieval Weapons](https://quaternius.com/packs/medievalweapons.html) | 24 modelos |
| UltimateRPG | [Ultimate RPG](https://quaternius.com/packs/ultimaterpg.html) | 106 modelos |
| Survival | [Survival](https://quaternius.com/packs/survival.html) | 53 modelos |

Para los tres últimos packs, el descargador obtiene las conversiones GLB de [Quaternius Showcase](https://github.com/trebeljahr/quaternius-showcase/tree/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb). La revisión está fijada para que las fuentes sean reproducibles. Los MegaKits y UAL corresponden a la edición gratuita Standard.

El compilador lee GrassCommonShort directamente del glTF y BIN originales. El sistema procedural de praderas extrae briznas para el viento, corte y LOD sin reescribir los originales.

En UAL se conserva una copia de cada clip de la biblioteca Standard, incluida la pose de referencia de cada rig. Cuando hay un archivo idéntico con sufijo RM se prioriza la biblioteca sin movimiento de raíz. El conversor reconoce los rigs DEF y Unreal-Godot, reconstruye las jerarquías y aplica el retargeting de CharacterCore antes de escribir los tracks. Los desplazamientos horizontales y el movimiento del nodo root se excluyen. La altura de la pelvis se conserva.

Los modelos sencillos con menos de 1.500 triángulos se integran en TypeScript. Se usa GLB también para materiales con mapas adicionales, extensiones o transparencia. Las imágenes originales se comparten por contenido en `public/assets/compiled/textures` y se distribuyen junto con los GLB. El compilador mantiene la topología y los mapas a resolución completa. Las instancias reciben matrices de colocación y comparten materiales. Los colisionadores se calculan aparte.
