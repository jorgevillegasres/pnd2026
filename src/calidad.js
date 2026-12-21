/* Decisión del asesor. Los controles son de integridad, el criterio es humano. */
const basesAnalisis={propuesta:'propuesta',indicador:'indicador',meta:'meta o resultado'};
const soloVoz=x=>x.tratamiento==='Solo testimonio';
const tieneDuda=x=>noVacio(x.duda);
const clasificacionPendiente=x=>!independiente(x)?[]:['estrategia','sector','comision'].filter(k=>!noVacio(x[k])).map(k=>k==='comision'?'comisión':k);
const sinClasificar=x=>clasificacionPendiente(x).length>0;
function faltasAnalisis(x,a=A(),borrador=false){
 if(tieneDuda(x))return ['aclaración pendiente'];
 if(esComplemento(x))return faltasVinculo(x,a,borrador);
 if(x.principalId||x.principalCod||x.complemento)return ['Revise el tratamiento del aporte'];
 if(!soloVoz(x)&&x.origenMeta==='Por contrastar')return ['confirmar el origen de la meta'];
 if(soloVoz(x)){
  if(Object.keys(basesAnalisis).some(k=>noVacio(x[k])))return ['hay una propuesta en curso'];
  return noVacio(x.justificacion)?[]:['justificación del testimonio'];
 }
 if(porEjes()&&puedeRevisar(a)&&!estrategiasEje(x).opciones.includes(x.estrategia))return ['Elija una estrategia'];
 return pendientesGuia(x).flat();
}
const conforme=(x,a=A())=>x.revisado&&!faltasAnalisis(x,a).length;
const iniciado=x=>['propuesta','sector','indicador','meta','estrategia','comision','obs','justificacion','principalId','complemento','duda',...camposGuia].some(k=>noVacio(x[k]));
function estadoAnalisis(x){
 return tieneDuda(x)?'Aclarar':conforme(x)?(soloVoz(x)?'✓ Testimonio':esComplemento(x)?'✓ Complemento':'✓ Revisado'):iniciado(x)?'En curso':'Por leer';
}
function detalleAnalisis(x,a=A()){
 return [relacionAporte(a,x),soloVoz(x)?'Solo testimonio · '+(x.justificacion||'Sin justificar'):noVacio(x.meta)&&x.origenMeta?'Meta · '+x.origenMeta:'',x.obs].filter(noVacio).join(' · ');
}
function balanceCalidad(a){
 const xs=aportesOrdenados(a), pendientes=xs.filter(x=>!conforme(x,a));
 return {xs,pendientes,propuestas:xs.filter(x=>conforme(x,a)&&independiente(x)),complementos:xs.filter(x=>conforme(x,a)&&esComplemento(x)),voces:xs.filter(x=>conforme(x,a)&&soloVoz(x)),
 dudas:xs.filter(x=>tieneDuda(x)||(!soloVoz(x)&&x.origenMeta==='Por contrastar')),clasificar:xs.filter(x=>conforme(x,a)&&sinClasificar(x))};
}
function erroresCierre(a,nombre=S.usuario){
 const errores=[...problemas(a),...problemasRegistro(a)],c=balanceCalidad(a);
 if(!noVacio(nombre))errores.push('Indique el nombre del asesor.');
 if(!noVacio(a.conclusiones))errores.push('Complete las conclusiones de la asamblea.');
 if(noVacio(a.nota))errores.push('Envíe o retire la solicitud general de aclaración.');
 if(a.fase==='cerrada'&&!a.metodologia&&!a.aportes.some(esComplemento)){
  if(a.aportes.some(x=>!x.revisado||tieneDuda(x)||(soloVoz(x)?!noVacio(x.justificacion):x.origenMeta==='Por contrastar'||Object.keys(basesAnalisis).some(k=>!noVacio(x[k])))))errores.push('Complete el análisis de la versión anterior.');
  return errores;
 }
 if(c.pendientes.length)errores.push('Complete la revisión de '+c.pendientes.map(x=>x.cod).join(', ')+'.');
 return errores;
}
function controlCierre(a,confirmar=false){
 const c=balanceCalidad(a);
 const filas=[['Propuestas',c.propuestas.length],['Testimonios justificados',c.voces.length],['Por revisar',c.pendientes.length],['Dudas abiertas',c.dudas.length]];
 const enlazar=grupo=>grupo.map(x=>`<button class="btn chico" data-a="as-relacionado" data-id="${esc(x.id)}">${esc(x.cod)} · ${esc(faltasAnalisis(x).join(', ')||(soloVoz(x)?x.justificacion:conforme(x)?clasificacionPendiente(x).join(', '):'Validar análisis'))}</button>`).join('');
 return `<div class="qc-cifras">${filas.map(([t,n],i)=>`<div class="${n&&i>1?'qc-ambar':''}"><strong>${n}</strong>${t}</div>`).join('')}</div>
 ${c.dudas.length?'<p class="nota">Las dudas abiertas incluyen metas por contrastar y forman parte de los pendientes.</p>':''}
 ${!confirmar&&c.pendientes.length?`<details><summary>Revisar pendientes por código</summary><div class="fila qc-enlaces">${enlazar(c.pendientes)}</div></details>`:''}
 ${sintesisVinculos(a,c.complementos,confirmar)}
 ${c.voces.length?`<details><summary>Testimonios conservados sin propuesta · ${c.voces.length}</summary>${confirmar?c.voces.map(x=>`<p>${esc(x.cod)} · ${esc(x.justificacion)}</p>`).join(''):enlazar(c.voces)}</details>`:''}
 ${c.clasificar.length?`<details class="qc-ambar"><summary>${c.clasificar.length} de ${c.propuestas.length} propuestas sin clasificación completa · revisar estrategia, sector o comisión</summary>${confirmar?esc(c.clasificar.map(x=>x.cod).join(', ')):enlazar(c.clasificar)}</details>`:''}
 ${confirmar?`<p>Entrega R${a.r} · Cierre local C${a.f+1} · ${avance(a).ev} de 4 tipos de evidencia reportados.</p>${soportesAsesor(a,true)}
 <div class="qc-ejes">${D.ejes.map(e=>{const grupo=c.xs.filter(x=>PREG(x.preg).e===e.n);return `<span>Eje ${e.n} · ${grupo.filter(independiente).length} prop. / ${grupo.filter(esComplemento).length} compl. / ${grupo.filter(soloVoz).length} test.</span>`}).join('')}</div>`:''}`;
}
function actualizarCierre(){
 const a=A(),btn=$('.as-sintesis [data-a="cerrar-jornada"]');
 if(!btn||!puedeRevisar(a))return;
 const errores=erroresCierre(a);
 btn.disabled=!!errores.length;
 $('#qc-error').textContent=errores.length?(balanceCalidad(a).pendientes.length?'Revise los pendientes indicados arriba.':errores[0]):a.ensayo?'El ensayo permanecerá en este equipo.':'Sincronice después para obtener los documentos finales.';
}
function compararSintesis(a){
 const inicial=historial(a).find(x=>x.evento===a.origenR&&x.fase==='entregada');
 if(!inicial)return '';
 return `<details><summary>Comparar con la síntesis del técnico · R${a.r}</summary>
 ${[['resumen','Resumen'],['desacuerdos','Posiciones distintas'],['conclusiones','Conclusiones']].map(([k,t])=>`<p class="qc-original"><b>${t} · <span data-original="${k}">${inicial[k]===a[k]?'Sin cambios':'Editado'}</span></b><br>${esc(inicial[k]||'Sin texto recibido')}</p>`).join('')}</details>`;
}
function mostrarCierre(a){
 if(!puedeRevisar(a)||UI.asesorPaso!==3)return false;
 const errores=erroresCierre(a);
 if(errores.length){actualizarCierre();return false}
 UI.cierrePendiente={id:a.id,evento:a.evento,actualizado:a.actualizado};
 dialogo(`<h2>Confirmar el cierre de ${esc(a.espacio)}</h2>
 <p>${a.aportes.length} aportes revisados · ${esc(S.usuario)}</p>
 ${controlCierre(a,true)}
 <ul class="lista-check">${pendientes(a).map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul>
 <p>${a.ensayo?'El ensayo quedará en este equipo, fuera de la sincronización.':'El cierre quedará protegido en este equipo. Sincronícelo para obtener la versión final.'}</p>
 <div class="fila"><button class="btn" data-a="cerrar-dlg">Volver</button><button class="btn sello" data-a="confirmar-cierre">Confirmar cierre</button></div>`);
 return false;
}
function confirmarCierre(a){
 const m=UI.cierrePendiente;UI.cierrePendiente=null;$('#dlg').close();
 if(!m||!puedeRevisar(a)||a.id!==m.id||a.evento!==m.evento||a.actualizado!==m.actualizado||erroresCierre(a).length||ARCH.conflicto||ARCH.errorLocal){
  avisar('Revise los cambios y el guardado antes de confirmar el cierre.');return;
 }
 sellar(a,'cerrada');
}
function preguntasAsesor(a){
 return [...aportesOrdenados(a).filter(tieneDuda).map(x=>x.cod+' · '+x.duda.trim()),a.nota?.trim()].filter(Boolean).join('\n');
}
function devolverAsesor(a){
 if(!puedeRevisar(a)||a.f)return false;
 const texto=preguntasAsesor(a);
 if(!texto){avisar('Escriba una pregunta en el aporte o una solicitud general.');return false}
 a.nota=texto;sellar(a,'devuelta');
}
function cambiosEntrega(a,solo=null){
 if(a.r<2||!a.respuestaA)return '';
 const anterior=historial(a).find(h=>h.fase==='devuelta'&&h.evento===a.respuestaA);
 const actual=historial(a).find(h=>h.fase==='entregada'&&h.evento===a.origenR)||a;
 if(!anterior)return solo?'':'<p class="nota">Este equipo no tiene la devolución anterior para comparar.</p>';
 const campos={dicho:'Testimonio',datos:'Datos',distintas:'Posiciones distintas',instrumento:'Instrumento',lugar:'Lugar',municipio:'Municipio',poblacion:'Población',tipo:'Tipo',momento:'Momento',preg:'Pregunta',deptoOrigen:'Origen',alcance:'Alcance'};
 const antes=new Map(anterior.aportes.map(x=>[x.id,x])),despues=new Map(actual.aportes.map(x=>[x.id,x]));
 const cambios=[];
 for(const id of new Set([...antes.keys(),...despues.keys()])){
  if(solo&&solo.id!==id)continue;
  const x=antes.get(id),y=despues.get(id);
  const distintos=Object.keys(campos).filter(k=>(x?.[k]||'')!==(y?.[k]||''));
  if(x&&y&&!distintos.length)continue;
  cambios.push(`<div class="qc-cambio"><b>${esc((x||y).cod)} · ${!x?'Nuevo':!y?'Retirado':'Modificado'}</b>
  ${x&&y?distintos.map(k=>`<div class="qc-diff"><b>${campos[k]}</b><p>R${anterior.r} · ${esc(x[k]||'Sin dato')}</p><p>R${a.r} · ${esc(y[k]||'Sin dato')}</p></div>`).join(''):`<p>${esc((x||y).dicho)}</p>`}
  ${!solo&&y&&puedeRevisar(a)?`<button class="btn chico" data-a="as-relacionado" data-id="${esc(id)}">Revisar ${esc(y.cod)}</button>`:''}</div>`);
 }
 if(solo&&!cambios.length&&!solo.duda)return '';
 return `<details class="qc-cambios" ${solo?'open':''}><summary>Comparar R${anterior.r} y R${a.r} · ${solo?'Aclaración':cambios.length===1?'1 aporte con cambios':cambios.length+' aportes con cambios'}</summary>
 <p class="qc-original"><b>Solicitud enviada</b><br>${esc(solo?.duda||anterior.nota)}</p>
 ${cambios.join('')||'<p>Sin cambios en los campos del aporte. Verifique si la duda se resolvió.</p>'}</details>`;
}
function recuperarCierre(a){
 if(S.rol!==EXP||a.fase!=='cerrada'||a.sincronizado||!erroresCierre(a,a.reviso).length)return;
 recordar(a);S.cola=S.cola.filter(id=>id!==a.evento);
 a.evento=uid();a.revisadaEl=a.consolidadaEl=null;
 pasar(a,'revision');prepararAsesor(a);UI.vista='revisar';
}
function rescateCierre(a){
 if(S.rol!==EXP||a.fase!=='cerrada'||a.sincronizado||!erroresCierre(a,a.reviso).length)return '';
 return '<div class="aviso">Este cierre local requiere validación antes de enviarse. La copia anterior se conservará en el historial. <button class="btn" data-a="qc-recuperar">Revisar copia de trabajo</button></div>';
}
async function bajarPaquete(a){
 if(!finalReal(a)&&a.fase!=='cerrada')return;
 try{
  const fallos=problemasRegistro(a);if(fallos.length){avisar(fallos[0],9000);return}
  const archivos=await Promise.all(Object.keys(formatos).map(async ext=>{
   const archivo=finalReal(a)?emitir(a)[ext]:generar(a,ext);
   return {nombre:nombreProducto(a,ext),bytes:new Uint8Array(await archivo.arrayBuffer())};
  }));
  descargar(prefijo(a)+'_Documentos.zip',zip(archivos).slice(0,undefined,'application/zip'));
 }catch{avisar('No se pudo crear el ZIP. Descargue cada documento por separado.')}
}
Object.assign(ACC,{
 'qc-paquete':()=>{bajarPaquete(A());return false},
 'qc-recuperar':()=>recuperarCierre(A())
});

