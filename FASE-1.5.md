# Horsepower · Informe de la Fase 1.5

**Fase 1.5 cerrada.** El valle es jugable. La optimización y la validación de 60 FPS sostenidos en el preset Alto durante todo el recorrido pasan a la [Fase 6b](ROADMAP.md). Las mediciones de este informe documentan el rendimiento al cierre de la fase.

## Qué cambió

- **Movimiento.** Espacio reproduce RollRM. Rapier desplaza la cápsula 4,99 m en los primeros 32 pasos sobre terreno libre. La recuperación enlaza con la marcha solicitada. Con Mayús, la salida vuelve a 7,5 m/s. La inmunidad cubre los sensores de ataque entre 0,08 y 0,35 s. La voltereta deja polvo y dobla la hierba. Solo C la corta.
- **Apoyo.** El reposo usa contacto real de la cápsula y la animación usa velocidad horizontal. Se corrigieron el deslizamiento residual, la detección del suelo junto a paredes y el volumen de los troncos. La IK sigue la pendiente. El salto automático exige una caída corta, trayectoria libre y espacio de aterrizaje.
- **Animación.** Mezcla de pasos, compresión y estiramiento, pelo y correas con movimiento secundario, cámara amortiguada y pausa de impacto disponible para combate.
- **Luz.** Panorámica HDR procedural de 360°, ambiente por bioma, ACES, sombras de nubes y gradación que recupera color tras el mapeo tonal. Menos neblina cerca de la cámara, contraluz en copas y pradera, rayos volumétricos y polen en GPU.
- **Superficies.** Textura de suelo con fibras y grano, rugosidad en piedra y madera, integración de los primeros 25 cm y sombras de contacto. El agua combina ondas Gerstner, espuma, cáusticas y una vista planar compartida.
- **Efectos.** Brillo selectivo en brazalete, fuego, faros de muestra y núcleo. El campamento de la sierra permite revisar los dos últimos. El enfoque se reserva a cinemática y diálogo. Hay huellas, impactos y marcas de frenada en el modo V. La conducción y el combate completos corresponden a Fase 2.

## Evidencia

La suite registró 70 pruebas aprobadas y 0 fallos. El p95 máximo del desplazamiento de tobillo en apoyo al caminar en recta fue de 2,15 mm por paso físico. Se comprobó el arranque y el reposo en cinco posiciones del valle y el bosque. Estas muestras no cubren todas las coordenadas del mapa.

En Edge sobre Intel Iris Xe con ventana de 1920 × 1080, resolución automática y efectos activos, F8 descartó dos segundos y midió diez segundos a 2,8 m/s. La medición precede a la extensión de hierba del borde del bosque y al montaje de los faros en la sierra.

| Calidad | Resolución interna | FPS medios | p95 entre envíos de dibujo | p95 del navegador |
| --- | --- | ---: | ---: | ---: |
| Medio | 960 a 1022 px de ancho | 60,0 | 18,5 ms | 16,9 ms |
| Alto | 1280 × 720 | 59,8 | 19,1 ms | 16,9 ms |

En el ejecutable Tauri de Windows con WebView2, la misma Iris Xe y la versión final del escenario, F8 obtuvo estos resultados con resolución automática.

| Calidad | Resolución interna | FPS medios | p95 entre envíos de dibujo | p95 del navegador |
| --- | --- | ---: | ---: | ---: |
| Medio | 857 × 469 | 59,1 | 21,3 ms | 16,9 ms |
| Alto | 961 a 1298 px de ancho | 54,3 | 27,6 ms | 33,3 ms |

Para esta máquina se recomienda Medio. Las resoluciones internas varían con el tiempo de cuadro y el tamaño de ventana. [Ejecutable de Windows](src-tauri/target/release/horsepower.exe) · [Vista cinematográfica del campamento](dist/inspection/valley-7.jpg)

El presupuesto de 60 FPS es 16,67 ms. Las medias se acercan al objetivo, con variaciones de tiempo entre fotogramas. El vídeo de seis segundos se generó paso a paso a 60 Hz y sirve para revisar la animación.

[Vídeo de carrera, voltereta y salto](dist/inspection/valley-1.5-roll-rm.mp4) · [Secuencia](dist/inspection/roll-contact.jpg) · [Bosque](dist/inspection/1mColorHigh.jpg) · [Valle](dist/inspection/valley-1.jpg) · [Río](dist/inspection/valley-2.jpg)
