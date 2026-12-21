/* Lectura de cierres confirmados. Solo se enlazan fichas del mismo recibo. */
function fichaVigente(a){
 const f=fOficial(a)?.ficha;
 return a.recibo&&f?.reciboFicha&&f.cierre===a.recibo?f:null;
}
const nombreApuesta=(a,p)=>[codApuesta(a,p.n),p.titulo||p.solicitud?.slice(0,70)].filter(Boolean).join(' · ');
function botonWordVigente(a){
 return `<button class="btn" data-a="word-vigente" data-id="${esc(a.id)}">${icono('bajar')}Ficha v${esc(fichaVigente(a).numero)} · Word</button>`;
}
function tarjetaCierre(a){
 const f=fichaVigente(a),id=esc(a.id);
 const estado=f?'Ficha v'+f.numero+' recibida':aptaFT(a)?'Ficha por entregar':'';
 return `<article class="eq-tarea cu-jornada"><div><span class="rotulo">${esc(a.codigo)} · ${esc(fechaDia(a.datos.fecha))}</span>
 <h2>${esc(a.espacio)}</h2><span class="nota">${a.aportes.length} aportes · ${a.aportes.filter(independiente).length} propuestas${f?' · '+f.apuestas.length+' apuestas':''}</span></div>
 <div><b>✓ Cierre ${version(a)} confirmado</b><p>${esc(estado)}</p>${S.fichas?.[claveFT(a)]?'<small>Hay una ficha local en trabajo</small>':''}</div>
 <div class="fila"><button class="btn principal" data-a="abrir" data-id="${id}">Consultar cierre ${icono('seguir')}</button>
 ${aptaFT(a)?`<button class="btn" data-a="ir-ficha" data-id="${id}">${f?'Ver ficha':'Preparar ficha'}</button>`:''}
 <button class="btn" data-a="ir-docs" data-id="${id}">Documentos</button></div></article>`;
}
function descripcionAlcance(cons){
 if(!S.ultimaConsulta)return 'Conecte su perfil para consultar los cierres autorizados.';
 const n=S.alcance?.length;
 if(n==null)return 'Solo cierres visibles · El servidor no informó la cobertura de este perfil.';
 const resto=D.espacios.length-n;
 return `Alcance · ${n===1?esc(D.espacios.find(e=>e.c===S.alcance[0])?.n):n+' espacios autorizados'}${resto?' · '+resto+' fuera de esta consulta':''}`;
}
const seccionesPanel={panorama:'Panorama',territorios:'Seguimiento territorial',aportes:'Explorar aportes',apuestas:'Apuestas estratégicas',encuentros:'Encuentros'};
function reiniciarLecturaPanel(){
 UI.lectura=null;
 UI.camino=[];UI.comparar=[];
 UI.busquedas={};
 panel.texto='';panel.filtro='todos';panel.pagina=0;
}
function panelComision(cons,porEje,max,breves,filtro){
 const s=UI.seccion||'panorama', listo=!!S.ultimaConsulta;
 const barra=`<nav class="cu-tabs" aria-label="Vistas del panel">${Object.entries(seccionesPanel).map(([k,n])=>`<button data-a="seccion" data-k="${k}" ${s===k?'aria-current="page"':''}>${n}</button>`).join('')}</nav>`;
 const cab=cabeceraComision(cons)+barra;
 const total=cons.reduce((n,a)=>n+a.aportes.length,0);
 const cifras=cifrasComision(cons,listo?total:null);
 const datos=`<div class="cifras">${cifras.map(([ico,n,t])=>`<div class="cifra"><span class="medallon">${icono(ico)}</span><div><b>${listo?n:'—'}</b><span>${t}</span></div></div>`).join('')}</div>`;
 if(!listo)return cab+datos+`<section class="hoja cu-vacia"><h2>El panel espera su primera consulta</h2><p>Use «Conectar al servidor» con la clave de la Comisión. Aquí verá los cierres y fichas que puede consultar.</p><p class="nota">Para trabajar sin internet, abra el HTML local y consulte el servidor desde ese archivo antes de viajar.</p></section>`;
 if(s==='territorios')return cab+directorioPanel(cons,filtro);
 if(s==='encuentros')return cab+encuentroPanel(cons);
 if(s==='aportes'||s==='apuestas')return cab+explorador(cons,s);
 const fichas=cons.map(fichaVigente).filter(Boolean);
 return cab+datos+`<div class="graficos cu-panorama">
 <section class="hoja"><h2>Cierres visibles <span class="cantidad">${cons.length}</span></h2>
 ${cons.slice(0,4).map(a=>`<div class="cu-resumen"><div><strong>${esc(a.espacio)} · ${version(a)}</strong>
 <p class="nota">${a.aportes.length} aportes${fichaVigente(a)?' · Ficha v'+esc(fichaVigente(a).numero):aptaFT(a)?' · Sin ficha recibida':''}</p></div>
 <button class="btn chico" data-a="abrir" data-id="${esc(a.id)}">Abrir ${icono('seguir')}</button></div>`).join('')||'<p>Aún no hay cierres confirmados en el alcance de esta consulta.</p>'}
 <p class="nota">${fichas.length===1?'1 ficha recibida':fichas.length+' fichas recibidas'} · ${fichas.reduce((n,f)=>n+f.apuestas.length,0)} apuestas</p>
 <button class="btn chico" data-a="seccion" data-k="territorios">Ver seguimiento territorial</button></section>
 <section class="hoja"><h2>Aportes por eje <span class="cantidad">${total} intervenciones</span></h2><div class="barras">
 ${D.ejes.map((e,i)=>`<button class="barra" data-a="explorar-eje" data-eje="${e.n}" title="${esc(e.nombre)}"><span>${e.n}. ${breves[i]}</span><span class="pista"><span class="lleno" style="width:${porEje[i]/max*100}%"></span></span><strong>${porEje[i]}</strong></button>`).join('')}</div>
 <p class="nota">Seleccione un eje para leer sus aportes.</p></section></div>`;
}
function detalleComision(a){
 const f=fichaVigente(a);
 return volverOrigen()+`<div class="titulo-vista"><div><span class="rotulo">Cierre confirmado · ${version(a)} ${f?' · Ficha v'+esc(f.numero)+' recibida':''}</span>
 <h1>${esc(a.espacio)}</h1><p>${esc(fechaDia(a.datos.fecha))} · ${a.aportes.length} aportes · Asesor ${esc(a.reviso)}</p></div>
 <button class="btn" data-a="ir" data-v="${CENTRAL?'panel':'inicio'}">${CENTRAL?'Volver al panel':'Volver a la bandeja'}</button></div>
 <div class="fila cu-atajos">
 <button class="btn chico" data-a="saltar" data-k="sintesis">Síntesis</button>
 <button class="btn chico" data-a="saltar" data-k="buscador">${a.aportes.length} aportes</button>
 ${f?`<button class="btn chico" data-a="ir-ficha" data-id="${esc(a.id)}" data-paso="2">${f.apuestas.length} apuestas</button>`:''}
 <button class="btn chico" data-a="saltar" data-k="archivos">Documentos</button></div>
 <details id="sintesis" class="hoja cu-sintesis"><summary>Conclusiones y constancia del cierre</summary><p>${esc(a.conclusiones)}</p><p class="nota">Recibo ${esc(a.recibo)} · ${esc(fechaCorta(a.sincronizado))}</p></details>
 ${explorador([a],'cierre-'+a.recibo)}
 <div id="archivos">${paquete(a)}</div>${CENTRAL?'':etapa(a)}`;
}
function procedenciaRegional(as){
 return `<h2>Versiones consultadas</h2><p>Corte de la consulta · ${esc(fechaCorta(S.ultimaConsulta)||'Copia del equipo')} · Generado el ${esc(new Date().toLocaleString('es-CO'))}</p>
 <table>${as.map(a=>{
 const f=fichaVigente(a);
 return `<tr><td>${esc(a.espacio)}</td><td>${version(a)} · Recibo ${esc(a.recibo)}</td><td>${f?'Ficha v'+esc(f.numero)+' · Recibo '+esc(f.reciboFicha):'Sin ficha para este cierre'}</td></tr>`;
 }).join('')}</table>`;
}
function apuestasRegionales(as,n){
 return as.map(a=>(fichaVigente(a)?.apuestas||[]).filter(p=>p.analisis?.includes(String(n))).map(p=>`
 <h3>${esc(a.espacio)} · ${esc(nombreApuesta(a,p))}</h3><p>${esc(p.solicitud)}</p>
 <p><b>Origen y concertación</b> · ${esc([p.legitimidad,p.acuerdo,p.disenso].filter(Boolean).join(' · '))}</p>
 <p><b>Fuentes</b> · ${esc(referenciaFT(a,p))}</p>
 <p><b>Para deliberar</b> · ${esc(p.regional||'Por definir')}</p>`).join('')).join('');
}

