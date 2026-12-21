const concertar='Por concertar';
const sinDestino=x=>independiente(x)&&!x.tratamiento&&!x.propuesta&&!x.revisado;
const principales=xs=>xs.filter(x=>independiente(x)&&!sinDestino(x));
const botonesPasos=['Leer','Agrupar','Revisar la lectura'];
function pantallaEje(a,n){
 const xs=vocesEje(a,n),m=estadoEje(a,n),p=m.paso;
 const pendientes=xs.filter(x=>!preparado(x,a)).length;
 return `<section class="eje-pagina">
 <div class="eje-titulo"><div><span class="rotulo">Eje ${n} de 7 · ${xs.length} aportes de la comunidad</span><h1>${esc(EJE(n).nombre)}</h1></div>
 <button class="btn chico" data-a="ir" data-v="inicio">Guardar y pausar</button></div>
 <div class="eje-pasos">${botonesPasos.map((t,i)=>`<button data-a="ruta-paso" data-paso="${i+1}" ${p===i+1?'aria-current="step"':''} ${i===2&&pendientes?'disabled':''}><b>${p>i+1?'✓':i+1}</b>${t}</button>`).join('')}</div>
 ${p===1?leerVoces(a,xs):p===2||pendientes?agruparVoces(a,n,xs):revisarLectura(a,n,xs)}
 </section>`;
}
function leerVoces(a,xs){
 return `<div class="fila eje-sub"><h2>Voces de la asamblea</h2><span class="nota">${xs.filter(x=>x.momento!=='Plenaria').length} de mesa · ${xs.filter(x=>x.momento==='Plenaria').length} de plenaria</span></div>
 ${xs.map(x=>`<article class="hoja eje-voz"><div class="fila"><b>${esc(x.cod)}</b><span class="tag-eje">${esc(x.momento)}</span><span class="nota">${esc([x.tipo,x.poblacion,x.municipio,x.lugar].filter(Boolean).join(' · '))}</span></div>
 <blockquote>${esc(x.dicho)}</blockquote>
 <div class="cu-par">${datoLectura('Datos',x.datos)}${datoLectura('Posición distinta',x.distintas)}</div>
 <details ${x.duda?'open':''}><summary>Solicitar aclaración al técnico</summary>${controlEje(x,'duda','Pregunta pendiente','area')}<small>Deje vacío el campo cuando la duda se resuelva.</small></details></article>`).join('')||'<p>No hay intervenciones en este eje. Registre su cobertura en la lectura.</p>'}
 ${!a.f?`<details class="hoja eje-dudas"><summary>Devolver la entrega para aclaraciones</summary>${campo('Consulta general','nota',a.nota,{area:1})}<button class="btn" data-a="devolver">Preparar devolución al técnico</button></details>`:''}
 <div class="eje-pie"><button class="btn principal" data-a="ruta-paso" data-paso="${xs.length?2:3}">${xs.length?'Ya los leí · Agrupar en propuestas':'Revisar cobertura'} ${icono('seguir')}</button></div>`;
}
function controlEje(x,k,label,tipo='',opciones=[],valor=x[k]||'',vacio='Seleccione…'){
 const attr=`data-ej="${k}" data-id="${esc(x.id)}"`+(k==='tituloBreve'?` maxlength="90" placeholder="${esc(tituloTematico({...x,tituloBreve:''}))}"`:'');
 return `<label class="campo"><span>${esc(label)}</span>${tipo==='lista'?`<select ${attr}><option value="">${esc(vacio)}</option>${opciones.map(v=>`<option value="${esc(v)}" ${valor===v?'selected':''}>${esc(k==='comision'?nombreComision(v):v)}</option>`).join('')}</select>`:tipo==='area'?`<textarea ${attr} rows="3">${esc(valor)}</textarea>`:`<input ${attr} value="${esc(valor)}">`}</label>`;
}
function agruparVoces(a,n,xs){
 const sin=xs.filter(sinDestino),ps=principales(xs),m=estadoEje(a,n);
 const actual=ps.find(x=>x.id===m.actual)||ps.at(-1);
 return `<div class="eje-columnas"><section class="hoja eje-sin"><h2>Aportes sin propuesta <span class="cantidad">${sin.length}</span></h2>
 ${sin.length?'<p class="nota">Marque las voces que piden la misma medida y elija el aporte principal.</p>':''}
 ${rutaLocal(a).deshacer?.n===n?'<button class="btn chico" data-a="eje-deshacer">Restaurar último grupo retirado</button>':''}
 <div class="eje-seleccion">${sin.map(detalleSeleccion).join('')||''}</div>
 ${sin.length?`<p id="eje-marca" role="status" class="nota"></p>
 <button class="btn ${sin.length?'principal':''}" data-a="eje-crear">Crear propuesta con los marcados</button>
 ${ps.length?`<label class="campo"><span>Sumar a una propuesta</span><select id="eje-sumar">${ps.map(x=>`<option value="${esc(x.id)}" ${actual===x?'selected':''}>${esc(x.cod+' · '+tituloGrupo(x))}</option>`).join('')}</select></label>
 <button class="btn chico" data-a="eje-sumar">Sumar los marcados</button>`:''}
 <details><summary>Solo testimonio · conservar la voz</summary><label class="campo"><span>Justificación para los marcados</span><input id="eje-motivo" value="Testimonio sin solicitud concreta"></label><button class="btn chico" data-a="eje-voz">Conservar como testimonio</button></details>`:''}
 ${xs.filter(soloVoz).map(x=>`<p>${esc(x.cod)} · ${esc(x.justificacion)} ${botonQuitar(x)}</p>`).join('')}
 <p class="nota">${xs.length-sin.length-xs.filter(soloVoz).length} aportes en ${ps.length===1?'1 propuesta':ps.length+' propuestas'} · ${xs.filter(soloVoz).length} testimonios</p>${xs.length>=6&&ps.length?directorioPropuestas(a,n,ps,actual):''}</section>
 <section class="hoja eje-propuestas"><h2>Propuestas del eje <span class="cantidad">${ps.length}</span></h2>
 ${xs.length>=6?'':`<div class="fila eje-tarjetas">${ps.map(x=>`<button class="btn chico" data-a="eje-ver" data-id="${esc(x.id)}" aria-pressed="${x===actual}">${esc(x.cod)} <span data-tick="${esc(x.id)}">${x.revisado?'✓':preparado(x,a)?'○':'…'}</span></button>`).join('')}</div>`}
 ${actual?tarjetaPropuesta(a,actual):`<div class="eje-vacio"><div role="presentation"></div><h3>${sin.length?'Elija una o varias intervenciones':'Sin propuestas en este eje'}</h3><p>${sin.length?'Aquí podrá formular la petición y decidir si es una prioridad para la ficha.':'Las voces se conservarán en la relatoría.'}</p></div>`}
 </section></div>
 <div class="eje-pie"><span role="status" id="eje-pendientes"></span><button data-a="ruta-paso" data-paso="3" id="eje-siguiente" class="btn">Revisar la lectura del eje ${icono('seguir')}</button></div>`;
}
const botonQuitar=x=>`<button class="eje-link" data-a="eje-quitar" data-id="${esc(x.id)}" aria-label="Quitar ${esc(x.cod)} del grupo">Quitar</button>`;
const estrategiaNueva='No está en las Bases (propuesta nueva de las comunidades)';
function estrategiasEje(x){
 const q=PREG(x.preg),cat=D.catalogo.filter(s=>s.e===q.e).map(c=>c.s);
 const sugeridas=q.sugerencia.estrategias.map(k=>cat.find(t=>t.startsWith(k+' '))).filter(Boolean);
 return {sugeridas,opciones:[...new Set([...sugeridas,...cat,estrategiaNueva])]};
}
function tarjetaPropuesta(a,x){
 const {sugeridas,opciones}=estrategiasEje(x),p=prioridadDe(a,x);
 return `<div class="eje-form"><div class="fila"><strong>${esc(x.cod)}</strong><span id="eje-estado" class="tag-eje"></span></div>
 ${controlEje(x,'tituloBreve','Título breve (opcional)')}
 ${formularioAnalisis(a,x)}
 <h3>Intervenciones de origen</h3>
 ${[x,...hijosAporte(a,x)].map(y=>`<details class="eje-origen"><summary>${esc(y.cod)} · ${y===x?'Principal':esc(y.momento)}</summary><p>${esc(y.dicho)}</p>
 ${datoLectura('Datos',y.datos)}${datoLectura('Posición distinta',y.distintas)}
 ${y===x?'':`<button class="eje-link" data-a="eje-principal" data-id="${esc(y.id)}">Usar como principal</button>`}${y===x?'':controlEje(y,'complemento','Qué agrega esta intervención','area')}${botonQuitar(y)}</details>`).join('')}
 ${controlEje(x,'estrategia','Estrategia de las Bases','lista',opciones,x.estrategia,'Elija una estrategia del eje')}
 ${sugeridas.length?`<div class="eje-opciones">Sugerencias · ${sugeridas.map((s,i)=>`<button class="eje-link" title="${esc(s)}" data-a="eje-sugerir" data-id="${esc(x.id)}" data-i="${i}">${esc(s.split(' ')[0])}</button>`).join('')}</div>`:''}
 <p class="nota" id="eje-estrategia">${esc(x.estrategia||sugeridas[0]||'')}</p>
 <div class="dos">${controlEje(x,'sector','Sector','lista',D.sectores,x.sector,'Por confirmar')}${controlEje(x,'comision','Comisión','lista',D.comisiones,x.comision,'Por confirmar')}</div>
 <div id="eje-previa">${vistaPreviaGrupo(a,x)}</div>
 <div class="fila eje-prioridad"><b>¿Va a la ficha técnica?</b>
 ${['Sí, es prioridad','No'].map((t,i)=>`<button class="btn chico" data-a="eje-prioridad" data-id="${esc(x.id)}" data-si="${1-i}" aria-pressed="${!!p===!i}">${t}</button>`).join('')}</div>
 ${p?'<p class="nota">Prioridad en la ficha. Verifique su formulación y las fuentes antes de enviarla.</p>':''}
 ${medicionEje(x)}</div>`;
}
function refrescarAgrupacion(){
 if(!$('#eje-siguiente'))return;
 const a=A(),r=rutaLocal(a),xs=vocesEje(a,r.n),faltan=xs.filter(x=>!preparado(x,a));
 const x=xs.find(v=>v.id===$('[data-ej=propuesta]')?.dataset.id);
 if(x){
  $('#eje-estado').textContent=conforme(x,a)?'Confirmada ✓':preparado(x,a)?'Borrador · por confirmar':(faltasAnalisis(x,a,true)[0]||'Pendiente');
  const previa=$('#eje-previa'),abierta=previa.querySelector('details')?.open;
  previa.innerHTML=vistaPreviaGrupo(a,x);
  if(abierta)previa.querySelector('details').open=true;
  const opcion=Array.from($('#eje-sumar')?.options||[]).find(v=>v.value===x.id);
  if(opcion)opcion.textContent=x.cod+' · '+tituloGrupo(x);
  $('#eje-estrategia').textContent=x.estrategia||estrategiasEje(x).sugeridas[0]||'';
 }
 filtrarDirectorio();
 for(const el of document.querySelectorAll('[data-tick]')){const v=xs.find(y=>y.id===el.dataset.tick);el.textContent=v.revisado?'✓':preparado(v,a)?'○':'…'}
 $('#eje-pendientes').textContent=faltan.length?faltan.length+' por revisar · '+faltan.map(x=>x.cod).join(', '):'Todas las intervenciones tienen destino.';
 $('.eje-pasos [data-paso="3"]').disabled=!!faltan.length;
 $('#eje-siguiente').disabled=!!faltan.length;
 $('#eje-siguiente').classList.toggle('principal',!faltan.length);
 if($('#eje-marca')){
  const marcados=(UI.marcados||[]).map(id=>xs.find(x=>x.id===id&&sinDestino(x))).filter(Boolean);
  selectorPrincipal(marcados);
  for(const b of document.querySelectorAll('[data-a=eje-crear],[data-a=eje-sumar],[data-a=eje-voz]'))b.disabled=!marcados.length;
 }
}

