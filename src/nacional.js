/* Consolidación guiada. Nunca se modifica el contenido de una ficha o un cierre.
   La clave de una apuesta incluye ambos recibos. Una voz adicional solo depende
   del cierre y se identifica por su código dentro de ese territorio. */
const pasosPN=['Identificar coincidencias','Formular la propuesta','Indicadores y metas','Validar y consolidar'];
const chequeosPN=[
 'Verifiqué los testimonios y distinguí las fuentes directas de las adicionales.',
 'Revisé las coincidencias y las diferencias entre territorios.',
 'Contrasté la propuesta con los apartados de las Bases del PND.',
 'Comprobé la fórmula y la unidad de cada indicador.',
 'Verifiqué los plazos, la cobertura y las reglas de agregación.',
 'Identifiqué las entidades responsables y los medios de verificación.',
 'Conservé los disensos y las condiciones pendientes de concertación.',
 'Revisé la propuesta completa para guardar una versión de trabajo.'
];
const formulacionPN=[
 ['titulo','Título de la propuesta','¿Qué cambio se propone?'],
 ['problema','Problema común','Describa la barrera, la población y dónde se presenta.'],
 ['solicitud','Solicitud al PND','Indique la acción propuesta, su alcance y cómo se implementaría.'],
 ['bases','Vinculación con las Bases del PND','Contraste los apartados de las fichas e indique qué modificar o incluir.'],
 ['sector','Sector','Sector principal de la propuesta'],
 ['entidad','Entidades responsables','Entidad líder y aliados territoriales'],
 ['diferencias','Particularidades y acuerdos por resolver','Distinga lo compartido de lo que debe decidir cada territorio.']
];
const tiposPN=['Conteo','Porcentaje','Valor numérico'];
const frecuenciasPN=['Mensual','Trimestral','Semestral','Anual','Al cierre'];
const agregacionesPN=['Serie separada','Acumulado sin duplicados','Valor al corte'];
const medidasPreviasPN=b=>[b.indicador,b.meta].filter(Boolean).join('\n');
const claveExtraPN=(a,x)=>claveVozPN(a,x);
const rotuloRefPN=ref=>{const [c,,,n]=JSON.parse(ref);return c+'-P'+String(n).padStart(3,'0')};
const firmaPN=({a,f,p})=>a.espacio+' · '+codApuesta(a,p.n)+' · '+version(a)+' / v'+f.numero;
const textoPN=v=>String(v??'').trim();
const nuevaMedidaPN=ref=>({ref,tipo:'Conteo',nivel:'Producto',regla:'Serie separada',situacion:'Disponible'});
function borradorPN(){
 const b=trabajoPN().borrador;
 b.extras??=[];b.componentes??={};b.medidas??=[];b.revisado??=[];
 return b;
}
function cambioPN(b){
 b.revisado=[];b.modificado=ahora();
 guardar();
}
function contextoPN(b,as=vigentes()){
 const apuestas=apuestasPN(as),seleccion=apuestas.filter(r=>b.refs.includes(r.ref));
 const obsoletas=b.refs.filter(k=>!seleccion.some(r=>r.ref===k));
 const directas=new Map(),voces=new Map();
 for(const a of as.filter(territorial))for(const x of a.aportes)voces.set(claveExtraPN(a,x),{a,x});
 for(const {a,p} of seleccion)for(const x of origenesFT(a,p))directas.set(claveExtraPN(a,x),{a,x});
 const extras=(b.extras||[]).map(k=>({k,...voces.get(k)}));
 const disensos=seleccion.filter(r=>r.p.acuerdo==='Con disenso');
 return {b,seleccion,apuestas,obsoletas,directas,voces,extras,disensos};
}
// Las coincidencias orientan la lectura. Una coincidencia nunca vincula una voz automáticamente.
function sugerenciasPN(ctx){
 const {seleccion,directas,voces,b}=ctx;
 const preguntas=new Set([...directas.values()].map(r=>r.x.preg));
 const ejes=new Set(seleccion.flatMap(r=>r.p.analisis.map(Number)));
 const q=normalizar((UI.buscarPN||'').trim());
 const lista=[];
 for(const [k,{a,x}] of voces){
  if(directas.has(k)||b.extras.includes(k))continue;
  const mismo=preguntas.has(x.preg)&&!PREG(x.preg)?.f;
  if(q?!normalizar([a.espacio,x.cod,x.dicho,x.propuesta,x.sector,x.poblacion,x.lugar,x.municipio].join(' ')).includes(q):!ejes.has(PREG(x.preg)?.e))continue;
  lista.push({k,a,x,mismo});
 }
 lista.sort((a,b)=>Number(b.mismo)-Number(a.mismo)||a.x.cod.localeCompare(b.x.cod,'es'));
 const limite=UI.limitePN||6;
 return `<p class="nota" role="status">${cantidadPN(lista.length,'intervención','intervenciones')} disponibles · ${q?'Búsqueda en los cierres territoriales':'Primero se muestran las respuestas a las mismas preguntas.'}</p>
 ${lista.slice(0,limite).map(r=>tarjetaVozPN(r,false)).join('')}
 ${lista.length>limite?'<button class="btn chico" data-a="ng-mas">Ver más aportes</button>':''}`;
}
function tarjetaVozPN({k,a,x,mismo},incluida){
 const codigo=JSON.parse(k)[2];
 return `<div class="ng-voz"><div><b>${esc(codigo)}</b> · ${a?esc(a.espacio)+' · '+version(a):'Cierre cambiado'}${mismo?' · Misma pregunta':''}
 <p>${x?esc(x.dicho):'Retire la referencia anterior y busque el aporte en el cierre vigente.'}</p></div>
 <button class="btn chico" data-a="ng-voz" data-ref="${esc(k)}">${incluida?'Retirar':'+ Vincular'}</button></div>`;
}
function origenesPN(ctx){
 const {b,seleccion,extras,obsoletas,directas}=ctx;
 return `<div class="pn-line"><h3>Apuestas seleccionadas</h3>
 <div class="fila"><button class="btn chico" data-a="seccion" data-k="ejes">Comparar territorios</button>
 <button class="btn chico" data-a="seccion" data-k="apuestas">Elegir apuestas</button></div></div>
 ${!b.refs.length?'<p class="pn-estado">Elija «Comparar territorios», abra un eje y pulse «Integrar en propuesta» en cada apuesta que quiera revisar.</p>':''}
 ${obsoletas.map(ref=>`<div class="aviso">Cambió el cierre o la ficha de ${esc(rotuloRefPN(ref))}. <button class="btn chico" data-a="pn-elegir" data-ref="${esc(ref)}">Retirar referencia anterior</button></div>`).join('')}
 <div class="pn-grid">${seleccion.map(r=>`<article><strong>${esc(r.a.espacio)} · ${esc(regionCorta(r.a))}</strong>${detalleApuestaPN(r)}</article>`).join('')}</div>
 <div class="ng-div"><h3>Aportes adicionales de la Comisión</h3>
 <p class="nota">Las fichas conservan sus ${directas.size} fuentes directas. Revise cada testimonio antes de vincularlo como contexto adicional.</p>
 ${extras.map(r=>tarjetaVozPN(r,true)).join('')}
 ${seleccion.length?`<label class="campo"><span>Buscar aportes relacionados</span><input type="search" id="ng-buscar" placeholder="Tema, municipio, territorio o código" value="${esc(UI.buscarPN||'')}"></label><div id="ng-opciones">${sugerenciasPN(ctx)}</div>`:''}</div>`;
}
function campoPN(k,label,valor,op={}){
 const attrs=`data-ng="${k}" ${op.grupo||''}`;
 const holder=`placeholder="${esc(op.ayuda||'')}"`;
 const inner=op.lista?`<select ${attrs}>${op.lista.map(v=>`<option value="${esc(v[0])}" ${v[0]===valor?'selected':''}>${esc(v[1])}</option>`).join('')}</select>`:
 op.lineas?`<textarea rows="${op.lineas}" maxlength="4000" ${attrs} ${holder}>${esc(valor)}</textarea>`:
 `<input type="${op.tipo||'text'}" maxlength="500" ${attrs} value="${esc(valor)}" ${holder} ${op.numero?'inputmode="decimal"':''}>`;
 return `<label class="campo ${op.ancho?'ng-ancho':''}"><span>${esc(label)}</span>${inner}${op.nota?`<small>${esc(op.nota)}</small>`:''}</label>`;
}
const paresPN=lista=>lista.map(k=>[k,k]);
// Se copian textos de las fichas vigentes. Los aportes adicionales no se convierten en acuerdos.
function sugerirCamposPN({seleccion}){
 const unir=(k,rotular=false)=>{
  const vistos=new Set(),lineas=[];
  for(const {a,p} of seleccion){
   const t=textoPN(p[k]).replace(/\.$/,'');
   if(!t||(!rotular&&vistos.has(normalizar(t))))continue;
   vistos.add(normalizar(t));lineas.push(rotular?a.espacio+' · '+t+'.':t);
  }
  return lineas.join(rotular?'\n':' / ');
 };
 const lideres=unir('lider'),aliados=unir('aliados');
 return {problema:unir('hallazgo',true),solicitud:unir('solicitud',true),bases:unir('ubicacion'),
  sector:unir('sector'),entidad:[lideres,aliados&&'Aliados · '+aliados].filter(Boolean).join('\n'),
  diferencias:seleccion.map(({a,p})=>[a.espacio,p.acuerdo,p.disenso||p.regional].filter(Boolean).join(' · ')).join('\n')};
}
function asistirPN(){
 const b=borradorPN(),ctx=contextoPN(b);
 if(mostrarFaltasPN(validarPN(ctx)[0]))return false;
 const sugeridos=sugerirCamposPN(ctx);
 let cambios=0;
 for(const [k,v] of Object.entries(sugeridos)){
  if(!textoPN(b[k])&&v&&v.length<=(k==='sector'?500:4000)){
   b[k]=v;cambios++;
  }
 }
 for(const {ref,p} of ctx.seleccion){
  const c=b.componentes[ref]??={};
  if(!textoPN(c.nombre)&&p.titulo?.length<=500){c.nombre=p.titulo;cambios++}
 }
 if(cambios){b.asistido=true;cambioPN(b)}
 return saltarPN(2);
}
const sentidosPN=['Al menos','Como máximo','Exactamente','Incrementar en','Reducir en'];
const alcancesPN=['Conjunto del componente','Cada unidad por separado','Conjunto y cada unidad'];
const relativoPN=m=>['Incrementar en','Reducir en'].includes(m.sentido);
const decimalPN=v=>Number(textoPN(v).replace(',','.'));
function objetivoPN(m){
 if(!numeroPN(m.meta,m.tipo))return null;
 const n=decimalPN(m.meta);
 if(!relativoPN(m))return n;
 if(m.situacion!=='Disponible'||!numeroPN(m.base,m.tipo))return null;
 return Number((decimalPN(m.base)+(m.sentido==='Reducir en'?-n:n)).toFixed(10));
}
function alertaSentidoPN(m){
 if(m.situacion!=='Disponible'||!numeroPN(m.base,m.tipo))return false;
 const n=objetivoPN(m),base=decimalPN(m.base);
 return n!==null&&(n<base||m.sentido==='Como máximo'&&n>base);
}
function resumenMetaPN(m){
 const n=objetivoPN(m);
 if(n===null)return relativoPN(m)?'Para calcular el cambio hace falta una línea base disponible y un valor de cambio.':'Complete el valor de la meta.';
 return metaPN(m)+' · '+(m.alcance||'Seleccione el alcance')+(m.tipo==='Porcentaje'?' · Calcule cada serie con su propio denominador.':'');
}
function diaCortePN(b){
 const iso=b===trabajoPN().borrador?S.ultimaConsulta:b.corte;
 if(!iso)return '';
 const d=new Date(iso);
 if(!Number.isFinite(d.getTime()))return '';
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
// Una sugerencia corresponde a una medida concreta, nunca se suman metas ni se infiere unanimidad.
function opcionesMedidaPN({a,p,ref}){
 const voces=origenesFT(a,p),lista=[];
 const agregar=(nivel,texto,x)=>{
  if(!textoPN(texto))return;
  const m={...nuevaMedidaPN(ref),nivel,situacion:'Por levantar',origenSugerido:x?.cod||rotuloRefPN(ref)};
  const resultado=nivel==='Resultado';
  const pct=resultado?/porcentaje|%|×\s*100/i.test(texto):/%|porcentaje/i.test(x?.unidad||texto);
  const meta=resultado?(texto.includes('%')?texto:p.meta||''):x?.plazo||texto;
  const anios=[...new Set(meta.match(/\b20(?:2[6-9]|30)\b/g)||[])];
  if(anios.length===1)m.plazo=anios[0];
  m.nombre=texto.split(/\.\s+(?:Meta|Corte|Registrar|Se propone)/i)[0].replace(/\.$/,'').slice(0,500);
  if(pct){
   m.tipo='Porcentaje';
   const partes=m.nombre.replace(/^porcentaje de /i,'').replace(/\s*[×x]\s*100$/i,'').split(/\s+(?:\/|sobre)\s+/i);
   if(partes.length===2)[m.numerador,m.denominador]=partes;
   const valores=[...meta.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)];
   if(valores.length===1)m.meta=valores[0][1];
  }
  if(x?.indicador){
   m.nombre=x.indicador;m.unidad=x.unidad;m.formula=x.reglaConteo;m.fuente=x.fuenteIndicador;
   if(numeroPN(x.valorMeta,m.tipo))m.meta=x.valorMeta;
   if(frecuenciasPN.includes(x.frecuencia))m.frecuencia=x.frecuencia;
   const fecha=isoJornada(x.fechaBase);
   if(fecha&&fecha<=diaCortePN(borradorPN())&&numeroPN(x.lineaBase,m.tipo)&&x.fuenteBase){
    Object.assign(m,{situacion:'Disponible',base:String(x.lineaBase),fechaBase:fechaDia(fecha),fuenteBase:x.fuenteBase});
   }
  }
  if(!pct&&!resultado&&!x?.indicador){
   const partes=texto.match(/^(\d{1,3})\s+([a-záéíóúñ]+)/i);
   if(partes&&!/\s\d{1,3}\s/.test(texto)){m.meta=partes[1];m.unidad=partes[2]}
  }
  if(/\bal menos\b/i.test(meta))m.sentido='Al menos';
  else if(/como m[aá]ximo/i.test(meta))m.sentido='Como máximo';
  const ficha=lecturaFrecuenciaPN(p.seguimiento);
  // Ante dos periodos distintos, la elección debe ser explícita.
  if(ficha)m.frecuencia=m.frecuencia&&m.frecuencia!==ficha?'':ficha;
  lista.push({texto,m});
 };
 if(p.medidas?.length){
  for(const med of p.medidas)agregar('Producto',med.texto,voces.find(x=>x.id===med.id));
 }else{
  const principales=voces.filter(x=>x.indicador);
  if(principales.length)for(const x of principales)agregar('Producto',x.indicador,x);
  else agregar('Producto',p.producto);
 }
 agregar('Resultado',p.resultado);
 return lista;
}
function candidatosPN(ctx){
 return ctx.seleccion.map(r=>`<details class="ng-previo"><summary>${esc(firmaPN(r))} · Indicadores sugeridos</summary>
 ${opcionesMedidaPN(r).map(({texto,m},i)=>`<div class="ng-voz"><div><b>${m.nivel} · ${esc(m.origenSugerido)}</b><p>${esc(texto)}</p></div>
 <button class="btn chico" data-a="ng-adoptar" data-ref="${esc(r.ref)}" data-i="${i}" ${ctx.b.medidas.some(o=>o.ref===r.ref&&o.sugerencia===i)?'disabled>Ya incorporado':'>Adoptar y ajustar'}</button></div>`).join('')}
 </details>`).join('');
}
// Las propuestas históricas conservan el formato y las reglas de su versión.
const actualPN=b=>b===trabajoPN().borrador||b.guia>=3;
function sinSintesisPN(ctx){
 const limpiar=s=>normalizar(textoPN(s)).replace(/[^\p{L}\p{N}]/gu,'');
 const t=limpiar(ctx.b.solicitud);
 if(!t||ctx.seleccion.length<2)return false;
 const textos=ctx.seleccion.map(r=>limpiar(r.p.solicitud)).filter(Boolean);
 return t===limpiar(sugerirCamposPN(ctx).solicitud)||t===textos.join('')||textos.includes(t);
}
function preguntaDecisionPN(b){
 return textoPN(b.pregunta)||'¿Respalda la Comisión incorporar al PND la propuesta «'+(textoPN(b.titulo)||'Título de la propuesta')+'» con las metas territoriales indicadas?';
}
function aportesVinculadosPN({b,extras,seleccion}){
 if(!extras.length)return '';
 const lista=[['','Seleccione el componente'],['comun','Propuesta en su conjunto'],...seleccion.map(r=>[r.ref,rotuloRefPN(r.ref)+' · '+(b.componentes[r.ref]?.nombre||r.p.titulo)])];
 return `<div class="ng-div"><h3>¿Qué respalda cada aporte adicional?</h3>
 <p class="nota">Puede vincular una voz a otro territorio sin cambiar su procedencia.</p>
 ${extras.map(({k,x},i)=>x?`<div class="ng-vinculo"><p><b>${esc(x.cod)}</b> · ${esc(x.dicho)}</p>
 ${campoPN('destino','Respalda',b.destinos?.[k],{grupo:'data-extra="'+i+'"',lista})}</div>`:'').join('')}</div>`;
}
function lecturaFrecuenciaPN(s){
 const t=normalizar(textoPN(s));
 const pares=[['Mensual',/\b(mensual(?:mente)?|cada mes)\b/],['Trimestral',/\b(trimestral(?:mente)?|cada trimestre)\b/],['Semestral',/\b(semestral(?:mente)?|cada semestre)\b/],['Anual',/\b(anual(?:mente)?|cada ano)\b/],['Al cierre',/\bal cierre\b/]];
 const r=pares.filter(([,re])=>re.test(t));
 return r.length===1?r[0][0]:'';
}
function contrastePN(m,r){
 if(!r)return {fuentes:[],diferencias:[]};
 const ficha=lecturaFrecuenciaPN(r.p.seguimiento);
 const x=origenesFT(r.a,r.p).find(x=>x.cod===m.origenSugerido);
 const aporte=lecturaFrecuenciaPN(x?.frecuencia);
 const fuentes=[aporte&&'Aporte '+x.cod+' · '+aporte,ficha&&'Ficha · '+ficha].filter(Boolean);
 const diferencias=[];
 if(aporte&&ficha&&aporte!==ficha)diferencias.push('El aporte y la ficha proponen distintas periodicidades.');
 else if((ficha||aporte)&&m.frecuencia&&m.frecuencia!==(ficha||aporte))diferencias.push('La periodicidad elegida difiere de la fuente.');
 if(m.sugerencia!=null){
  const original=opcionesMedidaPN(r)[m.sugerencia]?.m;
  if(original){
   if(original.meta&&m.meta&&numeroPN(m.meta,m.tipo)&&objetivoPN(m)!==null&&decimalPN(original.meta)!==objetivoPN(m))diferencias.push('La meta sugerida era '+original.meta+' '+(unidadPN(original)||'')+'.');
   if(original.plazo&&m.plazo&&m.plazo!==original.plazo)diferencias.push('El año sugerido era '+original.plazo+'.');
   if(original.unidad&&m.unidad&&m.tipo!=='Porcentaje'&&normalizar(textoPN(m.unidad))!==normalizar(textoPN(original.unidad)))diferencias.push('La unidad sugerida era '+original.unidad+'.');
   if(original.tipo!==m.tipo)diferencias.push('La medición sugerida era '+original.tipo+'.');
  }
 }
 return {fuentes,diferencias};
}
function diferenciaMedidaPN(m,r,i){
 const {fuentes,diferencias}=contrastePN(m,r);
 return `<div class="ng-ancho" data-contraste>
 <div class="nota" data-origen>${esc(fuentes.join(' / '))}</div>
 <div data-explica ${diferencias.length||m.explicacion?'':'hidden'}>
 <p class="pn-estado pn-alert" data-alerta>${esc(diferencias.join(' '))}</p>
 ${campoPN('explicacion','¿Qué criterio adopta la Comisión y por qué?',m.explicacion,{grupo:'data-medida="'+i+'"',lineas:2,ayuda:'Identifique el dato elegido y la razón del ajuste.'})}</div></div>`;
}
function formularPN(ctx){
 const {seleccion,b}=ctx;
 const pistas=k=>[...new Set(seleccion.map(r=>textoPN(r.p[k]).replace(/\.$/,'')).filter(Boolean))].join(' / ');
 return `<div class="pn-line"><h3>Solicitud común y alcance</h3><button class="btn chico" data-a="ng-asistir">Completar vacíos desde las fichas</button></div>
 ${b.asistido?'<p class="pn-estado">Borrador asistido · Revise las referencias, redacte una solicitud común y defina el título y el tratamiento de los disensos. Se conservan sus ediciones al completar vacíos.</p>':''}
 <div class="ng-guia"><b>¿Qué acción nacional une las solicitudes?</b> Indique quién actuará, para qué población y mediante qué medida. Mantenga las metas en sus territorios.
 <p id="ng-sintesis" class="pn-estado pn-alert" ${sinSintesisPN(ctx)?'':'hidden'}>La solicitud aún reproduce el texto territorial. Redacte una medida común antes de continuar.</p></div>
 <div class="ng-form">
 ${formulacionPN.map(([k,t,ayuda])=>campoPN(k,t,b[k],{ayuda,lineas:['titulo','sector'].includes(k)?0:3,ancho:['titulo','diferencias','bases'].includes(k),nota:b.asistido?'':k==='bases'?pistas('ubicacion'):k==='entidad'?pistas('lider'):k==='sector'?pistas('sector'):''})).join('')}
 ${campoPN('pregunta','Pregunta para la decisión de la Comisión',b.pregunta,{ancho:true,ayuda:'Opcional. Puede precisar la pregunta sugerida.',nota:preguntaDecisionPN({...b,pregunta:''})})}</div>
 <div class="ng-div"><h3>Componentes territoriales</h3><p class="nota">Precise cómo contribuye cada apuesta a la solicitud común. El estado de concertación se conserva al exportar.</p></div>
 <div class="pn-grid">${seleccion.map(r=>{
 const {ref,p}=r,c=b.componentes[ref]||{},grupo=`data-componente="${esc(ref)}"`;
 return `<article><b>${esc(firmaPN(r))}</b><p>${esc(p.solicitud)}</p>
 ${campoPN('nombre','Componente',c.nombre,{grupo,ayuda:p.titulo})}
 <div class="pn-estado ${p.acuerdo==='Con disenso'?'pn-alert':''}"><b>${esc(p.acuerdo)}</b> · ${esc(p.disenso||p.legitimidad)}</div>
 ${p.acuerdo==='Con disenso'?campoPN('tratamiento','¿Cómo se tramitará el disenso?',c.tratamiento,{grupo,lineas:3,ayuda:'Describa las alternativas, quién las revisará y cuándo.'}):''}</article>`;
 }).join('')||'<p>Elija las apuestas en el paso 1.</p>'}</div>${aportesVinculadosPN(ctx)}`;
}
function formulaPN(m){
 return m.tipo==='Porcentaje'?'('+textoPN(m.numerador)+') / ('+textoPN(m.denominador)+') × 100':m.formula;
}
const unidadPN=m=>m.tipo==='Porcentaje'?'%':m.unidad;
function metaPN(m){
 const n=objetivoPN(m),rel=relativoPN(m);
 const meta=[m.sentido,m.meta,rel&&m.tipo==='Porcentaje'?'puntos porcentuales':unidadPN(m)].filter(Boolean).join(' ');
 return [meta,rel&&n!==null?'Hasta '+String(n).replace('.',',')+' '+(unidadPN(m)||''):null,m.plazo].filter(Boolean).join(' · ');
}
function listaPendientesPN(errores){
 const grupos=new Map(),generales=[];
 for(const e of errores){
  if(e.i==null){generales.push(e);continue}
  if(!grupos.has(e.i))grupos.set(e.i,[]);
  grupos.get(e.i).push(e);
 }
 const lista=[...grupos].map(([i,items])=>`<button type="button" class="btn chico" data-a="ng-pendiente" data-i="${i}" data-campo="${items[0].campo}">Indicador ${i+1} · ${cantidadPN(items.length,'pendiente')}</button>`).join('');
 return alertaPN(generales)+(lista?`<div class="ng-guia"><b>Revise cada indicador</b><div class="fila">${lista}</div></div>`:'');
}
function accionesPendientesPN(errores,i){
 return errores.filter(e=>e.i===i).map(e=>`<button type="button" data-a="ng-pendiente" data-i="${i}" data-campo="${e.campo}">${esc(e.msg.split(' · ').slice(1).join(' · '))}</button>`).join('');
}
function actualizarPendientesPN(errores){
 document.querySelectorAll('.ng-medida').forEach(el=>{
  const i=+el.dataset.ind,n=errores.filter(e=>e.i===i).length;
  el.querySelector('.ng-cuenta').textContent=n?cantidadPN(n,'pendiente'):'Completo';
  el.querySelector('.ng-cuenta').classList.toggle('listo',!n);
  el.querySelector('.ng-pendientes').innerHTML=accionesPendientesPN(errores,i);
 });
}
function indicadorPN(m,i,ctx,errores){
 const cuantos=errores.filter(e=>e.i===i).length;
 const grupo=`data-medida="${i}"`,ref=ctx.seleccion.find(r=>r.ref===m.ref);
 const campo=(k,t,op={})=>campoPN(k,t,m[k],{grupo,...op});
 const seleccion=(k,t,list)=>campo(k,t,{lista:[['','Seleccione…'],...paresPN(list)]});
 const anterior=ctx.b.medidas.slice(0,i).reverse().find(o=>o.ref===m.ref&&validoPN(o.verifica));
 const porcentaje=m.tipo==='Porcentaje',pendiente=m.situacion==='Por levantar';
 const refs=[['','Seleccione el componente'],...ctx.seleccion.map(r=>[r.ref,rotuloRefPN(r.ref)+' · '+(ctx.b.componentes[r.ref]?.nombre||r.p.titulo)])];
 return `<details class="ng-medida" data-ind="${i}" ${i===UI.medidaAbiertaPN?'open':''}><summary>
 <span>${i+1}. ${esc(m.nombre||'Nuevo indicador')}</span><span class="nota">${ref?esc(ref.a.espacio):'Sin componente'} · ${esc(m.meta?metaPN(m):'Meta por definir')}</span><span class="ng-cuenta ${cuantos?'':'listo'}">${cuantos?cantidadPN(cuantos,'pendiente'):'Completo'}</span></summary>
 <div class="ng-pendientes">${accionesPendientesPN(errores,i)}</div>
 <div class="ng-form">${m.origenSugerido?`<p class="ng-ancho nota">Adaptado de ${esc(m.origenSugerido)} · Compruebe la fórmula, la meta y la vigencia de la fuente.</p>`:''}
 ${m.origenSugerido?`<details class="ng-ancho ng-fuente ng-calculo"><summary>Revisar cálculo y fuente · ${esc(m.nivel)} · ${esc(m.tipo)}</summary><div class="ng-form">`:''}
 ${campo('ref','Componente y fuente',{lista:refs,ancho:true})}
 ${ref?`<details class="ng-ancho ng-fuente"><summary>Consultar referencia territorial · ${esc(codApuesta(ref.a,ref.p.n))}</summary>
 ${[['Producto',ref.p.producto],['Resultado',ref.p.resultado],['Línea base',ref.p.linea],['Meta',ref.p.meta],['Seguimiento',ref.p.seguimiento]].map(([k,v])=>datoLectura(k,v)).join('')}</details>`:''}
 ${campo('nombre','Nombre del indicador',{ancho:true,ayuda:'¿Qué se verificará y en qué población o territorio?'})}
 ${seleccion('nivel','Nivel',['Producto','Resultado'])}${seleccion('tipo','Medición',tiposPN)}
 ${porcentaje?campo('numerador','Numerador',{lineas:2,ayuda:'Casos que cumplen el criterio'})+campo('denominador','Denominador',{lineas:2,ayuda:'Población elegible en el mismo periodo'})+
 '<p class="ng-ancho nota">Numerador / denominador × 100. Si el denominador es cero, se registra «No aplica». Cada porcentaje conserva su propia serie.</p>':
 campo('unidad','Unidad de medida',{ayuda:'Ej. puestos operativos'})+campo('formula','Fórmula o regla de conteo',{lineas:2,ayuda:'Indique qué cuenta y cómo evita duplicados.'})}
 ${m.origenSugerido?'</div></details>':''}
 <h4 class="ng-ancho">Punto de partida y meta</h4>
 ${seleccion('situacion','Línea base',['Disponible','Por levantar'])}
 ${pendiente?campo('plan','Plan para levantar la línea base',{lineas:2,ayuda:'Responsable, fuente y plazo previsto'}):campo('base','Valor de la línea base',{numero:true})+campo('fechaBase','Fecha de la línea base',{ayuda:'dd/mm/aaaa',nota:'Corte de fuentes · '+fechaDia(diaCortePN(ctx.b))})+campo('fuenteBase','Fuente de la línea base')}
 ${seleccion('sentido','¿Qué se debe cumplir?',sentidosPN)}
 ${campo('meta',relativoPN(m)?(porcentaje?'Cambio en puntos porcentuales':'Magnitud del cambio'):porcentaje?'Meta (%)':'Meta numérica',{numero:true,ayuda:porcentaje?'0 a 100':'Un único valor'})}
 ${campo('plazo','Año de cumplimiento',{ayuda:'2026 a 2030',numero:true})}
 ${seleccion('alcance','¿Dónde debe cumplirse?',alcancesPN)}
 ${m.alcance&&m.alcance!==alcancesPN[0]?campo('unidadAlcance','¿En qué unidades se comprobará?',{ancho:true,ayuda:'Por ejemplo, cada puesto de salud'}):porcentaje&&m.alcance?campo('detalle','Desglose para seguimiento (opcional)',{ancho:true,ayuda:'Ej. Informar por puesto, sin mínimo individual.',nota:'El cumplimiento se calcula con los totales. Un buen resultado conjunto puede ocultar diferencias entre unidades.'}):''}
 <div class="ng-ancho pn-estado" data-resumen-meta aria-live="polite">${esc(resumenMetaPN(m))}</div>
 <div class="ng-ancho" data-motivo ${alertaSentidoPN(m)||m.justificacion?'':'hidden'}>${campo('justificacion','Justifique la dirección de la meta frente a la línea base',{lineas:2,ayuda:'Explique por qué este cambio es deseable o ajuste el valor.'})}</div>
 <h4 class="ng-ancho">Seguimiento</h4>
 ${anterior&&!m.verifica?`<div class="ng-ancho"><button class="btn chico" data-a="ng-reutilizar" data-i="${i}" data-desde="${ctx.b.medidas.indexOf(anterior)}">Usar el mismo verificador · ${esc(anterior.verifica)}</button></div>`:''}
 ${campo('verifica','Quién verifica',{ayuda:'Entidad o instancia responsable'})}
 ${campo('fuente','Medio de verificación',{ayuda:'Registro, informe o acta'})}
 ${seleccion('frecuencia','Periodicidad',frecuenciasPN)}
 ${porcentaje?campo('periodo','Periodo de evaluación',{ayuda:'Ej. último semestre del año meta'})+campo('criterioResultado','¿Cuándo se cumple el criterio?',{ancho:true,lineas:2,ayuda:'Defina qué cuenta, en qué plazo y con qué soporte.'}):''}
 ${diferenciaMedidaPN(m,ref,i)}
 ${porcentaje?'<p class="ng-ancho pn-estado">Agregación · Serie separada. Los porcentajes no se suman ni se promedian.</p>':seleccion('regla','Criterio de agregación',agregacionesPN)}
 ${m.regla==='Acumulado sin duplicados'&&!porcentaje?campo('criterio','¿Cómo se identifican y excluyen duplicados?',{lineas:2}):''}
 </div><div class="pn-line"><button class="btn chico" data-a="ng-quitar" data-i="${i}">Eliminar indicador</button>
 <button class="btn chico" data-a="ng-plegar" data-i="${i}">Cerrar indicador</button></div></details>`;
}
function indicadoresPN(ctx,errores){
 const b=ctx.b;
 return `<h3>Indicadores por componente</h3><p class="nota">Abra una ficha y elija «Adoptar y ajustar» para reutilizar los datos disponibles. También puede agregar un indicador en blanco.</p>
 ${candidatosPN(ctx)}<h3>Indicadores de la propuesta</h3><p class="nota">Asigne al menos un indicador a cada componente. Separe los productos de los resultados y registre cada unidad por separado.</p>
 ${medidasPreviasPN(b)?`<details class="ng-previo" open><summary>Referencia de la versión anterior</summary>${datoLectura('Indicador original',b.indicador)}${datoLectura('Meta original',b.meta)}<p>Traslade las medidas a los campos de esta versión. La copia anterior se conserva.</p></details>`:''}
 ${b.medidas.map((m,i)=>indicadorPN(m,i,ctx,errores[2])).join('')}
 <button class="btn" data-a="ng-agregar" ${ctx.seleccion.length?'':'disabled'}>+ Agregar indicador</button>
 ${ctx.seleccion.length?'':'Vincule una apuesta en el primer paso.'}`;
}

