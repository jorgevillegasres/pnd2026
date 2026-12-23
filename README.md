# Cuaderno 1.1.0 · Aplicaciones locales y piloto web

Aplicaciones para Técnico, Asesor y Comisión Segunda. Se conservan los tres HTML autónomos. El servidor ofrece la portada en /, las vistas en /tecnico, /asesor y /comision, las descargas en /descargar/tecnico, /descargar/asesor y /descargar/comision, el control de salud en /salud y la API en /v1.

**Solo datos ficticios.** El código, las ilustraciones y el ejemplo son públicos. Las claves individuales protegen el intercambio con el servidor. Abrir un HTML y consultar los datos que ya guardó ese navegador no exige una clave. Use cuentas de sistema y perfiles de navegador separados. No publique ni adjunte copias, registros de campo o bases. Las fotografías, firmas y documentos de identidad quedan fuera del piloto.

## Apertura y lectura de los documentos

Abra `dist/Equipos/Inicio.html` para elegir el perfil. Si continúa un trabajo de otro equipo, guarde una copia JSON antes del cambio. Los tres perfiles guardan su trabajo por separado. Para comprobar el intercambio, use un servidor de pruebas con la misma versión.

- **Técnico.** Registre la cantidad de organizaciones. Las jornadas anteriores conservan los nombres que ya se habían registrado.
- **Relatoría.** El índice lleva a cada eje. Siga «Ir al análisis» desde cualquier voz y pulse el código para volver. El anexo cuenta por separado el momento y el tratamiento. Las conclusiones originales se mantienen.
- **Asesor.** En **Después**, revise las demás propuestas de la misma pregunta. Pulse **Vincular** solo si la apuesta recoge esa voz. Para otras preguntas utilice la búsqueda por código. La selección conserva las propuestas independientes. Despliegue **Indicadores, metas y plazo** para precisar qué parte de la meta respalda cada código. Si retira una fuente, revise la meta antes de confirmar.
- **Excel.** En **Consulta** filtre por código o tratamiento. La columna de apuestas refleja únicamente la ficha ya recibida del mismo cierre al generar el archivo. Si la ficha se entregó después, vuelva a descargar la matriz. **Matriz** conserva sus 24 columnas. En **Análisis guiado** se pueden desplegar las columnas opcionales vacías. Para continuar una revisión en otro equipo, utilice la entrega o la copia JSON.
- **Comisión.** Compruebe la versión del cierre y el recibo de la ficha. Tras una corrección del cierre, la consulta deja de citar la ficha anterior hasta que se recibe la nueva.

## Consolidación nacional en la Comisión

1. En **Análisis por ejes**, compare las apuestas vigentes e integre las que comparten un problema. En **Consolidación nacional**, verifique cada testimonio adicional.
2. Construya el borrador desde las fichas o formule manualmente. Redacte la medida común y precise qué componente respalda cada intervención adicional. La pregunta de decisión se puede personalizar.
3. Adopte los indicadores por separado. Los pendientes llevan al campo correspondiente. Si el aporte y la ficha difieren, registre el criterio elegido. Indique quién verifica y, en porcentajes, defina el periodo y el criterio de cumplimiento.
4. Revise la hoja de decisión y el soporte técnico antes de guardar. La validación local no acredita concertación. Descargue ambos documentos de la misma versión.

Los borradores y las versiones nacionales se conservan en el navegador, separados por servidor y alcance. Actualice el panel antes de emitir documentos. Una fuente que cambia exige abrir una revisión. Las versiones antiguas mantienen su formato original. Conserve la misma ruta y el perfil de navegador al actualizar los HTML locales.

## Prácticas por parejas

El servidor admite la configuración opcional `PND_PAREJAS`. Es un objeto JSON con un identificador de dos dígitos por equipo o `qa` para el control. Cada valor es un objeto con las claves `tecnico`, `asesor` y `comision`. Cada campo contiene la huella SHA-256 hexadecimal en minúsculas de un acceso aleatorio independiente, generado con 32 bytes de entropía y codificado en base64 URL sin relleno. Mantenga los accesos fuera del repositorio. Para ampliar el grupo conserve también los identificadores y las huellas existentes.

