/* Análisis complementario. Se guarda fuera de la relatoría y de sus versiones cerradas. */
const FT = {paso:0,eje:1,apuesta:0,territorio:'',panel:'ejes'};
const instituciones=['Ministerio del Interior','Educación','Tierras','Salud','ICBF','Víctimas','Desarrollo rural','Cultura','Vivienda y servicios públicos','Otra'];
const financiaciones=['Presupuesto General de la Nación','Sistema General de Regalías','Sistema General de Participaciones','Gobernaciones y alcaldías','OCAD Paz','Obras por Impuestos','Cooperación internacional','Fondos y convocatorias para comunidades negras, afrocolombianas, raizales y palenqueras','Proyecto nacional con código BPIN','Trazador presupuestal étnico','Otra fuente'];
const propios=['Planes de etnodesarrollo','Planes de desarrollo propio','Planes de manejo ambiental y territorial','Agendas políticas y reivindicativas propias','Proyectos etnoeducativos comunitarios','Censos y registros comunitarios','Planes y estrategias propias de cuidado','Planes de salvaguardia cultural','Otro instrumento'];
const derechosFT=['Territorio y territorialidad ancestral','Autonomía y gobierno propio','Identidad cultural','Igualdad y no discriminación racial','Consulta previa y participación efectiva','Educación propia y etnoeducación','Salud integral e intercultural','Alimentación y soberanía alimentaria','Trabajo digno y autonomía económica','Vivienda digna y servicios públicos','Paz, seguridad y reparación integral','Ambiente sano','Información y reconocimiento estadístico','Derechos lingüísticos','Otros derechos colectivos o individuales'];
const dimensiones=[
 ['contexto','Contexto del territorio','Historia, población, economía, cultura y ambiente. Distinga los hechos de las hipótesis.'],
 ['activos','Capacidades y activos comunitarios','¿Qué sostiene la comunidad y qué apoyo necesita del Gobierno?'],
 ['oferta','Presencia institucional y acuerdos previos','Describa el alcance de la oferta y los resultados que pudo comprobar.'],
 ['compromisos','Compromisos e instrumentos propios','Identifique acuerdos, avances, responsables y asuntos por verificar.']
];
const lecturaFT=[
 ['estado','Cobertura del eje',['Analizado','No abordado','Sin información suficiente']],
 ['problema','Problemática y factor estructural','¿Qué sucede y qué podría explicarlo? Señale las hipótesis por contrastar.'],
 ['demanda','Demanda y particularidad diferencial','¿Qué priorizó la comunidad? Considere territorio, derechos, género y generación.'],
 ['fuente','Referencia adicional','R · apartado o página, M · fila, O · momento y mesa, D · título, año y página.']
];
const transversalFT=[
 ['derechos','Derechos relacionados',derechosFT,'multi'],
 ['brechas','¿Cómo se están vulnerando los derechos?','Describa las brechas y retos estructurales con su evidencia.'],
 ['demandaPropia','Demandas propias que deben conservarse','Registre propuestas minoritarias y disensos. La frecuencia no determina la prioridad.'],
 ['bases','¿Qué dicen las Bases del PND?','Indique eje, apartado y página. Señale lo que requiere contraste.'],
 ['soporte','Sustento de la demanda','Política, norma, instrumento propio o acuerdo. Precise la fuente.'],
 ['origen','Referencias de la lectura transversal','Códigos, apartados, observaciones o documentos.'],
 ['voces','¿Qué voces o asuntos quedaron insuficientemente representados?','Describa vacíos sin inferir identidades ni ausencia de necesidades.'],
 ['recuperar','¿Cómo recuperarlos en el encuentro macrorregional?','Acciones, interlocución y formas de participación accesibles.']
];
const tituloApuestaFT=['titulo','Título breve para el encuentro (opcional)','Nombre la medida que se propone. Aparecerá en el cuadro comparativo del Word.'];
const propuestaFT=[
 ['hallazgo','Hallazgo y razón para priorizar','Sintetice lo que debe transformarse. Distinga hechos, demandas e interpretación.'],
 ['solicitud','Solicitud concreta al Gobierno','Verbo de acción, medida, población, territorio y resultado esperado.'],
 ['ubicacion','Ubicación en el PND','Eje, tema, estrategia y página o referencia por verificar.'],
 ['mecanismo','Mecanismo',['Nueva inclusión','Modificación','Por concertar']],
 ['destinos','Destino propuesto',['Bases del PND','Disposición del proyecto de ley','Plan Plurianual de Inversiones','Seguimiento en el Plan Indicativo','Por concertar'],'multi'],
 ['producto','Indicador de producto','Nombre y unidad de lo que se entregará.'],
 ['resultado','Indicador de resultado','Cambio esperado, población y plazo. Si es un porcentaje, defina qué se cuenta y sobre qué total.'],
 ['linea','Línea base, año y fuente','Indique la referencia de cada indicador o qué falta por establecer.'],
 ['desagregacion','Desagregación territorial y étnica','Indique el nivel de detalle posible sin identificar personas.'],
 ['meta','Meta cuatrienal y plazo 2026–2030','Una cantidad, unidad y plazo por producto. Si falta sustento, indique «Por concertar».'],
 ['anual','Programación anual preliminar','Distribución por año o dato por concertar.'],
 ['sector','Sector propuesto',[...D.sectores,'Intersectorial','Por concertar']],
 ['lider','Entidad líder propuesta','Entidad que asumiría el compromiso.'],
 ['aliados','Corresponsables y articulación','Entidades, organizaciones y formas de coordinación.'],
 ['comisiones','Comisiones del ENCP',[...D.comisiones,'Por confirmar'],'multi'],
 ['costo','Costo estimado','Monto, unidad y referencia de cálculo o «Por costear».'],
 ['fondos','Financiación propuesta',financiaciones.concat('Por concertar'),'multi'],
 ['garantia','Garantías de implementación y cumplimiento','Por ejemplo, acordar responsables, fechas e informes públicos de ejecución.'],
 ['alcance','Alcance',['Territorial','Macrorregional','Nacional']],
 ['legitimidad','Origen de la apuesta',['Propuesta comunitaria','Recomendación técnica','Por confirmar']],
 ['acuerdo','Estado de concertación',['Pendiente','Validada','Con disenso']],
 ['disenso','Disenso o condición de concertación','Conserve posiciones distintas y condiciones para llegar a un acuerdo.'],
 ['regional','Deliberación macrorregional','Posible convergencia, territorios por consultar y recomendación para el encuentro.'],
 ['seguimiento','Puente al Plan Indicativo','Qué verificar, con qué fuente, con qué frecuencia y quién hará seguimiento.']
];
const territoriosFT=()=>D.espacios.filter(e=>e.t==='Asamblea territorial');
const aptaFT=a=>a && (a.tipo==='Asamblea territorial'||a.ensayo);
const claveFT=a=>a.ensayo?'ensayo-'+a.id:'territorio-'+a.codigo;
const codAnalisis=(a,n)=>limpio(a.codigo)+'-E'+n;
const codApuesta=(a,n)=>limpio(a.codigo)+'-P'+String(n).padStart(3,'0');
const frescaFT=()=>({campos:{},ejes:D.ejes.map(()=>({})),apuestas:[{n:1}],contador:1,base:'',autor:'',actualizada:''});
const noVacio=v=>Array.isArray(v)?v.length>0:!!String(v??'').trim();
const fOficial=a=>(S.fichasRecibidas||[]).filter(x=>x.asamblea===a.id).sort((x,y)=>y.numero-x.numero)[0];
function reiniciarFT(){Object.assign(FT,{oficial:false,paso:0,eje:1,apuesta:0,territorio:'',panel:'ejes'})}
function jornadaFT(){
 const a=A();
 if(!FT.territorio&&aptaFT(a))return a;
 const ref=FT.territorio||S.ultimoTerritorioFT;
 const local=Object.values(S.asambleas).find(x=>aptaFT(x)&&claveFT(x)===ref);
 if(local)return local;
 const e=territoriosFT().find(x=>'territorio-'+x.c===ref);
 return e?{codigo:e.c,espacio:e.n,datos:{},aportes:[],tipo:e.t}:null;
}
function fichaDe(a){
 const versionCentral=fOficial(a);
 if(S.rol===COM||FT.oficial&&UI.vista==='ficha'&&a.id===A()?.id&&fichaVigente(a))return versionCentral?.ficha;
 return S.fichas?.[claveFT(a)]||versionCentral?.ficha||frescaFT();
}
function protegidaFT(a,f){
 return S.rol!==EXP || !!f.evento || !!f.pendiente;
}
function guardarFT(a,f){
 f.actualizada=ahora();
 if(S.usuario.trim()&&!a.ensayo)f.autor=S.usuario.trim();
 S.ultimoTerritorioFT=claveFT(a);
 (S.fichas||={})[claveFT(a)]=f;guardar();
}
function enlaceFT(a,rev=false){
 if(!aptaFT(a)||S.rol!==EXP&&!(S.rol===COM&&fOficial(a)))return '';
 return `<button class="btn" data-a="f-abrir" data-modo="${rev?'eje':'inicio'}">${icono('ficha')}Ficha técnica</button>`;
}
function origenesFT(a,b){
 const vinculados=b.ids||[];
 return aportesOrdenados(a).filter(x=>vinculados.includes(x.id));
}
function refFT(a,x){return x.cod+' · '+x.preg+' · '+x.momento}
function versionFT(a){
 if(a.ensayo)return 'Ensayo local de '+a.aportes.length+' aportes';
 return a.recibo?'F'+a.f+' · '+a.recibo:a.id?(version(a)||'Registro local')+' · '+a.id:'Pendiente de recibir la jornada';
}
function datosFT(a,f){
 const d=a.datos;
 return [
  ['Asamblea',a.codigo+' · '+a.espacio],['Macrorregión',a.region],['Municipio sede',d.municipio],
  ['Cierre de la jornada',[fechaDia(d.fecha),d.horaFin].filter(Boolean).join(' · ')],
  ['Experto asesor',f.autor||d.experto||S.usuario],['Delegado del ENCP',d.delegado],
  ['Asistentes',d.asistentes],['Actores y organizaciones',organizacionesJornada(d)],['Relatoría y matriz',versionFT(a)],
  ['Entrega de la ficha',a.ensayo?'Ensayo sin envío al servidor':f.entrega?new Date(f.entrega).toLocaleString('es-CO',{timeZone:'America/Bogota'}):'Sin entrega confirmada']
 ];
}
function plazoFT(a){
 const d=a.datos;
 if(!d.fecha||!d.horaFin)return 'Referencia de entrega · 48 horas desde el cierre de la jornada';
 const fin=Date.parse(d.fecha+'T'+d.horaFin+'-05:00');
 if(!Number.isFinite(fin))return '';
 return 'Entrega sugerida · '+new Date(fin+48*3600000).toLocaleString('es-CO',{timeZone:'America/Bogota',dateStyle:'medium',timeStyle:'short'})+' (Colombia)';
}
function identificacionFT(a,f){
 const datos=f.identificacion||datosFT(a,f);
 return datos.map(([k,v])=>[k,k==='Entrega de la ficha'&&f.entrega?new Date(f.entrega).toLocaleString('es-CO',{timeZone:'America/Bogota'}):v]);
}
function contextoFT(a,f){
 return `<details class="ft-id"><summary>Datos de la asamblea <span>${esc(a.datos.municipio||'Se completarán al recibir el registro')} · ${a.aportes.length} aportes</span></summary>
 <dl>${identificacionFT(a,f).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v||'Por completar')}</dd></div>`).join('')}</dl></details>`;
}
function grupoFT(f,g){return g==='e'?f.ejes[FT.eje-1]:g==='p'?f.apuestas[FT.apuesta]:f.campos}
function controlFT(o,c,g='c'){
 const [k,t,val,modo]=c, v=rotuloFicha(k,o[k]), att=`data-ft="${k}" data-g="${g}"`;
 if(k==='linea'||k==='ubicacion')return '';
 if(modo==='multi')return `<details class="ft-multi"><summary>${t} <span class="cantidad">${v?.length||0}</span></summary>
 <div class="ft-checks">${val.map(op=>`<label><input type="checkbox" ${att} value="${esc(op)}" ${v?.includes(op)?'checked':''}>${esc(rotuloFicha(k,op))}</label>`).join('')}</div>
 </details><div class="ft-seleccion" data-lista="${k}">${esc(valorFicha(k,v)?.join(' · ')||'')}</div>`;
 if(Array.isArray(val))return `<label class="campo"><span>${t}</span><select ${att}><option value="">Seleccionar</option>${val.map(x=>`<option ${v===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
 const largo=k==='titulo'?95:g==='e'?1000:4000;
 return `<label class="campo"><span>${t}</span>${k==="garantia"?`<small>${guiaGarantias}</small>`:""}<textarea ${att} rows="${g==='e'?4:2}" maxlength="${largo}" placeholder="${esc(val)}">${esc(v||'')}</textarea>
 ${g==='e'?`<small>${(v||'').length} / 1000</small>`:''}</label>`;
}
function listaFT(o,campos,g='c'){return campos.map(c=>controlFT(o,c,g)).join('')}
function antesFT(a,f){
 const o=f.campos;
 return `<section class="hoja ft-seccion"><h2>Radiografía territorial</h2>
 <p class="nota">Contraste la literatura con el diálogo territorial. Identifique la fuente, la fecha y lo que falta comprobar. Evite nombres de participantes o ubicaciones sensibles.</p>
 ${controlFT(o,['representados','Municipios y comunidades representados','Registre la cobertura conocida. No deduzca identidades ni representación.'])}
 ${dimensiones.slice(0,3).map(([k,t,ph],i)=>`<div class="ft-dimension"><div class="ft-par">
 ${controlFT(o,[k,t,ph])}${controlFT(o,[k+'Fuente','Fuente y fecha','Documento, año y página o conversación, rol y fecha.'])}</div>
 ${i===2?listaFT(o,[['sectores','Sectores con presencia institucional',instituciones,'multi'],['financia','Fuentes y mecanismos identificados',financiaciones.filter(v=>!['Proyecto nacional con código BPIN','Trazador presupuestal étnico'].includes(v)),'multi']]):''}
 </div>`).join('')}${camposInstrumentos(o)}</section>`;
}
function ejeListo(o){
 return ['No abordado','Sin información suficiente'].includes(o.estado)||!!(noVacio(o.estado)&&noVacio(o.problema)&&noVacio(o.demanda)&&(noVacio(o.fuente)||o.ids?.length));
}
function fuentesFT(a,o,g){
 const porEje=g==='e', lista=aportesOrdenados(a).filter(x=>!porEje||PREG(x.preg).e===FT.eje);
 const ids=new Set(o.ids||[]);
 lista.sort((x,y)=>Number(ids.has(y.id))-Number(ids.has(x.id)));
 if(!lista.length)return '<p class="nota">Todavía no hay aportes en este eje. Puede anotar una observación o fuente documental.</p>';
 return `<div class="ft-fuentes"><div class="fila"><h3>${porEje?'Relatoría y matriz':'Intervenciones de origen'}</h3><span class="cantidad" data-ft-total>${o.ids?.length||0} vinculados</span></div>
 <p class="nota">Marque los códigos que sustentan el análisis. Abra cada intervención para ver sus detalles.</p>
 ${porEje?'':`<div id="ft-otras">${candidatasHTML(a,o)}</div>`}
 <input class="entrada" id="ft-buscar" placeholder="Buscar código, tema o testimonio" aria-label="Buscar aportes de origen">
 <div class="ft-scroll">${lista.map(x=>`<div class="ft-cita" data-indice="${esc(normalizar([x.preg,x.cod,x.dicho,PREG(x.preg).t,x.propuesta].join(' ')))}">
 <label><input type="checkbox" data-ft="ids" data-g="${g}" value="${esc(x.id)}" ${o.ids?.includes(x.id)?'checked':''}><b>${esc(x.cod)}</b> <small>${esc(x.momento)}</small></label>
 <details><summary>${esc(x.dicho)}</summary>
 ${[['Pregunta',PREG(x.preg).p],['Posición distinta',x.distintas],['Datos',x.datos],['Instrumento',x.instrumento],['Análisis técnico',x.propuesta],['Vínculos',relacionAporte(a,x)],['Indicador',x.indicador],['Meta',x.meta]].filter(([,v])=>v).map(([k,v])=>`<p><b>${k}</b> · ${esc(v)}</p>`).join('')}
 </details></div>`).join('')}</div><p id="ft-vacio" hidden>Sin coincidencias.</p></div>`;
}
function duranteFT(a,f){
 const o=f.ejes[FT.eje-1],e=EJE(FT.eje);
 return `<section class="hoja ft-seccion">
 <div class="ft-sub"><button data-a="f-panel" data-vista="ejes" aria-pressed="${FT.panel==='ejes'}">Siete ejes</button><button data-a="f-panel" data-vista="transversal" aria-pressed="${FT.panel!=='ejes'}">Brechas, derechos y voces</button></div>
 ${FT.panel==='ejes'?`<div class="ft-ejes">${D.ejes.map(x=>`<button data-a="f-eje" data-n="${x.n}" data-eje="${x.n}" aria-pressed="${x.n===FT.eje}" title="${esc(x.nombre)}">Eje ${x.n}<span>${ejeListo(f.ejes[x.n-1])?'✓':a.aportes.filter(y=>PREG(y.preg).e===x.n).length}</span></button>`).join('')}</div>
 <div class="ft-cruce"><div class="ft-columna"><h2>${esc(e.nombre)}</h2>
 <p class="nota">${codAnalisis(a,e.n)} · Diferencie lo expresado por la comunidad de su interpretación. Máximo 1000 caracteres por respuesta.</p>
 ${listaFT(o,lecturaFT,'e')}
 <div class="fila"><button class="btn" data-a="f-eje" data-n="${e.n+1}">${e.n===7?'Continuar con brechas, derechos y voces':'Siguiente eje'} ${icono('seguir')}</button></div>
 </div>${fuentesFT(a,o,'e')}</div>`:lecturaDerechos(f.campos)}</section>`;
}

function referenciaFT(a,p){
 const cods=origenesFT(a,p).map(x=>x.cod);
 const ejes=(p.analisis||[]).map(n=>codAnalisis(a,n));
 return [...ejes,...cods].join(' · ');
}

/* La coincidencia por pregunta es una pista de lectura, nunca una agrupación. */
function candidatasFT(a,p){
 const elegidas=origenesFT(a,p),preguntas=new Set(elegidas.map(x=>x.preg));
 return aportesOrdenados(a).filter(x=>preguntas.has(x.preg)&&!p.ids.includes(x.id)&&independiente(x)&&noVacio(x.propuesta));
}
function desgloseFT(a,p){
 const xs=origenesFT(a,p);
 if(!xs.length)return '<p class="nota">Vincule una intervención para contrastar su meta.</p>';
 return xs.map(x=>{
  const medida=p.medidas?.find(m=>m.id===x.id);
  return `<div class="ft-medida"><b>${esc(x.cod)}</b> · ${esc(x.momento)}
   <p>${esc(x.meta?[x.meta,x.origenMeta].filter(Boolean).join(' · '):x.datos||x.complemento||x.dicho)}</p>
   <label class="campo"><span>Qué sustenta esta voz en la apuesta (opcional)</span>
   <textarea rows="2" maxlength="220" data-medida="${esc(x.id)}" placeholder="Producto, cantidad, unidad y plazo. Distinga una propuesta técnica de un acuerdo.">${esc(medida?.texto||'')}</textarea></label></div>`;
 }).join('');
}
function medidasSinVoz(a,p){
 const perdidas=(p.medidas||[]).filter(m=>!p.ids?.includes(m.id));
 if(!perdidas.length)return '';
 return `<div class="aviso"><b>Medidas con una fuente retirada</b>
 <p>Vuelva a vincular la intervención o retire el detalle después de contrastarlo con la meta.</p>
 ${perdidas.map(m=>`<p>${esc(textoFuente(a,[m.id]))} · ${esc(m.texto)}
 <button class="btn chico" type="button" data-descartar-medida="${esc(m.id)}">Retirar detalle</button></p>`).join('')}</div>`;
}
function candidatasHTML(a,p){
 const otras=candidatasFT(a,p);
 if(!otras.length)return '';
 return `<div class="ft-otras"><b>Otras propuestas de la misma pregunta</b>
 <p class="nota">Si usó una de estas medidas, vincule su código. Ambas propuestas conservarán su identidad en la matriz.</p>
 ${otras.map(x=>`<div><strong>${esc(x.cod)} · ${esc(x.momento)}</strong><p>${esc(x.dicho)}</p>
 <small>${esc([x.meta,x.origenMeta].filter(Boolean).join(' · '))}</small>
 <button class="btn chico" type="button" data-vincular="${esc(x.id)}">Vincular ${esc(x.cod)}</button></div>`).join('')}</div>`;
}
document.addEventListener('click',e=>{
 const retirar=e.target.closest('[data-descartar-medida]');
 if(retirar){
  const a=jornadaFT(),f=fichaDe(a),p=f.apuestas[FT.apuesta],id=retirar.dataset.descartarMedida;
  if(protegidaFT(a,f)||p.ids?.includes(id)||!confirm('¿Retirar este detalle de la ficha? La voz original se conservará.'))return;
  p.medidas=p.medidas.filter(m=>m.id!==id);guardarFT(a,f);pintar();return;
 }
 const boton=e.target.closest('[data-vincular]');
 if(!boton)return;
 const el=Array.from(document.querySelectorAll('[data-ft="ids"][data-g="p"]')).find(v=>v.value===boton.dataset.vincular);
 if(el&&!el.checked&&!el.disabled){
  el.click();
  if(el.checked)avisar('Fuente vinculada. Compruebe su contribución en Indicadores, metas y plazo.');
 }
});
document.addEventListener('input',e=>{
 const id=e.target.dataset.medida;
 if(!id)return;
 const a=jornadaFT(),f=fichaDe(a),p=f.apuestas[FT.apuesta];
 if(protegidaFT(a,f)||!p.ids?.includes(id))return;
 p.medidas=(p.medidas||[]).filter(m=>m.id!==id);
 if(noVacio(e.target.value))p.medidas.push({id,texto:e.target.value});
 if(p.origen)p.editados=[...new Set([...(p.editados||[]),'medidas'])];
 guardarFT(a,f);
});
function medidasDocumento(a,p){
 const origenes=origenesFT(a,p);
 return origenes.flatMap(x=>{
  const m=p.medidas?.find(v=>v.id===x.id);
  if(m)return [[x.cod,'Ficha · '+m.texto]];
  if(x.meta&&x.meta!==concertar)return [[x.cod,['Matriz',x.meta,x.origenMeta].filter(Boolean).join(' · ')]];
  if(esComplemento(x))return [[x.cod,'Voz · '+(x.datos||x.complemento)]];
  return [];
 });
}
function despuesFT(a,f){
 const o=f.apuestas[FT.apuesta];
 const breve=!!o.origen&&!D.reglas.metaEnTerritorio;
 const bloque=(inicio,fin)=>listaFT(o,propuestaFT.slice(inicio,fin).filter(([k])=>!breve||D.reglas.camposNucleoFicha.includes(k)||['legitimidad','acuerdo','fondos','garantia','comisiones'].includes(k)),'p');
 const opciones=D.ejes.map(e=>String(e.n));
 return `<section class="hoja ft-seccion">
 <div class="fila"><h2>Hallazgos y apuestas estratégicas</h2><button class="btn" data-a="f-agregar">+ Nueva apuesta</button></div>
 <div class="ft-ejes">${f.apuestas.map((p,i)=>`<button data-a="f-apuesta" data-i="${i}" aria-pressed="${i===FT.apuesta}">${esc(nombreApuesta(a,p))}</button>`).join('')}</div>
 ${alertaFuente(o)}<div id="ft-sin-voz">${medidasSinVoz(a,o)}</div>
 ${o.revisarFuentes?.length?`<button class="btn chico" data-a="f-fuentes">${usarRuta(a)?'Contrastar y confirmar en el eje':'Confirmar fuentes y texto revisados'}</button>`:''}
 ${o.origen?`<p class="aviso">Prioridad del eje · ${o.editados?.length?'Esta apuesta conserva sus cambios manuales.':'Revise el borrador y confirme quién formuló la solicitud.'}</p>`:''}
 <div class="ft-cruce"><div class="ft-columna"><h3>Origen y formulación</h3>
 <p class="nota">Vincule uno o varios ejes y las intervenciones que convergen. Para priorizar, valore la urgencia, los derechos en juego y la prioridad expresada por la comunidad.</p>
 <div class="ft-ejes">${opciones.map(n=>`<label><input type="checkbox" data-ft="analisis" data-g="p" value="${n}" ${o.analisis?.includes(n)?'checked':''}>Eje ${n}</label>`).join('')}</div>
 <div id="ft-lecturas">${lecturasFT(f,o)}</div>
 <p class="nota" id="ft-referencias">${esc(referenciaFT(a,o))}</p>
 <button class="btn chico" data-a="f-traer">Tomar datos del primer aporte vinculado</button>
 <small>Solo se completan campos vacíos con la propuesta, estrategia, sector, comisión, indicador y meta. Compruebe su pertinencia.</small>
 ${controlFT(o,tituloApuestaFT,'p')}${bloque(0,2)}</div>${fuentesFT(a,o,'p')}</div>
 <details class="ft-bloque"><summary>Ubicación y mecanismo en el PND</summary>${ubicacionFicha(o)}${controlFT(o,['referenciaPND','Referencia adicional (opcional)','Apartado, página o ubicación por verificar.'],'p')}${bloque(2,5)}</details>
 <details class="ft-bloque"><summary>Indicadores, metas y plazo</summary>
 <p class="nota">Contraste cada producto con su fuente. Si la meta reúne varias medidas, precise qué aporta cada código. Las nuevas metas se registran solo en la ficha.</p>
 <div id="ft-medidas" class="ft-par">${desgloseFT(a,o)}</div>
 <div class="ft-par">${listaFT(o,propuestaFT.slice(5,11),'p')}</div>
 <p class="nota">Para porcentajes, indique numerador, denominador y fecha de corte. Si el denominador es cero, registre «No aplica».</p></details>
 <details class="ft-bloque"><summary>Responsables, financiación y garantía</summary>${bloque(11,18)}</details>
 <details class="ft-bloque"><summary>Alcance y legitimidad</summary>${bloque(18,22)}</details>
 ${breve?`<details class="ft-bloque"><summary>Para la sistematización (opcional)</summary>${listaFT(o,propuestaFT.filter(([k],i)=>(i<5||i>=11)&&!D.reglas.camposNucleoFicha.includes(k)&&!['acuerdo','legitimidad','fondos','garantia','comisiones'].includes(k)),'p')}</details>`:`<details open class="ft-bloque"><summary>Proyección macrorregional y Plan Indicativo</summary>${bloque(22)}</details>`}
 ${f.apuestas.length>1?'<button class="btn chico peligro" data-a="f-quitar">Retirar esta apuesta</button>':''}</section>`;
}
function lecturasFT(f,o){
 return (o.analisis||[]).map(n=>`<p class="nota"><b>Eje ${n}</b> · ${esc(f.ejes[n-1]?.demanda||f.ejes[n-1]?.estado||'Lectura pendiente')}</p>`).join('');
}
function revisarFT(a,f){
 const errores=expedienteFicha(a,f).errores,o=f.campos,previa=fOficial(a);
 if(previa&&!f.evento&&previa.ficha.reciboFicha!==f.base)errores.push('Otro equipo entregó una versión. Compare su borrador con la ficha recibida antes de continuar.');
 if(dimensionesListas(o)!==4||!noVacio(o.representados)||!o.pendientes)
  errores.push('Revise la cobertura territorial, las fuentes, los instrumentos propios y los compromisos nacionales.');
 const faltan=f.ejes.flatMap((e,i)=>ejeListo(e)?[]:[i+1]);
 if(faltan.length)errores.push('Lectura pendiente en los ejes '+faltan.join(', ')+'.');
 const breve=D.reglas?.metaEnTerritorio===false&&f.apuestas.some(p=>p.origen);
 if(!breve&&transversalFT.some(([k])=>!noVacio(o[k])))errores.push('Complete derechos, demandas, referencias y participación.');
 const origenes=new Set();
 for(const p of f.apuestas){
  const faltantes=propuestaFT.filter(([k])=>k!=='linea'&&(!breve||!p.origen||D.reglas.camposNucleoFicha.includes(k))&&!noVacio(p[k])&&(k!=='disenso'||p.acuerdo==='Con disenso')).map(c=>c[1]);
  if(!p.analisis?.length)faltantes.unshift('Ejes de origen');
  if(a.aportes.length&&!p.ids?.length)faltantes.unshift('Intervenciones de origen');

  if(p.origen){
   const x=a.aportes.find(v=>v.id===p.origen);
   if(!x||!independiente(x)||sinDestino(x)||origenes.has(p.origen)
       ||!p.analisis?.includes(String(PREG(x.preg).e))
       ||[x,...hijosAporte(a,x)].some(y=>!p.ids?.includes(y.id)))
    faltantes.push('Revise la propuesta y sus intervenciones vinculadas');
   origenes.add(p.origen);
   if(p.comisiones?.length>1&&p.comisiones.includes('Por confirmar'))faltantes.push('Confirme la comisión');
   if(p.destinos?.length>1&&p.destinos.includes(concertar))faltantes.push('Confirme el destino');
  }
  if(faltantes.length)errores.push(codApuesta(a,p.n)+' · '+faltantes.join(', ')+'.');
 }
 if([...f.ejes,...f.apuestas].some(o=>o.ids?.some(id=>!a.aportes.some(x=>x.id===id))))errores.push('Revise las intervenciones que ya no figuran en el registro.');
 return errores;
}
function avancesFT(a,f){
 const n=f.ejes.filter(ejeListo).length;
 const d=dimensionesListas(f.campos);
 return [d+' de 4 bloques',n+' de 7 ejes',f.apuestas.filter(p=>noVacio(p.solicitud)).length+' de '+f.apuestas.length+' formuladas'];
}
function prepararFT(a,f){
 const errores=revisarFT(a,f), previa=fOficial(a);
 if(f.pendiente)return `<div class="aviso">Ficha en espera de confirmación. <button class="btn" data-a="f-enviar">Reintentar envío</button> <button class="btn" data-a="f-pausar">Retirar de la cola</button></div>`;
 if(f.evento)return `<div class="aviso ok">Ficha ${f.numero} recibida · ${esc(f.entrega)} · ${esc(f.reciboFicha)}${S.rol===EXP?' <button class="btn" data-a="f-editar">Preparar nueva versión</button>':''}</div>`;
 return `<section class="hoja ft-seccion"><h2>Comprobación de la ficha</h2>
 <p class="nota">Puede descargar borradores parciales tras comprobar sus fuentes. La ficha es complementaria y su estado no impide cerrar la asamblea.</p>
 <div id="ft-errores">${avisosFT(errores)}</div>
 ${previa?`<p>Última ficha recibida · v${previa.numero} <button class="btn chico" data-a="f-oficial">Descargar versión recibida</button>
 ${previa.ficha.reciboFicha!==f.base?'<button class="btn chico" data-a="f-comparada">Ya comparé las versiones</button>':''}</p>`:''}
 ${a.ensayo?'<p class="aviso">Ensayo local. La ficha queda fuera de los envíos.</p>':
 finalReal(a)?`<button data-a="f-enviar" class="btn principal" ${errores.length?'disabled':''}>Enviar ficha a la Comisión</button>`:'<p class="nota">Para entregar al servidor, primero confirme el cierre de la asamblea.</p>'}
 </section>`;
}
function avisosFT(lista){
 return lista.length?`<ul class="lista-check">${lista.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<p class="aviso ok">Los campos de seguimiento están completos. Compruebe el contenido y sus referencias.</p>';
}
function opcionesFT(a){
 const enEquipo=Object.values(S.asambleas).filter(aptaFT);
 const ensayos=enEquipo.filter(x=>x.ensayo);
 return `<select id="ft-territorio" class="entrada" aria-label="Territorio de la ficha"><option disabled value="" ${a?'':'selected'}>Seleccione una asamblea</option>
 ${[...ensayos,...territoriosFT().map(e=>({codigo:e.c,espacio:e.n}))].map(x=>`<option value="${esc(claveFT(x))}" ${a&&claveFT(x)===claveFT(a)?'selected':''}>${esc(x.espacio)}${S.fichas?.[claveFT(x)]?' · En trabajo':''}</option>`).join('')}</select>`;
}
function vistaFT(){
 if(S.rol!==EXP&&S.rol!==COM)return vInicio();
 const a=jornadaFT();
 const cab=`<div class="titulo-vista ft-cab"><div><h1>Ficha técnica</h1><p>Análisis estratégico territorial con enfoque étnico-racial</p></div>${S.rol===EXP?opcionesFT(a):''}</div>`;
 if(!a)return cab+'<section class="hoja"><h2>Antes de la asamblea</h2><p>Elija un territorio para iniciar la radiografía. Se asociará al registro del técnico cuando lo reciba.</p></section>';
 const f=fichaDe(a);
 if(!f)return cab+'<div class="hoja">No hay ficha recibida para esta jornada.</div>';
 if(!f.apuestas[FT.apuesta])FT.apuesta=0;
 const bloqueada=protegidaFT(a,f);
 if(f.evento&&!finalReal(a)&&a.fase==='final')return cab+'<section class="hoja"><h2>Ficha restaurada · recibo por verificar</h2><p>La copia está guardada en este equipo. Conecte el perfil del asesor para comprobar el cierre y la ficha antes de usarlos como versión recibida.</p><button class="btn" data-a="solo-recibir">Consultar servidor</button></section>';
 if(PERFIL&&f.evento&&f.reciboFicha&&f.cierre===a.recibo)return cab+lecturaRecibida(a,f);
 
 const cabFicha=`<div class="ft-identidad"><div><strong>${esc(a.espacio)} · ${f.evento?'Recibida':a.ensayo?'Ensayo':'Borrador local'}</strong><p>${esc(plazoFT(a))}</p></div>
 <div class="fila">${a.id===A()?.id&&puedeRevisar(a)?'<button class="btn" data-a="ir" data-v="revisar">Volver a la revisión</button>':''}<button class="btn" data-a="f-word">${icono('bajar')}Ficha completa · Word</button><button class="btn" data-a="f-imprimir">Imprimir</button></div></div>`;
 return cab+`<div class="ft">${cabFicha}
 ${f.cierre&&f.cierre!==a.recibo?`<div class="aviso">Esta ficha corresponde a un cierre anterior. Compare las fuentes con el nuevo cierre.
 ${S.rol===EXP&&finalReal(a)&&!f.pendiente?'<button class="btn chico" data-a="f-actualizar-cierre">Preparar borrador para este cierre</button>':''}</div>`:''}
 <div id="ft-integridad" role="status">${estadoIntegridad(a,f)}</div>
 ${contextoFT(a,f)}
 <div class="ft-pasos">${[['Antes','Radiografía territorial'],['Durante','Lectura de la asamblea'],['Después','Apuestas estratégicas']].map(([t,st],i)=>`<button data-a="f-paso" data-i="${i}" ${FT.paso===i?'aria-current="step"':''}><b>${i+1}</b><span><strong>${t}</strong>${st}<small data-avance="${i}">${avancesFT(a,f)[i]}</small></span></button>`).join('')}</div>
 ${barraMomentos()}
 ${!porEjes()&&esPilotoChoco(a)&&S.rol===EXP&&(f.apuestas.length<7||!f.apuestas.some(x=>x.titulo))?`<div class="aviso"><button class="btn chico" data-a="f-ejemplo">${f.actualizada?'Crear copia para el encuentro':'Cargar ejemplo de Chocó'}</button> Una apuesta por eje. Las metas de resultado y los costos son supuestos del ejercicio.</div>`:''}
 <fieldset class="ft-cuerpo" data-solo-lectura="${bloqueada}">${[antesFT,duranteFT,despuesFT][FT.paso](a,f)}</fieldset>
 <div class="fila ft-fin">${FT.paso?`<button class="btn" data-a="f-paso" data-i="${FT.paso-1}">Anterior</button>`:''}
 ${FT.paso<2?`<button class="btn principal" data-a="f-paso" data-i="${FT.paso+1}">Continuar · ${FT.paso?'Después':'Durante'} ${icono('seguir')}</button>`:''}</div>
 ${FT.paso===2||bloqueada?prepararFT(a,f):''}</div>`;
}
function actualizarFT(el){
 const a=jornadaFT(),f=fichaDe(a);
 if(protegidaFT(a,f))return;
 const g=el.dataset.g,k=el.dataset.ft,o=grupoFT(f,g);
 if(k==='instrumentos'&&el.checked){
  o[k]=sinInstrumentos.includes(el.value)?[]:(o[k]||[]).filter(v=>!sinInstrumentos.includes(v));
  for(const otro of el.closest('.ft-multi').querySelectorAll('input'))if(otro!==el&&!o[k].includes(otro.value))otro.checked=false;
 }
 if(g==='e'&&k==='ids'&&!el.checked&&ejeIntegral(a,f,o,FT.eje-1)){
  el.checked=true;avisar('Las fuentes de un eje confirmado se mantienen juntas. Revise la agrupación en el eje.');return;
 }
 if(g==='p'&&k==='analisis'&&!el.checked&&origenesFT(a,o).some(x=>String(PREG(x.preg).e)===el.value)){
  el.checked=true;avisar('Hay intervenciones vinculadas de este eje. Revise primero sus fuentes.');return;
 }
 if(g==='p'&&o.origen){
  if(['comisiones','destinos'].includes(k)&&el.checked){
   const pendiente=k==='comisiones'?'Por confirmar':concertar;
   o[k]=el.value===pendiente?[]:(o[k]||[]).filter(v=>v!==pendiente);
   for(const otro of el.closest('.ft-multi').querySelectorAll('input'))if(otro!==el&&!o[k].includes(otro.value))otro.checked=false;
  }
  o.editados=[...new Set([...(o.editados||[]),k])];
  if(k==='ids'){
   const principal=a.aportes.find(x=>x.id===o.origen);
   const incluidos=principal?[principal,...hijosAporte(a,principal)].map(x=>x.id):[];
   if(!el.checked&&incluidos.includes(el.value)){el.checked=true;avisar('Revise el grupo en el eje antes de retirar esta fuente.');return}
   if(!el.checked&&o.medidas?.some(m=>m.id===el.value)&&!confirm('¿Retirar esta fuente y el detalle de su medida? La meta general se conservará.')){el.checked=true;return}
   if(!el.checked)anotarFuente(o,'Fuente retirada · '+textoFuente(a,[el.value]));
   o.adicionales=el.checked?[...new Set([...(o.adicionales||[]),el.value])]:(o.adicionales||[]).filter(v=>v!==el.value);
  }
 }
 if(el.type==='checkbox'){
  if(g==='p'&&k==='ids'&&!el.checked&&o.medidas){
   if(!o.origen&&o.medidas.some(m=>m.id===el.value)&&!confirm('¿Retirar esta fuente y el detalle de su medida? La meta general se conservará.')){el.checked=true;return}
   o.medidas=o.medidas.filter(m=>m.id!==el.value);
  }
  const actual=o[k]||[];
  o[k]=el.checked?[...new Set([...actual,el.value])]:actual.filter(x=>x!==el.value);
  const multi=el.closest('.ft-multi');
  if(multi){
   multi.querySelector('.cantidad').textContent=o[k].length;
   multi.nextElementSibling.textContent=valorFicha(k,o[k]).join(' · ');
  }
  if(k==='ids'){
   $('[data-ft-total]').textContent=o.ids.length+' vinculados';
   if(g==='p'&&el.checked){
    const x=a.aportes.find(x=>x.id===el.value),n=String(PREG(x.preg).e);
    o.analisis=[...new Set([...(o.analisis||[]),n])];
    $(`[data-ft="analisis"][value="${n}"]`).checked=true;
   }
  }
  if(g==='p'){
   if(k==='ids'){
    $('#ft-otras').innerHTML=candidatasHTML(a,o);
    $('#ft-sin-voz').innerHTML=medidasSinVoz(a,o);
    $('#ft-medidas').innerHTML=desgloseFT(a,o);
   }
   $('#ft-referencias').textContent=referenciaFT(a,o);
   $('#ft-lecturas').innerHTML=lecturasFT(f,o);
  }
 }else{
  o[k]=el.value;
  if(g==='e'&&el.nextElementSibling)el.nextElementSibling.textContent=el.value.length+' / 1000';
 }
 guardarFT(a,f);
 if($('#ft-integridad'))$('#ft-integridad').innerHTML=estadoIntegridad(a,f);
 if(g==='p'&&k==='ids'&&!el.checked&&o.origen){pintar();return}
 const ejemplo=$('[data-a="f-ejemplo"]');
 if(ejemplo)ejemplo.textContent='Crear copia para el encuentro';
 if(g==='e'){
  const marca=$('[data-eje="'+FT.eje+'"] span');
  if(marca)marca.textContent=ejeListo(o)?'✓':document.querySelectorAll('.ft-cita').length;
 }
 avancesFT(a,f).forEach((t,i)=>$(`[data-avance="${i}"]`).textContent=t);
 if($('#ft-errores')){
  const pendientes=revisarFT(a,f);
  $('#ft-errores').innerHTML=avisosFT(pendientes);
  const boton=$('[data-a="f-enviar"]');
  if(boton)boton.disabled=!!pendientes.length;
 }
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.ft)actualizarFT(el);
 if(el.id==='ft-buscar'){
  const q=normalizar(el.value.trim());
  document.querySelectorAll('.ft-cita').forEach(n=>n.hidden=!n.dataset.indice.includes(q));
  $('#ft-vacio').hidden=!!$('.ft-cita:not([hidden])');
 }
});
document.addEventListener('change',e=>{
 if(e.target.id!=='ft-territorio')return;
 UI.camino=[];reiniciarFT();FT.territorio=e.target.value;
 const a=jornadaFT();
 if(a?.id){S.activa=a.id;UI.revSel=UI.editando=UI.borrador=null}
 S.ultimoTerritorioFT=FT.territorio;guardar();pintar();
});

