/* Perfiles de distribución. El servidor valida la clave y los territorios autorizados. */
function etiquetaPerfil(){
 return CENTRAL?'Comisión Segunda':EQUIPO==='Asesor'?'Asesor':'Técnico';
}
function marcaEquipo(){
 return marca.replace('Asambleas<small>PND 2026–2030',esc(CENTRAL?'Comisión':etiquetaPerfil())+'<small>Cuaderno PND');
}
function ajustarVista(){
 S.rol=PERFIL;
 const permitidas=CENTRAL?['panel','consulta','ficha','ajustes']:['inicio','registrar','revisar','documentos','ajustes',...(PERFIL===EXP?['ficha']:[])];
 if(!permitidas.includes(UI.vista))UI.vista=CENTRAL?'panel':'inicio';
 if(CENTRAL&&['consulta','ficha'].includes(UI.vista)&&!A())UI.vista='panel';
 if(PERFIL===EXP&&!A()&&['registrar','revisar','documentos'].includes(UI.vista))UI.vista='inicio';
}
function vistasEquipo(a){
 if(CENTRAL)return [['panel','Panel de control'],...(a?[['consulta','Consultar cierre']]:[])];
 if(PERFIL===TEC)return [['inicio','Mis asambleas'],['registrar','Registrar'],['revisar','Entrega al asesor'],['documentos','Documentos']];
 return [['inicio','Bandeja del asesor'],...(a?[['revisar',a.fase==='entregada'?'Revisar entrega':'Revisión y cierre']]:[]),['ficha','Ficha técnica'],...(a?[['documentos','Documentos'],['registrar','Registro original']]:[])];
}
function inicioAsesor(){
 const lista=Object.values(S.asambleas),abiertas=lista.some(a=>['entregada','revision','devuelta','cerrada'].includes(a.fase));
 return `<section class="portada eq-portada" data-escena="asesor"><div class="letrero">
 <span class="rotulo">Cuaderno del asesor</span><h1>${abiertas?'Mis revisiones':'Recibir entrega'}</h1>
 <p>${abiertas?'Continúe una jornada guardada o reciba otra entrega del técnico.':'Su trabajo comienza cuando el técnico le entrega el registro de la asamblea.'}</p>
 </div><div class="escena" aria-hidden="true"></div></section>
 ${diferencias()}
 <section class="hoja eq-recibir">
 <div><h2>Archivo del técnico</h2><p>Busque el archivo que termina en <b>_Entrega.json</b>. Compruebe el territorio y los aportes antes de iniciar la revisión.</p>
 <div class="fila"><button data-a="elegir-pase" class="btn principal">${icono('importar')}Importar entrega JSON</button>
 <button data-a="actualizar" class="btn">${icono('nube')}Recibir del servidor</button></div>
 <input id="entrada-pase" type="file" accept=".json,application/json" hidden></div>
 <div class="eq-practica"><span class="eq-etiqueta">Ensayo local</span><h3>Chocó · 52 aportes</h3>
 <p>Practique con una entrega ficticia sin enviarla a la Comisión.</p>
 <button class="btn chico" data-a="eq-choco">${icono('ensayo')}${lista.some(x=>x.id===idEjemplo())?'Abrir ensayo del Chocó':'Probar con el Chocó'}</button></div></section>`;
}
function idEjemplo(){return JSON.parse($('#ensayo-choco').textContent).asamblea.id}
ACC['eq-choco']=()=>{
 if(PERFIL!==EXP)return false;
 const id=idEjemplo();
 if(S.asambleas[id]){ACC.abrir({id});window.scrollTo(0,0);return}
 leerPase(new Blob([$('#ensayo-choco').textContent],{type:'application/json'}));return false;
};
function entregasAsesor(lista){
 const tareas=lista.map(a=>{
  const pendientes=aportesOrdenados(a).filter(x=>!conforme(x,a));
  const prox=pendientes.find(x=>S.posicionAsesor?.[a.id]===x.id)||pendientes[0];
  const nombre=a.ensayo?'Ensayo · ':'';
  const [texto,accion]=({
   entregada:['Confirme los datos y pulse «Iniciar revisión».','Comprobar entrega'],
   revision:prox?[pendientes.length+' pendientes · Retomar '+prox.cod,'Continuar revisión']:['Todos los aportes revisados. Compruebe las conclusiones.','Preparar cierre'],
   devuelta:['Espere la entrega R'+(a.r+1)+' del técnico e impórtela aquí.','Ver aclaración'],
   cerrada:a.ensayo?['Práctica terminada. Queda en este equipo.','Ver documentos']:['Cierre local. Falta enviarlo al panel de la Comisión.','Revisar y sincronizar'],
   final:[finalReal(a)?'Cierre confirmado por el servidor.':'Verifique el recibo con el servidor.','Ver documentos']
  })[a.fase]||['Falta el archivo de entrega del técnico.','Consultar registro'];
  return `<article class="eq-tarea"><div><strong>${esc(nombre+a.espacio)}</strong><p class="nota">${esc(estadoJornada(a))} · ${a.aportes.length} aportes · ${esc(fechaDia(a.datos.fecha))}</p></div>
  <p>${esc(texto)}</p><button class="btn ${a.fase==='revision'||a.fase==='entregada'?'principal':''}" data-a="abrir" data-id="${esc(a.id)}">${accion}${icono('seguir')}</button></article>`;
 }).join('');
 return `${lista.length?`<section class="hoja eq-bandeja"><h2>En este computador</h2>${tareas}</section>`:''}
 <section class="hoja eq-guia"><h2>Cómo revisar una asamblea</h2>
 <ol>${[['Recibir','Compruebe la entrega y escriba su nombre.'],['Analizar','Revise las voces y vincule los complementos.'],['Cerrar','Complete la síntesis y confirme el cierre local.'],['Sincronizar','Envíe el cierre y espere el recibo de la Comisión.']].map(([t,s],i)=>`<li><b>${i+1}</b><div><strong>${t}</strong><p>${s}</p></div></li>`).join('')}</ol>
 <p class="nota">Puede preparar la ficha técnica antes de la entrega. La ficha se envía por separado después de confirmar el cierre.</p></section>`;
}
function ajusteDrive(){
 return `<section class="hoja entrega"><h2>Carpeta de Google Drive</h2>
 <p>Acceso opcional para subir archivos manualmente. Use una carpeta autorizada por su equipo. El enlace queda en este navegador.</p>
 <label class="campo"><span>Enlace de la carpeta</span><input id="eq-drive" type="url" placeholder="https://drive.google.com/drive/folders/…" value="${esc(S.ajustes.carpetaDrive||'')}"></label>
 <div class="fila"><button class="btn" data-a="eq-guardar-drive">Guardar enlace</button>${S.ajustes.carpetaDrive?'<button class="btn" data-a="eq-quitar-drive">Quitar enlace</button>':''}</div></section>`;
}
function carpetaDrive(s){
 try{
  const u=new URL(s);
  if(u.origin==='https://drive.google.com'&&!u.username&&!u.password&&/^\/drive\/(?:u\/\d+\/)?folders\/[\w-]+\/?$/.test(u.pathname))return u.href;
 }catch{}
 return '';
}
function accesoDrive(a){
 if(a.ensayo||CENTRAL)return '';
 const url=carpetaDrive(S.ajustes.carpetaDrive);
 return `<div class="eq-drive">${url?`<a class="btn chico" target="_blank" rel="noopener noreferrer" href="${esc(url)}">Abrir carpeta de Drive ↗</a>`:'<button class="btn chico" data-a="eq-config-drive">Configurar carpeta de Drive</button>'}
 <span class="nota">${PERFIL===TEC?'Si se acordó usar Drive, suba únicamente la entrega de esta versión y los soportes autorizados. Conserve la copia de equipo en privado.':'La carga es manual. Compruebe la carpeta y la versión antes de marcar la entrega.'}</span></div>`;
}
Object.assign(ACC,{
 'eq-config-drive':()=>{UI.vista='ajustes';pintar();$('#eq-drive').focus();return false},
 'eq-guardar-drive':()=>{
  const url=carpetaDrive($('#eq-drive').value.trim());
  if(!url){avisar('Use el enlace de una carpeta de drive.google.com.');return false}
  S.ajustes.carpetaDrive=url;guardar();avisar('Enlace guardado en este equipo.');
 },
 'eq-quitar-drive':()=>{delete S.ajustes.carpetaDrive;guardar();avisar('Enlace retirado del equipo.')}
});