function propuestaEje(a,id){
 const x=vocesEje(a,rutaLocal(a).n).find(x=>x.id===id);
 return puedeRevisar(a)&&x;
}
function recalcularGrupo(a,x){
 const principal=esComplemento(x)?principalDe(a,x):x;
 if(!principal)return;
 principal.revisado=false;
 for(const y of hijosAporte(a,principal))y.revisado=false;
 const n=PREG(principal.preg).e,m=estadoEje(a,n);
 delete m.firma;
 if(independiente(principal)&&prioridadDe(a,principal))actualizarPrioridad(a,principal);
}
function guardarGrupo(a,x){
 recalcularGrupo(a,x);tocar(a);
 refrescarRuta();refrescarAgrupacion();
}
function agruparSeleccion(tipo){
 const a=A(),r=rutaLocal(a),m=estadoEje(a,r.n);
 const elegidos=(UI.marcados||[]).map(id=>propuestaEje(a,id)).filter(x=>x&&sinDestino(x));
 if(!elegidos.length)return false;
 const principal=$('#eje-principal')?.value;
 if(tipo==='crear'&&principal)elegidos.sort((u,v)=>Number(v.id===principal)-Number(u.id===principal));
 if(tipo==='voz'){
  const motivo=$('#eje-motivo').value.trim();if(!motivo){avisar('Indique por qué se conserva como testimonio.');return false}
  for(const x of elegidos){
   Object.assign(x,{tratamiento:'Solo testimonio',justificacion:motivo});
   recalcularGrupo(a,x);
  }
 }else{
  const x=tipo==='crear'?elegidos.shift():propuestaEje(a,$('#eje-sumar').value);
  if(!x||!independiente(x))return false;
  if(tipo==='crear'){
   Object.assign(x,{tratamiento:INDEPENDIENTE,propuesta:x.dicho});
   if(!D.reglas.metaEnTerritorio&&!x.indicador&&!x.meta&&!x.fundamento)Object.assign(x,{indicador:concertar,meta:concertar,origenMeta:concertar});
  }
  const autocompletar=tipo==='crear'||x.propuesta===grupoAnalisis(a,x).map(v=>v.dicho).join(' ');
  for(const y of elegidos)Object.assign(y,{tratamiento:COMPLEMENTO,principalId:x.id,principalCod:x.cod,complemento:y.dicho,indicador:'',meta:'',propuesta:''});
  if(autocompletar)x.propuesta=grupoAnalisis(a,x).map(v=>v.dicho).join(' ');
  m.actual=x.id;
  recalcularGrupo(a,x);
 }
 delete r.deshacer;UI.marcados=[];tocar(a);
 pintar();$('.eje-propuestas').scrollIntoView({block:'start'});return false;
}
function quitarDelGrupo(id){
 const a=A(),x=propuestaEje(a,id);
 if(!x)return false;
 const principal=principalDe(a,x),grupo=[x,...hijosAporte(a,x)];
 if(independiente(x)&&!confirm('¿Deshacer la propuesta y devolver sus aportes a la lista? Podrá restaurarla hasta la próxima agrupación o retirada.'))return false;
 const r=rutaLocal(a);
 const eraPrioridad=!!prioridadDe(a,x),previa=principal&&prioridadDe(a,principal);
 const automatico=principal&&principal.propuesta===grupoAnalisis(a,principal).map(v=>v.dicho).join(' ');
 if(eraPrioridad&&!retirarPrioridad(a,x))return false;
 UI.marcados=[];
 r.deshacer={n:r.n,grupo:clonar(grupo),principal:principal?.id,eraPrioridad,automatico,alertas:previa?.revisarFuentes?.slice()};
 for(const v of grupo){
  for(const k of ['tituloBreve','tratamiento','principalId','principalCod','complemento','justificacion','origenMeta',...camposGuia])delete v[k];
  for(const k of ['propuesta','estrategia','sector','comision','indicador','meta'])v[k]='';
  v.revisado=false;
 }
 if(principal){
  if(automatico)principal.propuesta=grupoAnalisis(a,principal).map(v=>v.dicho).join(' ');
  recalcularGrupo(a,principal);
 }
 delete estadoEje(a,r.n).firma;tocar(a);
}
function deshacerGrupo(){
 const a=A(),r=rutaLocal(a),d=r.deshacer;
 if(!d||r.n!==d.n||!d.grupo.every(v=>{const x=propuestaEje(a,v.id);return x&&sinDestino(x)}))return false;
 const x=propuestaEje(a,d.principal||d.grupo[0].id);
 if(!x||d.principal&&(!independiente(x)||sinDestino(x)))return false;
 for(const v of d.grupo){
  const y=propuestaEje(a,v.id);
  for(const k of camposRevision)if(Object.hasOwn(v,k))y[k]=v[k];
 }
 if(d.automatico&&x.propuesta===grupoAnalisis(a,x).filter(v=>v.id!==d.grupo[0].id).map(v=>v.dicho).join(' '))x.propuesta=grupoAnalisis(a,x).map(v=>v.dicho).join(' ');
 UI.marcados=[];
 if(d.eraPrioridad)actualizarPrioridad(a,x,true);
 if(independiente(x))estadoEje(a,r.n).actual=x.id;
 delete r.deshacer;recalcularGrupo(a,x);
 const p=prioridadDe(a,x);
 if(d.principal&&p){
  const c=d.grupo[0].cod;
  p.revisarFuentes=[...new Set([...(d.alertas||[]),...(p.revisarFuentes||[]).filter(t=>t!=='Fuente retirada · '+c&&t!=='Fuente añadida · '+c)])];
 }
 tocar(a);
}
const camposRevision=['tituloBreve','tratamiento','principalId','principalCod','complemento','justificacion','origenMeta','propuesta','estrategia','sector','comision','indicador','meta',...camposGuia];
document.addEventListener('change',ev=>{
 const el=ev.target,id=el.dataset.marcar;
 if(!id)return;
 UI.marcados=(UI.marcados||[]).filter(v=>v!==id);
 if(el.checked)UI.marcados.push(id);
 refrescarAgrupacion();
});
document.addEventListener('input',ev=>{
 const el=ev.target,k=el.dataset.ej;
 if(!k||!usarRuta(A())||!puedeRevisar(A()))return;
 if(!camposRevision.includes(k)&&k!=='duda')return;
 const a=A(),x=propuestaEje(a,el.dataset.id);if(!x)return;
 x[k]=el.value;
 actualizarMetaGuia(x,k);
 if(k==='forma'){
  for(const b of document.querySelectorAll('[data-tipo-meta]'))b.hidden=b.dataset.tipoMeta!==x.forma;
  x.meta=metaGuia(x);
 }
 if(k==='origenMeta')$('#eje-acuerdo').hidden=x.origenMeta!=='Acuerdo de la comunidad';
 guardarGrupo(a,x);
});
document.addEventListener('change',ev=>{
 if(ev.target.id!=='eje-principal')return;
 const id=ev.target.value;UI.marcados=[id,...UI.marcados.filter(v=>v!==id)];
});
Object.assign(ACC,{
 'eje-crear':()=>agruparSeleccion('crear'),
 'eje-sumar':()=>agruparSeleccion('sumar'),
 'eje-voz':()=>agruparSeleccion('voz'),
 'eje-quitar':d=>quitarDelGrupo(d.id),
 'eje-deshacer':deshacerGrupo,
 'eje-ver':d=>{const a=A();estadoEje(a,rutaLocal(a).n).actual=d.id;guardar()},
 'eje-sugerir':d=>{
  const a=A(),x=propuestaEje(a,d.id);x.estrategia=estrategiasEje(x).sugeridas[+d.i];guardarGrupo(a,x);
 },
 'eje-prioridad':d=>{
  const a=A(),x=propuestaEje(a,d.id);
  if(+d.si)actualizarPrioridad(a,x,true);else retirarPrioridad(a,x);
  delete estadoEje(a,PREG(x.preg).e).firma;guardar();
 }
});