function filasFT(a,f){
 const filas=[],expediente=expedienteFicha(a,f);
 exigirIntegridad(expediente.errores);
 const titulo=t=>filas.push([t]);
 const fila=(t,v)=>{if(noVacio(v))filas.push([t,Array.isArray(v)?v.join(', '):String(v)])};
 const conjunto=(o,c)=>c.filter(([k])=>k!=='linea').forEach(([k,t])=>fila(t,k==='ubicacion'?ubicacionCompleta(o):valorFicha(k,o[k])));
 titulo('Ficha de análisis estratégico territorial con enfoque étnico-racial');
 fila('Comisión Segunda del Espacio Nacional de Consulta Previa','PND 2026–2030');
 fila('Estado',a.ensayo?'Ensayo ficticio, sin valor oficial':f.evento?'Recibida · v'+f.numero+' · '+f.reciboFicha:'Borrador de trabajo');
 identificacionFT(a,f).forEach(([t,v])=>fila(t,v));
 fila('Municipios y comunidades representados',f.campos.representados);
 titulo('I. Antes. Radiografía territorial');
 datosAntes(f.campos).forEach(([t,v])=>fila(t,v));
 titulo('II. Durante. Lectura analítica de la asamblea');
 f.ejes.forEach((o,i)=>{
  titulo(codAnalisis(a,i+1)+' · '+EJE(i+1).nombre);
  fila('Cobertura',o.estado||'Pendiente');conjunto(o,lecturaFT.slice(1));
  for(const r of expediente.lecturas[i].filas){
   fila(r.codigos.join(' · '),r.texto);
   for(const texto of r.matices)fila('Posición registrada',texto);
  }
 });
 titulo('Derechos, brechas y participación');
 conjunto(f.campos,transversalFT);
 titulo('III. Después. Hallazgos y apuestas estratégicas');
 for(const p of f.apuestas){
  titulo(codApuesta(a,p.n));
  fila('Ejes y aportes de origen',referenciaFT(a,p));medidasDocumento(a,p).forEach(([k,v])=>fila(k,v));conjunto(p,[tituloApuestaFT,...propuestaFT]);
 }
 return filas;
}
/* Documento nativo de la ficha. Mantiene campos editables y referencias de la versión elegida. */
function wordFT(a,f,momento=-1){
 try{
  const doc=generarFichaVerificada(a,f,momento);
  descargar(doc.nombre,doc.blob);
 }catch(e){avisar('Ficha sin descargar. '+e.message,10000)}
}
function generarFichaVerificada(a,f,momento=-1){
 const expediente=momento===0?{errores:[],lecturas:[]}:expedienteFicha(a,momento===1?{...f,apuestas:[]}:f);
 exigirIntegridad(expediente.errores);
 const {tinta,verde,texto,gris,ambar,valor,juntar,run,par,link,titulo,banda,sub,nota,Bloque,tabla,cel,datos,pregunta,empaquetar}=plantillaCuaderno();
 const o=f.campos,id=identificacionFT(a,f),piloto=esPilotoChoco(a)&&!f.apuestas.some(p=>p.origen);
 const estado=(PRACTICA_161?'Piloto ficticio · ':'')+(a.ensayo?'Ensayo ficticio sin valor oficial':f.evento?'Ficha recibida v'+f.numero:'Borrador de trabajo');
 const nombre=a.espacio.split(' · ')[0],region=(a.region||'').replace(/^Encuentro macrorregional /i,'');
 const cod=p=>codApuesta(a,p.n);
 const decision=p=>juntar(p.legitimidad||'Origen por confirmar',p.acuerdo||'Pendiente');
 const refEje=n=>100000+n;
 const eje=p=>p.analisis?.length===1?EJE(+p.analisis[0]):null;
 const nombreP=p=>{
  const t=p.titulo?.trim(),original=a.aportes.find(x=>x.id===p.origen);
  return original&&t?.endsWith('…')&&!p.editados?.includes('titulo')?tituloGrupo(original):t||eje(p)?.nombre||'Apuesta '+cod(p);
 };
 const breve=(t,n)=>{const s=valor(t).trim();return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s};
 const nav=()=>momento>=0?'':par(link(0,'Cuadro comparativo')+run('        ')+link(3,'Registro de la mesa'),90,0);
 const n=f.apuestas.length;
 const fecha=fechaDia(a.datos.fecha);
 const principal=nombre+(region?'    /    '+region:'');
 const fechaCorte=f.actualizada?new Date(f.actualizada).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Bogota'}):'';
 const etapa=['Antes','Durante','Despues'][momento];
 const corte=(f.actualizada||ahora()).replace(/[^0-9]/g,'').slice(0,14);
 let c='';
 if(momento<0){
 c=banda('ENCP     /     Comisión Segunda     /     PND 2026–2030',estado,false);
 c+=titulo('Apuestas de '+nombre+(region==='Pacífico'?' para el Pacífico':''),0);
 c+=par(run('Análisis estratégico territorial con enfoque étnico-racial',24,true,verde),0,48);
 c+=nota([a.datos.municipio,fecha,a.datos.asistentes?a.datos.asistentes+' asistentes':'',a.aportes.length+' aportes',n+(n===1?' apuesta':' apuestas')].filter(Boolean).join('     /     '));
 if(!f.evento&&f.ejes.some(e=>!ejeListo(e)))c+=nota('Borrador parcial · '+f.ejes.filter(ejeListo).length+' de 7 ejes diligenciados.');
 c+=sub('¿Qué debe resolver la mesa?');
 c+=par(run('Compare cada medida con las de otros territorios. Identifique qué puede acordarse en común y qué condiciones deben conservarse en cada lugar.',22),0,120);
 const indice=f.apuestas.map((p,i)=>[
  Bloque(par(link(i+4,cod(p)),0,42)+par(run(nombreP(p),22,true,tinta),0,0),'E1F0EC'),
  Bloque(par(run(breve(p.meta||p.solicitud,140)||'Por formular',21),0,34)+par(run(decision(p),18,true,ambar),0,0)),
  breve(p.regional,145)||'Por precisar'
 ]);
 c+=tabla([2790,3350,3860],[['Apuesta','Meta territorial','Pregunta para deliberar'],...indice],{cab:true,pad:65});
 c+=sub('Cómo conducir la comparación');
 c+=piloto?par(run('Contrasten los trayectos de participación, partería y trámites (ejes 3, 4 y 6) para evitar contar dos veces un mismo gasto de viaje. Comparen los canales de las escuelas y de las alertas (ejes 5 y 7). ¿Qué hogares quedarían fuera si solo se usara la radio?',21),0,83):nota('Conserve los códigos de origen al agrupar propuestas. Verifique alcance, población y periodo antes de sumar metas o costos.');
 c+=par(link(1,'Territorio y fuentes')+run('       ')+link(2,'Lectura por eje')+run('       ')+link(3,'Registro de la mesa'),96,52);
 c+=nota('En Word, siga el enlace de cada código para abrir su ficha. La numeración identifica cada propuesta y no indica su prioridad.');
 c+=nota('Las filas con códigos bajo cada meta muestran su sustento en la matriz o la precisión del asesor. Verifique que cada producto tenga unidad y plazo propios.');
 }
 if(momento<=0){
 c+=banda('01     /     Antes de la asamblea',principal,momento<0)+titulo('Territorio y fuentes',1);
 if(momento===0)c+=nota([a.codigo,estado,f.autor,fechaCorte,versionFT(a),f.reciboFicha].filter(Boolean).join('   /   '));
 else c+=datos([...id.slice(0,4),['Equipo',id.slice(4,6).filter(x=>x[1]).map(x=>x.join(' — ')).join('\n')],...id.slice(6),['Recibo de ficha',f.reciboFicha]],2170,40);
 if(Object.values(o).some(noVacio))c+=sub('Qué sabemos del territorio');
 c+=datos(datosAntes(o),2430,39);
 if(momento<0){
 c+=sub('Cómo interpretar la evidencia');
 if(piloto)c+=nota('La matriz del ensayo aporta las metas de producto. Las metas de resultado, los costos, la programación y los responsables son propuestas del experto. Falta la validación presupuestal. Las páginas del PND remiten a las Bases preliminares del 13 de noviembre de 2026.');
 c+=nota('R identifica la relatoría, M la matriz, O una observación y D un documento. Para calcular porcentajes, divida las dos cantidades y multiplique por 100. Si el denominador es cero, registre «No aplica».');
 c+=nav();
 }
 }
 if(momento<0||momento===1){
 c+=banda('02     /     Durante la asamblea',principal,momento<0)+titulo('Lectura por eje',2);
 if(momento===1)c+=nota([a.codigo,estado,fechaCorte,versionFT(a),f.reciboFicha,f.ejes.filter(ejeListo).length+' de 7 ejes diligenciados'].filter(Boolean).join('   /   '));
 if(piloto)c+=nota('Cada apuesta relaciona la voz de la mesa con una intervención de plenaria. La matriz distingue las propuestas independientes de los aportes complementarios.');
 c+=tabla([1940,3900,4160],[['Eje y fuentes','Lectura del asesor','Demanda y condiciones'],...f.ejes.map((e,i)=>{
  const g=expediente.lecturas[i],n=i+1;
  const detalle=g.filas.length?par(link(refEje(n),g.xs.length+' aportes'),40,20):'';
  const apuesta=f.apuestas.find(p=>p.analisis?.includes(String(n))&&p.ids?.some(id=>g.xs.some(x=>x.id===id)));
  const prioritaria=apuesta&&g.filas.find(v=>v.codigos.includes(a.aportes.find(x=>x.id===apuesta.origen)?.cod));
  const condicion=prioritaria?.matices[0]||g.filas.find(v=>v.matices.length)?.matices[0];
  const larga=g.filas.length&&e.demanda?.length>410;
  const cobertura=[g.xs.filter(x=>x.momento!=='Plenaria').length+' de mesa',g.xs.filter(x=>x.momento==='Plenaria').length+' de plenaria'].join(' · ');
  const entrada=apuesta?
    par(run('Prioridad · '+nombreP(apuesta),20,true,verde),0,44)+(condicion?par(run('Matiz · '+condicion,19,false,ambar),0,44):''):'';
  return [Bloque(par(run('Eje '+n+' / '+codAnalisis(a,n),19,true,tinta),0,20)+detalle+(e.fuente?par(run(e.fuente,18,false,gris),20,0):''),'E1F0EC'),
   cel([e.estado!=='Analizado'?e.estado:'',e.problema].filter(noVacio).join('\n')||'Pendiente',20),
   Bloque(entrada+(larga?par(run(cobertura,19,false,gris),0,48)+par(link(refEje(n),'Leer la síntesis completa'),0,0):par(run(e.demanda||'Sin demanda registrada',20),0,0)))];
 })],{cab:true,pad:54});
 for(const g of expediente.lecturas.filter(g=>g.filas.length)){
  const num=refEje(g.n);
  c+=par(`<w:bookmarkStart w:id="${num}" w:name="ft${num}"/>`+run('Eje '+g.n+' · Propuestas, testimonios y condiciones',25,true,verde)+`<w:bookmarkEnd w:id="${num}"/>`,123,49,'<w:keepNext/>','<w:outlineLvl w:val="1"/>');
  const lectura=f.ejes[g.n-1].demanda;
  if(lectura?.length>410)c+=par(run(lectura,20),0,72,'<w:keepLines/>');
  c+=nota(g.xs.length+' aportes vinculados · '+g.filas.filter(x=>x.tipo==='propuesta').length+' propuestas · '+g.filas.reduce((n,r)=>n+r.matices.length,0)+' posiciones registradas');
  c+=tabla([1750,4700,3550],[['Códigos de origen','Formulación completa','Posiciones y condiciones'],...g.filas.map(v=>[
   cel(v.codigos.join('\n'),19,true,tinta,'E1F0EC'),cel(v.texto,20),cel(v.matices.join('\n')||'Sin registro',19)])],{cab:true,pad:54});
 }
 if(transversalFT.some(([k])=>noVacio(o[k])))c+=sub('Derechos, brechas y voces por recuperar');
 c+=datos([['Derechos',valorFicha('derechos',o.derechos)],['Barreras',o.brechas],['Demandas propias',o.demandaPropia],['Bases del PND',o.bases],['Sustento',o.soporte],['Referencias',o.origen],['Voces por recuperar',o.voces],['Acciones',o.recuperar]],1870,29,20,true);
 }
 if(momento<0||momento===2)for(const [i,p] of f.apuestas.entries()){
  c+=banda((momento===2?'03   /   Después   /   ':'03     /     ')+cod(p)+'     /     '+(eje(p)?'Eje '+eje(p).n:'Apuesta territorial'),principal,momento<0||i>0);
  c+=titulo(nombreP(p),i+4);
  if(momento===2)c+=nota([estado,fechaCorte,versionFT(a),f.reciboFicha].filter(Boolean).join('   /   '));
  if(p.titulo&&eje(p))c+=par(run(eje(p).nombre,20,true,verde),0,66);
  c+=par(run(p.solicitud||'Solicitud por formular',24,true,tinta),0,65);
  c+=par(run('Origen · '+(referenciaFT(a,p)||'Por vincular'),19,false,gris),0,30);
  c+=par(run(decision(p),20,true,ambar),0,48);
  if(p.revisarFuentes?.length)c+=nota('Fuentes por confirmar · '+p.revisarFuentes.join(' · '));
  c+=pregunta('Para decidir',p.regional||'Pregunta pendiente de formular.');
  c+=sub('Fundamento y condiciones');
  c+=datos([['Hallazgo',p.hallazgo],['Matices y disensos',p.disenso],['Ubicación en el PND',ubicacionCompleta(p)],['Mecanismo',juntar(p.mecanismo,p.destinos)]],2050,25,20);
  c+=sub('Qué medir y cómo verificarlo');
  c+=datos([['Meta territorial',p.meta],...medidasDocumento(a,p),['Producto',p.producto],['Resultado',p.resultado],['Desagregación',p.desagregacion],['Programación',p.anual],['Plan Indicativo',p.seguimiento]],2050,25,20);
  c+=sub('Responsabilidad y recursos propuestos');
  c+=datos([['Sector y entidad líder',juntar(p.sector,p.lider)],['Corresponsables',p.aliados],['Costo estimado',p.costo],['Fuentes posibles',p.fondos],['Garantías de implementación y cumplimiento',p.garantia],['Alcance y comisión',juntar(p.alcance,valorFicha('comisiones',p.comisiones))]],2050,25,20);
  c+=nav();
 }
 if(momento<0){
 c+=banda('04     /     Encuentro macrorregional',principal)+titulo('Registro de la mesa',3);
 c+=par(run('Anote los códigos de los otros territorios cuando se acuerde una propuesta común.',22),0,104);
 c+=tabla([1600,3400,1780,3220],[[cel('Fecha y lugar',20,true,tinta,'E1F0EC'),' ',cel('Relator o relatora',20,true,tinta,'E1F0EC'),' '],[cel('Mesa',20,true,tinta,'E1F0EC'),' ',cel('Territorios',20,true,tinta,'E1F0EC'),' ']],{min:425,borde:true});
 c+=sub('Decisiones por apuesta');
 c+=nota('Registre la decisión como común, territorial, por ajustar o pendiente. Asigne una tarea y una fecha de revisión.');
 c+=tabla([2100,3150,2480,2270],[['Código y tema','Decisión y texto acordado','Disenso o condición local','Responsable, tarea y plazo'],...f.apuestas.map((p,i)=>[Bloque(par(link(i+4,cod(p)),0,35)+par(run(nombreP(p),20,true,tinta),0,0),'E1F0EC'),' ',' ',' '])],{cab:true,pad:65,min:841,borde:true});
 c+=sub('Devolución a las comunidades');
 c+=tabla([2550,7450],[[cel('Canal, fecha y vocería',20,true,tinta,'E1F0EC'),' '],[cel('Asuntos por validar',20,true,tinta,'E1F0EC'),' ']],{borde:true,min:440});
 c+=nota('Guarde la copia con la fecha y la mesa. Los cambios en Word no se transfieren automáticamente al aplicativo.');
 c+=par(link(0,'Volver al cuadro comparativo'),45,0);
 }
 return {nombre:nombreArchivo(a.codigo+'_Ficha_territorial_'+(etapa?etapa+'_'+corte+'_':'')+(a.ensayo?'ENSAYO':f.evento?'v'+f.numero:'BORRADOR')+'.docx'),blob:empaquetar(a,c,estado,momento===2?{lecturas:[]}:expediente)};
}
function marcaFT(a,f){
 const b=clonar(f);
 b.ejes.forEach((e,i)=>{if(ejeIntegral(a,f,e,i))e.integral=true});
 b.identificacion=datosFT(a,b);
 b.ejes.forEach(o=>o.referencias=origenesFT(a,o).map(x=>refFT(a,x)));
 b.apuestas.forEach(p=>p.referencias=referenciaFT(a,p));
 return b;
}
function copiaParaEditar(f){
 const nueva=clonar(f);
 nueva.base=f.reciboFicha||f.base||'';
 for(const k of ['evento','entrega','reciboFicha','numero','identificacion','pendiente'])delete nueva[k];
 for(const o of [...nueva.ejes,...nueva.apuestas])delete o.referencias;
 return nueva;
}
function estructurarFT(f){
 if(!f?.campos||f.ejes?.length!==7||!Array.isArray(f.apuestas)||!f.apuestas.length)throw Error('Formato de ficha no reconocido.');
 const objeto=(o,lista)=>{
  const z={};
  for(const [k,,op,tipo] of lista){
   if(!Object.hasOwn(o,k))continue;
   if(tipo==='multi'){
    if(!Array.isArray(o[k])||o[k].some(v=>typeof v!=='string'||op&&!op.includes(v)))throw Error('Selección de ficha incorrecta.');
    z[k]=o[k].slice();
   }else{
    if(typeof o[k]!=='string'||Array.isArray(op)&&o[k]&&!op.includes(o[k]))throw Error('Valor de ficha incorrecto.');
    z[k]=o[k];
   }
  }
  return z;
 };
 const b=frescaFT(),multi=k=>[k,'',null,'multi'];
 const dim=dimensiones.flatMap(([k])=>[[k],[k+'Fuente']]);
 b.campos=objeto(f.campos,[...dim,...transversalFT,['aportesInstrumentos'],['instrumentosFuente'],['representados'],['pendientes'],multi('sectores'),multi('financia'),multi('instrumentos')]);
 b.ejes=f.ejes.map(o=>({...objeto(o,[...lecturaFT,multi('ids'),multi('referencias')]),...(o.integral===true?{integral:true}:{})}));
 b.apuestas=f.apuestas.map(p=>{
  if(!Number.isSafeInteger(p.n)||p.n<1)throw Error('Código de apuesta inválido.');
  const auto=p.origen?{origen:limpio(p.origen),...(p.revisarFuentes?.length?{revisarFuentes:p.revisarFuentes.map(limpio)}:{}),editados:(p.editados||[]).filter(k=>typeof k==='string'),adicionales:(p.adicionales||[]).map(limpio)}:{};
  if(p.medidas&&(!Array.isArray(p.medidas)||p.medidas.some(m=>typeof m?.id!=='string'||typeof m.texto!=='string'||m.texto.length>220)))throw Error('Medidas de la ficha no reconocidas.');
  return {n:p.n,...auto,...(p.medidas?{medidas:p.medidas.map(({id,texto})=>({id,texto}))}:{}),...objeto(p,[tituloApuestaFT,...propuestaFT,['ejePND'],['temaPND'],['referenciaPND'],multi('ids'),['referencias'],['analisis','',D.ejes.map(e=>String(e.n)),'multi']])};
 });
 b.contador=Math.max(Number.isSafeInteger(f.contador)?f.contador:0,...b.apuestas.map(p=>p.n));
 for(const k of ['autor','actualizada','base','pendiente','evento','entrega','reciboFicha','cierre'])if(f[k])b[k]=String(f[k]);
 if(f.numero)b.numero=Number(f.numero);
 if(f.identificacion)b.identificacion=f.identificacion.map(([k,v])=>[String(k),String(v||'')]);
 return b;
}
function revisarCopiaFT(o){
 const fichas={};
 for(const [k,v] of Object.entries(o.fichas||{})){
  if(!/^(territorio|ensayo)-[\w-]+$/.test(k))throw Error('Territorio de ficha incorrecto.');
  const b=estructurarFT(v);
  if(S.fichas?.[k]&&!misma(estructurarFT(S.fichas[k]),b))throw Error('Ya existe otra ficha territorial. Restaure en un perfil vacío para comparar.');
  fichas[k]=b;
 }
 for(const x of o.fichasRecibidas||[]){
  const a=Object.values(o.asambleas).find(a=>a.id===x.asamblea);
  if(!a)continue;
  const clave=claveFT(a);
  if(S.fichas?.[clave]||o.fichas?.[clave]||fOficial(a))continue;
  const v=estructurarFT(x.ficha);
  if(!fichas[clave]||fichas[clave].numero<v.numero)fichas[clave]=v;
 }
 return fichas;
}
function recibidasFT(lista){
 S.fichasRecibidas||=[];
 for(const e of lista||[]){
  const b=estructurarFT(e.ficha);
  if(!b.evento||!b.reciboFicha||!b.cierre||!b.numero)throw Error('Recibo de ficha incompleto.');
  const fila={asamblea:String(e.asamblea),numero:b.numero,ficha:b};
  if(!S.fichasRecibidas.some(x=>x.ficha.reciboFicha===b.reciboFicha))S.fichasRecibidas.push(fila);
  const a=S.asambleas[fila.asamblea];
  if(!a)continue;
  const k=claveFT(a),local=S.fichas?.[k];
  if(local?.pendiente===b.evento || local?.evento && local.numero<=b.numero)delete S.fichas[k];
 }
}
function colaFT(){
 return Object.entries(S.fichas||{}).filter(([,f])=>f.pendiente);
}
async function sincronizarFT(){
 if(S.rol!==EXP)return;
 for(const [k,f] of colaFT()){
  const a=Object.values(S.asambleas).find(x=>claveFT(x)===k);
  if(!a||a.ensayo||a.recibo!==f.cierre||!finalReal(a))throw Error('Compruebe el cierre vigente de la ficha antes de enviarla.');
  generarFichaVerificada(a,f);
  const {ficha}=await consulta('ficha',{asamblea:a.id,codigo:a.codigo,ficha:f});
  if(ficha?.ficha?.evento!==f.pendiente||ficha.asamblea!==a.id||ficha.ficha.cierre!==a.recibo)throw Error('No se confirmó la entrega de la ficha.');
  recibidasFT([ficha]);guardar();
  if(!await asegurarGuardado())throw Error('Descargue una copia del equipo antes de salir.');
 }
}
function enviarFT(){
 const a=jornadaFT(),f=fichaDe(a);
 if(!finalReal(a)||S.rol!==EXP||f.evento||revisarFT(a,f).length)return;
 if(!S.usuario.trim()){avisar('Escriba su nombre en Ajustes antes de entregar la ficha.');return false}
 try{generarFichaVerificada(a,f)}catch(e){avisar('Ficha sin enviar. '+e.message,10000);return false}
 if(!f.pendiente){
  const posibles=f.apuestas.flatMap(p=>candidatasFT(a,p).map(x=>codApuesta(a,p.n)+' · '+x.cod));
  const aviso=posibles.length?'Hay propuestas de la misma pregunta sin vincular. Si las utilizó, cancele y agréguelas en Después.\n'+posibles.join('\n')+'\n\n':'';
  if(!confirm(aviso+'¿Confirma las fuentes de cada meta y el envío de la ficha de '+a.espacio+' para el cierre '+version(a)+'? Evite información sensible.'))return;
  f.pendiente=uid();f.cierre=a.recibo;f.autor=S.usuario.trim();
  guardarFT(a,marcaFT(a,f));
 }
 if(!acceso){UI.vista='ajustes';avisar('Ficha en la cola de envíos. Conecte el perfil del experto.');return}
 sincronizar(true);return false;
}
Object.assign(ACC,{
 'f-abrir':d=>{
  if(PERFIL&&$('#buscador'))memorizarOrigen();
  reiniciarFT();UI.vista='ficha';
  if(d.modo==='antes')FT.territorio=A()?'seleccionar':S.ultimoTerritorioFT||'';
  if(d.modo==='eje'){
   const a=A(),x=a?.aportes.find(x=>x.id===UI.revSel);
   FT.paso=1;FT.eje=x?PREG(x.preg).e:UI.revEje||1;
  }
 },
 'f-paso':d=>{FT.paso=+d.i},
 'f-panel':d=>{FT.panel=d.vista},
 'f-eje':d=>{if(+d.n===8)FT.panel='transversal';else FT.eje=+d.n},
 'f-apuesta':d=>{FT.apuesta=+d.i},
 'f-agregar':()=>{
  const a=jornadaFT(),f=fichaDe(a);
  f.apuestas.push({n:++f.contador});FT.apuesta=f.apuestas.length-1;guardarFT(a,f);
 },
 'f-quitar':()=>{
  const a=jornadaFT(),f=fichaDe(a);
  if(porEjes()&&f.apuestas[FT.apuesta].origen&&puedeRevisar(a)){avisar('Quite la prioridad desde su propuesta en el eje.');return false}
  if(f.apuestas.length>1&&confirm('¿Retirar esta apuesta? Se conservan los aportes de origen.')){
    f.apuestas.splice(FT.apuesta,1);FT.apuesta=0;guardarFT(a,f);
  }
 },
 'f-fuentes':()=>{
  const a=jornadaFT(),f=fichaDe(a),p=f.apuestas[FT.apuesta];
  if(protegidaFT(a,f)||!p?.revisarFuentes?.length)return false;
  if(usarRuta(a)){
   const x=a.aportes.find(v=>v.id===p.origen);
   if(!x)return false;
   abrirEje(a,PREG(x.preg).e,3);return;
  }
  if(!confirm('¿Confirma que las fuentes vigentes respaldan la solicitud y el hallazgo?'))return false;
  delete p.revisarFuentes;guardarFT(a,f);
 },
 'f-traer':()=>{
  const a=jornadaFT(),f=fichaDe(a),p=f.apuestas[FT.apuesta],x=origenesFT(a,p)[0];
  if(!x){avisar('Primero vincule una intervención de origen.');return false}
  const datos={solicitud:x.propuesta,ubicacion:x.estrategia,sector:x.sector,producto:x.indicador,meta:x.meta,comisiones:x.comision?[x.comision]:[]};
  const usar=Object.keys(datos).filter(k=>!noVacio(p[k])&&noVacio(datos[k]));
  if(!usar.length){avisar('El aporte no tiene más datos técnicos para completar los campos vacíos.');return false}
  if(usar.includes('ubicacion')){delete p.ejePND;delete p.temaPND}
  for(const k of usar)p[k]=datos[k];
  guardarFT(a,f);avisar('Datos de '+x.cod+' incorporados. Revise la formulación.');
 },
 'f-momento':()=>{const a=jornadaFT();wordFT(a,fichaDe(a),FT.paso);return false},
 'f-word':()=>{const a=jornadaFT();wordFT(a,fichaDe(a));return false},
 'f-oficial':()=>{const a=jornadaFT();wordFT(a,fOficial(a).ficha);return false},
 'f-imprimir':()=>{
  const a=jornadaFT(),fallos=expedienteFicha(a,fichaDe(a)).errores;
  if(fallos.length){avisar(fallos[0],9000);return false}
  imprimir(filasFT(a,fichaDe(a)).map(([k,v])=>v?`<p><b>${esc(k)}</b> · ${esc(v)}</p>`:`<h2>${esc(k)}</h2>`).join(''));return false
 },
 'f-actualizar-cierre':()=>{
   const a=jornadaFT(),f=fichaDe(a);
   if(S.rol!==EXP||!finalReal(a)||f.pendiente||!f.cierre||f.cierre===a.recibo)return false;
   if(!confirm('¿Preparar un borrador para '+version(a)+' con los datos de la ficha anterior? Revise cada eje y sus fuentes antes de enviarlo.'))return false;
   const copia=copiaParaEditar(f);
   delete copia.cierre;
   guardarFT(a,copia);FT.oficial=false;
 },
 'f-comparada':()=>{
   const a=jornadaFT(),f=fichaDe(a),ultima=fOficial(a);
   if(!ultima||protegidaFT(a,f))return;
   if(!confirm('¿Conservar este borrador como revisión de la ficha v'+ultima.numero+'? Incorpore los cambios necesarios antes de enviarlo.'))return;
   f.base=ultima.ficha.reciboFicha;guardarFT(a,f);
 },
 'f-editar':()=>{const a=jornadaFT();guardarFT(a,copiaParaEditar(fichaDe(a)));FT.oficial=false},
 'f-enviar':enviarFT,
 'f-pausar':()=>{const a=jornadaFT();guardarFT(a,copiaParaEditar(fichaDe(a)))},
 'f-ejemplo':()=>ejemploChocoFT(jornadaFT())
});