/* El índice y la navegación viven en la sesión. Cada enlace conserva el cierre de origen. */
let indiceLectura;
function filtroLectura(k){
 UI.busquedas??={};
 return UI.busquedas[k]??={texto:'',eje:'',espacio:'',limite:24};
}
function explorador(as,k){
 const fil=filtroLectura(k),apuestas=k==='apuestas',global=apuestas||k==='aportes';
 const filas=[];
 for(const a of as){
  const f=fichaVigente(a);
  function agregar(x,p){
   const cod=p?codApuesta(a,p.n):x.cod;
   const ejes=p?p.analisis||[]:[String(PREG(x.preg)?.e)];
   const campos=p?[p.titulo,...propuestaFT.map(([key])=>p[key])]:
     [x.dicho,x.datos,x.distintas,x.propuesta,x.momento,x.indicador,x.meta,x.complemento,x.obs,x.lugar,x.municipio,x.poblacion,x.sector,x.fundamento];
   const texto=normalizar([cod,a.espacio,a.codigo,...ejes.map(n=>EJE(n)?.nombre),...campos].join(' '));
   filas.push({a,x,p,f,cod,ejes,texto});
  }
  if(!apuestas)aportesOrdenados(a).forEach(x=>agregar(x,null));
  for(const p of f?.apuestas||[])agregar(null,p);
 }
 indiceLectura={k,fil,filas,global,apuestas};
 return `<section class="hoja cu-busca" id="buscador">
 <h2>${apuestas?'Comparar apuestas por eje':global?'Explorar aportes y apuestas':'Aportes y apuestas del cierre'}</h2>
 <div class="fila cu-filtros"><input class="entrada" type="search" id="eq-comunidad" aria-label="Buscar por tema, comunidad o código" placeholder="Tema, comunidad o código" value="${esc(fil.texto)}">
 <select class="entrada" id="cu-eje" aria-label="Filtrar por eje"><option value="">Todos los ejes</option>${D.ejes.map(e=>`<option value="${e.n}" ${fil.eje===String(e.n)?'selected':''}>${e.n} · ${esc(e.nombre)}</option>`).join('')}</select>
 ${global?`<select class="entrada" id="cu-espacio" aria-label="Filtrar por espacio"><option value="">Todos los espacios</option>${as.map(a=>`<option value="${esc(a.id)}" ${fil.espacio===a.id?'selected':''}>${esc(a.espacio)}</option>`).join('')}</select>`:''}
 <button class="btn chico" data-a="borrar-busqueda">Limpiar</button></div>
 ${apuestas?`<div id="cu-comparar">${comparacion()}</div>`:''}
 <div id="cu-hallazgos">${resultadosLectura()}</div></section>`;
}
function resultadosLectura(){
 const {fil,filas,apuestas,global}=indiceLectura,q=normalizar(fil.texto.trim());
 const base=filas.filter(r=>(!fil.espacio||fil.espacio===r.a.id)&&(!fil.eje||r.ejes.includes(fil.eje)));
 const exactas=q?base.filter(r=>normalizar(r.cod)===q):[];
 const lista=exactas.length?exactas:base.filter(r=>q?r.texto.includes(q):apuestas||r.x);
 const n=lista.filter(r=>r.x).length,m=lista.length-n;
 const titulo=[!apuestas&&(n===1?'1 intervención':n+' intervenciones'),(m||apuestas)&&(m===1?'1 apuesta':m+' apuestas')].filter(Boolean).join(' · ');
 const estado=`<p class="nota" role="status" id="eq-resultados">${exactas.length?'Código exacto · ':''}${titulo}</p>`;
 if(!lista.length)return estado+`<p>${base.length?'Sin coincidencias. Pruebe otra palabra o quite los filtros.':apuestas?'Sin fichas recibidas para esta selección.':'No hay registros en esta selección.'}</p>`;
 if(!global&&!q&&!fil.eje)return estado+D.ejes.map(e=>{
  const grupo=lista.filter(r=>r.ejes.includes(String(e.n)));
  return grupo.length?`<details class="eq-grupo cu-grupo" data-grupo="${e.n}"><summary>Eje ${e.n} · ${esc(e.nombre)} (${grupo.length})</summary>${grupo.map(filaLectura).join('')}</details>`:'';
 }).join('');
 const extra=lista.length-fil.limite;
 return estado+lista.slice(0,fil.limite).map(filaLectura).join('')+(extra>0?`<button class="btn" data-a="mas-voces">Ver ${Math.min(extra,24)} más · ${extra} restantes</button>`:'');
}
function botonFuente(a,x){
 return `<button class="btn chico" data-a="ir-fuente" data-id="${esc(a.id)}" data-cod="${esc(x.cod)}">${esc(x.cod)} · ${esComplemento(x)?'Complemento':esc(x.momento)} ${icono('seguir')}</button>`;
}
function botonApuesta(a,f,p){
 return `<button class="btn chico" data-a="ir-ficha" data-paso="2" data-id="${esc(a.id)}" data-i="${f.apuestas.indexOf(p)}">${esc(nombreApuesta(a,p))} ${icono('seguir')}</button>`;
}
function datoLectura(t,v){
 return noVacio(v)?`<div class="cu-dato"><strong>${esc(t)}</strong><p>${esc(Array.isArray(v)?v.join(' · '):v)}</p></div>`:'';
}
function filaLectura({a,x,p,f,cod,ejes}){
 const cab=`<span class="rotulo">${esc(a.espacio)} · ${version(a)} · ${esc(cod)} · Eje ${esc(ejes.join(', '))}</span>`;
 if(p)return `<article class="cu-fila cu-apuesta">${cab}<h3>${esc(p.titulo||'Apuesta estratégica')}</h3>
 <p>${esc(p.solicitud)}</p><div class="cu-par">${datoLectura('Meta de la ficha',p.meta)}${datoLectura('Origen y concertación',[p.legitimidad,p.acuerdo,p.disenso].filter(Boolean))}</div>
 <div class="fila">${indiceLectura.apuestas?`<button class="btn chico" data-a="comparar-apuesta" data-ref="${esc(claveComparacion(a,p))}" aria-pressed="${estaElegida(a,p)}">${estaElegida(a,p)?'Quitar de la comparación':'Comparar'}</button>`:''}${botonApuesta(a,f,p)}${origenesFT(a,p).map(x=>botonFuente(a,x)).join('')}</div></article>`;
 const pares=esComplemento(x)?[principalDe(a,x)].filter(Boolean):hijosAporte(a,x);
 const refs=(f?.apuestas||[]).filter(b=>b.ids?.includes(x.id));
 return `<article class="cu-fila" data-codigo="${esc(cod)}">${cab}
 <p class="nota">${esc([x.momento,x.municipio,x.lugar,x.poblacion].filter(Boolean).join(' · '))}</p>
 <div class="cu-par"><div><blockquote>${esc(x.dicho)}</blockquote>${datoLectura('Datos de la intervención',x.datos)}${datoLectura('Posición distinta',x.distintas)}</div>
 <div>${datoLectura('Propuesta',x.propuesta)}${datoLectura('Complemento',x.complemento)}${datoLectura('Indicador',x.indicador)}${datoLectura('Meta',x.meta)}${datoLectura('Fundamento',x.fundamento)}<p class="nota">${esc(detalleAnalisis(x,a))}</p></div></div>
 <div class="fila">${pares.map(v=>botonFuente(a,v)).join('')}${refs.map(b=>botonApuesta(a,f,b)).join('')}</div></article>`;
}
function refrescarBusqueda(){
 const f=indiceLectura.fil;
 f.texto=$('#eq-comunidad').value;f.eje=$('#cu-eje').value;f.espacio=$('#cu-espacio')?.value||'';f.limite=24;
 $('#cu-hallazgos').innerHTML=resultadosLectura();
}
document.addEventListener('input',e=>{if(e.target.id==='eq-comunidad')refrescarBusqueda()});
document.addEventListener('change',e=>{if(['cu-espacio','cu-eje'].includes(e.target.id))refrescarBusqueda()});
function memorizarOrigen(){
 const retorno={vista:UI.vista,activa:S.activa,seccion:UI.seccion,ft:{...FT},y:window.scrollY,
  grupos:[...document.querySelectorAll('.cu-grupo[open]')].map(el=>el.dataset.grupo)};
 if($('#buscador'))Object.assign(retorno,{k:indiceLectura.k,filtro:{...indiceLectura.fil}});
 (UI.camino??=[]).push(retorno);
 if(UI.camino.length>12)UI.camino.shift();
}
function volverOrigen(){
 const destino=UI.camino?.at(-1);
 return destino?`<button class="btn chico cu-volver" data-a="volver-origen">← Volver ${destino.vista==='registrar'?'al registro original':destino.vista==='ficha'?'a la ficha':destino.filtro?.texto?'a «'+esc(destino.filtro.texto)+'»':destino.vista==='inicio'?'a la bandeja':'a la consulta'}</button>`:'';
}
Object.assign(ACC,{
 'seccion':d=>{UI.seccion=d.k;UI.camino=[];window.scrollTo(0,0)},
 'explorar-eje':d=>{UI.seccion='aportes';UI.busquedas??={};UI.busquedas.aportes={texto:'',eje:d.eje,espacio:'',limite:24};window.scrollTo(0,0)},
 'mas-voces':()=>{indiceLectura.fil.limite+=24;$('#cu-hallazgos').innerHTML=resultadosLectura();return false},
 'borrar-busqueda':()=>{
  for(const el of document.querySelectorAll('.cu-filtros input,.cu-filtros select'))el.value='';
  refrescarBusqueda();$('#eq-comunidad').focus();return false
 },
 'saltar':d=>{const el=document.getElementById(d.k);if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView();return false},
 'ir-docs':d=>{S.activa=d.id;UI.vista='documentos';guardar();window.scrollTo(0,0)},
 'word-vigente':d=>{const a=S.asambleas[d.id],f=fichaVigente(a);if(f)wordFT(a,f);return false},
 'ir-ficha':d=>{
  memorizarOrigen();S.activa=d.id;reiniciarFT();
  FT.oficial=!!fichaVigente(A());FT.paso=Number(d.paso||0);FT.apuesta=Number(d.i||0);
  UI.vista='ficha';
  if(FT.paso===2){pintar();$('.cu-pliego h2')?.scrollIntoView({block:'center'});return false}
  window.scrollTo(0,0)
 },
 'ir-fuente':d=>{
  const a=S.asambleas[d.id];if(!a||!finalReal(a))return false;
  memorizarOrigen();S.activa=a.id;UI.vista=CENTRAL?'consulta':'revisar';
  Object.assign(filtroLectura('cierre-'+a.recibo),{texto:d.cod,eje:'',espacio:'',limite:24});
  pintar();$('#buscador').scrollIntoView();return false
 },
 'volver-origen':()=>{
  const r=UI.camino.pop();UI.vista=r.vista;UI.seccion=r.seccion;S.activa=r.activa;Object.assign(FT,r.ft);
  if(r.k)UI.busquedas[r.k]=r.filtro;
  pintar();for(const el of document.querySelectorAll('.cu-grupo'))el.open=r.grupos.includes(el.dataset.grupo);
  window.scrollTo(0,r.y);return false
 }
});