function cifrasComision(cons,total){
 const voces=cons.flatMap(a=>a.aportes);
 return [['revisar',cons.length+' de '+D.espacios.length,'Cierres confirmados'],['aporte',total,'Aportes recibidos'],
 ['documentos',voces.filter(x=>independiente(x)&&noVacio(x.propuesta)).length,'Propuestas independientes'],
 ['ficha',voces.filter(esComplemento).length,'Aportes complementarios']];
}
function cabeceraComision(cons){
 return `<div class="titulo-vista"><div><span class="rotulo">Comisión Segunda</span><h1>Panel de control</h1>
 <p>Cierres confirmados de las asambleas territoriales y los encuentros macrorregionales.</p></div>
 <div class="fila"><button class="btn principal" data-a="actualizar">${icono('nube')}${acceso?'Actualizar ahora':'Conectar al servidor'}</button>
 <button class="btn" data-a="consolidada" ${cons.length?'':'disabled'}>${icono('bajar')}Matriz consolidada</button></div></div>
 <div class="eq-estado" role="status">${estadoPanel()}</div>`;
}
function estadoPanel(){
 return `<b>${ultimoError?'Consulta pendiente':acceso?'Conectado':'Modo local'}</b> · ${S.ultimaConsulta?'Última actualización '+esc(fechaCorta(S.ultimaConsulta)):'Sin consulta al servidor'}.
 ${ultimoError?esc(ultimoError):acceso?'Se actualiza cada minuto con el panel abierto.':S.ultimaConsulta?'Está viendo la última copia recibida.':'Conecte la Comisión para recibir cierres. Los borradores y ensayos quedan fuera.'}`;
}
function panelComision(){return vPanel()}
function detalleComision(a){
 const xs=aportesOrdenados(a);
 return `<div class="titulo-vista"><div><span class="rotulo">Cierre confirmado · ${version(a)}</span><h1>${esc(a.espacio)}</h1>
 <p>${esc(fechaDia(a.datos.fecha))} · ${xs.length} aportes · Asesor ${esc(a.reviso)}</p></div>
 <button class="btn" data-a="ir" data-v="panel">Volver al panel</button></div>
 <section class="hoja entrega"><h2>Conclusiones</h2><p>${esc(a.conclusiones)}</p><p class="nota">Recibo · ${esc(a.recibo)}</p></section>
 ${paquete(a)}
 <section class="hoja entrega"><h2>Aportes por eje</h2>
 <label class="campo"><span>Buscar comunidad, lugar, código o testimonio</span><input type="search" id="eq-comunidad" placeholder="Escriba el nombre registrado en la asamblea"></label>
 <p class="nota" id="eq-resultados" role="status">${xs.length} intervenciones</p>
 ${D.ejes.map(e=>{
 const grupo=xs.filter(x=>PREG(x.preg).e===e.n);
 return `<details class="eq-grupo"><summary>Eje ${e.n} · ${esc(e.nombre)} (${grupo.length})</summary>${grupo.map(x=>`<div class="as-fuente" data-codigo="${esc(x.cod)}"><strong>${esc(x.cod)} · ${esc(x.momento)}</strong>
 <p class="nota">${esc([x.municipio,x.lugar,x.poblacion].filter(Boolean).join(' · '))}</p><p>${esc(x.dicho)}</p>
 ${[x.datos&&'Datos · '+x.datos,x.distintas&&'Posición distinta · '+x.distintas,x.propuesta,x.indicador,x.meta,detalleAnalisis(x,a)].filter(Boolean).map(v=>`<p>${esc(v)}</p>`).join('')}</div>`).join('')}</details>`;
 }).join('')}</section>`;
}
// La Comisión sólo conserva la instantánea autorizada. Un fallo de red no elimina la copia anterior.
let consultandoPanel=false;
async function actualizarPanel(automatico=false){
 if(!CENTRAL||!acceso||consultandoPanel||ARCH.conflicto)return;
 const sesion=acceso,dir=destino;
 consultandoPanel=true;
 try{
  const {lista,fichas=[]}=await consulta('recibir');
  if(sesion!==acceso||dir!==destino||ARCH.conflicto||automatico&&UI.vista!=='panel')return;
  const ultimos=new Map();
  for(const dato of lista){
   if(dato.fase!=='final'||dato.ensayo||!dato.recibo)continue;
   const a=limpia(dato);
   if(!ultimos.has(a.codigo)||ultimos.get(a.codigo).f<a.f)ultimos.set(a.codigo,a);
  }
  const vigente=[...ultimos.values()];
  const asambleas=Object.fromEntries(vigente.map(x=>[x.id,x]));
  const recibidas=[];
  for(const q of fichas){
   const a=asambleas[q.asamblea];
   if(!a||!a.recibo||a.recibo!==q.ficha?.cierre)continue;
   const f=estructurarFT(q.ficha);
   if(f.reciboFicha&&f.evento&&f.numero)recibidas.push({asamblea:a.id,numero:f.numero,ficha:f});
  }
  const cambio=!misma(vigente.map(x=>x.recibo),S.recibos)||!misma(recibidas,S.fichasRecibidas||[]);
  S.asambleas=asambleas;S.historial=vigente;S.recibos=vigente.map(x=>x.recibo);
  S.fichasRecibidas=recibidas;
  if(!asambleas[S.activa])S.activa=vigente[0]?.id||null;
  S.ultimaConsulta=ahora();ultimoError='';guardar();
  if(!automatico){UI.vista='panel';pintar();window.scrollTo(0,0)}
  else if(cambio&&UI.vista==='panel'){pintar()}
  if($('.eq-estado'))$('.eq-estado').innerHTML=estadoPanel();
 }catch(e){
  if(acceso&&(sesion!==acceso||dir!==destino))return;
  ultimoError=e instanceof TypeError||e.name==='AbortError'?'No se pudo conectar. Se conserva la última consulta.':e.message;
  if($('.eq-estado'))$('.eq-estado').innerHTML=estadoPanel();
  if(!automatico){avisar(ultimoError,9000);pintar()}
 }finally{consultandoPanel=false}
}
if(CENTRAL){
 document.addEventListener('input',ev=>{
  if(ev.target.id!=='eq-comunidad')return;
  const q=normalizar(ev.target.value.trim());
  let total=0;
  for(const bloque of document.querySelectorAll('.eq-grupo')){
   let hay=false;
   for(const nodo of bloque.querySelectorAll('[data-codigo]')){
    nodo.hidden=!normalizar(nodo.textContent).includes(q);
    if(!nodo.hidden){total++;hay=true}
   }
   bloque.hidden=!!q&&!hay;bloque.open=!!q&&hay;
  }
  $('#eq-resultados').textContent=total===1?'1 intervención':total+' intervenciones';
 });
 const refrescar=()=>{if(acceso&&UI.vista==='panel'&&!document.hidden&&!$('#dlg').open&&document.activeElement?.tagName!=='INPUT')actualizarPanel(true)};
 setInterval(refrescar,60000);
 window.addEventListener('online',refrescar);
 document.addEventListener('visibilitychange',refrescar);
}