// Validaciones deterministas. La pertinencia de la propuesta queda a cargo del revisor.
function numeroPN(s,tipo){
 const v=textoPN(s);
 if(!/^-?\d+(?:[.,]\d+)?$/.test(v))return false;
 const n=Number(v.replace(',','.'));
 if(tipo==='Conteo')return Number.isSafeInteger(n)&&n>=0;
 if(tipo==='Porcentaje')return n>=0&&n<=100;
 return Number.isFinite(n);
}
function niegaDisensoPN(s){
 const t=normalizar(textoPN(s));
 return /^(ninguno|no aplica|n\/a)\b/.test(t)||/\b(sin (?:ningun )?(?:disensos?|desacuerdos?|diferencias|objeciones)|no (?:hay|hubo|existen?|se (?:registraron|presentaron)) (?:disensos?|desacuerdos?|diferencias)|(?:consenso|acuerdo) (?:total|unanime)|por unanimidad|unanimidad total|todos (?:estan|estuvieron) de acuerdo|todas las partes (?:estan|estuvieron) de acuerdo)\b/.test(t.replace(/\bno (hay|hubo|existe) (consenso|acuerdo) (total|unanime)\b/g,''));
}
const validoPN=s=>!!textoPN(s)&&!/^(?:por (?:definir|determinar|confirmar|completar|establecer)|pendiente|sin (?:definir|datos?|informacion)|n\/?a|no aplica|tbd|[-?.]+)[.\s]*$/.test(normalizar(textoPN(s)));
function validarPN(ctx){
 const {b,seleccion,obsoletas,extras,directas,disensos}=ctx;
 const errores=[[],[],[],[]],corte=diaCortePN(b);
 const falta=(paso,msg,i,campo)=>errores[paso-1].push({msg,i,campo});
 if(!seleccion.length)falta(1,'Vincule al menos una apuesta vigente.');
 if(obsoletas.length||extras.some(r=>!r.x))falta(1,'Hay referencias desactualizadas. Retírelas y revise las nuevas fuentes.');
 if(extras.some(r=>directas.has(r.k)))falta(1,'Retire la fuente adicional que ahora figura como directa.');
 if(seleccion.some(({a,p})=>!p.ids.length||origenesFT(a,p).length!==p.ids.length))falta(1,'Revise las fuentes directas incompletas de la ficha original.');
 for(const [k,t] of formulacionPN)if(!validoPN(b[k]))falta(2,'Complete «'+t+'».');
 if(actualPN(b)){
  if(sinSintesisPN(ctx))falta(2,'Formule una solicitud nacional que articule los territorios.');
  if(textoPN(b.pregunta)&&(!validoPN(b.pregunta)||!textoPN(b.pregunta).endsWith('?')))falta(2,'Termine la pregunta de decisión con ? o déjela vacía para usar la sugerida.');
  for(const {k,x} of extras)if(x&&b.destinos?.[k]!=='comun'&&!seleccion.some(r=>r.ref===b.destinos?.[k]))falta(2,x.cod+' · Indique qué componente respalda.');
 }
 if(disensos.length&&[b.titulo,b.problema,b.solicitud,b.diferencias].some(niegaDisensoPN))falta(2,'La síntesis contradice un disenso registrado. Conserve las posiciones de las partes.');
 for(const {ref,p} of seleccion){
  const c=b.componentes[ref],cod=rotuloRefPN(ref);
  if(!validoPN(c?.nombre))falta(2,cod+' · Defina el componente.');
  if(p.acuerdo==='Con disenso'&&(!validoPN(c?.tratamiento)||niegaDisensoPN(c.tratamiento)||niegaDisensoPN(c.nombre)))falta(2,cod+' · Indique cómo se resolverá el disenso sin omitir ninguna posición.');
  if(!b.medidas.some(m=>m.ref===ref))falta(3,cod+' · Falta un indicador.');
 }
 if(!b.medidas.length&&!seleccion.length)falta(3,'Agregue un indicador después de elegir las apuestas.');
 const vistos=new Set();
 b.medidas.forEach((m,i)=>{
  const err=(campo,msg)=>falta(3,'Indicador '+(i+1)+' · '+msg,i,campo);
  const pct=m.tipo==='Porcentaje';
  if(!seleccion.some(r=>r.ref===m.ref))err('ref', 'Elija un componente vigente.');
  if(!validoPN(m.nombre))err('nombre', 'Falta el nombre.');
  if(!tiposPN.includes(m.tipo)||!['Producto','Resultado'].includes(m.nivel))err('tipo', 'Revise el nivel y el tipo de medición.');
  if(pct){
   if(!validoPN(m.numerador)||!validoPN(m.denominador)||normalizar(textoPN(m.numerador))===normalizar(textoPN(m.denominador)))err(!validoPN(m.numerador)?'numerador':'denominador', 'Diferencie el numerador de la población de referencia.');
   if(m.regla!=='Serie separada')err('tipo', 'Los porcentajes deben conservarse por separado.');
  }else{
   if(!validoPN(m.formula)||!validoPN(m.unidad))err(!validoPN(m.unidad)?'unidad':'formula', 'Complete la unidad y la regla de cálculo.');
   if(/%|porcentaje|por ciento/i.test(m.unidad||''))err('tipo', 'Use el tipo Porcentaje y defina sus dos términos.');
   if(!agregacionesPN.includes(m.regla)||m.regla==='Acumulado sin duplicados'&&!validoPN(m.criterio))err(m.regla==='Acumulado sin duplicados'?'criterio':'regla', 'Precise cómo se evitan duplicados.');
  }
  if(!numeroPN(m.meta,m.tipo))err('meta', pct?'Ingrese un porcentaje único de 0 a 100.':m.tipo==='Conteo'?'La meta debe ser un entero no negativo.':'Indique una meta numérica.');
  if(!/^(202[6-9]|2030)$/.test(m.plazo||''))err('plazo', 'El plazo debe estar entre 2026 y 2030.');
  if(!sentidosPN.includes(m.sentido))err('sentido', 'Seleccione cómo debe cumplirse la meta.');
  if(!alcancesPN.includes(m.alcance)||m.alcance!==alcancesPN[0]&&!validoPN(m.unidadAlcance))err(!alcancesPN.includes(m.alcance)?'alcance':'unidadAlcance', 'Precise si la meta se exige en conjunto, en cada unidad o en ambos.');
  if(relativoPN(m)){
   if(m.situacion!=='Disponible')err('situacion', 'Para medir un cambio debe disponer de una línea base.');
   if(!(decimalPN(m.meta)>0))err('meta', 'Indique un cambio positivo y elija el sentido.');
   const final=objetivoPN(m);
   if(final!==null&&!numeroPN(final,m.tipo))err('meta', 'El valor final queda fuera del rango de la medición.');
  }
  if(alertaSentidoPN(m)&&!validoPN(m.justificacion))err('justificacion', 'Justifique la dirección de la meta frente a la línea base.');
  if(m.situacion==='Por levantar'){
   if(!validoPN(m.plan))err('plan', 'Defina cómo y cuándo levantar la línea base.');
  }else{
   const fecha=isoJornada(m.fechaBase);
   if(m.situacion!=='Disponible'||!numeroPN(m.base,m.tipo)||!validoPN(m.fuenteBase))err(!numeroPN(m.base,m.tipo)?'base':'fuenteBase', 'Revise el valor y la fuente de la línea base.');
   if(!fecha||+fecha.slice(0,4)>+m.plazo)err('fechaBase', 'Revise la fecha de línea base y el año meta.');
   else if(!corte||fecha>corte)err('fechaBase', 'La línea base debe constar al corte de fuentes ('+fechaDia(corte)+'). Si falta verificarla, elija «Por levantar».');
  }
  if(!validoPN(m.fuente)||!frecuenciasPN.includes(m.frecuencia))err(!validoPN(m.fuente)?'fuente':'frecuencia', 'Indique el medio de verificación y la periodicidad.');
  if(actualPN(b)){
   if(!validoPN(m.verifica))err('verifica','Identifique quién verifica la medición.');
   if(pct&&!validoPN(m.periodo))err('periodo','Precise el periodo de evaluación.');
   if(pct&&!validoPN(m.criterioResultado))err('criterioResultado','Defina el criterio de cumplimiento.');
   const {diferencias}=contrastePN(m,seleccion.find(r=>r.ref===m.ref));
   if(diferencias.length&&!validoPN(m.explicacion))err('explicacion','Explique el criterio elegido ante las diferencias con la fuente.');
  }
  const k=JSON.stringify([m.ref,normalizar(textoPN(m.nombre)),m.plazo]);
  if(vistos.has(k))err('nombre', 'Se repiten el nombre, el componente y el plazo.');
  vistos.add(k);
 });
 if(!validoPN(b.responsable))falta(4,'Identifique a quien revisa la propuesta.');
 if(!chequeosPN.every((_,i)=>b.revisado[i]===true))falta(4,'Complete la lista de verificación.');
 return errores;
}
function alertaPN(errores){
 return errores.length?`<div class="aviso ng-avisos" role="alert"><ul>${errores.map(e=>`<li>${esc(e.msg)}</li>`).join('')}</ul></div>`:'';
}
function revisionPN(ctx,errores){
 const {b,seleccion,extras,disensos}=ctx;
 return `<h3>${esc(b.titulo||'Propuesta por completar')}</h3>
 <p>${esc(b.solicitud)}</p>
 ${errores.slice(0,3).map((grupo,i)=>grupo.length?`<div class="ng-div"><button class="btn chico" data-a="ng-ir" data-n="${i+1}">Corregir · ${pasosPN[i]}</button>${i===2?listaPendientesPN(grupo):alertaPN(grupo)}</div>`:'').join('')}
 ${vistasPN(ctx,errores)}
 <details class="ng-previo"><summary>Contenido y procedencia</summary>
 ${formulacionPN.slice(1).map(([k,t])=>datoLectura(t,b[k])).join('')}
 ${seleccion.map(r=>`<h3>${esc(firmaPN(r))}</h3>${datoLectura('Componente',b.componentes[r.ref]?.nombre)}${datoLectura('Fuentes de la ficha',referenciaFT(r.a,r.p))}${datoLectura('Concertación',r.p.acuerdo)}`).join('')}
 ${extras.map(r=>r.x?datoLectura('Aporte adicional · '+r.x.cod,r.x.dicho):'').join('')}</details>
 ${disensos.map(r=>`<div class="pn-estado pn-alert"><b>Disenso · ${esc(r.a.espacio)}</b><p>${esc(r.p.disenso)}</p>${datoLectura('Tratamiento propuesto',b.componentes[r.ref]?.tratamiento)}</div>`).join('')}
 <h3>Metas por componente</h3>
 ${b.medidas.map((m,i)=>`<details class="ng-previo"><summary>${i+1}. ${esc(m.nombre||'Sin nombre')} · ${esc(metaPN(m))}</summary>
 ${filasMedidaPN(m,b).map(([k,v])=>datoLectura(k,v)).join('')}</details>`).join('')}
 <p class="nota">Los indicadores se presentan por separado. La validación local no cambia el estado de concertación.</p>
 <div class="ng-div">${campoPN('responsable','Responsable de la revisión',b.responsable,{ayuda:'Nombre y función'})}</div>
 <h3>Verificación metodológica</h3><div class="ng-checks">
 ${chequeosPN.map((k,i)=>`<label><input type="checkbox" data-check-pn="${i}" ${b.revisado[i]?'checked':''}>${esc(k)}</label>`).join('')}</div>
 <p class="nota">La lista se reinicia al cambiar la propuesta o sus fuentes. Corregir el nombre del responsable conserva las comprobaciones.</p>`;
}
function historialPN(t,as){
 return `<section class="hoja ng-hist"><h2>Versiones locales</h2>
 ${[...t.versiones].reverse().map(v=>{
  const {obsoletas,extras}=contextoPN(v,as);
  const caduca=obsoletas.length||extras.some(r=>!r.x);
  const anterior=t.versiones.some(o=>o.id===v.id&&o.numero>v.numero);
  return `<div class="cu-resumen"><div><strong>${esc(v.titulo)} · v${v.numero}</strong>
  <p class="nota">${esc(v.responsable)} · ${esc(cortePN(v.fecha))} · ${cantidadPN(v.refs.length,'apuesta')} · ${caduca?'Fuentes cambiadas':anterior?'Versión anterior':v.guia?'Validada localmente':'Formato anterior'}</p></div>
  <div class="fila">${!caduca&&!anterior?`${v.guia>=2?`<button class="btn chico" data-a="ng-hoja" data-id="${esc(v.id)}" data-n="${v.numero}">Hoja de decisión · DOCX</button>`:''}<button class="btn chico" data-a="pn-word" data-id="${esc(v.id)}" data-n="${v.numero}">${v.guia>=2?'Soporte técnico':'Propuesta anterior'} · DOCX</button>`:''}
  <button class="btn chico" data-a="pn-revisar" data-id="${esc(v.id)}" data-n="${v.numero}">Abrir revisión</button></div></div>`;
 }).join('')||'<p class="nota">Aquí podrá descargar el Word de cada propuesta vigente.</p>'}</section>`;
}
function panelNacional(cons){
 const t=trabajoPN(),b=borradorPN(),ctx=contextoPN(b,cons),n=b.paso||1;
 const errores=validarPN(ctx);
 const cuerpo=[origenesPN,formularPN,indicadoresPN,revisionPN][n-1](ctx,errores);
 return `<section class="hoja pn-nacional ng">
 <div class="pn-line"><h2>Consolidación nacional</h2><button class="btn chico" data-a="pn-nueva">Nuevo borrador</button></div>
 <p class="nota">Trabajo local en este navegador. Descargue la versión validada antes de cambiar de equipo.</p>
 <nav aria-label="Pasos de consolidación" class="ng-ruta">${pasosPN.map((t,i)=>`<button data-a="ng-ir" data-n="${i+1}" ${i+1===n?'aria-current="step"':''}><span>${!errores[i].length?'✓':i+1}</span>${t}</button>`).join('')}</nav>
 <div class="ng-balance"><b>Paso ${n} de 4</b>
 <span>${cantidadPN(ctx.seleccion.length,'apuesta')}</span><span>${cantidadPN(ctx.directas.size,'fuente directa','fuentes directas')}</span><span>${ctx.extras.length} adicionales</span><span>${cantidadPN(b.medidas.length,'indicador','indicadores')}</span>
 ${ctx.disensos.length?`<b class="pn-alert">${cantidadPN(ctx.disensos.length,'disenso')}</b>`:''}</div>
 ${cuerpo}<div id="ng-errores"></div>
 <div class="pn-line ng-pie"><span class="nota" id="pn-aviso" role="status">${esc(ARCH.errorLocal||'Borrador local')}</span>
 <div class="fila">${n>1?`<button class="btn" data-a="ng-ir" data-n="${n-1}">Anterior</button>`:''}
 ${n===1&&ctx.seleccion.length?'<button class="btn principal" data-a="ng-asistir">Construir borrador desde las fichas</button>':''}
 ${n<4?`<button class="btn ${n===1?'':'principal'}" data-a="ng-seguir">${n===1?(b.titulo||b.solicitud?'Continuar con mi borrador':'Formular manualmente'):'Continuar · '+pasosPN[n]} ${icono('seguir')}</button>`:'<button class="btn principal" data-a="pn-validar">Validar y guardar versión</button>'}</div></div>
 </section>${historialPN(t,cons)}`;
}

