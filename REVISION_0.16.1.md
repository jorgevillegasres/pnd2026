# Cuaderno 0.16.1 · Revisión de salida

**21 de diciembre de 2026 · Comisión Segunda del ENCP · PND 2026–2030**

**Recomendación.** Congelar el alcance funcional y pasar a un piloto por internet con información ficticia. Para el uso con datos reales quedan pendientes la validación en equipos distintos, los acuerdos metodológicos y los controles operativos indicados al final.

## Resultados de la revisión

| Área | Comprobación | Estado |
| --- | --- | --- |
| Técnico | Recuperación de borrador, correcciones, entrega JSON, devolución y segunda entrega | Verificado localmente |
| Asesor antes de la jornada | Radiografía sin registro del técnico, descarga en Word, restauración sin red y conservación del texto al recibir la entrega del territorio | Verificado localmente |
| Revisión de siete ejes | 52 intervenciones originales, 49 propuestas y 3 complementos. Texto editado por el asesor conservado en la ficha | Verificado con servidor temporal |
| Eje 4 en la copia de muestra | 16 intervenciones, 15 propuestas, 16 posiciones registradas y 3 prioridades. Búsqueda por código del complemento y filtros | Verificado sin conexión |
| Documentos de cierre | Relatoría Word, matriz Excel, texto plano y JSON identificados por cierre. Contraste de 45 intervenciones de mesa y 7 de plenaria en Word, texto y matriz | Verificado con datos ficticios |
| Ficha | Word por momento y documento conjunto. La tabla utiliza los identificadores vinculados aunque se reescriba la síntesis | Verificado |
| Comisión | La entrega del técnico permanece fuera del panel. Un cierre vigente por territorio, consulta de fuentes, filtros, comparación y lectura regional | Verificado con servidor temporal |
| Correcciones | F1 con ficha v1, F2 sin arrastrar la ficha anterior y ficha v2 verificada con F2. El panel conserva una sola jornada y los mismos 52 aportes | Verificado tras corregir un bloqueo |
| Recuperación | Prueba en otro perfil, verificación de recibos y nueva descarga de los tres Word. Recuperación de la base en un directorio aislado | Verificado en entorno de prueba |
| Distribución | Tres HTML abiertos desde la portada sin peticiones de red. Comprobación de anchos de 1024, 1280 y 1366 píxeles en las portadas | Verificado en Chrome |
| Servicio público | El último despliegue activo consultado en Render corresponde a la 0.13. La candidata permanece local | Pendiente de piloto en línea |

## Correcciones incorporadas

- El borrador para corregir una asamblea conservaba el recibo anterior y bloqueaba la entrega posterior de la ficha. La copia de trabajo conserva el historial de la ficha y se vincula al nuevo cierre al enviarse. Si hay un envío de ficha en cola debe resolverse antes de iniciar otra corrección.
- La bandeja del asesor ofrece **Preparar ficha técnica** desde el primer acceso. Al recuperar un respaldo sin jornada se recuerda el territorio en preparación.
- En otro equipo, la ficha restaurada queda pendiente de comprobar con el servidor antes de presentarse como recibida. El borrador y los documentos de ensayo siguen disponibles sin conexión.

## Dos ejercicios con alcances diferentes

El archivo **Ensayo.json** del paquete permite continuar el análisis del eje 4. Incluye las 52 voces y deja seis ejes pendientes. Se abre desde **Respaldo de este equipo → Restaurar copia** en un perfil de prueba vacío. Los Word de muestra y el PDF corresponden a ese ejercicio parcial. La prueba automatizada de los siete ejes usó datos separados y un servidor temporal. El ensayo integrado permanece en el equipo y no alimenta el panel.

## Decisiones antes de la salida

1. **Metodología.** La configuración vigente permite dejar indicador, meta y origen juntos como «Por concertar». En la ficha simplificada tampoco se exige completar todos los campos transversales y de garantías para enviarla. Recomiendo que la Comisión defina qué es indispensable para la entrega y cómo documentar la falta de información. La aplicación controla vínculos y consistencia. La calidad de la interpretación requiere revisión del asesor.
2. **Prueba por internet.** Utilizar una instancia aislada de la misma versión, claves por perfil y un territorio de prueba sin cierres previos. El piloto debe incluir dos computadores, una sesión de Comisión, una desconexión, reintento, cotejo de recibos, corrección y recuperación. Conservar el piloto vigente hasta decidir la publicación.
3. **Custodia.** Acordar quién administra permisos, revocaciones y respaldos externos, dónde se alojan los datos, quién conserva las copias locales y cómo se recuperan si se pierde un equipo. El almacenamiento local del aplicativo no incorpora cifrado propio. La carga a Drive sigue siendo manual. Una marca local de carga no garantiza que el archivo esté en Drive.
4. **Operación.** Probar simultaneidad y volumen representativos del despliegue. Las pruebas realizadas usaron perfiles independientes en un mismo computador. No midieron conectividad rural, capacidad del servicio de producción ni uso simultáneo de todos los territorios.

## Criterios de aceptación para el piloto en línea

- El asesor inicia «Antes» sin la entrega. El técnico remite R1 y el asesor la recibe en otro computador sin perder lo preparado.
- Después de una desconexión, se recupera el último trabajo y el reintento genera un único cierre confirmado.
- El asesor y la Comisión ven el mismo recibo y las mismas cantidades. Se comprueban al menos una agrupación, una posición distinta y una apuesta desde los documentos hasta el panel.
- El cierre y la ficha reciben confirmaciones independientes. Al corregir, F1 sigue vigente mientras F2 está pendiente. Tras confirmar F2, la ficha de F1 deja de aparecer como vigente.
- Se restaura la copia en un entorno aparte y se comprueban los recibos y archivos antes de dar por terminada la prueba.

Las cinco pruebas de la aplicación se ejecutaron sin errores. El repositorio incluye los comandos de reproducción en README.md y los escenarios en pruebas/prueba_flujo.py, prueba_web.py, prueba_ejes.py, prueba_analisis.py y prueba_momentos.py.
