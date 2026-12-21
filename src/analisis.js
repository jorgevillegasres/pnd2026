/* Una formulación por grupo. Las fuentes y su interpretación permanecen separadas. */
function preparado(x,a){
 return !sinDestino(x)&&!faltasAnalisis(x,a,true).length;
}
function grupoAnalisis(a,x){return [x,...hijosAporte(a,x)]}
function evidenciaGrupo(grupo){
 return grupo.filter(v=>noVacio(v.datos)).map(v=>v.cod+' · '+v.datos).join('\n');
}
function tituloGrupo(x){return tituloTematico(x)}
function sintesisGrupo(a,x){
 const grupo=grupoAnalisis(a,x),datos=x.evidenciaAnalisis?.trim()||evidenciaGrupo(grupo);
 const hallazgo=[x.necesidad?.trim(),datos,x.razonPrioridad?.trim()].filter(Boolean).join('\n');
 return {titulo:tituloGrupo(x),solicitud:(x.propuesta||'').trim(),
  regional:'¿Qué parte de esta medida puede acordarse para la región y qué condiciones deben respetarse en '+(a.datos.municipio||a.espacio.split(' · ')[0])+'?',
  hallazgo:hallazgo||'Pendiente de precisar con las fuentes',
  disenso:grupo.filter(y=>noVacio(y.distintas)).map(y=>y.cod+' · '+y.distintas).join('\n')||'Sin posiciones distintas registradas'};
}
function detalleSeleccion(x){
 return `<div class="voz-elegible"><label><input type="checkbox" data-marcar="${esc(x.id)}" ${UI.marcados?.includes(x.id)?'checked':''}><span><b>${esc(x.cod)}</b> · ${esc(x.momento)}<br>${esc(x.dicho)}</span></label>
 <details><summary>Datos y posiciones distintas</summary>${datoLectura('Datos',x.datos||'Sin registrar')}${datoLectura('Posición distinta',x.distintas||'Sin registrar')}${datoLectura('Población',x.poblacion)}</details></div>`;
}
function selectorPrincipal(marcados){
 const el=$('#eje-marca');
 if(!el)return;
 el.innerHTML=marcados.length>1?`<label class="campo"><span>${marcados.length} marcados · Aporte principal</span><select id="eje-principal">${marcados.map(m=>`<option value="${esc(m.id)}">${esc(m.cod)} · ${esc(m.momento)}</option>`).join('')}</select></label>`:marcados.length?'Principal · '+esc(marcados[0].cod):'';
}
function textoFuente(a,ids){
 return ids.map(id=>a.aportes.find(x=>x.id===id)?.cod||'Fuente anterior').join(', ');
}
function alertaFuente(p){
 return p?.revisarFuentes?.length?`<div class="aviso fuente-alerta" role="status"><b>Revise el respaldo de la solicitud</b><p>${esc(p.revisarFuentes.join(' · '))}</p>Contraste el texto con las fuentes vigentes antes de confirmarlo.</div>`:'';
}
function anotarFuente(p,msg){
 p.revisarFuentes=[...new Set([...(p.revisarFuentes||[]),msg])];
}
function vistaPreviaGrupo(a,x){
 const p=prioridadDe(a,x),b=sintesisGrupo(a,x),grupo=grupoAnalisis(a,x);
 const borrador=rutaLocal(a).retiradas['id-'+x.id];
 const manual=p||borrador;
 for(const k of Object.keys(b))if(manual?.editados?.includes(k))b[k]=manual[k];
 const codigos=p?textoFuente(a,p.ids):grupo.map(y=>y.cod).join(' · ');
 return `${alertaFuente(p)}<div class="avance-apuesta">
 <div class="fila"><span>${p?'En la ficha · '+esc(codApuesta(a,p.n)):'Vista previa de la apuesta'}</span><small>${esc(codigos)}</small></div>
 <h3>${esc(b.titulo)}</h3>
 <p>${esc(b.solicitud||'Por formular')}</p>
 ${manual?.editados?.length?'<small>Se conservan sus cambios manuales en la ficha.</small>':''}
 <details><summary>Fundamento y condiciones</summary>${datoLectura('Hallazgo',b.hallazgo)}${datoLectura('Posiciones distintas',b.disenso)}${datoLectura('Para el encuentro',b.regional)}${datoLectura('Estrategia',p?.ubicacion||x.estrategia||'Por elegir')}</details>
 ${p?`<button class="eje-link" data-a="eje-apuesta" data-id="${esc(x.id)}">Revisar esta apuesta en la ficha</button>`:''}</div>`;
}
ACC['eje-apuesta']=d=>{
 const a=A(),i=fichaDe(a).apuestas.findIndex(p=>p.origen===d.id);
 if(i<0)return false;
 abrirEje(a,9);FT.paso=2;FT.apuesta=i;
};
function formularioAnalisis(a,x){
 const grupo=grupoAnalisis(a,x),datos=evidenciaGrupo(grupo);
 return `<div class="preguntas-analisis">
 <details ${x.necesidad?'open':''}><summary>1. ¿Qué problema identifica la comunidad?</summary>
 ${controlEje(x,'necesidad','Problema y territorio','area')}</details>
 ${controlEje(x,'propuesta','2. ¿Qué solicita concretamente?','area')}
 <p class="nota">Redacte una sola medida que recoja las voces del grupo. Las citas se conservan por separado.</p>
 <details ${x.evidenciaAnalisis?'open':''}><summary>3. ¿Qué información la sustenta?</summary>
 <p class="eje-datos">${esc(datos||'Sin datos adicionales en los aportes.')}</p>
 ${controlEje(x,'evidenciaAnalisis','Síntesis de la evidencia y su fuente (opcional)','area')}</details>
 <details ${x.razonPrioridad?'open':''}><summary>4. ¿Por qué debería ser una prioridad?</summary>
 ${controlEje(x,'razonPrioridad','Razón para priorizar · urgencia, derechos o alcance','area')}</details>
 </div>`;
}
function cambiarPrincipal(id){
 const a=A(),y=propuestaEje(a,id),x=y&&principalDe(a,y);
 if(!x||!esComplemento(y)||!independiente(x)||PREG(x.preg).e!==PREG(y.preg).e)return false;
 const p=prioridadDe(a,x),r=rutaLocal(a);
 if(prioridadDe(a,y)||r.retiradas['id-'+id]){
  avisar('Este aporte ya tiene una apuesta guardada. Revísela antes de cambiar el principal.');return false;
 }
 const grupo=grupoAnalisis(a,x),nota=y.complemento;
 const eraCita=x.propuesta===grupo.map(v=>v.dicho).join(' ');
 // Mover el análisis, sin intercambiar testimonios, identificadores ni dudas.
 for(const k of camposRevision){
  if(Object.hasOwn(x,k))y[k]=x[k];else delete y[k];
  delete x[k];
 }
 Object.assign(x,{tratamiento:COMPLEMENTO,complemento:x.dicho,propuesta:'',indicador:'',meta:''});
 for(const v of grupo)if(v!==y)Object.assign(v,{principalId:y.id,principalCod:y.cod});
 if(eraCita)y.propuesta=grupoAnalisis(a,y).map(v=>v.dicho).join(' ');
 if(!p&&r.retiradas['id-'+x.id]){
  const retirada=r.retiradas['id-'+x.id];
  retirada.origen=y.id;r.retiradas['id-'+y.id]=retirada;delete r.retiradas['id-'+x.id];
  anotarFuente(retirada,'Principal actualizado · '+x.cod+' → '+y.cod);
 }
 if(nota&&nota!==y.dicho){
  y.evidenciaAnalisis=[y.evidenciaAnalisis||evidenciaGrupo(grupo),y.cod+' · '+nota].filter(Boolean).join('\n');
 }
 if(p){p.origen=y.id;anotarFuente(p,'Principal actualizado · '+x.cod+' → '+y.cod)}
 const m=estadoEje(a,r.n);m.actual=y.id;
 delete r.deshacer;guardarGrupo(a,y);
}
ACC['eje-principal']=d=>cambiarPrincipal(d.id);