const diferida=x=>x.indicador===concertar&&x.meta===concertar&&x.origenMeta===concertar;
const detalleNumerico=['nivel','forma','unidad','reglaConteo','numerador','denominador','criterio','fuenteIndicador','valorMeta','valorPorcentaje','logro','plazo','fundamento','refAcuerdo','lineaBase','fechaBase','fuenteBase'];
function medicionEje(x){
 const aplazada=diferida(x),forma=formaGuia(x);
 if(aplazada&&!D.reglas.metaEnTerritorio)return `<div class="eje-medicion"><p>Indicador y meta · Por concertar</p><button class="eje-link" data-a="eje-medir" data-id="${esc(x.id)}">Agregar indicador y meta ahora</button></div>`;
 const c=(k,t,ops)=>controlEje(x,k,t,ops?'lista':'',ops);
 return `<details open class="eje-medicion"><summary>Indicador y meta · Validación completa</summary>
 <div class="dos">${c('nivel','Tipo de indicador',nivelesGuia)}${c('forma','Medición',formasGuia)}</div>
 ${c('indicador','Indicador')}${c('fuenteIndicador','Fuente de verificación')}
 <div data-tipo-meta="Conteo" ${forma==='Conteo'?'':'hidden'}>${c('valorMeta','Cantidad')}${c('unidad','Unidad')}${c('reglaConteo','Regla de conteo')}</div>
 <div data-tipo-meta="Porcentaje" ${forma==='Porcentaje'?'':'hidden'}>${c('valorPorcentaje','Porcentaje')}${c('numerador','Numerador')}${c('denominador','Denominador')}</div>
 <div data-tipo-meta="Cualitativo" ${forma==='Cualitativo'?'':'hidden'}>${c('logro','Logro')}${c('criterio','Criterio de aceptación')}</div>
 ${c('plazo','Plazo con año')}${c('fundamento','Fundamento de la meta')}${c('origenMeta','Origen de la meta',origenesGuia)}
 <div id="eje-acuerdo" ${x.origenMeta==='Acuerdo de la comunidad'?'':'hidden'}>${c('refAcuerdo','Referencia del acuerdo')}</div>
 <details><summary>Línea base si se conoce</summary>${c('lineaBase','Línea base')}${c('fechaBase','Fecha')}${c('fuenteBase','Fuente')}</details>
 ${!D.reglas.metaEnTerritorio?`<button class="eje-link" data-a="eje-aplazar" data-id="${esc(x.id)}">Dejar para concertación</button>`:''}</details>`;
}
ACC['eje-medir']=d=>{
 const a=A(),x=propuestaEje(a,d.id);
 if(diferida(x))Object.assign(x,{indicador:'',meta:'',origenMeta:'Propuesta del asesor',forma:'Conteo'});
 guardarGrupo(a,x);
};
ACC['eje-aplazar']=d=>{
 const a=A(),x=propuestaEje(a,d.id);
 if(D.reglas.metaEnTerritorio||x.origenMeta==='Acuerdo de la comunidad'||x.refAcuerdo){avisar('Conserve la meta acordada y su referencia.');return false}
 if(!confirm('¿Retirar el indicador y la meta en trabajo y dejarlos por concertar?'))return false;
 for(const k of detalleNumerico)delete x[k];
 Object.assign(x,{indicador:concertar,meta:concertar,origenMeta:concertar});
 guardarGrupo(a,x);
};