// Al editar se invalidan las confirmaciones, sin tocar las versiones guardadas.
function guardarCampoPN(el){
 const b=borradorPN(),{ng:k,componente,medida}=el.dataset;
 if(componente&&!b.refs.includes(componente))return;
 const extra=el.dataset.extra;
 const obj=extra!=null?(b.destinos??={}):componente?(b.componentes[componente]??={}):medida!=null?b.medidas[+medida]:b;
 const clave=extra!=null?b.extras[+extra]:k;
 if(!obj||!clave||obj[clave]===el.value)return;
 obj[clave]=el.value;
 if(k==='ref'){delete obj.origenSugerido;delete obj.sugerencia}
 if(k==='alcance'&&obj.alcance===alcancesPN[0])delete obj.unidadAlcance;
 if(k==='tipo'&&el.value==='Porcentaje')obj.regla='Serie separada';
 if(k==='responsable'){b.modificado=ahora();guardar()}
 else cambioPN(b);
 const aviso=$('#pn-aviso');
 if(aviso)aviso.textContent=ARCH.errorLocal||ARCH.conflicto?'Revise el guardado local.':'Borrador local · '+hora(S.guardado);
 if(k!=='responsable'&&$('.ng-checks'))document.querySelectorAll('[data-check-pn]').forEach(e=>e.checked=false);
 const paso=b.paso||1;
 if([2,3,4].includes(paso)){
  const ctx=contextoPN(b),faltas=validarPN(ctx);
  if(paso===2){
   $('#ng-sintesis').hidden=!sinSintesisPN(ctx);
   if(k==='titulo')$('[data-ng=pregunta]').closest('label').querySelector('small').textContent=preguntaDecisionPN({...b,pregunta:''});
  }
  document.querySelectorAll('.ng-ruta button span').forEach((v,i)=>v.textContent=faltas[i].length?i+1:'✓');
  if(paso===3){
   actualizarPendientesPN(faltas[2]);
   const panel=el.closest('.ng-medida');
   if(panel){
    const {diferencias,fuentes}=contrastePN(obj,ctx.seleccion.find(r=>r.ref===obj.ref));
    panel.querySelector('[data-explica]').hidden=!(diferencias.length||obj.explicacion);
    panel.querySelector('[data-alerta]').textContent=diferencias.join(' ');
    panel.querySelector('[data-origen]').textContent=fuentes.join(' / ');
   }
  }
  if($('#ng-errores').childElementCount)$('#ng-errores').innerHTML=paso===3?listaPendientesPN(faltas[2]):alertaPN(faltas[paso-1]);
 }
 if(medida!=null){
  const panel=el.closest('.ng-medida'),cab=panel.querySelector('summary');
  panel.querySelector('[data-resumen-meta]').textContent=resumenMetaPN(obj);
  panel.querySelector('[data-motivo]').hidden=!(alertaSentidoPN(obj)||obj.justificacion);
  cab.firstElementChild.textContent=(+medida+1)+'. '+(obj.nombre||'Nuevo indicador');
  cab.querySelector('.nota').textContent=(obj.ref?rotuloRefPN(obj.ref):'Sin componente')+' · '+(obj.meta?metaPN(obj):'Meta por definir');
 }
}
function abrirMedidaPN(i,k){
 UI.medidaAbiertaPN=i;
 pintar();
 const nodo=$('.ng-medida[data-ind="'+i+'"]');
 if(!nodo)return;
 if(k){
  const el=nodo.querySelector('[data-ng="'+k+'"]');
  if(el?.closest('.ng-calculo'))el.closest('.ng-calculo').open=true;
  el?.focus({preventScroll:true});
 }
 else nodo.scrollIntoView({block:'start'});
}
function saltarPN(n){
 borradorPN().paso=n;
 guardar();pintar();$('.ng')?.scrollIntoView({block:'start'});return false;
}
document.addEventListener('input',({target:el})=>{
 if(el.id==='ng-buscar'){
  UI.buscarPN=el.value;UI.limitePN=6;
  $('#ng-opciones').innerHTML=sugerenciasPN(contextoPN(borradorPN()));
 }else if(el.matches('input[data-ng],textarea[data-ng]'))guardarCampoPN(el);
});
document.addEventListener('change',({target:el})=>{
 if(el.matches('[data-check-pn]')){
  const b=borradorPN();b.revisado[+el.dataset.checkPn]=el.checked;guardar();
  const ok=b.revisado.filter(Boolean).length;
  $('#pn-aviso').textContent=ok+' de 8 comprobaciones';
  $('.ng-ruta [aria-current] span').textContent=ok===8&&validoPN(b.responsable)?'✓':'4';
  $('#ng-errores').innerHTML='';
 }
 if(el.matches('select[data-ng]')){
  const {ng,medida}=el.dataset;
  guardarCampoPN(el);
  if(['ref','tipo','regla','situacion','sentido','alcance'].includes(ng))abrirMedidaPN(+medida,ng);
 }
});
function reemplazarPN(t){
 const b=t.borrador;
 return !(b.modificado||b.refs.length||camposPN.some(([k])=>b[k]))||confirm('¿Reemplazar el borrador en curso? Se conservarán las versiones validadas.');
}
function versionPN(d){
 return trabajoPN().versiones.find(v=>v.id===d.id&&v.numero===+d.n);
}
function mostrarFaltasPN(errores){
 if(!errores.length)return false;
 $('#ng-errores').innerHTML=borradorPN().paso===3?listaPendientesPN(errores):alertaPN(errores);
 $('#ng-errores').scrollIntoView({block:'center'});
 return true;
}
Object.assign(ACC,{
 'pn-elegir':d=>{
  const b=borradorPN();
  const sugeridos=b.asistido?sugerirCamposPN(contextoPN(b)):null;
  if(b.refs.includes(d.ref)){
   b.refs=b.refs.filter(r=>r!==d.ref);
   // Las medidas quedan visibles hasta que el usuario las reasigne o las retire.
  }else{
   const r=apuestasPN(vigentes()).find(r=>r.ref===d.ref);
   if(!r)return false;
   b.refs.push(d.ref);
   const directas=new Set(origenesFT(r.a,r.p).map(x=>claveExtraPN(r.a,x)));
   b.extras=b.extras.filter(k=>!directas.has(k));
  }
  if(sugeridos){
   const nuevos=sugerirCamposPN(contextoPN(b));
   for(const k of Object.keys(sugeridos))if(sugeridos[k]&&b[k]===sugeridos[k])b[k]=nuevos[k];
  }
  b.paso=1;cambioPN(b);
 },
 'ng-voz':d=>{
  const b=borradorPN(),ctx=contextoPN(b);
  if(b.extras.includes(d.ref))b.extras=b.extras.filter(k=>k!==d.ref);
  else if(ctx.voces.has(d.ref)&&!ctx.directas.has(d.ref))b.extras.push(d.ref);
  else return false;
  cambioPN(b);
 },
 'ng-mas':()=>{UI.limitePN=(UI.limitePN||6)+12;$('#ng-opciones').innerHTML=sugerenciasPN(contextoPN(borradorPN()));return false},
 'ng-ir':d=>saltarPN(+d.n),
 'ng-seguir':()=>{
  const b=borradorPN(),n=b.paso||1;
  if(mostrarFaltasPN(validarPN(contextoPN(b))[n-1]))return false;
  return saltarPN(n+1);
 },
 'ng-asistir':asistirPN,
 'ng-reutilizar':d=>{
  const b=borradorPN(),m=b.medidas[+d.i],o=b.medidas[+d.desde];
  if(m&&o&&o.ref===m.ref&&!textoPN(m.verifica)&&validoPN(o.verifica)){
   m.verifica=o.verifica;cambioPN(b);abrirMedidaPN(+d.i,'verifica');
  }
  return false;
 },
 'ng-pendiente':d=>{
  const b=borradorPN(),i=+d.i;
  if(!b.medidas[i])return false;
  if(b.paso!==3)saltarPN(3);
  const panel=$('.ng-medida[data-ind="'+i+'"]');
  UI.medidaAbiertaPN=i;panel.open=true;
  const el=panel.querySelector('[data-ng="'+d.campo+'"]')||panel.querySelector('summary');
  if(el.closest('.ng-calculo'))el.closest('.ng-calculo').open=true;
  el.focus({preventScroll:true});el.scrollIntoView({block:'center'});return false;
 },
 'ng-adoptar':d=>{
  const b=borradorPN(),r=contextoPN(b).seleccion.find(r=>r.ref===d.ref);
  if(!r||b.medidas.some(m=>m.ref===d.ref&&m.sugerencia===+d.i))return false;
  const opcion=opcionesMedidaPN(r)[+d.i];if(!opcion)return false;
  b.medidas.push({...opcion.m,sugerencia:+d.i});cambioPN(b);abrirMedidaPN(b.medidas.length-1);return false;
 },
 'ng-agregar':()=>{
  const b=borradorPN(),{seleccion}=contextoPN(b);
  const r=seleccion.find(r=>!b.medidas.some(m=>m.ref===r.ref))||seleccion[0];
  if(!r)return false;
  b.medidas.push(nuevaMedidaPN(r.ref));cambioPN(b);abrirMedidaPN(b.medidas.length-1);return false;
 },
 'ng-plegar':d=>{const el=$('.ng-medida[data-ind="'+d.i+'"]');el.open=false;el.scrollIntoView({block:'center'});UI.medidaAbiertaPN=null;return false},
 'ng-quitar':d=>{
  if(!confirm('¿Eliminar este indicador del borrador?'))return false;
  const b=borradorPN();b.medidas.splice(+d.i,1);cambioPN(b);UI.medidaAbiertaPN=null;
 },
 'pn-nueva':()=>{
  const t=trabajoPN();if(!reemplazarPN(t))return false;
  t.borrador={refs:[]};UI.buscarPN='';UI.medidaAbiertaPN=null;return saltarPN(1);
 },
 'pn-revisar':d=>{
  const t=trabajoPN(),v=versionPN(d);if(!v||!reemplazarPN(t))return false;
  t.borrador=clonar(v);t.borrador.revisado=[];UI.buscarPN='';UI.medidaAbiertaPN=null;
  return saltarPN(1);
 },
 'pn-validar':()=>{
  const t=trabajoPN(),b=borradorPN(),ctx=contextoPN(b),errores=validarPN(ctx);
  if(errores.slice(0,3).some(l=>l.length)){
   $('.ng').scrollIntoView({block:'start'});avisar('Revise los pasos pendientes antes de guardar.');return false;
  }
  if(mostrarFaltasPN(errores[3]))return false;
  if(ARCH.conflicto||ARCH.errorLocal){avisar('Resuelva el guardado local antes de validar.');return false}
  if(!confirm('¿Guardar esta propuesta de trabajo? La validación local no implica concertación ni modifica las fichas.'))return false;
  const id=b.id||uid(),numero=1+Math.max(0,...t.versiones.filter(v=>v.id===id).map(v=>v.numero));
  const v={...clonar(b),guia:3,id,numero,fecha:ahora(),corte:S.ultimaConsulta};
  // Nunca conservar como fuente de una versión un componente retirado.
  v.componentes=Object.fromEntries(b.refs.map(k=>[k,b.componentes[k]]));
  v.pregunta=preguntaDecisionPN(v);
  v.destinos=Object.fromEntries(b.extras.map(k=>[k,b.destinos[k]]));
  for(const m of v.medidas){
   if(m.situacion==='Por levantar'){delete m.base;delete m.fechaBase;delete m.fuenteBase}
   else delete m.plan;
   if(m.tipo!=='Porcentaje'){delete m.periodo;delete m.criterioResultado}
   if(m.tipo==='Porcentaje'){delete m.unidad;delete m.formula}
   else {delete m.numerador;delete m.denominador}
   if(m.tipo!=='Porcentaje'||m.alcance!==alcancesPN[0])delete m.detalle;
   if(m.regla!=='Acumulado sin duplicados')delete m.criterio;
  }
  t.versiones.push(v);t.borrador={refs:[]};UI.buscarPN='';UI.medidaAbiertaPN=null;
  guardar();pintar();$('.ng-hist').scrollIntoView({block:'center'});return false;
 }
});
function alcanceMetaPN(m){
 const detalle=m.alcance===alcancesPN[0]?(m.tipo==='Porcentaje'?m.detalle:''):m.unidadAlcance;
 return [m.alcance,detalle].filter(Boolean).join(' · ');
}
function filasMedidaPN(m,b){
 const falta=m.situacion==='Por levantar';
 return [['Componente',m.ref?rotuloRefPN(m.ref)+' · '+(b.componentes[m.ref]?.nombre||'Por definir'):'Sin asignar'],
  ['Nivel y unidad',m.nivel+' · '+unidadPN(m)],['Cálculo',formulaPN(m)],
  ['Línea base',falta?'Por levantar · '+m.plan:m.base+' '+unidadPN(m)+' · '+fechaDia(m.fechaBase)+' · '+m.fuenteBase],
  ...(m.tipo==='Porcentaje'&&m.criterioResultado?[['Criterio',m.criterioResultado],['Periodo evaluado',m.periodo]]:[]),
  ...(m.verifica?[['Quién verifica',m.verifica]]:[]),...(m.explicacion?[['Criterio adoptado',m.explicacion]]:[]),
  ['Meta y plazo',metaPN(m)],...(m.alcance?[['Alcance',alcanceMetaPN(m)]]:[]),
  ...(m.justificacion?[['Justificación',m.justificacion]]:[]),...(m.origenSugerido?[['Adaptado de',m.origenSugerido]]:[]),['Verificación',m.frecuencia+' · '+m.fuente],
  ['Agregación',m.regla+(m.tipo==='Porcentaje'?'. Con denominador cero se registra «No aplica».':m.regla==='Acumulado sin duplicados'?' · '+m.criterio:'')]];
}
// La vista en pantalla y los dos Word usan las mismas filas de contenido.
function resumenEjecutivoPN(w,v,ctx,previa){
 const esBorrador=previa?'Borrador · Sin validar':'Versión de trabajo '+v.numero+' · '+v.id.slice(0,8);
 const practica=document.querySelector('meta[name="cuaderno-practica"]')?' · Ensayo ficticio':'';
 let c=w.banda('Hoja de decisión · '+esBorrador+practica,'Corte '+fechaDia(diaCortePN(v)),false)+w.titulo(v.titulo,0);
 if(previa||v.guia>=3)c+=w.sub(preguntaDecisionPN(v));
 c+=w.sub('Texto propuesto para el PND')+w.nota(v.solicitud);
 c+=w.datos([['Apartados',v.bases],['Responsables',v.entidad]],1800,24,20);
 c+=w.sub('Metas por territorio')+w.tabla([1610,3620,2480,2290],[['Fuente','Indicador','Meta y año','Alcance'],...v.medidas.map(m=>[rotuloRefPN(m.ref),m.nombre,metaPN(m),alcanceMetaPN(m)])],{cab:true,pad:29});
 const pendientes=v.medidas.filter(m=>m.situacion==='Por levantar').length;
 if(pendientes)c+=w.nota('Líneas base por levantar · '+pendientes+'. Consulte los planes en el soporte técnico.');
 if(previa||v.guia>=3){
  c+=w.sub('Recursos estimados')+w.datos(ctx.seleccion.map(({a,p})=>[a.espacio,p.costo||'Costo por estimar']),1750,20,20);
  c+=w.sub('Asuntos por resolver')+w.datos(ctx.seleccion.map(({a,p,ref})=>[a.espacio+' · '+p.acuerdo,[p.disenso||p.regional,v.componentes[ref].tratamiento].filter(Boolean).join(' ')||p.acuerdo]),1880,20,20);
 }else{
 c+=w.sub('Recursos y decisiones pendientes');
 c+=w.datos(ctx.seleccion.map(({a,p,ref})=>[a.espacio+' · '+p.acuerdo,[p.costo||'Costo por estimar',p.disenso||p.regional,v.componentes[ref].tratamiento].filter(Boolean).join(' ')]),1880,24,20);
 }
 c+=w.nota('Estimaciones territoriales sujetas a verificación y financiación. Esta propuesta no acredita acuerdos ni asignaciones.');
 c+=w.sub('Constancia para la sesión')+w.nota('Decisión ________________________________________________________________________________')+
 w.nota('Entidad ________________________________________________     Fecha _____ / _____ / _________');
 return c;
}
function soportePN(w,v,ctx,previa){
 const estado=previa?'Borrador · Pendiente de validación local':'Propuesta nacional de trabajo · v'+v.numero+' · Validación local del '+cortePN(v.fecha);
 return w.titulo(v.titulo,0)+w.nota(estado)+w.nota('Corte de fuentes · '+cortePN(previa?S.ultimaConsulta:v.corte)+(previa?'':' · Referencia '+v.id))+informeGuiadoPN(w,v,ctx,previa);
}
function vistasPN(ctx,errores){
 if(errores.slice(0,3).some(g=>g.length))return '<p class="nota">Complete los tres primeros pasos para consultar la vista previa.</p>';
 const tabla=(_,filas,{cab=false}={})=>`<div class="ng-tabla"><table>${filas.map((f,i)=>{
  const tag=cab&&!i?'th':'td';
  return '<tr>'+f.map(t=>`<${tag}>${esc(t)}</${tag}>`).join('')+'</tr>';
 }).join('')}</table></div>`;
 const w={tabla,datos:filas=>tabla(null,filas),titulo:t=>`<h3>${esc(t)}</h3>`,sub:t=>`<h4>${esc(t)}</h4>`,
  nota:t=>`<p>${esc(t)}</p>`,banda:(t,d)=>`<div class="pn-line"><b>${esc(t)}</b><span>${esc(d)}</span></div>`};
 return `<h3>Vista previa del contenido</h3><p class="nota">Revise los dos documentos antes de guardar. El número de páginas depende de la extensión del texto.</p>
 ${[['Hoja de decisión',resumenEjecutivoPN],['Soporte técnico y fuentes',soportePN]].map(([titulo,fn])=>`<details class="ng-previo ng-vista"><summary>${titulo} · Borrador</summary><article>${fn(w,ctx.b,ctx,true)}</article></details>`).join('')}`;
}
function informeGuiadoPN(w,v,ctx,previa=false){
 let c=previa||v.guia>=3?w.sub(preguntaDecisionPN(v)):'';
 c+=w.datos(formulacionPN.slice(1).map(([k,t])=>[t,v[k]]),2350);
 c+=w.sub('Componentes y concertación')+w.tabla([2100,4350,3550],[['Origen','Componente','Concertación'],...ctx.seleccion.map(({a,p,ref})=>[a.espacio+' · '+codApuesta(a,p.n),v.componentes[ref].nombre,p.acuerdo+(p.acuerdo==='Con disenso'?' · '+v.componentes[ref].tratamiento:'')])],{cab:true});
 c+=w.sub('Revisión de la Comisión')+w.nota(previa?'Borrador pendiente de revisión.':v.responsable+' · Ocho comprobaciones registradas. La validación local no acredita concertación territorial.');
 if(v.medidas.some(m=>m.situacion==='Por levantar'))c+=w.nota('Hay líneas base pendientes. Consulte el plan de levantamiento en cada indicador.');
 c+=w.banda('Propuesta nacional','Seguimiento')+w.titulo('Indicadores y metas',1);
 v.medidas.forEach((m,i)=>{
  const filas=filasMedidaPN(m,v);
  if(previa||v.guia>=3){
   const {fuentes}=contrastePN(m,ctx.seleccion.find(r=>r.ref===m.ref));
   if(fuentes.length)filas.push(['Periodicidad de origen',fuentes.join(' / ')]);
  }
  c+=w.sub((i+1)+'. '+m.nombre)+w.datos(filas,2050,previa||v.guia>=3?24:40,21,true);
 });
 c+=w.banda('Propuesta nacional','Trazabilidad')+w.titulo('Apuestas territoriales de origen',2);
 for(const [i,{a,p,f}] of ctx.seleccion.entries()){
  if(i&&ctx.seleccion.length===2&&(previa||v.guia>=2))c+=w.banda('Propuesta nacional','Trazabilidad');
  c+=w.sub(a.espacio+' · '+nombreApuesta(a,p))+w.nota(version(a)+' · '+a.recibo+' / Ficha v'+f.numero+' · '+f.reciboFicha)+
   w.datos([['Solicitud',p.solicitud],['Meta territorial',p.meta],...(v.guia>=2||previa?[['Recursos estimados',p.costo],['Fuentes posibles',p.fondos?.join(', ')],['Garantía',p.garantia],['Desagregación',p.desagregacion]]:[]),['Concertación',[p.legitimidad,p.acuerdo,p.disenso].filter(Boolean).join(' · ')],['Para deliberar',p.regional]],2000,24,20);
  c+=w.tabla([2100,7900],[['Código','Fuente directa de la ficha'],...origenesFT(a,p).map(x=>[x.cod,x.dicho])],{cab:true,pad:28});
 }
 if(ctx.extras.length){
  c+=w.sub('Aportes adicionales de la Comisión');
  for(const {a,x,k} of ctx.extras){
   const ref=v.destinos?.[k];
   const destino=ref==='comun'?'Propuesta en su conjunto':ref?rotuloRefPN(ref)+' · '+v.componentes[ref].nombre:'';
   c+=w.datos([[x.cod,[x.dicho,destino&&'Respalda · '+destino,a.espacio+' · '+version(a)+' · '+a.recibo].filter(Boolean).join('\n')]],2100,30,20,true);
  }
 }
 return c;
}
ACC['ng-hoja']=d=>exportarPropuestaPN(d,true);
ACC['pn-word']=d=>exportarPropuestaPN(d,false);
function exportarPropuestaPN(d,hoja){
 const v=versionPN(d);
 if(!v||trabajoPN().versiones.some(o=>o.id===v.id&&o.numero>v.numero))return false;
 const ctx=contextoPN(v);
 if(ctx.obsoletas.length||ctx.extras.some(r=>!r.x)||v.guia>=2&&validarPN(ctx).some(g=>g.length)){
  avisar('Revise las referencias y la versión antes de descargar.');return false;
 }
 if(hoja&&!(v.guia>=2))return false;
 const w=plantillaCuaderno(!hoja);
 let c;
 if(hoja)c=resumenEjecutivoPN(w,v,ctx,false);
 else if(v.guia)c=soportePN(w,v,ctx,false);
 else{
  c=w.titulo(v.titulo,0)+w.nota('Propuesta nacional de trabajo · v'+v.numero+' · Validación local del '+cortePN(v.fecha))+
  w.nota('Corte de fuentes · '+cortePN(v.corte)+' · Referencia '+v.id);
  c+=w.datos(camposPN.slice(1).map(([k,t])=>[t,v[k]]))+w.sub('Apuestas territoriales de origen');
  for(const {a,p,f} of ctx.seleccion)c+=w.sub(a.espacio+' · '+nombreApuesta(a,p))+w.nota(version(a)+' · '+a.recibo+' / Ficha v'+f.numero+' · '+f.reciboFicha)+datosApuestaPN(w,a,p);
 }
 descargar(nombreArchivo((hoja?'Hoja de decisión ':'Propuesta nacional ')+v.id.slice(0,8)+' v'+v.numero+'.docx'),w.empaquetar({codigo:'ENCP'},c,'Propuesta local v'+v.numero));return false;
};