/* Ejercicio local del 19 de diciembre. La matriz aporta las metas de producto.
 * Las tasas, costos y secuencias son supuestos didácticos del equipo experto. */
const preguntasChoco=['P1.1','P2.4','P3.4','P4.2','P5.4','P6.1','P7.4'];
function esPilotoChoco(a){
 return a?.ensayo&&a.codigo==='CHO'&&a.aportes.length===52&&preguntasChoco.every(c=>
  ['01','02'].every(n=>a.aportes.some(x=>x.cod==='CHO-'+c+'-'+n&&x.preg===c)));
}
function ejemploChocoFT(a){
 if(!esPilotoChoco(a)||S.rol!==EXP)return;
 if(fichaDe(a).actualizada){
  if(!confirm('¿Crear otra asamblea de ensayo con las siete apuestas del ejemplo revisado? Se conserva intacta su ficha actual.'))return;
  a=clonar(a);a.id=uid();a.espacio='Chocó · Encuentro del Pacífico';a.evento=uid();
  S.asambleas[a.id]=a;S.activa=a.id;reiniciarFT();UI.revSel=UI.editando=UI.borrador=null;
 }
 const f=frescaFT();
 f.autor=a.datos.experto;
 const fuente='M, 19/12/2026. ';
 f.campos={
  representados:'Quibdó. Participaron cuatro consejos, dos redes de mujeres y parteras, un semillero juvenil y una cooperativa. El ejercicio refleja las voces presentes en la jornada.',
  contexto:'Cuando crece el río se interrumpen tres trayectos escolares. El flete reduce el ingreso de quienes cultivan plátano y cacao. La distancia también condiciona el acceso a cuidados y trámites.',
  contextoFuente:fuente+'P2.F, P4.F, P6.1 y P6.3.',
  activos:'Los consejos aportan cartografía propia. Mayores, parteras, jóvenes y la emisora pueden sostener la enseñanza local, el cuidado y la comunicación de alertas.',
  activosFuente:fuente+'P1.1, P2.3, P4.2, P5.4 y P7.4.',
  oferta:'Se registran ocho sedes educativas y dos puestos de salud de referencia. Se solicitan continuidad docente, personal y mantenimiento. No consta una partida aprobada.',
  ofertaFuente:fuente+'P2.4 y P4.1. R, mesas 2 y 4.',
  sectores:['Educación','Salud'],financia:[financiaciones[0],financiaciones[3]],
  compromisos:'Cuatro expedientes carecen de fecha de respuesta. Contrastar los linderos con el mapa comunitario y rastrear responsables tras los cambios de personal. Las fuentes de financiación son opciones de estudio.',
  compromisosFuente:fuente+'P1.1 y P6.F. Mapa comunitario y plan organizativo del piloto.',
  instrumentos:[propios[4],propios[6]],pendientes:'Sin información suficiente',
  aportesInstrumentos:'El proyecto educativo del ensayo propone vincular a los mayores con las escuelas. La estrategia comunitaria de cuidado plantea reconocer el trabajo de las parteras y los desplazamientos por río.',
  instrumentosFuente:fuente+'P2.4 y P4.2, diciembre de 2026.',
  derechos:[0,1,2,3,4,5,6,11,12].map(i=>derechosFT[i]),
  brechas:'El costo del viaje y el uso de un solo canal pueden excluir a cuidadoras, hogares alejados y personas con discapacidad.',
  demandaPropia:'Conservar la opción impresa, la decisión autónoma de las parteras y la posibilidad de permanecer en el territorio ante una creciente.',
  bases:'Las Bases prevén coordinación territorial y acceso híbrido. Se proponen rutas y plazos de respuesta.',
  soporte:'Mapa territorial, proyecto educativo, mandato de participación y planes de bienestar y recuperación del ejercicio. Validar con sus vocerías.',
  origen:'R, síntesis y disensos. M, P1.1, P3.4, P4.2, P4.7, P4.14, P6.1, P7.1 y P7.4. D, Bases, pp. 136 y 408.',
  voces:'El mapa omitió dos sectores. Falta verificar la participación de hogares sin radio o con barreras de movilidad.',
  recuperar:'Antes del encuentro del Pacífico, organizar visitas con vocerías locales, ofrecer audio y papel y devolver los cambios para validación.'
 };
 const lecturas=[
  ['Sin fechas de respuesta es difícil verificar avances en los cuatro expedientes.',
   'Acordar con cada consejo una ruta de titulación y permitirle corregir su mapa antes de actualizar el catastro.'],
  ['Las crecientes interrumpen las clases. Sin horas y materiales propios, la Cátedra Afro puede quedar en una celebración aislada.',
   'Vincular a mayores y familias al currículo y mostrar cada año lo aprendido, sin clasificar escuelas.'],
  ['El viaje, el cuidado y la entrega tardía de documentos reducen la capacidad de deliberar antes de cada encuentro.',
   'Financiar la preparación por cuenca y garantizar que las lideresas participen también en la devolución.'],
  ['La remuneración puede resultar insuficiente si las parteras asumen el desplazamiento fluvial.',
   'Separar el pago del trabajo y la movilidad, respetando las modalidades individual y colectiva.'],
  ['Una señal intermitente y la falta de mantenimiento local pueden interrumpir las actividades educativas.',
   'Combinar puntos de conexión con radio y boletines. Formar a jóvenes en mantenimiento y producción radial.'],
  ['Los trámites dispersos exigen varios viajes y dificultan identificar al responsable.',
   'Reunir entidades en brigadas y dejar plazos verificables con opción telefónica, impresa y presencial.'],
  ['Un aviso por radio puede no llegar a todos los hogares. Recibirlo tampoco garantiza poder desplazarse.',
   'Probar señales visuales y sonoras con apoyos de movilidad. Visitar a quienes no asistieron y corregir fallas.']
 ];
 const pares=preguntasChoco.map(c=>['01','02'].map(n=>a.aportes.find(x=>x.cod==='CHO-'+c+'-'+n)));
 f.ejes=lecturas.map(([problema,demanda],i)=>({estado:'Analizado',problema,demanda,fuente:'R, eje '+(i+1)+'.',ids:vocesEje(a,i+1).map(x=>x.id)}));
 const propuestas=[
 {
  titulo:'Titulación colectiva y mapas comunitarios',
  hallazgo:'Sin fechas de respuesta es difícil verificar demoras en los cuatro expedientes. La devolución del mapa permite detectar discrepancias antes de la actualización catastral.',
  solicitud:'Acordar una ruta escrita por expediente, con responsable y fecha. Entregar a cada consejo un mapa impreso y abrir un plazo para observaciones.',
  ubicacion:'1.4.1, p. 136. Concretar la coordinación entre Nación y territorio mediante revisión predial con los consejos.',
  producto:'Expedientes con ruta firmada y consejos con copia del mapa. Contar ambos por separado.',
  resultado:'Expedientes con respuesta motivada dentro del plazo / expedientes que debían resolverse en el periodo. Meta propuesta para 2030 del 100 %.',
  linea:'M P1.1, 2026. Cuatro sin fecha. Verificar plazos y respuestas antes de estimar la tasa inicial.',
  desagregacion:'Consejo y etapa del trámite. Omitir nombres y planos en el informe público.',
  meta:'4 rutas a junio de 2027 y 4 consejos con mapa en 2027.',
  anual:'2026, inventario. 2027, cuatro rutas y cuatro devoluciones. 2028, resolver observaciones. 2029, verificar rezagos. 2030, balance.',
  lider:'Agencia Nacional de Tierras, para la ruta de titulación',aliados:'Interior coordinaría la interlocución. La autoridad catastral y los consejos revisarían mapas sin confundir catastro y titulación.',
  costo:'4 jornadas de revisión × $4 millones + 4 entregas cartográficas × $1 millón = $20 millones.',
  garantia:'Reservar transporte e impresión. Cada consejo confirma la recepción y registra ajustes en acta.',
  disenso:'Dos vocerías piden revisar primero los linderos. La copia digital debe ser opcional.',
  regional:'¿Se revisan los linderos antes de trazar la ruta o en paralelo? ¿En qué plazo se corrige el mapa?',
  seguimiento:'Cada trimestre, la Agencia coteja expedientes y actas con los consejos y publica cifras agregadas.'
 },
 {
  titulo:'Cátedra Afro durante todo el año',
  hallazgo:'Una muestra anual permite compartir el trabajo. Para comprobar la continuidad de la Cátedra se necesitan también los diarios de clase.',
  solicitud:'Financiar horas docentes y materiales para integrar la Cátedra Afro al plan de aula de ocho sedes. Concertar con las familias dos muestras de aprendizaje.',
  ubicacion:'2.1.2, p. 152. Incorporar la memoria del río y la evaluación comunitaria en la estrategia de formación integral.',
  producto:'Sedes con plan de aula financiado y muestras pedagógicas realizadas con familias.',
  resultado:'Sedes con actividades en todos los periodos escolares / 8 sedes participantes. Meta propuesta para 2030 del 100 % (8 de 8).',
  linea:'M P2.4, 2026. Ocho sedes invitadas. Revisar planes y diarios de clase para medir la continuidad inicial.',
  desagregacion:'Sede y periodo escolar. Compartir hallazgos sin ordenar escuelas por desempeño.',
  meta:'8 sedes con plan de aula y 2 muestras pedagógicas en 2028.',
  anual:'2026, diagnóstico. 2027, diseñar secuencias. 2028, ocho planes y dos muestras. 2029, ajustar calendarios. 2030, verificar continuidad.',
  lider:'Ministerio de Educación Nacional',aliados:'Secretaría de Educación, docentes, mayores y familias. Las comunidades revisan los relatos antes de divulgarlos.',
  costo:'8 planes de aula × $6 millones + 2 muestras × $4 millones = $56 millones.',
  garantia:'Acordar horas y materiales al inicio del año. Cada sede rinde cuentas a las familias al cierre.',
  disenso:'Queda abierta la evaluación por curso o por proyecto colectivo. Evitar clasificaciones entre sedes.',
  regional:'¿Cómo evaluar el trabajo con mayores y familias sin clasificar a las escuelas?',
  seguimiento:'Cada semestre, la Secretaría revisa planes, diarios y actas de las muestras con representantes de las familias.'
 },
 {
  titulo:'Participación con transporte y cuidado',
  hallazgo:'Siete vocerías necesitan transporte. Si las cuidadoras no pueden preparar la agenda ni revisar los resultados, el viaje por sí solo no resuelve la barrera.',
  solicitud:'Programar cuatro encuentros con transporte, apoyo al cuidado, documentos anticipados y devolución territorial. Incluir a las lideresas en el diseño de la agenda.',
  ubicacion:'3.3.2, pp. 208–209. Incluir condiciones materiales para la participación en las instancias territoriales.',
  producto:'Encuentros con preparación y devolución documentadas. Registrar aparte los espacios preparatorios.',
  resultado:'Vocerías solicitantes que participaron en preparación y devolución / vocerías que pidieron apoyo. Meta propuesta para 2030 de al menos 90 %.',
  linea:'M P3.4, 2026. Siete vocerías requieren movilidad. Levantar asistencia inicial de ambas fases y registro de apoyos.',
  desagregacion:'Cuenca, fase y tipo de apoyo. Registrar género solo de manera voluntaria y agregada.',
  meta:'4 encuentros en 2027. La plenaria propuso 2 espacios preparatorios.',
  anual:'2026, concertar agenda. 2027, dos espacios previos y cuatro encuentros. 2028, evaluar apoyos. 2029, corregir cobertura. 2030, medir participación.',
  lider:'Ministerio del Interior',aliados:'Vocerías de cuenca, organizaciones de mujeres y autoridades locales. Acordar horarios y modalidades de cuidado.',
  costo:'4 encuentros × $8 millones + 2 espacios de preparación × $3 millones = $38 millones.',
  garantia:'Anticipar recursos de viaje y cuidado. Dejar constancia de apoyos recibidos y faltantes por fase.',
  disenso:'Se solicitó una sesión por cuenca. Verificar si los dos espacios propuestos cubren a todas las vocerías.',
  regional:'¿Bastan dos espacios para todas las cuencas? ¿Cómo se distribuyen los apoyos de cuidado y viaje?',
  seguimiento:'Después de cada encuentro, Interior y las lideresas contrastan solicitudes, asistencia y actas de devolución.'
 },
 {
  titulo:'Remuneración y movilidad de las parteras',
  hallazgo:'Las parteras piden conservar su autonomía. Si el viaje se paga con los honorarios, las rutas más largas reducen la remuneración efectiva.',
  solicitud:'Concertar dos acuerdos de remuneración con las redes de parteras y reconocer por separado el transporte fluvial de tres rutas según distancia.',
  ubicacion:'4.6.1, p. 303. Precisar cómo reconocer la partería y los costos de acceso en la atención intercultural.',
  producto:'Acuerdos suscritos y rutas con tarifa concertada. Registrar cada componente de forma independiente.',
  resultado:'Parteras que recibieron a tiempo ambos pagos / parteras a quienes correspondían remuneración y transporte. Meta propuesta para 2030 de al menos 95 %.',
  linea:'M P4.2, 2026. Doce participantes y tres rutas de referencia. Verificar acuerdos existentes y fechas de pago con la red.',
  desagregacion:'Ruta y modalidad de acuerdo. No divulgar nombres, itinerarios ni datos de salud.',
  meta:'2 acuerdos de remuneración y 3 rutas con tarifa acordada en 2028.',
  anual:'2026, identificar rutas. 2027, costear con la red. 2028, firmar dos acuerdos y concertar las tarifas según la distancia. 2029, revisar pagos. 2030, evaluar.',
  lider:'Ministerio de Salud y Protección Social',aliados:'Autoridades de salud, redes de parteras y operadores fluviales. La red define cómo desea organizarse.',
  costo:'2 fondos de remuneración × $24 millones + 3 bolsas de movilidad × $6 millones = $66 millones.',
  garantia:'Diferenciar honorarios y transporte en el presupuesto. Contrastar cada desembolso con los comprobantes de la red.',
  disenso:'Mantener disponibles acuerdos individuales y colectivos. Concertar el valor de cada trayecto según distancia.',
  regional:'¿Cómo calcular el transporte por trayecto y temporada sin descontarlo de la remuneración?',
  seguimiento:'Cada semestre, la autoridad de salud y la red cotejan comprobantes y viajes. Contar una vez a cada partera con todos los pagos dentro del plazo acordado. Si nadie debía recibir ambos pagos, registrar «No aplica».'
 },
 {
  titulo:'Conectividad y radio comunitaria',
  hallazgo:'Seis barrios reciben señal de prueba. Para sostener las clases durante los cortes se necesitan contenidos alternativos y reparación local.',
  solicitud:'Habilitar seis puntos comunitarios, formar a diez jóvenes en mantenimiento y producción radial y acordar con la emisora una programación educativa de respaldo.',
  ubicacion:'5.2.5, p. 363. Vincular la expansión de conectividad con capacidades locales de mantenimiento y comunicación.',
  producto:'Puntos en servicio y jóvenes que completan una práctica de reparación y una producción radial.',
  resultado:'Clases afectadas por cortes que continuaron por radio o boletines / total de clases afectadas. Meta propuesta para 2030 de al menos 80 %.',
  linea:'M P5.4, 2026. Seis barrios con señal de prueba y diez cupos solicitados. Inventariar puntos y registrar cortes y clases recuperadas.',
  desagregacion:'Barrio, duración del corte y canal alternativo utilizado.',
  meta:'6 puntos en 2028 y 10 jóvenes formados a junio de ese año.',
  anual:'2026, mapear señal. 2027, acordar frecuencias y prácticas. 2028, seis puntos y diez jóvenes. 2029, renovar repuestos. 2030, evaluar.',
  lider:'Ministerio de Tecnologías de la Información y las Comunicaciones',aliados:'Emisora, centros educativos, jóvenes y asociaciones comunitarias. Organizar turnos de asistencia local.',
  costo:'6 puntos × $12 millones + 10 cupos prácticos × $2 millones = $92 millones.',
  garantia:'Incluir repuestos y horas de emisión en los contratos. Registrar fallas y tiempos de reparación por punto.',
  disenso:'Dos delegados prefieren respaldo impreso. La formación debe alternar teoría y práctica.',
  regional:'¿Qué mantenimiento se puede compartir y qué alternativa usarán los hogares sin señal?',
  seguimiento:'Cada trimestre, las escuelas y la emisora comparan bitácoras de cortes, parrillas radiales y diarios de clase.'
 },
 {
  titulo:'Brigadas fluviales para resolver trámites',
  hallazgo:'Una visita conjunta ahorra desplazamientos si cada solicitud queda radicada y su seguimiento continúa cuando cambia el personal.',
  solicitud:'Realizar una brigada conjunta por trimestre. Entregar un comprobante con radicado, responsable, fecha y canal de respuesta elegido por la persona.',
  ubicacion:'6.1.1, p. 408. Aplicar el acceso híbrido a la recepción, seguimiento y respuesta de trámites ribereños.',
  producto:'Brigadas realizadas con comprobantes y cortes de seguimiento publicados.',
  resultado:'Trámites atendidos a tiempo sin otro viaje del usuario / trámites con plazo de respuesta en el periodo. Meta propuesta para 2030 de al menos 85 %.',
  linea:'M P6.1, 2026. Sin recuento de visitas previas. Registrar tiempos y viajes al inicio del programa.',
  desagregacion:'Entidad, tipo de trámite y canal de respuesta. Excluir números de identificación.',
  meta:'4 brigadas por año desde 2027. La plenaria sugirió 4 cortes de seguimiento.',
  anual:'2026, fijar itinerario. De 2027 a 2030, cuatro brigadas y cuatro balances anuales. Proyección técnica de 16 brigadas.',
  lider:'Departamento Administrativo de la Función Pública',aliados:'Entidades que resuelven los trámites, alcaldía y consejos. Cada entidad conserva la responsabilidad de responder.',
  costo:'16 brigadas × $5 millones, con transporte y seguimiento incluidos = $80 millones.',
  garantia:'Compartir el costo de desplazamiento y exigir una relación de pendientes en cada relevo de personal.',
  disenso:'Conservar la atención telefónica y ofrecer respuesta impresa o presencial a quien la solicite.',
  regional:'¿Qué entidades viajarán juntas y quién responderá por cada trámite si cambia el personal?',
  seguimiento:'En cada corte trimestral, las entidades contrastan radicados y fechas de respuesta con una consulta breve a usuarios.'
 },
 {
  titulo:'Alertas accesibles ante crecientes',
  hallazgo:'Contar asistentes excluye a quienes pudieron quedar sin aviso. La prueba debe contrastar el padrón completo con las confirmaciones y las visitas.',
  solicitud:'Ensayar señales sonoras y visuales con apoyos de movilidad. Visitar hogares ausentes y acordar medidas correctivas después de cada simulacro.',
  ubicacion:'7.4.1, p. 480. Incorporar accesibilidad y verificación con las familias en la preparación territorial frente a crecientes.',
  producto:'Simulacros con apoyos de movilidad e informes de fallas con responsables y plazos.',
  resultado:'Hogares que confirman el aviso y, si lo requerían, el apoyo / todos los hogares inscritos, incluidos los ausentes. Meta propuesta para 2030 de al menos 95 %.',
  linea:'M P7.4, 2026. Siete grupos previstos. Acordar el padrón y medir la cobertura en la primera prueba.',
  desagregacion:'Zona, canal y necesidad de apoyo. Reportar solo agregados y proteger las ubicaciones.',
  meta:'2 simulacros y 2 informes de balance en 2027.',
  anual:'2026, acordar señales. 2027, dos pruebas y dos informes. 2028, corregir fallas. 2029, verificar apoyos. 2030, repetir la medición.',
  lider:'Unidad Nacional para la Gestión del Riesgo de Desastres',aliados:'Autoridades locales, organismos de socorro, familias y organizaciones de personas con discapacidad.',
  costo:'2 simulacros × $9 millones + 2 ciclos de visitas y balance × $3 millones = $24 millones.',
  garantia:'Reservar recursos para accesibilidad y visitas. Documentar el cierre de cada falla antes de la siguiente prueba.',
  disenso:'Combinar señales sonoras y visuales. Visitar a quienes no pudieron asistir sin presumir que recibieron el aviso.',
  regional:'¿Qué señales y apoyos se probarán en cada cuenca y cómo se contactará a las familias ausentes?',
  seguimiento:'Tras cada ejercicio y en el balance anual, el equipo local compara el padrón, los avisos confirmados y las correcciones realizadas.'
 }
 ];
 f.apuestas=propuestas.map((p,i)=>({
  n:i+1,ids:pares[i].map(x=>x.id),analisis:[String(i+1)],sector:pares[i][0].sector,
  mecanismo:'Modificación',destinos:['Bases del PND','Plan Plurianual de Inversiones','Seguimiento en el Plan Indicativo'],
  fondos:[financiaciones[0],financiaciones[3]],comisiones:['Comisión II'],alcance:'Territorial',
  legitimidad:'Recomendación técnica',acuerdo:'Pendiente',...p,
  medidas:pares[i].map((x,j)=>({id:x.id,texto:[
   ['4 expedientes con ruta a junio de 2027','4 consejos con mapa en 2027'],
   ['8 sedes con plan de aula en 2028','2 muestras pedagógicas en 2028'],
   ['4 encuentros en 2027','2 espacios preparatorios propuestos en plenaria para 2027'],
   ['2 acuerdos de remuneración en 2028','3 rutas de referencia. Se propone concertar sus tarifas en 2028.'],
   ['6 puntos de conexión en 2028','10 jóvenes formados a junio de 2028'],
   ['4 brigadas al año de 2027 a 2030','4 cortes de seguimiento por año, sujetos a concertación'],
   ['2 simulacros en 2027','2 informes de balance en 2027']
  ][i][j]})),
  costo:'Simulación en COP. '+p.costo
 }));
 f.contador=f.apuestas.length;
 guardarFT(a,f);avisar('Siete apuestas de ensayo listas para revisar.');
}