/* Una prioridad se identifica por el aporte principal. Los campos tocados por el
   asesor conservan su valor aunque cambien los textos de origen. */
const prioridadDe=(a,x)=>fichaDe(a).apuestas.find(p=>p.origen===x.id);
function fichaTrabajo(a){
 const f=fichaDe(a);
 if(f.pendiente){avisar('Hay una ficha en espera. Confirme o retire ese envío antes de editarla.');return null}
 return f.evento?copiaParaEditar(f):f;
}
function actualizarPrioridad(a,x,explicita=false){
 const f=fichaTrabajo(a);if(!f)return;
 const r=rutaLocal(a),n=PREG(x.preg).e,grupo=[x,...hijosAporte(a,x)];
 let p=f.apuestas.find(b=>b.origen===x.id);
 if(!p){
  if(!explicita)return;
  const previa=f.apuestas.find(b=>!b.origen&&b.ids?.includes(x.id));
  if(previa){
   avisar('Este aporte ya está citado en '+codApuesta(a,previa.n)+'. Revise esa apuesta en la ficha para evitar duplicarla.',8000);return;
  }
  const k='id-'+x.id;
  const inicial=f.apuestas.length===1&&Object.keys(f.apuestas[0]).length===1?f.apuestas.pop():null;
  p=r.retiradas[k]||{n:inicial?.n??++f.contador,origen:x.id};
  if(f.apuestas.some(b=>b.n===p.n))p.n=++f.contador;
  if(inicial&&p.n!==inicial.n&&inicial.n===f.contador)f.contador--;
  f.apuestas.push(p);delete r.retiradas[k];
 }
 const campos={...sintesisGrupo(a,x),ubicacion:x.estrategia,sector:x.sector||concertar,
  comisiones:[x.comision||'Por confirmar'],mecanismo:concertar,destinos:[concertar],
  alcance:'Territorial',lider:x.responsable||concertar,legitimidad:'Por confirmar',acuerdo:'Pendiente',
  producto:x.indicador||concertar,meta:x.meta||concertar,costo:concertar,anual:concertar};
 const ediciones=p.editados||[];
 for(const [k,v] of Object.entries(campos)){
  if(!ediciones.includes(k))p[k]=v;
 }
 const ids=[...new Set([...grupo.map(y=>y.id),...(p.adicionales||[])])];
 if(p.ids){
  for(const id of p.ids)if(!ids.includes(id))anotarFuente(p,'Fuente retirada · '+textoFuente(a,[id]));
  for(const id of ids)if(!p.ids.includes(id))anotarFuente(p,'Fuente añadida · '+textoFuente(a,[id]));
 }
 p.ids=ids;
 p.analisis=[...new Set([String(n),...p.ids.map(id=>a.aportes.find(v=>v.id===id)).filter(Boolean).map(y=>String(PREG(y.preg).e)),...(p.editados?.includes('analisis')?(p.analisis||[]):[])])];
 if(explicita&&ediciones.length)avisar('Esta apuesta conserva los cambios que hizo en la ficha.');
 guardarFT(a,f);
}
function retirarPrioridad(a,x){
 const f=fichaTrabajo(a);if(!f)return false;
 const p=f.apuestas.find(b=>b.origen===x.id);if(!p)return true;
 if(p.editados?.length&&!confirm('Esta apuesta tiene cambios suyos. ¿Retirarla de la ficha? Podrá recuperarla al marcarla de nuevo.'))return false;
 rutaLocal(a).retiradas['id-'+x.id]=p;
 f.apuestas=f.apuestas.filter(b=>b!==p);
 if(!f.apuestas.length)f.apuestas=[{n:++f.contador}];
 guardarFT(a,f);return true;
}
function recortar(v,max){
 const s=String(v||'').trim();
 return s.length<=max?s:s.slice(0,max-1).trimEnd()+'…';
}
function revisarLectura(a,n,xs){
 const m=estadoEje(a,n),o=fichaDe(a).ejes[n-1],ps=principales(xs);
 const borrador=lecturaEje(a,n),texto=m.texto??(m.ultimo===o.demanda&&m.generado===o.demanda?borrador:o.demanda??borrador);
 const base=ps.find(x=>prioridadDe(a,x))||ps[0]||xs[0];
 const sugerido=base?recortar(base.necesidad||base.evidenciaAnalisis||base.datos||base.dicho,1000):'';
 const problema=m.problema??(!o.problema||o.problema===m.problemaAutomatico?sugerido:o.problema??sugerido);
 return `<section class="hoja eje-lectura"><div class="fila"><h2>Lectura del eje</h2><span class="tag-eje">Borrador para la ficha</span></div>
 ${m.generado&&m.generado!==borrador&&texto!==borrador?'<p class="aviso">Las intervenciones o prioridades cambiaron. Conserve sus ajustes o regenere el borrador antes de confirmar.</p>':''}
 <p>Contraste la interpretación con las fuentes antes de confirmar. Las palabras de la comunidad se conservan completas.</p>
 ${xs.length?`<label class="campo"><span>Problema identificado · contraste los datos con las voces</span><textarea maxlength="1000" data-lectura="problema">${esc(problema)}</textarea></label>`:''}
 <label class="campo"><span>Lectura y prioridades</span><textarea data-lectura="texto" maxlength="1000">${esc(texto)}</textarea></label>
 <div class="fila"><span id="eje-largo" class="nota">${texto.length} / 1000</span><button data-a="eje-generar" class="eje-link">Volver a generar el borrador</button></div>
 <div id="eje-cobertura">${avisosLectura(xs,ps,texto)}</div>
 ${contrasteEje(a,xs,ps)}
 ${cambiosEje(a,ps)}
 <p class="nota">Aportes con destino · ${xs.length} &nbsp; / &nbsp; Propuestas con estrategia · ${ps.length} &nbsp; / &nbsp; Prioridades para la ficha · ${ps.filter(x=>prioridadDe(a,x)).length}</p>
 <div class="eje-pie"><button class="btn principal" data-a="eje-listo">Confirmar eje ${n} · ${n<7?'Seguir al eje '+(n+1):'Revisar el cierre'} ${icono('seguir')}</button></div></section>`;
}
document.addEventListener('input',ev=>{
 const k=ev.target.dataset.lectura;if(!['problema','texto'].includes(k))return;
 const a=A(),m=estadoEje(a,rutaLocal(a).n);m[k]=ev.target.value;delete m.firma;
 if(k==='problema')delete m.problemaAutomatico;
 const xs=vocesEje(a,rutaLocal(a).n),texto=$('[data-lectura=texto]').value;
 $('#eje-cobertura').innerHTML=avisosLectura(xs,principales(xs),texto);
 $('#eje-largo').textContent=texto.length+' / 1000';
 guardar();refrescarRuta();
});
ACC['eje-generar']=()=>{
 if(!confirm('¿Reemplazar la lectura de este eje por un nuevo borrador?'))return false;
 const a=A(),n=rutaLocal(a).n,m=estadoEje(a,n);
 m.texto=lecturaEje(a,n);delete m.firma;guardar();
};
ACC['eje-listo']=()=>{
 const a=A(),n=rutaLocal(a).n,m=estadoEje(a,n),xs=vocesEje(a,n);
 const texto=$('[data-lectura=texto]').value.trim(),problema=$('[data-lectura=problema]')?.value.trim()||'';
 if(!texto||texto.length>1000||xs.length&&!problema||problema.length>1000||xs.some(x=>!preparado(x,a))){avisar('Revise las propuestas y complete la lectura del eje.');return false}
 const f=fichaTrabajo(a);if(!f)return false;
 const o=f.ejes[n-1];
 if(m.problema===undefined&&(!o.problema||o.problema===m.problemaAutomatico))m.problemaAutomatico=problema;
 Object.assign(o,{integral:true,estado:xs.length?'Analizado':'No abordado',demanda:texto,problema,fuente:o.fuente||'Relatoría, eje '+n,ids:xs.map(x=>x.id)});
 for(const x of xs){
  x.revisado=true;
  const p=f.apuestas.find(v=>v.origen===x.id);
  if(p)delete p.revisarFuentes;
 }
 tocar(a);
 m.firma=firmaEje(a,n);m.ultimo=texto;m.generado=lecturaEje(a,n);delete m.texto;delete m.problema;
 guardarFT(a,f);abrirEje(a,n+1);
};
