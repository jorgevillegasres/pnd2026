/* Dos equipos independientes. Solo viaja el JSON de la jornada seleccionada. */
function rutaEquipos(vuelta=false){
 const lado=(rol,ico)=>`<span class="actor">${icono(ico)}<b>${rol}</b></span>`;
 return `<div class="ruta-equipos">
  ${vuelta?lado('Asesor','revisar'):lado('Técnico','registrar')}
  <span class="trayecto"><span>JSON</span>${icono('seguir')}</span>
  ${vuelta?lado('Técnico','registrar'):lado('Asesor','revisar')}
 </div>`;
}
function panelEquipos(){
 const tec=S.rol===TEC;
 const preparado=Object.values(S.asambleas).some(a=>a.fase==='entregada');
 if(S.rol===COM)return `<aside class="guia-pase hoja"><h2>Seguimiento nacional</h2>
 <p>Consulte los cierres confirmados y descargue la matriz consolidada. Los ensayos se muestran por separado.</p>
 <button data-a="ir" data-v="panel" class="btn principal">${icono('panel')}Ver seguimiento</button></aside>`;
 return `<aside class="guia-pase hoja">
 <h2>${tec?'Entrega al asesor':'Recibir del técnico'}</h2>
 ${rutaEquipos()}
 <p>${tec?'En <b>Entrega</b>, prepare el registro y descargue el JSON. Pase ese archivo al computador del asesor por un medio seguro. El asesor lo recibe en <b>Asesor.html</b>.':'Seleccione el JSON que le entregó el técnico. Podrá revisar la versión y el número de aportes antes de importarlo.'}</p>
 ${tec&&!preparado?`<button class="btn" data-a="ayuda-pase">${icono('archivo')}Cómo entregar el archivo</button>`:
  `<button class="btn ${tec?'':'principal'}" data-a="elegir-pase">${icono('importar')}${tec?'Importar aclaración':'Importar entrega JSON'}</button>`}
 <input id="entrada-pase" type="file" accept=".json,application/json" hidden></aside>`;
}
function portadaCuaderno(libres){
 if(S.rol===EXP)return portadaAsesor();
 const tec=S.rol===TEC,exp=S.rol===EXP;
 const titulo=tec?'Mis asambleas':exp?'Bandeja de revisión':'Seguimiento nacional';
 const bajada=tec?'Registre las voces de las mesas y la plenaria, incluso sin conexión.':exp?'Revise los aportes en su computador y prepare el cierre de la asamblea.':'Compare las jornadas y las entregas de cada territorio.';
 return `<section class="portada" data-escena="${tec?'mesa':exp?'asesor':'comision'}">
  <div class="letrero"><span class="rotulo">Nuestra palabra en el Plan</span><h1>${titulo}</h1><p>${bajada}</p></div>
  <div class="escena" aria-hidden="true"></div>
 </section>
 ${diferencias()}<div class="inicio-doble">
 <section class="hoja inicio-perfil">
  <h2>${icono(tec?'registrar':'equipo')}${tec?'Nuevo registro':'Perfil de trabajo'}</h2>
  <div class="dos">
   ${campo('Su nombre','S.usuario',S.usuario,{ph:'Nombre y apellido'})}
   ${PERFIL?'':campo('Su rol en este equipo','S.rol',S.rol,{ops:[TEC,EXP,COM]})}
  </div>
  ${tec?`<div class="iniciar">
    <label class="campo"><span>Asamblea o encuentro</span><select id="sel-nueva"><option value="">${libres.length?'Seleccione un espacio':'Todos los espacios tienen registro'}</option>${['Asamblea territorial','Encuentro macrorregional'].map((tipo,i)=>`<optgroup label="${i?'Encuentros macrorregionales':'Asambleas territoriales'}">${libres.filter(e=>i?e.t!=='Asamblea territorial':e.t===tipo).map(e=>`<option>${esc(e.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <button class="btn principal" data-a="crear" ${libres.length?'':'disabled'}>Empezar registro${icono('seguir')}</button>
   </div>`:`<div class="fila">${exp?`<button class="btn" data-a="ir" data-v="ficha">${icono('ficha')}Preparar ficha técnica</button>`:''}
   <button class="btn" data-a="actualizar">${icono('nube')}Recibir del servidor</button></div>`}
 </section>
 ${panelEquipos()}
 </div>`;
}
function detallePase(a){
 const n=a.aportes.length;
 return `<div class="datos-pase">
 <span><small>Jornada</small><b>${esc(a.espacio)}${a.ensayo?' (ensayo)':''}</b></span>
 <span><small>Fecha</small><b>${esc(fechaDia(a.datos.fecha)||'Sin fecha')}</b></span>
 <span><small>Técnico</small><b>${esc(a.datos.tecnico||'Sin nombre')}</b></span>
 <span><small>Versión</small><b>R${a.r} · ${n} ${n===1?'aporte':'aportes'}</b></span></div>`;
}
function paseJornada(a){
 if(S.rol===COM||!['entregada','devuelta'].includes(a.fase))return '';
 const envia=responsable(a)===S.rol, vuelta=a.fase==='devuelta';
 const destino=vuelta?'técnico':'asesor';
 const archivo=nombreProducto(a,'json');
 return `<section class="pase-jornada">
  <div class="enc-pase"><div><small>${envia?'Para el otro computador':'En este computador'}</small>
  <h3>${envia?(vuelta?'Aclaración para el técnico':'Entrega para el asesor'):(vuelta?'Aclaración del asesor':'Entrega del técnico')}</h3></div>
  ${rutaEquipos(vuelta)}</div>
  ${detallePase(a)}
  ${envia?`<p>Transfiera solo este archivo por un medio seguro. El ${destino} debe elegir <b>${vuelta?'Importar aclaración':'Importar entrega JSON'}</b> en su computador. Las fotos y firmas se entregan por separado.</p>
   <div class="archivo-pase"><button class="btn principal" data-a="bajar-asamblea" data-id="${esc(a.id)}">${icono('bajar')}Descargar ${vuelta?'aclaración':'entrega'} JSON</button><code>${esc(archivo)}</code></div>`:
  `<p>Compruebe que la jornada, la versión y el total coinciden con los datos del ${vuelta?'asesor':'técnico'}.</p>`}
 ${envia&&EQUIPO==='Tecnico'?accesoDrive(a):''}
 </section>`;
}
ACC['ayuda-pase']=()=>{
 dialogo(`<div class="previa-pase"><span class="rotulo">Sin conexión</span><h2>De un computador al otro</h2>
 ${rutaEquipos()}
 <p><b>1. Técnico.</b> Complete la jornada. Entre en <b>Entrega</b> y seleccione <b>Preparar entrega al asesor</b>.</p>
 <p><b>2. Archivo.</b> Pulse <b>Descargar entrega JSON</b>. Pase el archivo que termina en <b>_Entrega.json</b> por un medio seguro. Conserve su respaldo completo por separado.</p>
 <p><b>3. Asesor.</b> Abra <b>Asesor.html</b> en su propio computador y pulse <b>Importar entrega JSON</b>. Verifique la versión y los aportes antes de confirmar.</p>
 <div class="fila"><button class="btn" data-a="elegir-pase">Importar aclaración</button><button class="btn principal" data-a="cerrar-dlg">Entendido</button></div></div>`);
 return false;
};
ACC.perfil=()=>ACC.ir({v:'ajustes'});
let paseAbierto=null;
async function leerPase(archivo){
 const perfil=S.rol;
 const esAsesor=perfil===EXP;
 if(!archivo||(!esAsesor&&perfil!==TEC))return;
 paseAbierto=null;
 try{
  const datos=JSON.parse(await archivo.text());
  if(perfil!==S.rol||UI.vista!=='inicio'||ARCH.conflicto)return;
  if(archivoValido(datos))throw Error('Es un respaldo del equipo. Pida el JSON individual de la jornada. No comparta las copias de seguridad.');
  if(datos?.tipo!=='asamblea')throw Error('Seleccione un archivo JSON de una sola asamblea.');
  if(datos.asamblea?.fase!==(esAsesor?'entregada':'devuelta'))throw Error(esAsesor?'Pida al técnico que use Entrega → Preparar entrega al asesor → Descargar entrega JSON.':'Seleccione el JSON de aclaración que descargó el asesor.');
  const a=limpia(datos.asamblea);
  if(!datos.asamblea.id||a.id!==datos.asamblea.id||!a.origenR||a.aportes.some((x,i)=>!x.dicho.trim()||!x.cod||x.id!==datos.asamblea.aportes[i].id)||new Set(a.aportes.map(x=>x.cod)).size!==a.aportes.length)
   throw Error('Faltan datos de identificación o hay aportes incompletos. Solicite una nueva descarga.');
  paseAbierto={a,perfil};
  dialogo(`<div class="previa-pase"><span class="rotulo">Antes de importar</span>
  <h2>${esAsesor?'Entrega del técnico':'Aclaración del asesor'}</h2>
  ${detallePase(a)}
  ${esAsesor?'':`<p>${esc(a.nota)}</p>`}
  <p class="nota">Se incorporará únicamente esta jornada. Su perfil y las otras asambleas se conservan en este equipo.</p>
  <div class="fila"><button data-a="cerrar-dlg" class="btn">Cancelar</button>
  <button class="btn principal" data-a="confirmar-pase">${icono('importar')}Confirmar importación</button></div></div>`);
 }catch(e){
  avisar(e instanceof SyntaxError?'No se pudo leer el JSON. Pida una nueva copia de la entrega.':e.message,9500);
 }
}
document.addEventListener('change',ev=>{
 if(ev.target.id!=='entrada-pase')return;
 const archivo=ev.target.files[0];ev.target.value='';leerPase(archivo);
});
$('#dlg').addEventListener('close',()=>{paseAbierto=null});
ACC['elegir-pase']=()=>{if($('#dlg').open)$('#dlg').close();$('#entrada-pase').click();return false};
ACC['confirmar-pase']=()=>{
 const pase=paseAbierto;
 $('#dlg').close();paseAbierto=null;
 if(!pase||pase.perfil!==S.rol||ARCH.conflicto||ocupado)return false;
 const {a}=pase;
 const r=incorporar([a]);
 if(r.conflictos){avisar('Se conservan ambas versiones. Revise las diferencias antes de continuar.',8000);return}
 ACC.abrir({id:a.id});
 avisar(r.iguales?'Ya tenía esta versión. Se conserva el trabajo local.':'Importación completada en este equipo.');
 window.scrollTo(0,0);
};