function lecturaRecibida(a,f){
 const campos=(o,defs)=>defs.map(([k,t])=>datoLectura(t,o[k])).join('');
 const selector=(accion,lista,sel)=>`<div class="cu-indice">${lista.map((t,i)=>`<button class="btn chico" data-a="${accion}" data-i="${i}" aria-pressed="${i===sel}">${esc(t)}</button>`).join('')}</div>`;
 const fuentes=o=>origenesFT(a,o).map(x=>`<div class="cu-cita">${botonFuente(a,x)}<blockquote>${esc(x.dicho)}</blockquote>${datoLectura('Origen de la meta',x.origenMeta)}</div>`).join('');
 let contenido;
 if(FT.paso===0){
  contenido=`<h2>Radiografía territorial</h2>${datoLectura('Municipios y comunidades',f.campos.representados)}
   ${dimensiones.map(([k,t])=>datoLectura(t,f.campos[k])+datoLectura('Fuente y fecha',f.campos[k+'Fuente'])).join('')}
   ${campos(f.campos,[['sectores','Presencia institucional'],['financia','Financiación'],['pendientes','Compromisos pendientes'],['instrumentos','Instrumentos propios']])}`;
 }else if(FT.paso===1){
  const o=f.ejes[FT.eje-1];
  contenido=`<div class="ft-ejes">${D.ejes.map(e=>`<button data-a="f-eje" data-n="${e.n}" aria-pressed="${e.n===FT.eje}">Eje ${e.n}</button>`).join('')}</div>
   <h2>${esc(EJE(FT.eje).nombre)}</h2>${campos(o,lecturaFT)}${fuentes(o)}
   <div class="fila">${f.apuestas.filter(p=>p.analisis?.includes(String(FT.eje))).map(p=>botonApuesta(a,f,p)).join('')}</div>
   <details><summary>Derechos, brechas y participación</summary>${campos(f.campos,transversalFT)}</details>`;
 }else{
  const p=f.apuestas[FT.apuesta];
  contenido=`<div class="cu-pliego">${selector('f-apuesta',f.apuestas.map(b=>nombreApuesta(a,b)),FT.apuesta)}
  <div><span class="rotulo">${esc(codApuesta(a,p.n))} · Eje ${esc(p.analisis?.join(', '))}</span>
  <h2>${esc(p.titulo||'Apuesta estratégica')}</h2>
  ${datoLectura('Solicitud al Gobierno',p.solicitud)}
  <div class="cu-concertacion">${datoLectura('Origen y estado de concertación',[p.legitimidad,p.acuerdo,p.disenso].filter(Boolean))}${datoLectura('Para el encuentro',p.regional)}</div>
  ${datoLectura('Hallazgo',p.hallazgo)}<h3>Intervenciones de origen</h3>${fuentes(p)||'<p>Sin intervenciones vinculadas.</p>'}
  <details open><summary>Indicadores, metas y plazo</summary>${p.acuerdo!=='Validada'?'<p class="nota">La programación es preliminar. Confirme cantidades, costos y plazos en la concertación.</p>':''}${campos(p,propuestaFT.slice(5,11))}</details>
  <details><summary>Ubicación y mecanismo en el PND</summary>${campos(p,propuestaFT.slice(2,5))}</details>
  <details><summary>Responsables, financiación y seguimiento</summary>${campos(p,propuestaFT.slice(11,19))}${datoLectura('Seguimiento',p.seguimiento)}</details>
  </div></div>`;
 }
 return volverOrigen()+`<div class="ft"><div class="ft-identidad"><div><strong>${esc(a.espacio)} · Ficha v${esc(f.numero)} recibida</strong>
 <p>Cierre ${version(a)} · ${esc(fechaCorta(f.entrega))} · Solo lectura</p></div>
 <div class="fila"><button class="btn" data-a="f-word">${icono('bajar')}Ficha Word</button><button class="btn" data-a="f-imprimir">Imprimir</button></div></div>
 ${contextoFT(a,f)}
 <div class="ft-pasos">${['Radiografía territorial','Lectura por eje','Apuestas estratégicas'].map((t,i)=>`<button data-a="f-paso" data-i="${i}" ${i===FT.paso?'aria-current="step"':''}><b>${i+1}</b>${t}</button>`).join('')}</div>
 <section class="hoja cu-lectura">${contenido}</section>
 <p class="nota">Recibo de la ficha · ${esc(f.reciboFicha)}</p>
 ${S.rol===EXP?S.fichas?.[claveFT(a)]?'<button class="btn" data-a="reanudar-ft">Retomar borrador local</button>':'<button class="btn" data-a="f-editar">Preparar nueva versión</button>':''}</div>`;
}
ACC['reanudar-ft']=()=>{FT.oficial=false};