Cada equipo usa `/piloto-equipo-NN/` y su propia base `piloto-equipo-NN.sqlite3` en el disco persistente. Incluya cada base en los respaldos. Al retirar un equipo conserve su identificador reservado. La práctica de Chocó se identifica también en el JSON, el almacenamiento del navegador y la dirección automática de los HTML descargados desde la portada de ese equipo.

El técnico importa su registro inicial o abre una jornada ficticia nueva. El asesor recibe el archivo de entrega o consulta el servidor de la pareja. La Comisión comprueba el cierre y la ficha en el panel de ese mismo equipo. Con los HTML ya construidos, ejecute `python pruebas/prueba_parejas.py` para comprobar el aislamiento en una base temporal.

## Piloto local del Chocó

1. Abra `dist/Equipos/Asesor.html` en Chrome o Edge. Pulse **Probar con el Chocó**, **Confirmar importación**, escriba su nombre de ensayo y pulse **Iniciar revisión**.
2. En cada eje, lea las voces de la mesa y de la plenaria. En **Agrupar**, marque las voces y elija el aporte principal. Puede cambiarlo abriendo el complemento y pulsando **Usar como principal**. Puede sumar intervenciones de otras preguntas del mismo eje o justificar un testimonio sin petición. Para retirar una intervención, despliegue su código. Revise qué agrega cada complemento.
3. Redacte una única solicitud para el grupo. Si lo necesita, despliegue las preguntas sobre problema, evidencia y razón de prioridad. Elija la estrategia y contraste la vista previa con los datos y disensos. Las sugerencias de los ejes 2 y 4 requieren confirmación. Las demás preguntas ofrecen el catálogo de su eje. Con **Sí, es prioridad** se crea una apuesta con los códigos vinculados. Revise los textos automáticos y los campos pendientes. Una edición manual de la ficha se conserva aunque cambie el grupo.
4. En **Revisar la lectura** contraste el borrador con las fuentes y confirme cada eje. El texto tiene un máximo de 1.000 caracteres. El borrador separa participación, demandas, prioridades y disensos. Las fuentes íntegras quedan disponibles y Word conserva todas las formulaciones vinculadas y sus posiciones, incluso si se reescribe la síntesis. Hasta confirmar el eje, los grupos nuevos siguen en borrador. Si modifica las propuestas revise de nuevo la lectura. **Guardar y pausar** permite retomar en el mismo perfil. **Herramientas** da acceso a la copia del equipo y a **Ajustes** para volver a la vista anterior.
5. En **Cerrar la asamblea** compruebe totales, conclusiones y posiciones distintas. La radiografía y sus fuentes las diligencia el asesor. El cierre y la ficha tienen recibos separados. El cierre sin conexión queda en cola y se debe comprobar su recibo antes de usar los documentos finales. La ficha se envía por separado una vez confirmado el cierre.

Al retirar una fuente de una apuesta, la aplicación conserva las ediciones y señala los códigos afectados. Revise el texto antes de confirmar el eje. La alerta impide enviar la ficha hasta la confirmación. **Restaurar último grupo retirado** recupera la última agrupación y su prioridad antes de otra agrupación o retirada. Al recuperar trabajo de la 0.14, vuelva a contrastar las lecturas de los borradores. Las fichas recibidas conservan su versión.

## Ficha en tres momentos

Desde **Preparar ficha técnica** seleccione el territorio. Puede descargar **Antes** sin haber recibido el registro. El trabajo queda asociado al código de la asamblea territorial en este navegador. El ensayo del Chocó tiene una clave separada. Para trasladar el trabajo a otro equipo guarde la copia JSON.

