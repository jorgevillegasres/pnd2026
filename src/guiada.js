/* Cuaderno 0.10. La formulación se guarda con el aporte, la posición de lectura en el equipo. */
const pasosGuia=['Propuesta','Indicador','Meta','Comprobar'];
const formasGuia=['Conteo','Porcentaje','Cualitativo'];
const nivelesGuia=['Actividad','Producto','Resultado'];
const origenesGuia=['Propuesta del asesor','Acuerdo de la comunidad','Por contrastar'];
const camposGuia=['evidenciaAnalisis','razonPrioridad','necesidad','resultado','responsable','aliados','nivel','forma','unidad','reglaConteo','numerador','denominador','criterio','fuenteIndicador','frecuencia','verificador','valorMeta','valorPorcentaje','logro','plazo','fundamento','refAcuerdo','lineaBase','fechaBase','fuenteBase','universo','viabilidad','metaPrevia'];
const formaGuia=x=>x.forma||'Conteo';
const tipoObjetivo=x=>({'Conteo':'valorMeta','Porcentaje':'valorPorcentaje','Cualitativo':'logro'})[formaGuia(x)];
const criterioGuia=x=>({'Conteo':x.reglaConteo,'Porcentaje':x.numerador,'Cualitativo':x.criterio})[formaGuia(x)]||'';
const unidadGuia=x=>formaGuia(x)==='Porcentaje'?'%':formaGuia(x)==='Conteo'?(x.unidad||''):'';
const metaGuia=x=>{
 const v=(x[tipoObjetivo(x)]||'').trim();
 return v?[[v,unidadGuia(x).trim()].filter(Boolean).join(' '),(x.plazo||'').trim()].filter(Boolean).join(' · '):'';
};
function actualizarMetaGuia(x,k){
 if(!['forma','unidad','valorMeta','valorPorcentaje','logro','plazo'].includes(k))return;
 x.meta=metaGuia(x);
}
function pendientesGuia(x){
 const falta=[[],[],[],[]],f=formaGuia(x),origen=x.origenMeta||origenesGuia[0];
 if(diferida(x)){
  if(D.reglas.metaEnTerritorio||detalleNumerico.some(k=>noVacio(x[k])))falta[1].push('Complete el indicador y la meta');
  if(!noVacio(x.propuesta))falta[0].push('Escriba la propuesta');
  if(!estrategiasEje(x).opciones.includes(x.estrategia))falta[0].push('Elija una estrategia');
  return falta;
 }
 if([x.meta,x.origenMeta,x.indicador].includes(concertar))falta[1].push('Complete la medición o déjela por concertar');
 if(!noVacio(x.propuesta))falta[0].push('propuesta');
 if(!noVacio(x.indicador))falta[1].push('indicador');
 if(!nivelesGuia.includes(x.nivel))falta[1].push('tipo de indicador');
 if(!formasGuia.includes(f))falta[1].push('forma de medición');
 if(f==='Conteo'&&!noVacio(x.unidad))falta[1].push('unidad de conteo');
 if(!noVacio(criterioGuia(x)))falta[1].push(f==='Porcentaje'?'numerador':f==='Cualitativo'?'criterio de aceptación':'regla de conteo');
 if(f==='Porcentaje'&&!noVacio(x.denominador))falta[1].push('denominador');
 if(!noVacio(x.fuenteIndicador))falta[1].push('fuente de verificación');
 const valor=(x[tipoObjetivo(x)]||'').trim();
 if(!valor)falta[2].push(f==='Cualitativo'?'cambio observable':'valor objetivo');
 else if(f==='Conteo'&&(!/^\d+$/.test(valor)||!Number.isSafeInteger(Number(valor))))falta[2].push('cantidad entera igual o mayor que cero');
 else if(f==='Porcentaje'&&(!/^\d+(?:[.,]\d+)?$/.test(valor)||Number(valor.replace(',','.'))>100))falta[2].push('porcentaje entre 0 y 100');
 if(!/(^|\D)(19|20|21)\d{2}(\D|$)/.test(x.plazo||''))falta[2].push('plazo con año');
 if(!noVacio(x.fundamento))falta[2].push('sustento de la meta');
 if(!origenesGuia.includes(origen)||origen==='Por contrastar')falta[2].push('confirmar el origen de la meta');
 if(origen==='Acuerdo de la comunidad'&&!noVacio(x.refAcuerdo))falta[2].push('referencia del acuerdo');
 if([x.lineaBase,x.fechaBase,x.fuenteBase].some(noVacio)&&![x.lineaBase,x.fechaBase,x.fuenteBase].every(noVacio))falta[2].push('línea base con fecha y fuente');
 if(!falta[2].length&&x.meta!==metaGuia(x))falta[2].push('actualizar la meta');
 if(tieneDuda(x))falta[3].push('aclaración pendiente');
 return falta;
}
function textoRegla(x){
 return formaGuia(x)==='Porcentaje'?`(${x.numerador||'numerador'}) ÷ (${x.denominador||'denominador'}) × 100. Si el universo es cero, informar «No aplica».`:criterioGuia(x);
}
function advertenciaUnidad(x){return compararMeta(x)}
function pasoInicialGuia(x){
 const m=S.pasosGuia?.[A().id];
 return m?.id===x.id&&[0,1,2,3].includes(m.paso)?m.paso:0;
}
function formularioGuia(x,p){
 const campoG=(label,k,o={})=>campo(label,'R.'+k,x[k]||o.def||'',o);
 const area=(label,k,ph)=>campoG(label,k,{area:1,ph});
 const elige=(label,k,ops,def='')=>campoG(label,k,{ops,def,vacio:def?undefined:'Seleccione…'});
 const origen=x.origenMeta||origenesGuia[0];
 return `<div id="qc-propuesta" ${!independiente(x)?'hidden':''} data-guia="${pasoInicialGuia(x)}">
 <div class="g-ruta" role="group" aria-label="Análisis guiado del aporte">${pasosGuia.map((t,i)=>`<button type="button" data-a="g-ir" data-paso="${i}"><b>${i+1}</b>${t}</button>`).join('')}</div>
 <section class="g-panel" data-g="0">
  <h3>¿Qué cambio pide la comunidad?</h3>
  <p class="nota">Describa la acción, a quién beneficia y dónde. Conserve las condiciones que expresó la mesa.</p>
  ${area('Propuesta formulada','propuesta','Empiece con un verbo. ¿Qué se debe hacer y qué condición pidió respetar la mesa?')}
  <details><summary>Necesidad, resultado y responsables</summary>
   ${area('Necesidad o condición que debe respetarse','necesidad','Diferencie la petición de su interpretación.')}
   ${area('Resultado esperado','resultado','¿Qué debería cambiar para la población?')}
   <div class="dos">${campoG('Entidad responsable propuesta','responsable') }${campoG('Aliados por confirmar','aliados')}</div>
  </details>
  ${atajoClasificar(x)}
  <details class="g-clasificar"><summary>Relación con las Bases del PND <span id="g-clasif"></span></summary>
   ${campoG('Estrategia de las Bases relacionada','estrategia',{ops:[...D.catalogo.filter(c=>c.e===p.e).map(c=>c.s),'No está en las Bases (propuesta nueva de las comunidades)'],vacio:'Sin clasificar'})}
   <div class="dos">${campoG('Sector del Gobierno','sector',{ops:D.sectores,vacio:'Sin clasificar'})}${campoG('Comisión del Espacio Nacional','comision',{ops:D.comisiones,vacio:'Sin asignar'})}</div>
  </details>
 </section>
 <section class="g-panel" data-g="1" hidden>
  <h3>¿Cómo comprobará el avance?</h3>
  <div class="dos">${elige('Tipo de indicador','nivel',nivelesGuia)}${elige('Forma de medición','forma',formasGuia,'Conteo')}</div>
  <p class="nota" id="g-nivel"></p>
  <div class="v-medida">
  ${area('Nombre del indicador','indicador','Nombre lo que se va a medir y en qué población o territorio.')}
  <div data-forma="Conteo">
   ${campoG('Unidad de conteo','unidad',{ph:'Ej. expedientes'})}
   ${sugerenciasMedicion(x)}
  </div></div>
  <div data-forma="Conteo" class="v-regla">
   ${area('Regla de conteo','reglaConteo','¿Qué condición debe cumplirse? Indique cómo evitar contar dos veces el mismo caso.')}
   <button class="v-enlace" data-a="v-regla" hidden>Usar regla sugerida</button>
  </div>
  <div data-forma="Porcentaje">
   ${area('Numerador · casos que cumplen','numerador','De las solicitudes recibidas en el período, las que tuvieron respuesta escrita al cierre')}
   ${area('Denominador · universo de referencia','denominador','Total de solicitudes recibidas en el mismo período')}
   <p id="g-formula" class="g-nota"></p>
  </div>
  <div data-forma="Cualitativo">${area('Criterio de aceptación','criterio','¿Qué evidencia demostraría que se consiguió el cambio y quién la acepta?')}</div>
  ${campoG('Fuente de verificación','fuenteIndicador',{ph:'Registro, acta, informe o evidencia que se podrá consultar'})}
  <details><summary>Frecuencia y responsable de verificación</summary>
   <div class="dos">${campoG('Frecuencia o corte','frecuencia',{ph:'Por ejemplo, cada semestre'})}${campoG('Quién verifica','verificador',{ph:'Entidad o instancia'})}</div>
  </details>
  ${p.i?`<details><summary>Orientación de la pregunta ${esc(p.c)}</summary><p>${esc(p.i)}</p></details>`:''}
 </section>
 <section class="g-panel" data-g="2" hidden>
  <h3>¿Qué se espera lograr y para cuándo?</h3>
  <p class="nota" id="g-medir"></p>
  ${x.metaPrevia||x.meta&&!x.valorMeta&&!x.valorPorcentaje&&!x.logro?`<p class="g-nota"><b>Meta anterior</b> · ${esc(x.metaPrevia||x.meta)}. Conserve el sentido al separar el valor y el plazo.</p>`:''}
  <div class="dos"><div>
    <div data-forma="Conteo">${campoG('Cantidad objetivo','valorMeta',{ph:'Cantidad entera'})}</div>
    <div data-forma="Porcentaje">${campoG('Porcentaje objetivo','valorPorcentaje',{ph:'De 0 a 100, sin el signo %'})}</div>
    <div data-forma="Cualitativo">${area('Cambio observable','logro','Describa el hito que se podrá comprobar.')}</div>
    <small id="g-unidad"></small>
   </div>${campoG('Plazo con año','plazo',{ph:'Ejemplo: junio de 2028'})}</div>
  <p class="g-nota" id="g-alerta" hidden></p>
  ${elige('Origen de la meta','origenMeta',origenesGuia,origen)}
  <div id="g-acuerdo">${campoG('Referencia del acuerdo comunitario','refAcuerdo',{ph:'Acta, fecha y punto donde se acordó la meta'})}</div>
  ${area('Sustento de la meta','fundamento','¿Qué dato o antecedente justifica el objetivo y el plazo? Explique cualquier cambio de unidad.')}
  <details id="g-base"><summary>Línea base y población de referencia</summary>
   <p class="nota">Si desconoce el dato inicial, déjelo vacío. Cero significa que sí se midió.</p>
   ${campoG('Población o universo de referencia','universo')}
   ${campoG('Línea base','lineaBase',{ph:'Valor inicial o situación observada'})}
   <div class="dos">${campoG('Fecha de la línea base','fechaBase') }${campoG('Fuente de la línea base','fuenteBase')}</div>
  </details>
 </section>
 <section class="g-panel" data-g="3" hidden>
  <h3>¿La propuesta responde a lo que se pidió?</h3>
  <p class="nota">Compruebe el alcance, la unidad y el sustento. Puede volver a cualquier paso para corregirlo.</p>
  <div id="g-balance"></div>
  <details><summary>Viabilidad preliminar y observaciones</summary>
   ${area('Condiciones para ejecutar la propuesta','viabilidad','Recursos, responsables o acuerdos por confirmar.')}
   ${area('Observaciones del equipo','obs','Anote relaciones con otros aportes o precisiones del análisis.')}
  </details>
 </section></div>`;
}
function balanceGuia(x,f){
 const filas=[['Propuesta',x.propuesta,[x.resultado,x.responsable].filter(Boolean).join(' · ')],
 ['Indicador',x.indicador,[x.nivel,formaGuia(x),textoRegla(x),x.fuenteIndicador&&'Fuente: '+x.fuenteIndicador,x.frecuencia,x.verificador&&'Verifica: '+x.verificador].filter(Boolean).join(' · ')],
 ['Meta',metaGuia(x),[x.origenMeta||origenesGuia[0],x.fundamento,x.origenMeta===origenesGuia[1]?x.refAcuerdo:'',x.lineaBase&&'Línea base: '+[x.lineaBase,x.fechaBase,x.fuenteBase].filter(Boolean).join(' / '),x.universo&&'Universo: '+x.universo].filter(Boolean).join(' · ')]];
 return (x.distintas?`<p class="v-posicion"><b>Posición distinta</b> · ${esc(x.distintas)}</p>`:'')+
  filas.map(([titulo,v,detalle],i)=>`<div><button data-a="g-ir" data-paso="${i}">${titulo} · Editar</button>
 ${v?`<p>${esc(v)}</p>`:''}<small>${esc(detalle)}</small>
 ${f[i].length?`<p class="g-falta">Revise · ${esc(f[i].join(', '))}</p>`:''}</div>`).join('')+
 (hijosAporte(A(),x).map(y=>`<p class="v-posicion"><b>${esc(y.cod)}</b> · ${esc(y.complemento)}</p>`).join(''))+
 (advertenciaUnidad(x)?`<p class="g-nota">${esc(advertenciaUnidad(x))}</p>`:'')+
 (sinClasificar(x)?`<p class="nota">Clasificación pendiente · ${esc(clasificacionPendiente(x).join(', '))}.</p>`:'');
}
function pintarGuia(x){
 const root=$('#qc-propuesta');
 if(!root||!x||$('.as-editor')?.dataset.id!==x.id)return;
 mostrarVinculo(A(),x);
 const paso=+root.dataset.guia,voz=!independiente(x),f=pendientesGuia(x);
 const final=voz||paso===3;
 const listo=$('[data-a="rev-listo"]');
 listo.hidden=!final;
 listo.disabled=!!faltasAnalisis(x).length||$('.as-derecha').hidden;
 $('#g-anterior').hidden=voz||!paso;
 $('#g-siguiente').hidden=final;
 if(voz)return;
 for(const el of root.querySelectorAll('[data-g]'))el.hidden=+el.dataset.g!==paso;
 for(const el of root.querySelectorAll('[data-forma]'))el.hidden=el.dataset.forma!==formaGuia(x);
 $('[data-b="R.unidad"]').setAttribute('list','v-unidades');
 $('[data-a="v-regla"]').hidden=!modeloRegla(x)||noVacio(x.reglaConteo);
 for(const b of root.querySelectorAll('.g-ruta button')){
  const n=+b.dataset.paso;
  if(n===paso)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  b.querySelector('b').textContent=n!==paso&&n<3&&!f[n].length?'✓':n+1;
 }
 $('#g-nivel').textContent=({Actividad:'Mide lo que se hace, como realizar una reunión.',Producto:'Mide la entrega de un bien o servicio a sus destinatarios.',Resultado:'Mide el cambio que experimenta la comunidad.'})[x.nivel]||'Distinga la actividad, lo que se entrega y el cambio que se consigue.';
 $('#g-clasif').textContent=sinClasificar(x)?'· '+(3-clasificacionPendiente(x).length)+'/3':'· Completa';
 $('#g-formula').textContent=textoRegla(x);
 $('#g-unidad').textContent=unidadGuia(x)|| (formaGuia(x)==='Conteo'?'Defina la unidad en Indicador':'');
 $('#g-medir').textContent=x.indicador||'Falta definir el indicador.';
 const aviso=advertenciaUnidad(x);
 $('#g-alerta').hidden=!aviso;$('#g-alerta').textContent=aviso;
 $('#g-acuerdo').hidden=x.origenMeta!=='Acuerdo de la comunidad';
 if(f[2].some(t=>t.includes('línea base')))$('#g-base').open=true;
 if(!final){
  $('#g-siguiente').textContent=f[paso].length?'Completar '+pasosGuia[paso].toLowerCase():pasosGuia[paso+1]+' →';
  $('#qc-falta').textContent=tieneDuda(x)?'Aclaración pendiente':f[paso].length?'Por completar · '+f[paso].slice(0,2).join(', ')+(f[paso].length>2?'…':''):'Paso completo';
 }else{
  $('#g-balance').innerHTML=balanceGuia(x,f);
  $('#qc-falta').textContent=aviso&&!listo.disabled?'Revise '+(aviso.startsWith('Unidad')?'la unidad':'la cantidad')+' y su sustento antes de validar.':mensajeAnalisis(x);
 }
}
function irGuia(paso){
 const a=A(),x=a?.aportes.find(v=>v.id===UI.revSel),root=$('#qc-propuesta');
 if(!puedeRevisar(a)||!x||!root||$('.as-derecha').hidden||!pasosGuia[paso])return false;
 root.dataset.guia=paso;
 S.pasosGuia={...S.pasosGuia,[a.id]:{id:x.id,paso}};
 recordarAporte(a,x);guardar();pintarGuia(x);
 const el=$('.g-ruta [aria-current]');
 el.focus({preventScroll:true});
 const margen=$('.qc-voz').getBoundingClientRect().height+10;
 window.scrollBy(0,root.getBoundingClientRect().top-margen);
 return false;
}
Object.assign(ACC,{
 'g-ir':d=>irGuia(+d.paso),
 'g-prev':()=>irGuia(+$('#qc-propuesta').dataset.guia-1),
 'g-next':()=>{
  const paso=+$('#qc-propuesta').dataset.guia,x=A().aportes.find(v=>v.id===UI.revSel);
  if(!x||paso>2)return false;
  const primero=pendientesGuia(x)[paso][0];
  if(!primero)return irGuia(paso+1);
  const campoPendiente={'propuesta':'propuesta','indicador':'indicador','tipo de indicador':'nivel','forma de medición':'forma','unidad de conteo':'unidad','numerador':'numerador','denominador':'denominador','criterio de aceptación':'criterio','regla de conteo':'reglaConteo','fuente de verificación':'fuenteIndicador','plazo con año':'plazo','sustento de la meta':'fundamento','confirmar el origen de la meta':'origenMeta','referencia del acuerdo':'refAcuerdo','línea base con fecha y fuente':['lineaBase','fechaBase','fuenteBase'].find(k=>!noVacio(x[k]))};
  const k=campoPendiente[primero]||tipoObjetivo(x);
  const control=$('[data-b="R.'+k+'"]');
  if(control){
   const grupo=control.closest('details');if(grupo)grupo.open=true;
   control.focus({preventScroll:true});control.scrollIntoView({block:'center'});
  }
  return false;
 }
});
function camposInforme(x){
 if(!independiente(x))return [];
 if(!(x.forma||x.nivel||x.fuenteIndicador))return [['Necesidad',x.necesidad],['Evidencia',x.evidenciaAnalisis],['Razón de prioridad',x.razonPrioridad]].filter(([,v])=>noVacio(v));
 const pares=[['Evidencia',x.evidenciaAnalisis],['Razón de prioridad',x.razonPrioridad],['Necesidad',x.necesidad],['Resultado',x.resultado],['Entidad propuesta',x.responsable],['Aliados',x.aliados],
 ['Tipo',x.nivel],['Medición',formaGuia(x)],['Unidad',unidadGuia(x)],['Regla',textoRegla(x)],['Fuente',x.fuenteIndicador],
 ['Frecuencia',x.frecuencia],['Verifica',x.verificador],['Universo',x.universo],['Línea base',x.lineaBase],['Fecha base',x.fechaBase],['Fuente base',x.fuenteBase],
 ['Sustento',x.fundamento],['Acuerdo',x.origenMeta==='Acuerdo de la comunidad'?x.refAcuerdo:''],['Viabilidad',x.viabilidad]];
 return pares.filter(([,v])=>noVacio(v));
}
function hojaGuia(a){
 const xs=aportesOrdenados(a);
 if(!xs.some(x=>camposInforme(x).length||diferida(x)||esComplemento(x)))return [];
 const titulos=['Necesidad','Resultado','Entidad propuesta','Aliados','Tipo','Medición','Unidad','Regla','Fuente','Frecuencia','Verifica','Universo','Línea base','Fecha base','Fuente base','Sustento','Acuerdo','Viabilidad','Evidencia','Razón de prioridad'];
 const filas=xs.map(x=>{
  const campos=Object.fromEntries(camposInforme(x));
  return [x.cod,soloVoz(x)?'Solo testimonio':esComplemento(x)?COMPLEMENTO:'Propuesta',x.indicador||'',x.meta||'',x.origenMeta||'',...titulos.map(k=>campos[k]||''),soloVoz(x)?x.justificacion||'':'',x.principalCod||'',x.complemento||'',hijosAporte(a,x).map(y=>y.cod).join(', ')];
 });
 return [{nombre:'Análisis guiado',encabezado:true,anchos:[21,22,42,34,27,...titulos.map(()=>35),40,22,48,35],filas:[['Código','Tratamiento','Indicador','Meta','Origen',...titulos,'Justificación del testimonio','Código principal','Qué agrega','Códigos complementarios'],...filas]}];
}
