/* Comisión. Las actas y fichas sincronizadas son de solo lectura.
   Las síntesis locales referencian ambos recibos sin cambiar la fuente. */
const cantidadPN=(n,singular,plural=singular+'s')=>n+' '+(n===1?singular:plural);
const territorial=a=>D.espacios.find(e=>e.c===a.codigo)?.t==='Asamblea territorial';
const regionCorta=a=>(a.region||'Sin asignar').replace('Encuentro macrorregional ','');
const registroPN=(a,f,p)=>({a,f,p,ref:JSON.stringify([a.codigo,a.recibo,f.reciboFicha,p.n])});
function apuestasPN(as){
 return as.filter(territorial).flatMap(a=>{
  const f=fichaVigente(a);
  return (f?.apuestas||[]).map(p=>registroPN(a,f,p));
 });
}
const acuerdosPN=['Pendiente','Con disenso','Validada'];
const opcionesPN=(valores,actual)=>valores.map(v=>`<option value="${esc(v)}" ${v===actual?'selected':''}>${esc(v)}</option>`).join('');
const elegiblesPN=()=>D.espacios.filter(e=>!S.alcance||S.alcance.includes(e.c));
function resumenTerritorio(a){
 if(!territorial(a))return '<small>Encuentro macrorregional</small>';
 const f=fichaVigente(a),n=k=>f.apuestas.filter(p=>p.acuerdo===k).length;
 return `<div class="pn-micro">${esc(regionCorta(a))} · ${f?'Ficha v'+f.numero+' · '+n('Pendiente')+' pend. · '+n('Con disenso')+' con disenso':'Ficha por entregar'}</div>`;
}
function panoramaNacional(cons,breves){
 const as=cons.filter(territorial),mr=cons.filter(a=>!territorial(a)),aps=apuestasPN(as),esp=elegiblesPN();
 const nt=esp.filter(e=>e.t==='Asamblea territorial').length;
 const fichas=as.filter(fichaVigente).length, xs=as.flatMap(a=>a.aportes);
 const total=(n,t)=>S.alcance?n+' de '+t:n;
 const barras=D.ejes.map(e=>xs.filter(x=>PREG(x.preg)?.e===e.n).length);
 const fuentes=new Set(aps.flatMap(({a,p})=>p.ids.map(id=>a.id+'|'+id)));
 const ultimos=[...cons].sort((a,b)=>String(b.sincronizado).localeCompare(String(a.sincronizado)));
 return `<div class="cifras">${cifrasComision(as,xs.length).map(([ico,n,t],i)=>`<div class="cifra"><span class="medallon">${icono(ico)}</span><div><b>${i?n:total(as.length,nt)}</b><span>${['Asambleas con cierre','Aportes territoriales',t,t][i]}</span></div></div>`).join('')}</div>
 <div class="pn-strip"><div><b>${total(mr.length,esp.length-nt)} encuentros</b><div class="nota">${mr.reduce((s,a)=>s+a.aportes.length,0)} intervenciones aparte</div></div>
 <div><b>${fichas} de ${as.length} fichas recibidas</b><div class="nota">${cantidadPN(aps.length,'apuesta')} · ${cantidadPN(fuentes.size,'fuente directa','fuentes directas')}</div></div>
 <div class="fila">${acuerdosPN.map((k,i)=>`<button class="btn chico ${i===1?'pn-alert':''}" data-a="pn-acuerdo" data-estado="${k}">${['Pendientes','Con disenso','Validadas'][i]} · ${aps.filter(r=>r.p.acuerdo===k).length}</button>`).join('')}</div></div>
 <div class="graficos cu-panorama"><section class="hoja"><h2>Últimos cierres <span class="cantidad">${cons.length}</span></h2>
 ${ultimos.slice(0,4).map(a=>`<div class="cu-resumen"><div><strong>${esc(a.espacio)} · ${version(a)}</strong>
 <p class="nota">${cantidadPN(a.aportes.length,'aporte')}</p>${resumenTerritorio(a)}</div>
 <button class="btn chico" data-a="abrir" data-id="${esc(a.id)}">Abrir ${icono('seguir')}</button></div>`).join('')||'<p>Aún no se han recibido cierres.</p>'}
 <button class="btn chico" data-a="seccion" data-k="territorios">Ver seguimiento territorial</button></section>
 <section class="hoja"><h2>Intervenciones territoriales por eje</h2><div class="barras">
 ${D.ejes.map((e,i)=>`<button class="barra" data-a="explorar-eje" data-eje="${e.n}" title="${esc(e.nombre)}"><span>${e.n}. ${breves[i]}</span><span class="pista"><span class="lleno" style="width:${barras[i]/Math.max(1,...barras)*100}%"></span></span><strong>${barras[i]}</strong></button>`).join('')}</div>
 <button class="btn chico" data-a="seccion" data-k="ejes">Comparar territorios ${icono('seguir')}</button></section></div>
 <p class="nota">Las propuestas y los complementos están incluidos en los aportes. Los cierres y la concertación se cuentan por separado. El volumen de aportes no determina la prioridad de un eje.</p>`;
}
function verListaPN(k,fil){
 UI.seccion=k;UI.camino=[];UI.busquedas??={};
 UI.busquedas[k]={texto:'',eje:'',espacio:'',limite:24,...fil};
 window.scrollTo(0,0);
}
ACC['pn-acuerdo']=d=>verListaPN('apuestas',{estado:d.estado});
ACC['explorar-eje']=d=>verListaPN('aportes',{tipo:'Asambleas territoriales',eje:d.eje,espacio:d.id||''});
function filtrosComision(fil,as,aps){
 const sectores=[...new Set((aps?apuestasPN(as).map(r=>r.p):as.flatMap(a=>a.aportes)).map(p=>p.sector).filter(Boolean))].sort();
 const sel=(k,label,opts)=>`<select id="pn-${k}" class="entrada" aria-label="${label}"><option value="">${label}</option>${opcionesPN(opts,fil[k])}</select>`;
 return `<div class="fila cu-filtros pn-filtros">${sel('sector','Todos los sectores',sectores)}
 ${aps?sel('estado','Toda la concertación',acuerdosPN):sel('tipo','Ambas etapas',['Asambleas territoriales','Encuentros macrorregionales'])+sel('vinculo','Todos los vínculos',['Fuente directa','Sin cita directa','Complemento'])}</div>`;
}
function leerFiltrosComision(f){
 for(const k of ['sector','estado','tipo','vinculo'])f[k]=$('#pn-'+k)?.value||'';
}
function coincideComision({a,x,p,f},fil){
 if(fil.tipo&&territorial(a)!==(fil.tipo==='Asambleas territoriales'))return false;
 if(fil.sector&&(x||p).sector!==fil.sector||fil.estado&&p?.acuerdo!==fil.estado)return false;
 if(!fil.vinculo)return true;
 if(!x)return false;
 if(fil.vinculo==='Complemento')return esComplemento(x);
 return !!f?.apuestas.some(p=>p.ids.includes(x.id))===(fil.vinculo==='Fuente directa');
}
function exportarFiltro(lista,aps){
 const n=lista.filter(r=>aps?r.p:r.x).length;
 const label=aps?'apuestas':'aportes';
 return `<div class="fila pn-filtros"><button class="btn chico" data-a="pn-exportar" ${n?'':'disabled'}>${icono('bajar')} Excel de ${label} filtrados (${n})</button>
 ${aps?atajoNacional():'<small class="nota">Incluye todas las páginas. El conteo de registros distingue las dos etapas.</small>'}</div>`;
}
const medidasPN=['Intervenciones','Propuestas independientes','Complementos','Fuentes directas'];
function panelEjes(cons){
 const as=cons.filter(territorial);
 if(!as.length)return '<section class="hoja">Se necesita un cierre territorial para comparar ejes.</section>';
 const ids=UI.territoriosEje||as.slice(0,2).map(a=>a.id);
 const elegidas=as.filter(a=>ids.includes(a.id));
 const met=UI.medidaPN||0,n=UI.ejePN||1;
 const datos=elegidas.map(a=>{
  const citas=new Set(fichaVigente(a)?.apuestas.flatMap(p=>p.ids)||[]);
  const xs=a.aportes.filter(x=>[true,independiente(x)&&noVacio(x.propuesta),esComplemento(x),citas.has(x.id)][met]);
  return {a,c:D.ejes.map(e=>xs.filter(x=>PREG(x.preg)?.e===e.n).length)};
 });
 const max=Math.max(1,...datos.flatMap(t=>t.c));
 const columnas=datos.map(t=>`<th>${esc(t.a.espacio)}</th>`).join('');
 const suma=xs=>xs.reduce((s,v)=>s+v,0);
 const apuestas=apuestasPN(elegidas).filter(r=>r.p.analisis.includes(String(n)));
 return `<section class="hoja pn-ejes"><div class="linea pn-line"><h2>Comparación territorial</h2>
 <select class="entrada" id="pn-medida" aria-label="Medida del gráfico">${opcionesPN(medidasPN,medidasPN[met])}</select></div>
 <details id="pn-picker" ${UI.pickerPN?'open':''}><summary>Territorios seleccionados · ${datos.length} de ${as.length}</summary>
 <div class="fila"><button class="btn chico" data-a="pn-todos">Incluir todos</button><button class="btn chico" data-a="pn-ninguno">Limpiar</button>
 ${as.map(a=>`<label class="chip"><input type="checkbox" class="pn-ter" value="${esc(a.id)}" ${ids.includes(a.id)?'checked':''}> ${esc(a.espacio)}</label>`).join('')}</div></details>
 ${!datos.length?'<p>Seleccione al menos un territorio.</p>':`<p class="nota">Seleccione un eje para comparar sus apuestas. Los totales corresponden a los territorios elegidos.</p>
 <div class="pn-scroll"><table class="pn-chart"><thead><tr><th>Eje del PND</th>${columnas}<th>Total</th></tr></thead><tbody>
 ${D.ejes.map((e,i)=>`<tr class="${e.n===n?'pn-elegido':''}"><th><button data-a="pn-eje" aria-pressed="${e.n===n}" data-n="${e.n}">${e.n}. ${esc(e.nombre)}</button></th>
 ${datos.map(({c})=>`<td><div><span><i style="width:${100*c[i]/max}%"></i></span>${c[i]}</div></td>`).join('')}<td>${suma(datos.map(t=>t.c[i]))}</td></tr>`).join('')}
 <tr><th>Total</th>${datos.map(t=>`<td>${suma(t.c)}</td>`).join('')}<td>${suma(datos.flatMap(t=>t.c))}</td></tr></tbody></table></div>
 <p class="nota">${met===3?'Cada intervención se cuenta una sola vez por territorio, aunque respalde varias apuestas. Sin ficha vigente no hay citas directas.':'El gráfico separa los territorios. Las metas de las fichas conservan su unidad y su plazo.'}</p>`}</section>
 ${datos.length?`<section class="hoja" id="pn-contraste"><div class="pn-line"><h2>${n}. ${esc(EJE(n).nombre)}</h2>${atajoNacional()}</div>
 <div class="pn-grid">${elegidas.map(a=>`<article><div class="pn-line"><b>${esc(a.espacio)} · ${esc(regionCorta(a))}</b>
 <button class="btn chico" data-a="explorar-eje" data-id="${esc(a.id)}" data-eje="${n}">Ver aportes (${a.aportes.filter(x=>PREG(x.preg)?.e===n).length})</button></div>
 ${apuestas.filter(r=>r.a===a).map(detalleApuestaPN).join('')||`<p>${fichaVigente(a)?'Sin apuestas vinculadas al eje.':'Ficha por entregar.'}</p>`}</article>`).join('')}</div></section>`:''}`;
}
function detalleApuestaPN({a,p,f}){
 return `<div class="pn-apuesta"><span class="rotulo">${esc(codApuesta(a,p.n))} · ${version(a)} · Ficha v${esc(f.numero)}</span>
 <h3>${esc(p.titulo)}</h3><p>${esc(p.solicitud)}</p>${datoLectura('Meta territorial',p.meta)}
 <div class="pn-estado ${p.acuerdo==='Con disenso'?'pn-alert':''}"><b>${esc(p.acuerdo)}</b> · ${esc(p.disenso||p.legitimidad)}</div>
 <details><summary>Fuentes directas (${p.ids.length})</summary>${origenesFT(a,p).map(x=>`<p>${botonFuente(a,x)}</p><blockquote>${esc(x.dicho)}</blockquote>`).join('')}</details>
 <div class="fila">${botonIntegrar(a,f,p)}${botonApuesta(a,f,p)}</div></div>`;
}
ACC['pn-eje']=d=>{UI.ejePN=+d.n;UI.pickerPN=false;pintar();$('#pn-contraste').scrollIntoView();return false};
ACC['pn-todos']=()=>{UI.territoriosEje=vigentes().filter(territorial).map(a=>a.id);UI.pickerPN=true};
ACC['pn-ninguno']=()=>{UI.territoriosEje=[];UI.pickerPN=true};
document.addEventListener('change',({target:t})=>{
 if(t.id==='pn-medida'){UI.medidaPN=t.selectedIndex;pintar()}
 if(t.matches('.pn-ter')){UI.territoriosEje=Array.from(document.querySelectorAll('.pn-ter:checked'),e=>e.value);UI.pickerPN=true;pintar();Array.from(document.querySelectorAll('.pn-ter')).find(el=>el.value===t.value)?.focus({preventScroll:true})}
});