const claveComparacion=(a,p)=>a.recibo+'-'+p.n;
const estaElegida=(a,p)=>!!UI.comparar?.includes(claveComparacion(a,p));
function comparacion(){
 const seleccion=indiceLectura.filas.filter(({a,p})=>estaElegida(a,p));
 if(!seleccion.length)return '<p class="nota">Elija dos apuestas para contrastarlas. Puede cambiar de eje o territorio entre selecciones.</p>';
 const cab=`<div class="fila"><b>${seleccion.map(({a,p})=>esc(codApuesta(a,p.n))).join(' / ')}</b>
 <button class="btn chico" data-a="vaciar-comparacion">Limpiar comparación</button></div>`;
 if(seleccion.length===1)return cab+'<p class="nota">Seleccione otra apuesta para compararlas.</p>';
 const fila=(titulo,valor)=>`<div class="cu-par">${seleccion.map(({a,p,f})=>`<div>${datoLectura(titulo,valor(a,p,f)||'Sin especificar')}</div>`).join('')}</div>`;
 return `<section class="cu-contraste">${cab}
 ${fila('Territorio y versión',(a,p,f)=>a.espacio+' · '+version(a)+' · Ficha v'+f.numero)}
 ${fila('Apuesta',(a,p)=>nombreApuesta(a,p))}
 ${fila('Solicitud',(a,p)=>p.solicitud)}
 ${fila('Meta',(a,p)=>p.meta)}
 ${fila('Concertación',(a,p)=>[p.legitimidad,p.acuerdo,p.disenso].filter(Boolean).join(' · '))}
 ${fila('Para el encuentro',(a,p)=>p.regional)}
 ${fila('Fuentes',referenciaFT)}
 <div class="cu-par">${seleccion.map(({a,p,f})=>`<div>${botonApuesta(a,f,p)}</div>`).join('')}</div></section>`;
}
function actualizarComparacion(){
 $('#cu-comparar').innerHTML=comparacion();
 $('#cu-hallazgos').innerHTML=resultadosLectura();
 if(UI.comparar.length===2)$('#cu-comparar').scrollIntoView();
 return false;
}
ACC['comparar-apuesta']=d=>{
 const elegidas=UI.comparar??=[];
 if(elegidas.includes(d.ref))UI.comparar=elegidas.filter(k=>k!==d.ref);
 else if(elegidas.length<2)elegidas.push(d.ref);
 else{avisar('Quite una apuesta antes de añadir otra.');return false}
 return actualizarComparacion();
};
ACC['vaciar-comparacion']=()=>{UI.comparar=[];return actualizarComparacion()};