En **Durante** contraste los siete ejes y abra **Brechas, derechos y voces**. En **Después** elija el eje, tema y estrategia del catálogo para cada apuesta y registre las garantías. El asesor dispone de un Word por momento y de la ficha conjunta. Los borradores locales se identifican como tales. El envío de la ficha a la Comisión sigue requiriendo el recibo del cierre.

En ejes de seis aportes o más puede buscar propuestas por código, título y palabras del grupo y filtrarlas por tema, prioridad o estado. Al reunir seis propuestas o más, la lectura automática se organiza por temas. El asesor puede editarla. Los vínculos y códigos determinan la tabla detallada.

`pruebas/prueba_momentos.py` comprueba las descargas sin conexión, los cambios de redacción, los filtros, la detección de fuentes faltantes y la restauración de un ensayo. Los archivos de salida son ficticios.

La prueba `prueba_analisis.py` trabaja sin red y deja las pantallas y un Word parcial del ensayo en `pruebas/salida/analisis/`. Prueba la inversión del aporte principal, la recuperación del grupo y la diferencia entre agrupar tres o cuatro medidas.

En `src/data.json`, `reglas.metaEnTerritorio` queda en `false` para este piloto, pendiente de la decisión de la Comisión Segunda. Permite dejar indicador, meta y origen juntos «Por concertar». Para una medición registrada se comprueban plazo, fundamento y fuente, además de la referencia si se declara un acuerdo. El servidor usa su propia configuración. Para exigir medición completa, cambie la regla a `true`, reconstruya los HTML y reinicie el servidor de prueba. La comisión sugerida puede dejarse por confirmar.

### Corrección del cierre y de la ficha

Cuaderno conserva el recibo de la ficha anterior y crea un borrador independiente al abrir una corrección. Confirme o retire los envíos de ficha pendientes antes de corregir el cierre. Compruebe en el panel que la ficha anterior deja de mostrarse al llegar F2. Revise y envíe el nuevo borrador por separado. Si recupera un borrador antiguo, use **Preparar borrador para este cierre** después de comparar sus fuentes.

**Restaurar copia** admite una radiografía previa a la entrega. Si restaura una ficha ya recibida en otro equipo, compruebe sus recibos con el servidor desde **Solo recibir**. Los archivos de entrega del técnico se importan desde **Importar entrega JSON**.

## Consultar el cierre

En la bandeja del asesor, **Consultar cierre** abre la síntesis y las intervenciones en modo de lectura. **Ver ficha** muestra la edición recibida para ese cierre. Si está preparando otra, puede retomar su borrador. El ZIP contiene cuatro documentos de la asamblea. Descargue el Word de la ficha con su propia versión y recibo.

En Comisión, revise el alcance y la fecha de la consulta. Cada clave tiene su propio conjunto de espacios. Con un servidor 0.12, el panel muestra los cierres visibles y omite los totales de cobertura. En 0.13 la respuesta de consulta de la Comisión incluye los códigos autorizados en el campo `alcance`. Los espacios fuera del alcance quedan excluidos del cálculo. Una copia de la última consulta sigue disponible en ese perfil de navegador.

En **Explorar aportes**, pruebe con «parteras», seleccione la intervención CHO-P4.2-02 y siga el vínculo a CHO-P004. Use **Volver** para regresar con los filtros. En **Apuestas estratégicas** puede comparar dos fichas por sus propuestas, fuentes y preguntas. En **Encuentros** se pausa la actualización automática mientras selecciona territorios. Actualice antes de preparar la lectura y compruebe los recibos incluidos en el archivo.

## Ensayo por internet de la versión 1.1.0

Para el piloto integral use `/piloto-100/` en los tres equipos. Su base y sus copias del navegador se mantienen separadas del servicio principal y de `/piloto-0161/`. Las descargas de cada piloto solo admiten la dirección de su propio espacio en Ajustes. Ambos pilotos comparten los permisos configurados en el servicio.

