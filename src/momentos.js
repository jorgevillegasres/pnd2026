/* Se guardan los nombres cortos históricos para leer los respaldos de jornadas anteriores. */
const nombresComision=[
 'Asuntos internacionales, política, participación y fronteras',
 'Planeación, economía, infraestructura, agua y vivienda',
 'Protección social, salud, niñez, mujer y género',
 'Educación, etnoeducación, cultura y deporte',
 'Territorio, ambiente y minería-energía',
 'Jurídica, justicia propia, derechos humanos y paz',
 'Comunicaciones, TIC, censos, estadística y ciencia'
];
const nombreComision=v=>D.comisiones.includes(v)?v+' · '+nombresComision[D.comisiones.indexOf(v)]:v;
const nombresDerecho=['Derecho al territorio y a la territorialidad ancestral','Derecho a la autonomía y al gobierno propio','Derecho a la identidad cultural','Derecho a la igualdad y no discriminación racial','Derecho a la consulta previa y participación efectiva','Derecho a la educación propia y etnoeducación','Derecho a la salud integral e intercultural','Derecho a la alimentación y soberanía alimentaria','Derecho al trabajo digno y autonomía económica','Derecho a la vivienda digna y servicios públicos','Derecho a la paz, seguridad y reparación integral','Derecho a un ambiente sano','Derecho a la información y al reconocimiento estadístico','Derechos lingüísticos','Otros derechos colectivos o individuales'];
const sinInstrumentos=['No se identificaron instrumentos','Sin información suficiente'];
const preguntasAntes=[
 ['instrumentos','¿Con qué instrumentos propios de planeación y gestión cuentan las comunidades del territorio?',[...propios,...sinInstrumentos],'multi'],
 ['aportesInstrumentos','Nombre de los instrumentos identificados y principales aportes para el PND 2026–2030','Nombre cada instrumento y explique qué visión de desarrollo propone la comunidad.'],
 ['instrumentosFuente','Fuente y fecha','Documento o conversación, entidad o rol y fecha.'],
 ['pendientes','¿Se identifican acuerdos o compromisos gubernamentales del nivel nacional pendientes de cumplimiento total o parcial?',['Sí','No se identifican','Sin información suficiente']]
];
const guiaGarantias='Identifique qué condiciones, mecanismos y compromisos debe garantizar el Estado para que la propuesta se haga realidad y las comunidades puedan verificar su cumplimiento.';
function rotuloFicha(k,v){
 if(k==='derechos')return nombresDerecho[derechosFT.indexOf(v)]||v;
 if(k==='comisiones')return nombreComision(v);
 if(k==='instrumentos'&&v==='Otro instrumento')return 'Otros instrumentos';
 if(k==='pendientes')return v==='Por verificar'?'Sin información suficiente':v==='No'?'No se identifican':v;
 return v;
}
function valorFicha(k,v){
 return Array.isArray(v)?v.map(x=>rotuloFicha(k,x)):rotuloFicha(k,v);
}
function instrumentosValidos(o){
 const ids=o.instrumentos||[],sin=ids.some(x=>sinInstrumentos.includes(x));
 if(sin)return ids.length===1;
 return ids.length>0&&noVacio(o.aportesInstrumentos)&&noVacio(o.instrumentosFuente)||!!(o.compromisos?.trim()&&o.compromisosFuente?.trim()&&!o.aportesInstrumentos);
}
function dimensionesListas(o){
 return dimensiones.slice(0,3).filter(([k])=>noVacio(o[k])&&noVacio(o[k+'Fuente'])).length+Number(instrumentosValidos(o));
}
function datosAntes(o){
 return [['Cobertura',o.representados],...dimensiones.slice(0,3).map(([k,t])=>[t,[o[k],o[k+'Fuente']].filter(noVacio).join('\n')]),
 ['Presencia institucional',o.sectores],['Financiación identificada',o.financia],['Instrumentos propios',valorFicha('instrumentos',o.instrumentos)],
 ['Nombre y aportes para el PND',o.aportesInstrumentos],['Fuente y fecha',o.instrumentosFuente],
 ['Compromisos nacionales pendientes',valorFicha('pendientes',o.pendientes)],
 ['Registro anterior de compromisos',[o.compromisos,o.compromisosFuente].filter(noVacio).join('\n')]];
}
function camposInstrumentos(o){
 return `<div class="momento-campos"><h3>1. Instrumentos propios de planeación y gestión territorial</h3>
 ${controlFT(o,preguntasAntes[0])}
 <h3>2. Aportes de los instrumentos al PND</h3>
 <p class="nota">Reconozca lo que las comunidades ya han construido para que sus visiones propias de desarrollo se consideren en la formulación del PND.</p>
 <div class="ft-par">${listaFT(o,preguntasAntes.slice(1,3))}</div>
 <h3>3. Acuerdos y compromisos del Gobierno nacional</h3>
 ${controlFT(o,preguntasAntes[3])}
 ${o.compromisos||o.compromisosFuente?`<details><summary>Registro conservado de la versión anterior</summary>${datoLectura('Compromisos e instrumentos',o.compromisos)}${datoLectura('Fuente y fecha',o.compromisosFuente)}</details>`:''}
 </div>`;
}
function lecturaDerechos(o){
 return `<div class="momento-campos"><h2>Brechas y retos estructurales</h2>
 <p>Seleccione los derechos relacionados con la lectura del territorio. Puede marcar varios.</p>
 ${controlFT(o,transversalFT[0]).replace('class="ft-multi"','class="ft-multi" open')}
 ${controlFT(o,transversalFT[1])}
 <h2>Voces por recuperar o fortalecer</h2>
 <div class="ft-par">${listaFT(o,transversalFT.slice(-2))}</div>
 <details class="ft-bloque"><summary>Demandas propias, Bases del PND y referencias</summary>${listaFT(o,transversalFT.slice(2,-2))}</details></div>`;
}
function barraMomentos(){
 const nombre=['Antes','Durante','Después'][FT.paso];
 return `<div class="barra-momento"><div><b>${nombre} de la asamblea</b><small>${['Puede preparar y descargar la radiografía antes de recibir la entrega del técnico.','Incluye lectura, derechos, voces y detalle de las fuentes.','Incluye las apuestas y sus referencias para la deliberación.'][FT.paso]}</small></div>
 <button class="btn" data-a="f-momento">${icono('bajar')} Descargar ${nombre} · Word</button></div>`;
}
function rutaCatalogo(o){
 const s=D.catalogo.find(v=>v.s===o.ubicacion);
 return [o.ejePND??String(s?.e||o.analisis?.[0]||''),o.temaPND??s?.t??'',o.ubicacion||''];
}
function ubicacionCompleta(o){
 const [n,t,s]=rutaCatalogo(o);
 return [n&&'Eje '+n+' · '+EJE(+n)?.nombre,t,s,o.referenciaPND].filter(noVacio).join('\n');
}
function ubicacionFicha(o){
 const [n,t,s]=rutaCatalogo(o),opciones=D.catalogo.filter(v=>String(v.e)===n);
 const select=(k,titulo,items,actual)=>`<label class="campo"><span>${titulo}</span><select data-catalogo="${k}" ${!items.length?'disabled':''}><option value="">Seleccione…</option>${items.map(([id,v])=>`<option value="${esc(id)}" ${actual===id?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
 const temas=[...new Set(opciones.map(x=>x.t))];
 const estrategias=opciones.filter(v=>v.t===t).map(v=>v.s);
 if(n)estrategias.push(estrategiaNueva);
 return `<div class="pnd-cascada">
 ${select('eje','Eje del PND',D.ejes.map(e=>[String(e.n),e.n+' · '+e.nombre]),n)}
 ${select('tema','Tema',temas.map(v=>[v,v]),t)}
 ${select('estrategia','Estrategia',estrategias.map(v=>[v,v]),s)}
 <p class="nota">${esc(s||'Seleccione la ubicación que se propone para esta apuesta.')} </p></div>`;
}
function cambiarUbicacion(el){
 const a=jornadaFT(),f=fichaDe(a),p=f.apuestas[FT.apuesta],k=el.dataset.catalogo;
 if(protegidaFT(a,f))return;
 const [n,t,s]=rutaCatalogo(p);
 if(s&&!D.catalogo.some(v=>v.s===s)&&s!==estrategiaNueva&&!p.referenciaPND){
  p.referenciaPND=s;$('[data-ft=referenciaPND]').value=s;
 }
 p.ejePND=k==='eje'?el.value:n;
 p.temaPND=k==='eje'?'':k==='tema'?el.value:t;
 p.ubicacion=k==='estrategia'?el.value:'';
 if(p.origen)p.editados=[...new Set([...(p.editados||[]),'ubicacion'])];
 guardarFT(a,f);
 el.closest('.pnd-cascada').outerHTML=ubicacionFicha(p);
 if($('#ft-errores')){
  const errores=revisarFT(a,f);$('#ft-errores').innerHTML=avisosFT(errores);
  if($('[data-a=f-enviar]'))$('[data-a=f-enviar]').disabled=errores.length>0;
 }
}
document.addEventListener('change',ev=>{if(ev.target.dataset.catalogo)cambiarUbicacion(ev.target)});
