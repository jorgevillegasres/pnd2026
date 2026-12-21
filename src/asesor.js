/* Recorrido del asesor. La posición de lectura pertenece al equipo, fuera de la entrega. */
function portadaAsesor(){
 if(EQUIPO==='Asesor')return inicioAsesor();
 return `<section class="portada" data-escena="asesor">
  <div class="letrero"><span class="rotulo">Experto asesor</span><h1>Bandeja de revisión</h1>
  <p>Importe el archivo del técnico o continúe una revisión guardada en este computador.</p></div>
  <div class="escena" aria-hidden="true"></div></section>
  ${diferencias()}
  <section class="hoja as-importar">
   <div><h2>Recibir una entrega</h2>
    <p class="nota">Elija el archivo que termina en <b>_Entrega.json</b>. Podrá comprobar los datos antes de importarlo.</p>
    <div class="fila"><button class="btn principal" data-a="elegir-pase">${icono('importar')}Importar entrega JSON</button>
    <input id="entrada-pase" type="file" accept=".json,application/json" hidden>
    <button class="btn" data-a="actualizar">${icono('nube')}Recibir del servidor</button></div></div>
   <div><h2>Mi perfil en este equipo</h2>
    ${campo('Su nombre','S.usuario',S.usuario,{ph:'Nombre y apellido'})}
    ${campo('Su rol','S.rol',S.rol,{ops:[TEC,EXP,COM]})}</div>
  </section>`;
}
function bandejaAsesor(lista){
 if(EQUIPO==='Asesor')return guiaEquipo();
 return `<section class="hoja as-bandeja"><div class="fila"><h2>Asambleas en este equipo</h2><span class="cantidad">${lista.length}</span></div>
 ${lista.map(a=>{
   const v=avance(a), pend=aportesOrdenados(a).filter(x=>!conforme(x,a)),n=pend.length;
   const retomar=pend.find(x=>x.id===S.posicionAsesor?.[a.id])||pend.find(tieneDuda)||pend[0];
   const accion={entregada:'Ver entrega',revision:n?'Continuar revisión':'Preparar cierre',devuelta:'Ver aclaración',cerrada:'Ver cierre',final:'Ver documentos'}[a.fase]||'Ver registro';
   return `<article class="local as-fila"><div><h3>${esc(a.espacio)}${a.ensayo?' · Ensayo':''}</h3>
    <p class="nota">${esc(fechaDia(a.datos.fecha))} · ${esc(a.datos.tecnico||'Sin técnico')}</p></div>
    <div><b>${estadoJornada(a)}</b><p class="nota">${a.fase==='revision'?(v.total-n)+' de '+v.total+' revisados'+(retomar?' · Retomar '+esc(retomar.cod):'')+' · '+pend.filter(iniciado).length+' en curso':v.total+' aportes · '+v.ejesCon+' ejes'}</p></div>
    <button class="btn" data-a="abrir" data-id="${esc(a.id)}">${accion} ${icono('seguir')}</button></article>`;
 }).join('')||'<p class="nota">Aquí aparecerán sus entregas y el avance de cada revisión.</p>'}
 <div class="fila as-otros"><button class="btn chico" data-a="ir" data-v="ficha">${icono('ficha')}Preparar ficha técnica</button>
 <details class="qc-importar"><summary>Otras opciones</summary><button class="btn chico" data-a="abrir-archivo">Importar otros archivos (JSON o Excel)</button></details>
 <button class="btn chico" data-a="ensayo">${icono('ensayo')}Practicar con 7 aportes</button></div></section>`;
}
function prepararAsesor(a){
 UI.asesorId=a?.id;UI.asesorFase=a?.fase;
 UI.revEje=0;UI.soloPendientes=true;UI.revSel=null;UI.buscaAsesor='';
 UI.asesorPaso=1;
 if(!a)return;
 if(['cerrada','final'].includes(a.fase))UI.asesorPaso=4;
 if(puedeRevisar(a)){
  for(const x of a.aportes)if(x.revisado&&!conforme(x,a))x.revisado=false;
  const pos=S.pasosGuia?.[a.id];
  if(pos?.eje&&a.aportes.some(x=>x.id===pos.id&&!x.revisado&&PREG(x.preg).e===pos.eje))UI.revEje=pos.eje;
  const pendientes=aportesOrdenados(a).filter(x=>!x.revisado);
  const inicio=pendientes.find(x=>x.id===S.posicionAsesor?.[a.id])||pendientes.find(tieneDuda)||pendientes[0];
  UI.revSel=inicio?.id;UI.asesorPaso=inicio?2:3;
 }
}
function recordarAporte(a,x){
 S.posicionAsesor={...S.posicionAsesor,[a.id]:x.id};
 const previo=S.pasosGuia?.[a.id],paso=previo?.id===x.id?previo.paso:0;
 S.pasosGuia={...S.pasosGuia,[a.id]:{id:x.id,paso,eje:UI.revEje}};
}
const textoAvance=v=>v.revisados+' de '+v.total+' revisados';
function mesaAsesor(a){
 if(!a)return sinAsamblea('Revisión y cierre');
 if(usarRuta(a))return vistaRuta(a);
 if(EQUIPO==='Asesor'&&finalReal(a))return detalleComision(a);
 if(UI.asesorId!==a.id||UI.asesorFase!==a.fase)prepararAsesor(a);
 const paso=UI.asesorPaso,v=avance(a),editable=puedeRevisar(a);
 const siguiente=editable?(v.total===v.revisados?3:2):paso;
 const pasos=['Recepción','Revisar aportes','Síntesis y cierre','Documentos y envío'];
 return `<div class="as-cab"><div><span class="rotulo">${estadoJornada(a)}${a.ensayo?' · Ensayo local':''}</span>
 <h1>${esc(a.espacio)}</h1></div>
 <div class="as-avance"><b data-as-total>${textoAvance(v)}</b><progress max="${v.total||1}" value="${v.revisados}" aria-label="Aportes revisados"></progress></div></div>
 <nav class="as-ruta" aria-label="Etapas de la asamblea">${pasos.map((t,i)=>`<button data-a="as-paso" data-n="${i+1}" ${i+1===paso?'aria-current="step"':''} ${editable&&i<3?'':'disabled'}><b>${i+1<siguiente?'✓':i+1}</b><span>${t}</span></button>`).join('')}</nav>
 ${paso===1?recepcionAsesor(a,v):paso===2?revisionAsesor(a,v):paso===3?sintesisAsesor(a,v):etapa(a)+paquete(a)}`;
}
function recepcionAsesor(a,v){
 if(a.fase==='devuelta')return etapa(a)+`<div class="hoja entrega"><h2>Esperando la corrección del técnico</h2>
 <p>Envíele la aclaración. Cuando reciba R${a.r+1}, importe la nueva entrega desde la bandeja.</p>${volverBandeja()}</div>`;
 if(normal(a))return `<section class="hoja entrega"><h2>Falta la entrega del técnico</h2><p>Pídale que pulse «Preparar entrega al asesor» en su computador y le pase el JSON de entrega. El registro está disponible para consulta.</p><div class="fila">${volverBandeja()}${verOriginal()}${enlaceFT(a)}</div></section>`;
 const avisos=pendientes(a);
 return `<section class="hoja entrega as-recepcion"><h2>Comprobar la entrega del técnico</h2>
 ${detallePase(a)}
  ${EQUIPO==='Asesor'?campo('Responsable de la revisión','S.usuario',S.usuario,{ph:'Escriba su nombre y apellido'}):''}
 ${cambiosEntrega(a)}
 <p><b>${a.aportes.filter(x=>x.momento!=='Plenaria').length} aportes de mesa · ${a.aportes.filter(x=>x.momento==='Plenaria').length} de plenaria.</b> Las fotos y firmas se reciben por separado.</p>
 <div class="fila">${puedeRevisar(a)?`<button class="btn principal" data-a="${usarRuta(a)?'ruta-retomar':'as-retomar'}">Continuar revisión</button>`:'<button class="btn principal" data-a="recibir">Iniciar revisión '+icono('seguir')+'</button>'}${verOriginal()}</div>
 <p class="nota">El testimonio original queda protegido. Su análisis se guarda en este equipo.${a.ensayo?' Este ensayo queda fuera de la sincronización y del panel.':''}</p></section>
 <section class="hoja entrega"><h2>Cobertura de la jornada</h2><p class="nota">${v.ejesCon} de 7 ejes con aportes · ${v.ev} tipos de evidencia reportados por el técnico. Compruebe la recepción de los soportes.</p>
 ${soportesAsesor(a)}
 ${coberturaAsesor(a,false)}
 ${avisos.length?`<details><summary>Aspectos por comprobar (${avisos.length})</summary>${avisos.map(x=>`<p>${esc(x.t)}</p>`).join('')}</details>`:''}</section>`;
}
const volverBandeja=()=>'<button class="btn" data-a="ir" data-v="inicio">Volver a la bandeja</button>';
const verOriginal=()=>'<button class="btn" data-a="as-original">Consultar registro original</button>';
function coberturaAsesor(a,leer){
 return D.ejes.map(e=>{
  const xs=aportesOrdenados(a).filter(x=>PREG(x.preg).e===e.n);
  const nombre=`<strong>Eje ${e.n} · ${esc(e.nombre)}</strong> <span>${leer?xs.filter(x=>x.revisado).length+' de '+xs.length+' revisados':(xs.length-xs.filter(x=>x.momento==='Plenaria').length)+' mesa · '+xs.filter(x=>x.momento==='Plenaria').length+' plenaria'}</span>`;
  if(!leer||!xs.length)return `<div class="as-linea">${nombre}</div>`;
  return `<details><summary>${nombre}</summary>${xs.map(x=>`<div class="as-fuente"><button class="btn chico" data-a="as-relacionado" data-id="${esc(x.id)}">${esc(x.cod)} · Revisar</button>
   <p>${esc(x.dicho)}</p>${x.distintas?`<p><b>Posiciones distintas</b> · ${esc(x.distintas)}</p>`:''}
   ${relacionAporte(a,x)?`<p>${esc(relacionAporte(a,x))}</p>`:''}
   ${soloVoz(x)?`<p><b>Justificación</b> · ${esc(x.justificacion)}</p>`:''}
   ${x.meta?`<p><b>Meta · ${esc(x.origenMeta||'Origen por verificar')}</b> · ${esc(x.meta)}</p>`:''}${x.propuesta?`<p><b>Propuesta</b> · ${esc(x.propuesta)}</p>`:''}</div>`).join('')}</details>`;
 }).join('');
}
function sintesisAsesor(a,v){
 const n=balanceCalidad(a).pendientes.length,problema=problemas(a);
 return `<section class="hoja entrega"><h2>${n===1?'Queda un aporte por revisar':n?'Quedan '+n+' aportes por revisar':'Validación de la asamblea'}</h2>
 ${controlCierre(a)}
 ${soportesAsesor(a)}
 ${cambiosEntrega(a)}
 <p>${n?'Puede avanzar en la síntesis. Para cerrar, termine la revisión de todos los aportes.':'Contraste la síntesis con las voces de las mesas y la plenaria. Despliegue cada eje para consultar los testimonios y las propuestas.'}</p>
 <div class="fila"><button class="btn ${n?'principal':''}" data-a="as-retomar">${n?'Ir al siguiente pendiente':'Volver a los aportes'}</button>${enlaceFT(a)}<button class="btn" data-a="ir" data-v="documentos">Ver borradores</button></div>
 ${problema.map(t=>`<p class="aviso">${esc(t)}</p>`).join('')}
 <details><summary>Consultar aportes por eje · ${v.ejesCon} de 7 ejes con registro</summary>${coberturaAsesor(a,true)}</details>
 </section>${cierreExperto(a)}`;
}
function revisionAsesor(a,v){
 const todos=aportesOrdenados(a), n=v.total-v.revisados;
 const lista=todos.filter(x=>(!UI.soloPendientes||!x.revisado)&&(!UI.revEje||PREG(x.preg).e===UI.revEje));
 const sel=lista.find(x=>x.id===UI.revSel)||lista[0];
 UI.revSel=sel?.id;
 return `<div class="as-mesa">
 <aside class="hoja as-indice"><div class="v-titulo"><h2>Aportes</h2>${sel?`<b id="v-eje">Eje ${PREG(sel.preg).e} · ${avanceEje(a,PREG(sel.preg).e)}</b>`:''}</div>
 <select class="entrada" id="as-eje" aria-label="Filtrar por eje"><option value="0">Todos los ejes</option>${D.ejes.map(e=>`<option value="${e.n}" ${e.n===UI.revEje?'selected':''}>Eje ${e.n} · ${avanceEje(a,e.n)} · ${esc(e.nombre)}</option>`).join('')}</select>
 <input class="entrada" type="search" id="as-buscar" aria-label="Buscar por código, texto o lugar" placeholder="Buscar código, texto o lugar" value="${esc(UI.buscaAsesor)}">
 <label><input type="checkbox" id="solo-pendientes" ${UI.soloPendientes?'checked':''}> Solo pendientes (<span data-as-n>${n}</span>)</label>
 <div class="as-lista">${lista.map(x=>`<button data-a="rev-abrir" data-id="${esc(x.id)}" ${x===sel?'aria-current="true"':''}>
  <small>${esc(x.cod)} <span>${estadoAnalisis(x)}</span></small><span>${esc(x.dicho)}</span></button>`).join('')}</div>
  ${sel?'<button class="btn chico v-pausa" data-a="v-pausa">Guardar y pausar</button>':''}
 <div id="as-vacio" hidden><p class="nota">Sin resultados para estos filtros.</p><button class="btn chico" data-a="as-quitar-filtro">Ver todos</button></div>
 </aside><section class="hoja entrega" id="qc-elegir" hidden><h2></h2><p>Elija un código de la lista o quite el filtro para continuar.</p><button class="btn" data-a="as-quitar-filtro">Quitar filtro</button></section><div class="as-derecha">
 ${sel?editorAsesor(sel,todos,n):`<section class="hoja entrega"><h2>${n?'No hay pendientes en este eje':'Todos los aportes están revisados'}</h2><button class="btn principal" data-a="as-retomar">${n?'Continuar con otro eje':'Ver todos los aportes'}</button></section>`}
 <section class="hoja entrega as-pie">
 ${cambiosEntrega(a)}
 ${aclaracionAsesor(a)}
 <div class="fila"><button class="btn" data-a="ir-cierre">Síntesis y cierre ${icono('seguir')}</button>
 <button class="btn" data-a="cerrar-jornada" disabled ${n?'':'hidden'}>Cerrar la asamblea</button><span class="nota" id="as-falta">${n?n+' por revisar':'Revise primero la síntesis'}</span></div></section>
 </div></div>`;
}
function editorAsesor(sel,todos,n){
 const a=A(),p=PREG(sel.preg),otros=todos.filter(x=>x!==sel&&x.preg===sel.preg);
 const vinculadas=aptaFT(a)?fichaDe(a).apuestas.filter(b=>b.ids?.includes(sel.id)).length:0;
 return `<section class="hoja pregunta as-editor" data-eje="${p.e}" data-id="${esc(sel.id)}">
  <h2>Eje ${p.e} · ${esc(EJE(p.e).nombre)}</h2>
  <p class="nota">${esc(p.c.slice(1))}. ${esc(p.p)}</p>
  <div class="qc-voz">
   <div class="fila"><span class="cod">${esc(sel.cod)}</span><span class="chip">${esc(sel.momento)}</span><span class="chip">${esc(sel.tipo)}</span><b id="as-estado">${estadoAnalisis(sel)}</b></div>
   <blockquote class="cita" tabindex="0"><span>Palabras de la comunidad</span>${esc(sel.dicho)}${sel.datos?`<small><b>Datos</b> · ${esc(sel.datos)}</small>`:''}</blockquote>
  </div>
  <p class="nota">${esc([sel.lugar,sel.municipio,sel.deptoOrigen,sel.poblacion,sel.alcance].filter(Boolean).join(' · '))}</p>
  ${[['Posiciones distintas',sel.distintas],['Instrumento propio',sel.instrumento]].filter(([,t])=>t).map(([k,t])=>`<p class="as-nota"><b>${k}</b> · ${esc(t)}</p>`).join('')}
  ${otros.length?`<details><summary>${otros.some(x=>x.momento==='Plenaria')?'Ver complemento de plenaria':'Ver otros aportes a esta pregunta'} (${otros.length})</summary>${otros.map(x=>`<p class="as-fuente"><button class="btn chico" data-a="as-relacionado" data-id="${esc(x.id)}">${esc(x.cod)} · ${esc(x.momento)}</button> ${esc(x.dicho)}</p>`).join('')}</details>`:''}
  ${cambiosEntrega(a,sel)}
  <div class="as-sub"><h2>Análisis guiado</h2>
   ${campo('Tratamiento del aporte','R.tratamiento',sel.tratamiento||'Formular propuesta',{ops:[INDEPENDIENTE,COMPLEMENTO,'Solo testimonio']})}
  </div>
  ${panelVinculo(a,sel)}
  <div id="qc-testimonio" ${soloVoz(sel)?'':'hidden'}>
   ${campo('¿Por qué se conserva sin formular una propuesta?','R.justificacion',sel.justificacion||'',{area:1,ph:'Indique la razón y, si corresponde, el código del aporte que lo recoge.'})}
  </div>
  ${formularioGuia(sel,p)}
  <details class="qc-duda" ${tieneDuda(sel)?'open':''}><summary>Aclaración del aporte · ${esc(sel.cod)}</summary>
   ${campo('Pregunta para el técnico','R.duda',sel.duda||'',{area:1,ph:'Describa el dato por verificar. El código se incluye automáticamente.'})}
   <p class="nota">${a.f?'En una corrección de la versión final, contraste esta duda con el técnico por el canal acordado.':'Puede reunir varias preguntas antes de usar «Devolver al técnico».'} Resuelva o retire esta pregunta para validar el aporte.</p>
   <button class="btn chico" data-a="qc-resolver" ${tieneDuda(sel)?'':'hidden'}>Dar por resuelta</button>
  </details>
  ${aptaFT(a)?`<div class="fila qc-ficha">${enlaceFT(a,true)}<span class="nota">Eje ${p.e} · ${vinculadas} apuestas vinculadas a este aporte</span></div>`:''}
  <div class="as-decision">
   <div id="qc-falta" role="status">${mensajeAnalisis(sel)}</div>
   <div class="fila">
   <button class="btn" data-a="g-prev" id="g-anterior" hidden>← Atrás</button>
   <button class="btn principal" data-a="g-next" id="g-siguiente" hidden>Continuar</button>
   <button class="btn principal" data-a="rev-listo" data-id="${esc(sel.id)}" ${faltasAnalisis(sel).length?'disabled':''}>${etiquetaValidar(sel,n)}</button>
   <button class="btn" data-a="rev-pendiente" ${sel.revisado?'':'hidden'}>Dejar pendiente</button>
   <button class="btn" data-a="rev-posponer" ${!sel.revisado&&n>1?'':'hidden'}>Revisar después</button>
   </div>
  </div></section>`;
}
function mensajeAnalisis(x){
 const f=faltasAnalisis(x);
 if(esComplemento(x))return f[0]||'Complementa '+x.principalCod+' · Sin nueva meta';
 return f.length?(tieneDuda(x)?'Aclaración pendiente · resuelva la pregunta o devuelva al técnico.':soloVoz(x)?'Falta la justificación del testimonio':'Revise los pasos señalados antes de validar'):soloVoz(x)?'Testimonio justificado':sinClasificar(x)?'Propuesta completa · revise la clasificación antes de cerrar.':'Análisis listo para validar';
}
const etiquetaValidar=(x,n)=>x.revisado?'Continuar':(n===1?'Validar e ir a síntesis · ':'Validar y seguir · ')+esc(x.cod);
function listaDudas(a){
 return aportesOrdenados(a).filter(tieneDuda).map(x=>`<p class="qc-original"><b>${esc(x.cod)}</b> · ${esc(x.duda)}</p>`).join('');
}
function editarAnalisis(el,k,v){
 const a=A(),x=a?.aportes.find(y=>y.id===UI.revSel),editor=el.closest('.as-editor');
 if(!x||!puedeRevisar(a)||!editor||editor.hidden||editor.dataset.id!==x.id||x[k]===v)return;
 if(k==='tratamiento'){cambiarTratamiento(a,x,v);return}
 if(k==='principalId')x.principalCod=a.aportes.find(y=>y.id===v)?.cod||'';
 pendientesVinculados(a,x);
 if(x.meta&&!x.metaPrevia&&!x.valorMeta&&!x.valorPorcentaje&&!x.logro)x.metaPrevia=x.meta;
 x[k]=v;x.revisado=false;
 actualizarMetaGuia(x,k);
 if(x.meta&&!x.origenMeta)x.origenMeta='Propuesta del asesor';
 recordarAporte(a,x);tocar(a);refrescarAsesor(a,x);
}
function centrarAporte(){
 const lista=$('.as-lista'),q=normalizar(UI.buscaAsesor.trim()),a=A();
 const textos=new Map(a.aportes.map(x=>[x.id,[x.cod,x.dicho,x.municipio,x.lugar].join(' ')]));
 for(const b of lista.children)b.hidden=!!q&&!normalizar(textos.get(b.dataset.id)).includes(q);
 const encuentra=!!lista.querySelector('button:not([hidden])');
 $('#as-vacio').hidden=encuentra;
 const activo=lista.querySelector('[aria-current]:not([hidden])');
 lista.scrollTop=activo?Math.max(0,activo.offsetTop-lista.clientHeight/3):0;
 const oculto=!!q&&!activo;
 $('.as-derecha').hidden=oculto;
 const boton=$('[data-a="rev-listo"]');
 if(boton)boton.disabled=oculto||!!faltasAnalisis(a.aportes.find(x=>x.id===UI.revSel)).length;
 if(boton)pintarGuia(a.aportes.find(x=>x.id===UI.revSel));
 $('#qc-elegir').hidden=!oculto;
 $('#qc-elegir h2').textContent=encuentra?'Seleccione un resultado para revisarlo':'Sin resultados para esta búsqueda';
}
function refrescarAsesor(a,x){
 const v=avance(a),n=v.total-v.revisados;
 $('[data-as-total]').textContent=textoAvance(v);
 $('.as-avance progress').value=v.revisados;
 $('[data-as-n]').textContent=n;
 $('#as-estado').textContent=estadoAnalisis(x);
 $('[data-a="cerrar-jornada"]').hidden=false;
 $('#as-falta').textContent=n+' por revisar';
 $('.as-lista [aria-current] small span').textContent=estadoAnalisis(x);
 const btn=$('[data-a="rev-listo"]');
 btn.innerHTML=etiquetaValidar(x,n);
 btn.disabled=!!faltasAnalisis(x).length;
 $('#qc-falta').textContent=mensajeAnalisis(x);
 $('#qc-testimonio').hidden=!soloVoz(x);
 $('#qc-propuesta').hidden=!independiente(x);
 refrescarEje(a,x);
 for(const y of hijosAporte(a,x)){
  const b=[...document.querySelectorAll('.as-lista button')].find(b=>b.dataset.id===y.id);
  if(b)b.querySelector('small span').textContent=estadoAnalisis(y);
 }
 $('[data-a="qc-resolver"]').hidden=!tieneDuda(x);
 if($('#qc-preguntas'))$('#qc-preguntas').innerHTML=listaDudas(a);
 $('[data-a="rev-pendiente"]').hidden=true;
 $('[data-a="rev-posponer"]').hidden=n<2;
 $('.as-ruta [aria-current] b').textContent='2';pintarGuia(x);
}
function seleccionarAsesor(x,persistirPosicion=true){
 const a=A();if(!puedeRevisar(a)||!x)return;
 UI.asesorPaso=2;UI.revSel=x.id;
 if(x.revisado)UI.soloPendientes=false;
 if(UI.revEje!==PREG(x.preg).e)UI.revEje=0;
 recordarAporte(a,x);if(persistirPosicion)guardar();
}
function avanzarAsesor(marcar,id){
 const a=A();if(!puedeRevisar(a))return;
 const lista=aportesOrdenados(a),i=lista.findIndex(x=>x.id===UI.revSel);
 if(i<0||$('.as-derecha')?.hidden||!$('.as-lista [aria-current]:not([hidden])'))return false;
 if(marcar){
  if(id!==lista[i].id||faltasAnalisis(lista[i]).length)return false;
  if(independiente(lista[i])&&!lista[i].origenMeta)lista[i].origenMeta='Propuesta del asesor';
  if(independiente(lista[i])){
   if(+$('#qc-propuesta').dataset.guia!==3)return false;
   lista[i].forma=formaGuia(lista[i]);
  }
  lista[i].revisado=true;
  if(S.pasosGuia)delete S.pasosGuia[a.id];
 }
 const faltan=lista.slice(i+1).concat(lista.slice(0,i+1)).filter(x=>!x.revisado);
 const sig=faltan.find(x=>x!==lista[i]&&PREG(x.preg).e===UI.revEje)||faltan[0];
 UI.buscaAsesor='';
 if(sig)seleccionarAsesor(sig,!marcar);
 else UI.asesorPaso=3;
 if(marcar)tocar(a);
}
document.addEventListener('input',ev=>{
 if(ev.target.id==='as-buscar'){UI.buscaAsesor=ev.target.value;centrarAporte()}
});
document.addEventListener('change',ev=>{
 if(ev.target.id!=='as-eje')return;
 UI.revEje=+ev.target.value;UI.buscaAsesor='';UI.revSel=null;
 pintar();$('#as-eje').focus({preventScroll:true});
 const x=A().aportes.find(x=>x.id===UI.revSel);
 if(x){recordarAporte(A(),x);guardar()}
});
Object.assign(ACC,{
 'as-paso':d=>{
  if(!puedeRevisar(A())||![1,2,3].includes(+d.n))return;
  UI.asesorPaso=+d.n;
  if(+d.n===2&&!A().aportes.some(x=>!x.revisado))UI.soloPendientes=false;
 },
 'as-original':()=>{UI.paso='datos';UI.vista='registrar'},
 'as-retomar':()=>{
  const lista=aportesOrdenados(A());
  UI.buscaAsesor='';UI.revEje=0;UI.soloPendientes=true;
  seleccionarAsesor(lista.find(x=>!x.revisado&&x.id===UI.revSel)||lista.find(x=>!x.revisado)||lista[0]);
 },
 'as-quitar-filtro':()=>{UI.buscaAsesor='';UI.revEje=0;UI.soloPendientes=false},
 'as-relacionado':d=>{UI.buscaAsesor='';ACC['rev-abrir'](d)},
 'rev-abrir':d=>seleccionarAsesor(A().aportes.find(x=>x.id===d.id)),
 'rev-listo':d=>avanzarAsesor(true,d.id),
 'qc-resolver':()=>{
  const el=$('[data-b="R.duda"]');if(!el)return false;
  el.value='';editarAnalisis(el,'duda','');avisar('Pregunta resuelta. Verifique el análisis antes de validar.');return false;
 },
 'rev-posponer':()=>avanzarAsesor(false),
 'rev-pendiente':()=>{
  const a=A(),x=a.aportes.find(x=>x.id===UI.revSel);
  if(!puedeRevisar(a)||!x)return;
  x.revisado=false;pendientesVinculados(a,x);recordarAporte(a,x);tocar(a);
 }
});
