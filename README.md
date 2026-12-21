# Cuaderno 0.13 · Piloto de sincronización

Aplicaciones para Técnico, Asesor y Comisión Segunda. Se conservan los tres HTML autónomos. El servidor ofrece la portada en /, las vistas en /tecnico, /asesor y /comision, las descargas en /descargar/tecnico, /descargar/asesor y /descargar/comision, el control de salud en /salud y la API en /v1.

**Solo datos ficticios.** El código, las ilustraciones y el ejemplo son públicos. Las claves individuales protegen el intercambio con el servidor. Abrir un HTML y consultar los datos que ya guardó ese navegador no exige una clave. Use cuentas de sistema y perfiles de navegador separados. No publique ni adjunte copias, registros de campo o bases. Las fotografías, firmas y documentos de identidad quedan fuera del piloto.

## Consultar el cierre en la versión 0.13

En la bandeja del asesor, **Consultar cierre** abre la síntesis y las intervenciones en modo de lectura. **Ver ficha** muestra la edición recibida para ese cierre. Si está preparando otra, puede retomar su borrador. El ZIP contiene cuatro documentos de la asamblea. Descargue el Word de la ficha con su propia versión y recibo.

En Comisión, revise el alcance y la fecha de la consulta. Cada clave tiene su propio conjunto de espacios. Con un servidor 0.12, el panel muestra los cierres visibles y omite los totales de cobertura. En 0.13 la respuesta de consulta de la Comisión incluye los códigos autorizados en el campo `alcance`. Los espacios fuera del alcance quedan excluidos del cálculo. Una copia de la última consulta sigue disponible en ese perfil de navegador.

En **Explorar aportes**, pruebe con «parteras», seleccione la intervención CHO-P4.2-02 y siga el vínculo a CHO-P004. Use **Volver** para regresar con los filtros. En **Apuestas estratégicas** puede comparar dos fichas por sus propuestas, fuentes y preguntas. En **Encuentros** se pausa la actualización automática mientras selecciona territorios. Actualice antes de preparar la lectura y compruebe los recibos incluidos en el archivo.

## Publicación controlada

1. En Render, verifique el espacio y revise el Blueprint de la rama principal con el archivo `render.yaml`. Revise el costo antes de aprobar. Se propone una instancia Python en Virginia y un disco de 1 GB montado en `/var/data`. Solo el contenido del disco sobrevive a los despliegues. La base es `/var/data/cuaderno.sqlite3`. Un cambio de versión puede interrumpir el servicio brevemente. El envío queda pendiente en el equipo hasta su confirmación.
2. Desde una copia privada de trabajo o un clon local, genere claves para las tres personas de prueba. En PowerShell ejecute desde la raíz del proyecto

   ```powershell
   python herramientas/accesos.py "$env:USERPROFILE\Cuaderno-claves-privadas" --espacios CHO
   ```

   La carpeta de destino debe ser nueva y estar fuera del repositorio. El programa crea tres archivos individuales y un archivo reservado al administrador. Comparta con cada participante únicamente su clave por un canal privado. Reserve el archivo completo para el administrador. No lo pegue en chats, incidencias ni archivos del proyecto.
3. En la primera aprobación, copie el contenido de `PND_ACCESOS.txt` en la variable secreta `PND_ACCESOS`. Render lo solicitará porque está declarada con `sync: false`. Para rotar claves en un servicio existente, actualice esa variable en el panel de Render. No incluya estos valores en Git. La aplicación usa el dominio de Render, sin dominio personalizado. Los cambios futuros requieren revisión manual.
4. Una vez activo, abra /salud y compruebe la versión 0.13. Abra la portada HTTPS en cada equipo. En la versión web el servidor ya está configurado. En el HTML descargado escriba la dirección HTTPS del sitio sin /v1 y sin la ruta del rol. Introduzca la clave del perfil en Ajustes. La sesión se pierde al recargar o cerrar. La copia local permanece.
5. Para contrastar el Blueprint con la CLI de Render en Windows puede instalarla con `winget install render.cli`, iniciar sesión con `render login` y ejecutar `render blueprints validate render.yaml`. La validación no activa el servicio.

## Recorrido entre tres equipos

- **Técnico.** Abra el HTML descargado antes de salir a campo. Cree una jornada de Chocó desde el listado normal con datos inventados. Registre municipio, fecha, técnico y dos intervenciones relacionadas en la misma pregunta. Prepare la entrega R1, descargue el JSON de entrega y sincronice el registro. El ensayo integrado del asesor queda excluido del envío.
- **Asesor.** Reciba R1 del servidor o importe el archivo de entrega. Inicie la revisión y valide la primera propuesta. Vincule la segunda como complemento. Guarde, pause y compruebe que puede retomar. Complete la síntesis, confirme el cierre C1 e intente enviar sin conexión. En Comisión la jornada aún debe estar ausente.
- **Reconexión.** Conecte el perfil del asesor en Ajustes. Espere la versión F1, compruebe el recibo y descargue el ZIP con Word, Excel, TXT y JSON. La ficha técnica se prepara y se envía por separado. La carga al repositorio de evidencias de Drive es manual.
- **Comisión.** Pulse Actualizar ahora y coteje el mismo recibo. Debe aparecer una jornada, dos aportes, una propuesta y un complemento. El panel actualiza cada minuto mientras está visible y conectado. Para corregir, cree F2 desde el asesor. F1 debe seguir vigente hasta confirmar F2.
- No combine esta prueba con otras jornadas de Chocó del mismo piloto. El servidor admite una secuencia de versiones por territorio. Conserve el JSON antes de mover el HTML o cambiar de navegador. La versión web y la descargada tienen almacenamientos distintos.

## Ensayo local reproducible

Con Python 3.10 o posterior y Chrome instalado, ejecute desde la raíz

```text
python -m pip install -r requirements.txt -r requisitos-desarrollo.txt
python herramientas/armar.py --pruebas
python pruebas/prueba_web.py
```

La prueba abre tres perfiles temporales, prepara la entrega ficticia con 52 intervenciones y comprueba la sincronización y la restauración en otra base. Solo usa un servidor de bucle local y elimina sus datos temporales al terminar. Para reproducir la portada manualmente defina PND_DIRECTORIO con una carpeta privada existente y PND_ACCESOS con el contenido del archivo reservado. Ejecute `python -m servidor.web` y abra http://127.0.0.1:8765. No utilice este puerto local como dirección de otros computadores.

## Respaldo y recuperación

Desde la consola del servicio, elija nombres nuevos y ejecute

```text
python -m servidor.respaldo /var/data/cuaderno.sqlite3 /var/data/copia-01.sqlite3
```

Descargue la copia a una ubicación privada independiente mediante el acceso autorizado al disco. Controle el espacio disponible. El respaldo verifica la integridad y rechaza destinos existentes. Para probar la recuperación, copie a un directorio vacío con `python -m servidor.respaldo copia-01.sqlite3 recuperacion/cuaderno.sqlite3`, inicie un servicio aislado con esa carpeta y verifique los recibos antes de planear una restauración. No reemplace la base activa durante las escrituras. Las copias externas y su periodicidad requieren gestión del responsable.

Antes de usar información real, la organización debe revisar el alojamiento fuera de Colombia, el manejo de datos locales sin cifrado propio, la identificación de usuarios, la revocación de accesos, las copias externas y la capacidad ante concurrencia. La prueba local no certifica la infraestructura de internet.

Consulte la [configuración de Render](https://render.com/docs/blueprint-spec), sus [discos persistentes](https://render.com/docs/disks) y su [gestión de secretos](https://render.com/docs/configure-environment-variables).