// La selección mantiene la asamblea completa para resolver relaciones fuera del filtro.
const cortePN=iso=>new Date(iso).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'});
ACC['pn-exportar']=()=>{libroComision(coincidenciasLectura());return false};
function libroComision(sel){
 const as=consolidadas(), todas=apuestasPN(as);
 const soloApuestas=sel?.apuestas;
 const codigos=new Set(sel?.lista.filter(r=>r.x).map(r=>claveVozPN(r.a,r.x)));
 const incluir=(a,x)=>!sel||codigos.has(claveVozPN(a,x));
 const seleccionadas=new Set(sel?.lista.filter(r=>r.p).map(r=>registroPN(r.a,r.f,r.p).ref));
 const aps=todas.filter(({a,p,ref})=>!sel||(soloApuestas?seleccionadas.has(ref):a.aportes.some(x=>codigos.has(claveVozPN(a,x))&&p.ids.includes(x.id))));
 const espacios=as.filter(a=>soloApuestas?aps.some(r=>r.a.id===a.id):!sel||a.aportes.some(x=>incluir(a,x)));
 if(!espacios.length)return avisar('No hay resultados para descargar.');
 const detalle=soloApuestas?'Apuestas filtradas':sel?'Aportes filtrados':'Matriz completa';
 const fil=sel?.fil;
 const filtro=fil?[fil.eje&&'Eje '+fil.eje,as.find(a=>a.id===fil.espacio)?.espacio,fil.texto&&'Búsqueda «'+fil.texto+'»',fil.sector,fil.estado,fil.vinculo,fil.tipo].filter(Boolean).join(' · '):'';
 const hoja=(nombre,columnas,anchos)=>({nombre,anchos,encabezado:true,fijar:true,filas:[columnas]});
 const resumen=hoja('Resumen nacional',['Etapa','Espacio','Eje','Intervenciones','Propuestas','Complementos','Solo testimonio','Apuestas del eje','Alcance','Filtros','Corte de la consulta'],[24,25,44,19,19,19,19,20,26,40,27]);
 const control=hoja('Control',['Asamblea o encuentro','Código','Estado','Fecha','Aportes incluidos','Ejes del cierre','Tipos de evidencia reportados','Última actualización','Versión','Recibo','Ficha','Recibo de ficha','Alcance','Filtros','Corte de la consulta','Macrorregión'],[34,18,24,22,18,21,22,25,18,39,18,39,24,40,26,34]);
 const matriz=hoja('Matriz',COLUMNAS,ANCHOS);
 const propuestas=hoja('Apuestas',['Código','Territorio','Ejes','Apuesta','Solicitud','Sector','Responsable','Producto','Resultado','Línea base','Meta territorial','Para el encuentro','Versión de cierre','Recibo','Ficha','Recibo de ficha'],[20,22,18,33,58,28,32,38,38,35,44,44,18,40,18,40]);
 const fuentes=hoja('Fuentes',['Apuesta','Intervención','Territorio','Tratamiento','Testimonio','Versión de cierre','Recibo','Ficha','Recibo de ficha'],[22,22,22,27,56,18,40,18,40]);
 const acuerdos=hoja('Concertación',['Código','Territorio','Apuesta','Estado','Legitimidad','Disenso o precisión','Versión de cierre','Recibo','Ficha','Recibo de ficha'],[21,24,36,23,27,58,18,40,18,40]);
 const alcance=[detalle,filtro||'Sin filtros',cortePN(S.ultimaConsulta)];
 for(const a of espacios){
  const f=fichaVigente(a),v=avance(a),xs=aportesOrdenados(a).filter(x=>incluir(a,x));
  const firma=[version(a),a.recibo,f?'v'+f.numero:territorial(a)?'Pendiente':'No aplica',f?.reciboFicha||''];
  control.filas.push([a.espacio,a.codigo,etiquetaEstado(a),fechaDia(a.datos.fecha),soloApuestas?'Ver Fuentes':xs.length,v.ejesCon,v.ev,cortePN(a.sincronizado||a.actualizado),...firma,...alcance,territorial(a)?regionCorta(a):a.espacio]);
  for(const x of xs)matriz.filas.push(filaMatriz(a,x));
  const grupo=aps.filter(r=>r.a.id===a.id);
  for(const e of D.ejes){
   const voces=xs.filter(x=>PREG(x.preg)?.e===e.n);
   const n=grupo.filter(({p})=>p.analisis.includes(String(e.n))).length;
   if(!voces.length&&!n)continue;
   resumen.filas.push([territorial(a)?'Asamblea':'Encuentro',a.espacio,e.n+'. '+e.nombre,...(soloApuestas?['','','','']:[voces.length,voces.filter(x=>independiente(x)&&noVacio(x.propuesta)).length,voces.filter(esComplemento).length,voces.filter(soloVoz).length]),n,...alcance]);
  }
  for(const {p} of grupo){
   const cod=codApuesta(a,p.n);
   propuestas.filas.push([cod,a.espacio,p.analisis.join(', '),p.titulo,p.solicitud,p.sector,p.lider,p.producto,p.resultado,p.linea,p.meta,p.regional,...firma]);
   acuerdos.filas.push([cod,a.espacio,p.titulo,p.acuerdo,p.legitimidad,p.disenso,...firma]);
   for(const x of origenesFT(a,p))if(soloApuestas||incluir(a,x))fuentes.filas.push([cod,x.cod,a.espacio,tratamientoRegistro(x),x.dicho,...firma]);
  }
 }
 const hojas=[resumen];
 if(!soloApuestas){
  const consulta=consultaMatriz(espacios,incluir);
  consulta.filas[0].push('Etapa','Clasificación local del encuentro','Referencias territoriales · código y recibo');
  consulta.anchos.push(22,26,48);
  const vigentes=new Set(as.filter(territorial).flatMap(a=>a.aportes.map(x=>claveVozPN(a,x))));
  let i=1;
  for(const a of espacios)for(const x of aportesOrdenados(a).filter(x=>incluir(a,x))){
   const fila=consulta.filas[i++];
   if(territorial(a)){fila.push('Asamblea','','');continue}
   const v=origenEncuentro(a,x),refs=v?.refs||[];
   const estado=refs.some(k=>!vigentes.has(k))?'Revisar fuentes':v?.tipo||'Por revisar';
   fila[10]='No aplica';
   fila.push('Encuentro',estado,refs.map(k=>{const [,recibo,cod]=JSON.parse(k);return cod+' · '+recibo}).join('\n'));
  }
  hojas.push(consulta,matriz);
 }
 hojas.push(propuestas,fuentes,acuerdos,control);
 const n=soloApuestas?aps.length:matriz.filas.length-1;
 descargar(detalle+' - '+n+' - '+ahora().slice(0,10)+'.xlsx',libroXlsx(hojas),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
// El destino y las fuentes son independientes. Confirmar toda excepción regional.
function cambiarRegional(t){
 UI.lectura={enc:$('#sel-encuentro').value};
 if(t.id!=='sel-encuentro')UI.lectura.ids=Array.from(document.querySelectorAll('.chk-lectura:checked'),e=>e.value);
 pintar();
 if(t.id==='sel-encuentro')$('#sel-encuentro').focus({preventScroll:true});
 else Array.from(document.querySelectorAll('.chk-lectura')).find(el=>el.value===t.value)?.focus({preventScroll:true});
}
function panelRegional(cons){
 const as=cons.filter(territorial),ms=cons.filter(a=>!territorial(a));
 if(!as.length)return '<section class="hoja">Se necesita al menos un cierre territorial para preparar una lectura.</section>'+clasificarEncuentro(ms,as);
 const regiones=D.espacios.filter(e=>e.t!=='Asamblea territorial').map(e=>e.n);
 const enc=UI.lectura?.enc||regiones[0];
 const ids=UI.lectura?.ids||as.filter(a=>a.region===enc).map(a=>a.id);
 UI.lectura={enc,ids};
 const grupo=as.filter(a=>ids.includes(a.id)),otras=grupo.filter(a=>a.region!==enc);
 return `<section class="hoja pn-region"><h2>Preparar la lectura del encuentro</h2>
 <p>Revise los territorios y las versiones antes de generar la lectura por eje.</p>
 <select class="entrada" id="sel-encuentro" aria-label="Encuentro">${opcionesPN(regiones,enc)}</select>
 <div class="fila pn-filtros">${as.map(a=>`<label class="chip"><input type="checkbox" class="chk-lectura" value="${esc(a.id)}" ${ids.includes(a.id)?'checked':''}> ${esc(a.espacio)} · ${esc(regionCorta(a))}</label>`).join('')}</div>
 <h3>Vista previa · ${cantidadPN(grupo.length,'territorio')} · ${cantidadPN(grupo.reduce((s,a)=>s+a.aportes.length,0),'aporte')} · ${cantidadPN(apuestasPN(grupo).length,'apuesta')}</h3>
 ${otras.length?`<p class="aviso" role="alert">Selección interregional. Revise la procedencia de ${esc(otras.map(a=>a.espacio).join(', '))}. El documento identificará la excepción.</p>`:''}
 ${grupo.map(a=>`<details><summary>${esc(a.espacio)} · ${version(a)} · ${fichaVigente(a)?'Ficha v'+fichaVigente(a).numero:'Sin ficha vigente'}</summary><p class="nota">Recibo de cierre · ${esc(a.recibo)}<br>Recibo de ficha · ${esc(fichaVigente(a)?.reciboFicha||'Pendiente')}</p></details>`).join('')||'<p>No hay territorios seleccionados. Revise la asignación regional.</p>'}
 <div class="fila pn-filtros"><button class="btn principal" data-a="lectura-doc" ${grupo.length?'':'disabled'}>Descargar lectura · DOCX</button><button class="btn" data-a="lectura-imp" ${grupo.length?'':'disabled'}>Imprimir</button></div></section>${clasificarEncuentro(ms,as)}`;
}
function emitirRegional(imprime){
 const {enc,ids}=UI.lectura;
 const as=consolidadas().filter(a=>territorial(a)&&ids.includes(a.id));
 if(!as.length||as.length!==ids.length)return avisar('Revise los cierres elegidos.');
 const fuera=as.filter(a=>a.region!==enc);
 if(fuera.length&&!confirm('Se incluyen territorios de otra región o sin asignación ('+fuera.map(a=>a.espacio).join(', ')+'). ¿Generar una lectura interregional?'))return;
 const titulo=(fuera.length?'Lectura interregional para el ':'Lectura para el ')+enc;
 if(imprime)return imprimir(lecturaHtml(titulo,ids));
 const w=plantillaCuaderno(true);
 let c=w.titulo(titulo,0)+w.nota('Corte de la consulta · '+cortePN(S.ultimaConsulta))+w.sub('Territorios y constancias de origen');
 for(const a of as){
  const f=fichaVigente(a);
  c+=w.datos([['Territorio',a.espacio+' · '+regionCorta(a)+' · '+a.aportes.length+' aportes'],['Cierre',version(a)+' · '+a.recibo],['Ficha',f?'v'+f.numero+' · '+f.reciboFicha:'Sin ficha recibida']]);
 }
 for(const e of D.ejes){
  const voces=as.flatMap(a=>aportesOrdenados(a).filter(x=>PREG(x.preg)?.e===e.n).map(x=>({a,x})));
  const aps=apuestasPN(as).filter(r=>r.p.analisis.includes(String(e.n)));
  if(!voces.length&&!aps.length)continue;
  c+=w.banda('Lectura territorial','Eje '+e.n)+w.titulo(e.nombre,e.n);
  for(const {a,p} of aps)c+=w.sub(a.espacio+' · '+nombreApuesta(a,p))+datosApuestaPN(w,a,p);
  for(const q of PREGS_EJE(e.n)){
   const lista=voces.filter(({x})=>x.preg===q.c);
   if(!lista.length)continue;
   c+=w.pregunta(q.c,q.p)+w.tabla([2200,7800],lista.map(({a,x})=>[a.espacio+' · '+x.cod,[x.dicho,relacionAporte(a,x),x.propuesta,x.complemento].filter(Boolean).join('\n')]));
  }
 }
 descargar(nombreArchivo(titulo+'.docx'),w.empaquetar({codigo:'ENCP'},c,'Lectura regional'));
}
ACC['lectura-doc']=()=>{emitirRegional(false);return false};
ACC['lectura-imp']=()=>{emitirRegional(true);return false};
function datosApuestaPN(w,a,p){
 return w.datos([['Solicitud',p.solicitud],['Meta territorial',p.meta],['Concertación',[p.legitimidad,p.acuerdo,p.disenso].filter(Boolean).join(' · ')],['Fuentes',referenciaFT(a,p)],['Para deliberar',p.regional]]);
}

// Cada decisión de consolidación queda en el equipo y en el ámbito del perfil.
function trabajoPN(){
 const origen=SERVIDOR_FIJO||S.ajustes.servidor||'local';
 const k=JSON.stringify([origen,[...(S.alcance||[])].sort()]);
 S.trabajosComision??={};
 return S.trabajosComision[k]??={borrador:{refs:[]},versiones:[],vinculos:{}};
}
const camposPN=[['titulo','Título de la propuesta'],['solicitud','Solicitud común al PND'],['diferencias','Particularidades territoriales y disensos'],['indicador','Indicador y unidad de medida'],['meta','Meta, plazo y criterio de agregación'],['responsable','Responsable de la revisión']];
function atajoNacional(){
 return `<button class="btn chico" data-a="seccion" data-k="nacional">Consolidación nacional (${trabajoPN().borrador.refs.length}) ${icono('seguir')}</button>`;
}
function botonIntegrar(a,f,p){
 const {ref}=registroPN(a,f,p);
 const si=trabajoPN().borrador.refs.includes(ref);
 return `<button class="btn chico ${si?'principal':''}" data-a="pn-elegir" data-ref="${esc(ref)}" aria-pressed="${si}">${si?'Quitar de la propuesta':'+ Integrar en propuesta'}</button>`;
}

// Las intervenciones de un encuentro se clasifican explícitamente, sin inferir coincidencias por texto.
const claveVozPN=(a,x)=>JSON.stringify([a.codigo,a.recibo,x.cod]);
function origenEncuentro(a,x){
 return trabajoPN().vinculos[claveVozPN(a,x)];
}
function clasificarEncuentro(ms,as){
 if(!ms.length)return '';
 const m=ms.find(a=>a.id===UI.encPN)||ms[0];
 const x=m.aportes.find(v=>v.id===UI.vozPN)||m.aportes[0];
 if(!x)return '';
 const v=origenEncuentro(m,x),refs=v?.refs||[];
 const todas=as.flatMap(a=>a.aportes.map(y=>({a,y,k:claveVozPN(a,y)})));
 const actuales=todas.filter(o=>refs.includes(o.k));
 return `<section class="hoja pn-region"><h2>Origen de las intervenciones del encuentro</h2>
 <p>Esta clasificación se guarda en el equipo de la Comisión. Los encuentros se contabilizan aparte.</p>
 <div class="fila"><select id="pn-enc" class="entrada" aria-label="Encuentro cerrado">${ms.map(a=>`<option value="${esc(a.id)}" ${m===a?'selected':''}>${esc(a.espacio)}</option>`).join('')}</select>
 <select class="entrada" id="pn-voz" aria-label="Intervención del encuentro">${m.aportes.map(y=>`<option value="${esc(y.id)}" ${x===y?'selected':''}>${esc(y.cod)} · ${esc(origenEncuentro(m,y)?.tipo||'Por revisar')}</option>`).join('')}</select></div>
 <blockquote>${esc(x.dicho)}</blockquote>
 ${actuales.length!==refs.length?'<p class="aviso">Cambió una fuente. Vuelva a verificar sus vínculos.</p>':''}
 <label class="campo"><span>Fuentes territoriales · seleccione una o varias para vincular</span><select id="pn-refs" multiple size="6">${todas.map(({a,y,k})=>`<option value="${esc(k)}" ${refs.includes(k)?'selected':''}>${esc(a.espacio+' · '+y.cod+' · '+y.dicho)}</option>`).join('')}</select></label>
 <div class="fila pn-filtros"><button class="btn" data-a="pn-vincular">Vincular a fuentes seleccionadas</button><button class="btn" data-a="pn-vincular" data-nueva="1">Marcar como aporte nuevo</button></div></section>`;
}
document.addEventListener('change',({target:t})=>{
 if(t.id==='pn-enc'||t.id==='pn-voz'){UI.encPN=$('#pn-enc').value;UI.vozPN=t.id==='pn-voz'?t.value:'';pintar()}
});
ACC['pn-vincular']=d=>{
 const m=S.asambleas[$('#pn-enc').value],x=m.aportes.find(y=>y.id===$('#pn-voz').value);
 const refs=d.nueva?[]:Array.from($('#pn-refs').selectedOptions,o=>o.value);
 if(!d.nueva&&!refs.length){avisar('Elija al menos una fuente.');return false}
 if((d.nueva||origenEncuentro(m,x))&&!confirm('¿Confirmar la clasificación y reemplazar los vínculos anteriores de '+x.cod+'?'))return false;
 trabajoPN().vinculos[claveVozPN(m,x)]={tipo:d.nueva?'Nuevo':'Retomado',refs};guardar();
};