La portada `/piloto-0161/` abre los tres perfiles del ensayo. Su base `piloto-0161.sqlite3` está en el mismo directorio persistente que `cuaderno.sqlite3`. Ambas bases usan los mismos permisos de acceso y requieren copias independientes. Son espacios de trabajo separados dentro del mismo servicio. Para la práctica se envía una jornada de datos ficticios con el flujo ordinario. El ejemplo incorporado al asesor se conserva exclusivamente en el navegador.

Para descargar el HTML de práctica use los enlaces de esa portada. En Ajustes escriba la dirección HTTPS del servicio seguida de `/piloto-0161`. La aplicación descargada conserva información separada de la web. El enlace de la portada principal sigue conectado al historial anterior.

## Publicación controlada

1. En Render, verifique el espacio y revise el Blueprint de la rama principal con el archivo `render.yaml`. Revise el costo antes de aprobar. Se propone una instancia Python en Virginia y un disco de 1 GB montado en `/var/data`. Solo el contenido del disco sobrevive a los despliegues. La base es `/var/data/cuaderno.sqlite3`. Un cambio de versión puede interrumpir el servicio brevemente. El envío queda pendiente en el equipo hasta su confirmación.
2. Desde una copia privada de trabajo o un clon local, genere claves para las tres personas de prueba. En PowerShell ejecute desde la raíz del proyecto

   ```powershell
   python herramientas/accesos.py "$env:USERPROFILE\Cuaderno-claves-privadas" --espacios CHO
   ```

   La carpeta de destino debe ser nueva y estar fuera del repositorio. El programa crea tres archivos individuales y un archivo reservado al administrador. Comparta con cada participante únicamente su clave por un canal privado. Reserve el archivo completo para el administrador. No lo pegue en chats, incidencias ni archivos del proyecto.
3. En la primera aprobación, copie el contenido de `PND_ACCESOS.txt` en la variable secreta `PND_ACCESOS`. Render lo solicitará porque está declarada con `sync: false`. Para rotar claves en un servicio existente, actualice esa variable en el panel de Render. No incluya estos valores en Git. La aplicación usa el dominio de Render, sin dominio personalizado. Los cambios futuros requieren revisión manual.
4. Una vez activo, abra /salud y compruebe la versión 1.1.0. Abra la portada HTTPS en cada equipo. En la versión web el servidor ya está configurado. En el HTML descargado escriba la dirección HTTPS del sitio sin /v1 y sin la ruta del rol. Introduzca la clave del perfil en Ajustes. La sesión se pierde al recargar o cerrar. La copia local permanece.
5. Para contrastar el Blueprint con la CLI de Render en Windows puede instalarla con `winget install render.cli`, iniciar sesión con `render login` y ejecutar `render blueprints validate render.yaml`. La validación no activa el servicio.

## Recorrido entre tres equipos

- **Técnico.** Abra el HTML descargado antes de salir a campo. Cree una jornada de Chocó desde el listado normal con datos inventados. Registre municipio, fecha, técnico y dos intervenciones relacionadas en la misma pregunta. Prepare la entrega R1, descargue el JSON de entrega y sincronice el registro. El ensayo integrado del asesor queda excluido del envío.
- **Asesor.** Reciba R1 del servidor o importe el archivo de entrega. Inicie la revisión y agrupe las dos intervenciones. Elija una estrategia y marque la prioridad. Guarde, pause y compruebe que puede retomar. Confirme la lectura de los siete ejes, incluidos los que no tuvieron intervenciones. Complete la síntesis y confirme el cierre sin conexión. En Comisión la jornada aún debe estar ausente.
- **Reconexión.** Conecte el perfil del asesor en Ajustes. Espere la versión F1, compruebe el recibo y descargue el ZIP con Word, Excel, TXT y JSON. La ficha técnica se prepara y se envía por separado. La carga al repositorio de evidencias de Drive es manual.
- **Comisión.** Pulse Actualizar ahora y coteje el mismo recibo. Debe aparecer una jornada, dos aportes, una propuesta y un complemento. El panel actualiza cada minuto mientras está visible y conectado. Para corregir, cree F2 desde el asesor. F1 debe seguir vigente hasta confirmar F2.
- No combine esta prueba con otras jornadas de Chocó del mismo piloto. El servidor admite una secuencia de versiones por territorio. Conserve el JSON antes de mover el HTML o cambiar de navegador. La versión web y la descargada tienen almacenamientos distintos.