function lecturaEje(a,n){
 const xs=vocesEje(a,n),ps=principales(xs);
 if(!xs.length)return 'Eje sin intervenciones registradas.';
 if(ps.length>=6)return sintesisTematica(a,xs,ps);
 const pl=xs.filter(x=>x.momento==='Plenaria').length;
 const voces=[...new Set(xs.map(x=>x.poblacion).filter(Boolean))].join(', ');
 const prioridades=ps.filter(x=>prioridadDe(a,x)).map(x=>x.cod);
 const dist=xs.filter(y=>noVacio(y.distintas));
 const lineas=[
  `Participación · ${xs.length-pl} de mesa y ${pl} de plenaria. ${recortar(voces,106)}`,
  `Demandas · ${ps.length} propuestas`,
  'Prioridades · '+(prioridades.join(', ')||'Sin selección'),
  'Disensos y condiciones · '+(dist.length||'Sin registro')];
 const restantes=1000-lineas.join('\n').length;
 // Repartir solo el texto disponible. Las solicitudes cortas ceden espacio a las largas.
 const textos=ps.map(x=>x.propuesta.trim().replace(/\s+/g,' '));
 const longitud=textos.reduce((s,t)=>s+t.length,0);
 const libre=restantes-ps.reduce((s,x)=>s+x.cod.length+4,0);
 const util=longitud<=libre?libre:Math.max(0,libre-(dist.length?Math.min(165,Math.floor(libre*.2)):0));
 let bajo=0,alto=1000;
 while(bajo<alto){
  const mitad=Math.ceil((bajo+alto)/2);
  if(textos.reduce((s,t)=>s+Math.min(t.length,mitad),0)<=util)bajo=mitad;
  else alto=mitad-1;
 }
 const demandas=ps.map((x,i)=>{
  const v=textos[i],limite=Math.max(15,bajo);
  const frase=v.length<=limite?v:(v.slice(0,limite-1).replace(/\s+\S*$/,'').trim()+'…');
  return x.cod+' · '+frase;
 });
 lineas.splice(2,0,...demandas);
 for(const x of dist){
  const frase=x.cod+' · '+x.distintas;
  if(lineas.join('\n').length+frase.length<1000)lineas.push(frase);
 }
 return recortar(lineas.join('\n'),1000);
}
function contrasteEje(a,xs,ps){
 return `<details class="eje-contraste"><summary>Consultar propuestas y fuentes del eje</summary>
 ${agruparTemas(ps).map(([t,lista])=>`<h3>${esc(t)}</h3>${lista.map(x=>`<section><b>${esc(x.cod)} · ${esc(tituloGrupo(x))}</b>
 <p>${esc(x.propuesta)}</p>${grupoAnalisis(a,x).map(v=>datoLectura(v.cod,v.dicho)+datoLectura('Datos',v.datos)+datoLectura('Posición distinta',v.distintas)).join('')}</section>`).join('')}`).join('')}
 ${xs.filter(soloVoz).map(v=>datoLectura(v.cod+' · Testimonio',v.dicho)+datoLectura('Justificación',v.justificacion)+datoLectura('Posición distinta',v.distintas)).join('')}</details>`;
}
function avisosLectura(xs,ps,texto){
 if(ps.length>=6)return `<p class="ft-control">La síntesis se puede editar. El Word conserva las ${ps.length} propuestas completas y las ${xs.filter(x=>noVacio(x.distintas)).length} posiciones registradas.</p>`;
 const abreviadas=ps.filter(x=>!texto.includes(x.propuesta.trim())).map(x=>x.cod);
 const disensos=xs.filter(x=>noVacio(x.distintas)&&!texto.includes(x.distintas.trim())).map(x=>x.cod);
 const lineas=[abreviadas.length?'Propuestas resumidas o reformuladas · '+abreviadas.join(', '):'',disensos.length?'Posiciones que conviene contrastar · '+disensos.join(', '):''].filter(Boolean);
 return lineas.length?`<div class="aviso">${lineas.map(esc).join('<br>')}</div>`:'';
}
function cambiosEje(a,ps){
 return ps.map(x=>{
  const p=prioridadDe(a,x);
  if(!p?.revisarFuentes?.length)return '';
  return `<section class="cambio-fuentes">${alertaFuente(p)}<b>${esc(codApuesta(a,p.n))} · ${esc(textoFuente(a,p.ids))}</b>
  ${datoLectura('Solicitud en la ficha',p.solicitud)}${datoLectura('Hallazgo',p.hallazgo)}
  <button class="eje-link" data-a="eje-apuesta" data-id="${esc(x.id)}">Revisar la ficha</button>
  <p>Al confirmar el eje también confirma que la solicitud tiene respaldo en las fuentes vigentes.</p></section>`;
 }).join('');
}