const tiposSoporte=[['asistencia','Asistencia'],['autorizaciones','Autorizaciones'],['fotos','Fotos'],['relatoria','Hojas de mesa']];
function soportesAsesor(a,resumen=false){
 const recibidos=S.qcSoportes?.[a.origenR]||[];
 const faltan=tiposSoporte.filter(([k])=>!recibidos.includes(k)).map(([,t])=>t);
 if(resumen)return `<p class="nota">${faltan.length?'Sin recepción confirmada en este equipo · '+faltan.join(', '):'Recepción confirmada en este equipo para los cuatro tipos de soporte.'}</p>`;
 return `<details class="qc-soportes"><summary>Soportes recibidos por el asesor · <span data-cuenta-soportes>${4-faltan.length}</span> de 4</summary>
 <p class="nota">Marque solo lo que recibió por separado. Esta constancia queda en el equipo para R${a.r}. No adjunta archivos ni impide el cierre.</p>
 <div class="dos">${tiposSoporte.map(([k,t])=>`<label><input type="checkbox" data-soporte="${k}" ${recibidos.includes(k)?'checked':''}> ${t} · ${a.evidencias[k]?.ok?'reportado':'sin reportar'}</label>`).join('')}</div></details>`;
}
document.addEventListener('change',ev=>{
 const k=ev.target.dataset.soporte,a=A();
 if(!k||S.rol!==EXP||!a?.origenR||!tiposSoporte.some(([key])=>key===k))return;
 const elegidos=[...document.querySelectorAll('[data-soporte]:checked')].map(el=>el.dataset.soporte);
 S.qcSoportes={...S.qcSoportes,[a.origenR]:elegidos};
 $('[data-cuenta-soportes]').textContent=elegidos.length;guardar();
});