## Ensayo local reproducible

Con Python 3.10 o posterior y Chrome instalado, ejecute desde la raíz

```text
python -m pip install -r requirements.txt -r requisitos-desarrollo.txt
python -X utf8 herramientas/armar.py --pruebas
python -X utf8 pruebas/prueba_flujo.py
python -X utf8 pruebas/prueba_web.py
python -X utf8 pruebas/prueba_ejes.py
python -X utf8 pruebas/prueba_analisis.py
python -X utf8 pruebas/prueba_momentos.py
```

La prueba por ejes deja capturas en `pruebas/salida/ejes/`. Registra por separado las ediciones de campos, las selecciones de voces y los botones pulsados. La prueba web abre tres perfiles temporales, prepara la entrega ficticia con 52 intervenciones y comprueba la sincronización y la restauración en otra base. Solo usa un servidor de bucle local y elimina sus datos temporales al terminar. Para reproducir la portada manualmente defina PND_DIRECTORIO con una carpeta privada existente y PND_ACCESOS con el contenido del archivo reservado. Ejecute `python -m servidor.web` y abra http://127.0.0.1:8765. No utilice este puerto local como dirección de otros computadores.

## Respaldo y recuperación

Desde la consola del servicio, elija nombres nuevos y ejecute

```text
python -m servidor.respaldo /var/data/cuaderno.sqlite3 /var/data/copia-01.sqlite3
```

Descargue la copia a una ubicación privada independiente mediante el acceso autorizado al disco. Controle el espacio disponible. El respaldo verifica la integridad y rechaza destinos existentes. Para probar la recuperación, copie a un directorio vacío con `python -m servidor.respaldo copia-01.sqlite3 recuperacion/cuaderno.sqlite3`, inicie un servicio aislado con esa carpeta y verifique los recibos antes de planear una restauración. No reemplace la base activa durante las escrituras. Las copias externas y su periodicidad requieren gestión del responsable.

Antes de usar información real, la organización debe revisar el alojamiento fuera de Colombia, el manejo de datos locales sin cifrado propio, la identificación de usuarios, la revocación de accesos, las copias externas y la capacidad ante concurrencia. La prueba local no certifica la infraestructura de internet.

Consulte la [configuración de Render](https://render.com/docs/blueprint-spec), sus [discos persistentes](https://render.com/docs/disks) y su [gestión de secretos](https://render.com/docs/configure-environment-variables).

## Guías y distribución por USB

Las rutas `/guia/tecnico` y `/guia/asesor` abren el tutorial y la descarga del perfil. La guía compartida sigue en `/guia`. Cada perfil tiene una descarga común, sin división por equipos. Cada ZIP incluye una carpeta. Tras extraerla, copie la carpeta que contiene `Inicio.html` a la USB y de allí a Documentos. El progreso se conserva en el navegador del computador. Guarde una copia privada antes de cambiar de ruta o de perfil.

Para generar las dos páginas autónomas de distribución y las dos carpetas generales por perfil localmente, utilice un destino nuevo y el origen HTTPS del piloto. El ejemplo siguiente usa un dominio de muestra.

```sh
python -X utf8 herramientas/armar.py
python -X utf8 herramientas/usb.py ../Distribucion-USB https://piloto.example.org
python -X utf8 pruebas/prueba_descargas.py
python -X utf8 pruebas/prueba_parejas.py
```

Las dos páginas generadas incluyen sus ZIP para descargarlos sin internet. La opción web de guardar solo el tutorial conserva las instrucciones y los PDF. El técnico elige el espacio en Mis asambleas. La sincronización requiere una clave con permiso sobre ese territorio. Las prácticas numeradas anteriores conservan su almacenamiento independiente. No distribuya claves ni respaldos junto con las aplicaciones.
