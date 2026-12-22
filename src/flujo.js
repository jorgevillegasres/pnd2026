/* Flujo local. Solo los cierres con constancia central alimentan el panel. */
const TEC='Técnico', EXP='Experto asesor', COM='Comisión Segunda';
const clonar = o => JSON.parse(JSON.stringify(o));
const normal = a => !a.fase || a.fase==='registro';
const puedeRevisar = a => a?.fase==='revision' && S.rol===EXP;
const puedeRegistrar = a => normal(a) && S.rol===TEC;
const historial = a => S.historial.filter(x=>x.id===a.id);
const oficial = a => historial(a).filter(x=>x.fase==='final' && x.recibo && confirmado(x)).sort((x,y)=>y.f-x.f)[0];
const confirmado = a => S.recibos.includes(a.recibo) && S.historial.some(x=>x.fase==='final' && x.id===a.id && x.recibo===a.recibo && (x===a || comparar(x,a)));
const vigentes = () => Object.values(S.asambleas).map(oficial).filter(a=>a && !a.ensayo);
const misma = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const esEnvio = a => ['entregada','devuelta','cerrada'].includes(a.fase);
const version = a => a.fase==='final'?'F'+a.f:a.fase==='cerrada'?'C'+(a.f+1):a.r?'R'+a.r:'';
const estadoJornada = a => ({
 registro:'En registro', entregada:(S.rol===EXP?'Recibida':a.sincronizado?'En servidor':'Entrega lista')+' · R'+a.r, revision:'En revisión · R'+a.r,
 devuelta:'Aclaración solicitada', cerrada:'Cierre local · C'+(a.f+1),
 final:(confirmado(a)?'Confirmada':'Por verificar')+' · F'+a.f
}[a.fase]||'En registro');
const camposAporte = {
 dicho:'Lo que dijo la comunidad', municipio:'Municipio', lugar:'Lugar', distintas:'Posiciones distintas',
 datos:'Datos concretos', instrumento:'Instrumento propio', deptoOrigen:'Departamento de origen', alcance:'Alcance'
};
function camposPendientes(a,b){
 if(!b)return [];
 if(!b.edicion)return Object.keys(camposAporte).filter(k=>b[k]?.trim());
 const original=a.aportes.find(x=>x.id===b.edicion&&x.preg===b.preg);
 if(!original)return ['edicion'];
 return [...Object.keys(camposAporte),'tipo','momento','poblacion'].filter(k=>(b[k]??'')!==(original[k]??''));
}
function estadoBorrador(a,b){
 const campos=camposPendientes(a,b);
 if(b.edicion)return campos.length?'Corrección sin confirmar':'Sin cambios en el aporte';
 return !campos.length?'':b.dicho.trim()?'Borrador sin registrar':'Borrador sin registrar · Falta lo que dijo la comunidad';
}
const borradoresDe = a => Object.entries(S.borradores).filter(([k,b])=>
 k.startsWith(a.id+'|') && camposPendientes(a,b).length);
const claveEdicion = (a,preg) => a.id+'|'+preg+'|edicion';
const archivoValido = o => o && o.asambleas && typeof o.asambleas==='object' && !Array.isArray(o.asambleas);
function campoSeguro(o,k){return Object.hasOwn(o,k) && !['__proto__','constructor','prototype'].includes(k)}
function iniciarV4(){
 for(const k of ['historial','cola','diferencias','recibos','papelera'])if(!Array.isArray(S[k]))S[k]=[];
 S.drive ||= {};
 S.borradores ||= {};
 for(const a of Object.values(S.asambleas))if(!a.fase) migrar(a);
 S.v=2;
}
function migrar(a){
 a.fase='registro';a.r=0;a.f=0;
 if(a.estado!=='borrador'){
  a.legado=true; a.estado='borrador';
  a.aportes.forEach(x=>x.revisado=false);
 }
}
function flujoSaneado(a,o){
 if(!a.fase){migrar(o);return o}
 if(!['registro','entregada','revision','devuelta','cerrada','final'].includes(a.fase))throw Error('Etapa desconocida.');
 o.fase=a.fase;
 for(const k of ['evento','origenR','base','recibo','respuestaA','registroAnterior','nota','motivo'])o[k]=String(a[k]||'');
 for(const k of ['r','f'])o[k]=Number.isSafeInteger(a[k])&&a[k]>0?a[k]:0;
 o.estado=o.fase==='final'?'revisada':o.fase==='registro'?'borrador':'consolidada';
 if(!normal(o) && (!o.evento || !o.r || !a.aportes.length))throw Error('Versión incompleta.');
 if(o.fase==='final' && (!o.recibo||!o.f))throw Error('Falta la constancia de cierre.');
 if(a.legado)o.legado=true;
 if(a.metodologia==='guiada')o.metodologia='guiada';
 return o;
}
function limpia(a){
 if(!a?.espacio||!Array.isArray(a.aportes))throw Error('Faltan datos de la jornada.');
 if(!PAREJA&&a.pareja)throw Error('Esta jornada pertenece al piloto anterior. Ábrala en el aplicativo original y conserve su respaldo.');
 if((a.pareja||'')!==PAREJA || PAREJA&&(a.codigo!=='CHO'||a.ensayo))throw Error('Este archivo no corresponde al espacio de prueba. Verifique el equipo con el técnico.');
 const x=sanear(a);
 if(!x||x.id in Object.prototype||!campoSeguro({[x.id]:true},x.id))throw Error('Identificador no admitido.');
 if(a.fase==='entregada'&&x.r===1)x.aportes.forEach(y=>y.revisado=false);
 if(a.fase && (a.aportes.length!==x.aportes.length||new Set(x.aportes.map(y=>y.id)).size!==x.aportes.length))throw Error('Revise las preguntas y los identificadores de los aportes.');
 return x;
}
function recordar(a){
 if(!a.evento)return;
 const m=S.historial.find(x=>x.id===a.id && x.evento===a.evento && x.fase===a.fase);
 if(!m)S.historial.push(limpia(a));
}
function comparar(a,b){
 const copia=x=>{const y=limpia(x);delete y.sincronizado;delete y.actualizado;return y};
 return misma(copia(a),copia(b));
}
function apartar(a){
 if(!S.diferencias.some(x=>comparar(x,a)))S.diferencias.push(clonar(a));
}
function aplicar(a,central=false){
 if(central && a.fase!=='final'&&S.historial.some(x=>x.id===a.id && x.fase==='final'&&confirmado(x)&&x.r>=a.r))return 'iguales';
 const m=S.asambleas[a.id]||(!a.ensayo && Object.values(S.asambleas).find(x=>!x.ensayo && x.espacio===a.espacio));
 if(central && a.fase==='final'){
  if(!S.recibos.includes(a.recibo))S.recibos.push(a.recibo);
  S.historial=S.historial.filter(x=>!(x.fase==='final'&&x.evento===a.evento));
  recordar(a);
 }
 if(m){
  if(m.id!==a.id||m.espacio!==a.espacio){apartar(a);return 'conflictos'}
  const previo=historial(m).find(x=>x.evento===a.evento && x.fase===a.fase);
  if(central && a.fase==='final' && m.fase==='final' && !confirmado(m) && !comparar(a,m) && m.f===a.f)apartar(m);
  if(central && a.fase==='final' && a.f<=m.f && m.fase!=='final')return 'iguales';
  if(central && a.fase==='final' && m.fase==='cerrada' && m.evento===a.evento){
    if(!misma(m.aportes,a.aportes) && !misma(limpia(m).aportes,a.aportes)){apartar(a);return 'conflictos'}
  }else if(central && a.fase==='final' && m.fase==='final' && a.f>=m.f){
    // La copia central completa una descarga pendiente o una corrección.
  }else if(comparar(m,a)||previo && !(central&&a.fase==='final') && comparar(previo,a)){
    if(central && a.evento===m.evento && a.sincronizado)m.sincronizado=a.sincronizado;
    return 'iguales';
  }else if(central && a.fase==='final' && m.fase==='final' && a.f<m.f)return 'iguales';
  else if(a.fase==='devuelta' && ['revision','entregada'].includes(m.fase) && m.origenR===a.origenR && a.r===m.r && m.f===a.f){
    if(m.fase==='revision' && (!misma(limpia(m).aportes,a.aportes)||m.conclusiones!==a.conclusiones||m.resumen!==a.resumen)){apartar(a);return 'conflictos'}
  }else if(central && m.fase==='entregada' && a.r===m.r+1 && a.registroAnterior===m.evento){
    // La devolución se intercambió por archivo entre dos sincronizaciones.
  }else if(a.fase==='entregada' && m.fase==='devuelta' && a.respuestaA===m.evento && a.r===m.r+1){
    // En R2 compare ambos registros ya normalizados, sin depender del orden de edición.
    const previos=new Map(limpia(m).aportes.map(x=>[x.id,x]));
    for(const x of a.aportes){
      const y=previos.get(x.id);
      x.revisado=!!(y?.revisado && misma({...y,revisado:false},{...x,revisado:false}));
    }
    for(const x of a.aportes)if(esComplemento(x)&&x.revisado&&!conforme(x,a))x.revisado=false;
  }else if(central && a.fase==='final' && ['entregada','devuelta'].includes(m.fase) && m.r<=a.r){
    // La Comisión recibe también la secuencia R → F.
  }else if(central && a.fase!=='final' && m.f>=a.f && (m.f>0 || m.r>a.r))return 'iguales';
  else {apartar(a);return 'conflictos'}
 }
 S.asambleas[a.id]=a;
 if(esEnvio(a) || a.fase==='final' && central)recordar(a);
 if(central && a.fase==='final'){
  S.cola=S.cola.filter(id=>!S.historial.some(x=>x.evento===id&&x.id===a.id&&x.r<=a.r&&x.f<a.f));
 }
 if(!S.activa)S.activa=a.id;
 return m?'actualizadas':'nuevas';
}
function incorporar(lista,central=false){
 const r={nuevas:0,actualizadas:0,iguales:0,conflictos:0};
 for(const a of lista.map(limpia))r[aplicar(a,central)]++;
 guardar();return r;
}
function restaurar(o){
 if((o?.pareja||'')!==PAREJA)throw Error('La copia pertenece a otro espacio de prueba.');
 if(PERFIL&&(CENTRAL||o?.rol&&o.rol!==PERFIL))throw Error('La copia pertenece a otro perfil. Abra la aplicación correspondiente. Para recibir una jornada, use el JSON de entrega.');
 if(!archivoValido(o))throw Error('El archivo no es una copia del equipo.');
 const lista=Object.values(o.asambleas).map(limpia);
 const ids=new Set(lista.map(a=>a.id));
 const cambios=lista.filter(a=>S.asambleas[a.id]&&!comparar(S.asambleas[a.id],a));
 if(cambios.length || lista.some(a=>!a.ensayo && Object.values(S.asambleas).some(x=>x.id!==a.id&&x.espacio===a.espacio))){
  cambios.forEach(apartar);guardar();throw Error('Hay versiones distintas. Conserve el original y compare en un perfil vacío.');
 }
 const borradores={};
 for(const [k,x] of Object.entries(o.borradores||{})){
  const [id,preg]=k.split('|');if(!ids.has(id)||!PREG(preg))continue;
  const b=borradorNuevo();for(const c of Object.keys(b))b[c]=String(x[c]??b[c]);
  b.preg=preg;if(x.edicion)b.edicion=limpio(x.edicion);
  if(S.borradores[k] && !misma(S.borradores[k],b) && camposPendientes(S.asambleas[id]||lista.find(a=>a.id===id),S.borradores[k]).length)
   throw Error('Ya hay otro borrador para '+preg+'. Restaure en un perfil vacío.');
  borradores[k]=b;
 }
 const hist=(o.historial||[]).map(limpia),dif=(o.diferencias||[]).map(limpia);
 const papelera=(o.papelera||[]).map(limpia);
 const fichas=revisarCopiaFT(o);
 const r=incorporar(lista);
 for(const [k,recibidos] of Object.entries(o.qcSoportes||{})){
  if(!campoSeguro(o.qcSoportes,k)||!Array.isArray(recibidos)||S.qcSoportes?.[k])continue;
  S.qcSoportes={...S.qcSoportes,[k]:tiposSoporte.map(([key])=>key).filter(key=>recibidos.includes(key))};
 }
 Object.assign(S.fichas||={},fichas);
 if(!S.ultimoTerritorioFT&&Object.hasOwn(fichas,o.ultimoTerritorioFT))S.ultimoTerritorioFT=o.ultimoTerritorioFT;
 Object.assign(S.borradores,borradores);
 if(PERFIL===EXP){
  for(const llave of ['posicionAsesor','pasosGuia','borradoresAnalisis','trabajoEjes'])S[llave]={...o[llave],...S[llave]};
 }
 if(PERFIL&&!S.usuario&&typeof o.usuario==='string')S.usuario=o.usuario;
 hist.forEach(recordar);dif.forEach(apartar);
 for(const a of papelera)if(!S.papelera.some(x=>x.id===a.id))S.papelera.push(a);
 for(const id of o.cola||[])if(hist.some(x=>x.evento===id && esEnvio(x))&&!S.cola.includes(id))S.cola.push(id);
 for(const [k,v] of Object.entries(o.drive||{}))if(campoSeguro(o.drive,k)&&!S.drive[k])S.drive[k]=String(v);
 // Una copia trasladada requiere volver a comprobar los recibos en el servidor.
 guardar();return r;
}
async function abrirArchivos(files,restaura=false){
 let aviso=[];
 for(const f of files)try{
  if(PAREJA&&/\.xlsx$/i.test(f.name))throw Error('Use el JSON de su equipo para conservar la identificación de la práctica.');
  const o=/\.xlsx$/i.test(f.name)?{tipo:'asamblea',asamblea:await asambleaDesdeExcel(await f.arrayBuffer(),f.name)}:JSON.parse(await f.text());
  if(restaura && !archivoValido(o))throw Error('Seleccione una copia completa.');
  if(!restaura && o.tipo!=='asamblea' && archivoValido(o))throw Error('Es una copia del equipo. Use Restaurar copia solo con su propio respaldo. Para el intercambio pida el JSON de la jornada.');
  const r=o.tipo==='asamblea'?incorporar([o.asamblea]):restaurar(o);
  aviso.push(r.conflictos?'Se conservan dos versiones. Revise las diferencias en la pantalla inicial.':
    `${f.name} · Nuevas: ${r.nuevas}. Actualizadas: ${r.actualizadas}. Sin cambios: ${r.iguales}.`);
 }catch(e){aviso.push('No se pudo abrir '+f.name+'. '+e.message)}
 pintar();avisar(aviso.join(' '),7500);
}
function orientacionBorrador(a,b){
 if(b.edicion)return 'Revise los cambios y pulse «Guardar la corrección» o «Cancelar corrección».';
 const texto=b.dicho.trim();
 const mismaVoz=texto&&a.aportes.find(x=>x.preg===b.preg&&x.dicho.trim()===texto);
 if(mismaVoz)return 'El texto coincide con '+mismaVoz.cod+'. Compare los demás datos antes de guardar otro aporte o limpiar el borrador.';
 if(texto)return 'Si es una intervención nueva, pulse «Guardar el aporte». Si ya se registró, compruebe los datos antes de limpiar el borrador.';
 return 'Complete «Lo que dijo la comunidad» si hay otro aporte. Si solo quedaron datos sueltos, revíselos antes de pulsar «Limpiar borrador».';
}
function archivosPendientes(a){
 if(!puedeRegistrar(a))return '';
 return borradoresDe(a).map(([,b])=>{
  const x=b.edicion&&a.aportes.find(x=>x.id===b.edicion);
  const campos=camposPendientes(a,b).map(k=>camposAporte[k]||({tipo:'Tipo',poblacion:'Población',momento:'Momento',edicion:'Aporte de origen'})[k]);
  const detalle=b.edicion?'Cambios en '+campos.join(', '):b.dicho.trim()?
    'Texto sin registrar · '+b.dicho.slice(0,95)+(b.dicho.length>95?'…':''):
    camposPendientes(a,b).map(k=>camposAporte[k]+' · '+b[k].slice(0,80)+(b[k].length>80?'…':'')).join(' / ');
  return `<div class="fila pendiente-registro">
   <div><strong>${esc(x?x.cod:b.preg)} · ${esc(PREG(b.preg).t)}</strong>
   <p class="nota">${esc(detalle)}</p><p>${esc(orientacionBorrador(a,b))}</p></div>
   <button class="btn chico" data-a="retomar" data-c="${esc(b.preg)}" data-modo="${b.edicion?'edicion':'nuevo'}">${b.edicion?'Revisar corrección':'Retomar'} ${esc(b.preg)}</button>
  </div>`;
 }).join('');
}
function problemas(a){
 const errores=pendientes(a).filter(x=>x.g===1).map(x=>x.t);
 const n=borradoresDe(a).length;
 if(n)errores.push((n===1?'Queda 1 borrador pendiente.':'Quedan '+n+' borradores pendientes.')+
  ' Revise lo pendiente antes de entregar. Los aportes ya guardados se conservan.');
 if(S.diferencias.some(x=>x.espacio===a.espacio))errores.push('Compare las versiones pendientes en la pantalla inicial.');
 if(a.aportes.some(x=>!x.dicho.trim()))errores.push('Hay aportes sin texto.');
 if(new Set(a.aportes.map(x=>x.cod)).size!==a.aportes.length)errores.push('Hay códigos repetidos.');
 return errores;
}
function pasar(a,fase){
 a.fase=fase;
 a.estado=normal(a)?'borrador':'consolidada';
 UI.revSel=UI.editando=UI.borrador=null;
 tocar(a);
}
function sellar(a,fase){
 a.evento=uid();a.sincronizado=null;
 if(fase==='entregada'){a.r=(a.r||0)+1;a.origenR=a.evento;a.nota=''}
 if(fase==='cerrada'){a.metodologia='guiada';a.reviso=S.usuario.trim();a.revisadaEl=a.consolidadaEl=ahora()}
 pasar(a,fase);recordar(a);guardar();
 if(S.rol===EXP){UI.vista='revisar';prepararAsesor(a)}
 else{UI.vista='registrar';UI.paso='consolidar'}
}
function nuevaCorreccion(a){
 if(!confirmado(a)||S.rol!==EXP)return;
 const ficha=aptaFT(a)?S.fichas?.[claveFT(a)]||fichaVigente(a):null;
 if(ficha?.pendiente){avisar('Confirme el envío de la ficha o retírelo de la cola antes de iniciar la corrección.');return false}
 const motivo=$('#motivo').value.trim();
 if(!motivo)return avisar('Escriba el motivo de la corrección.');
 // La ficha recibida sigue vinculada al primer cierre. Solo se edita una copia.
 if(ficha&&ficha.cierre===a.recibo){
  const copia=copiaParaEditar(ficha);
  delete copia.cierre;
  guardarFT(a,copia);
 }
 a.motivo=motivo;a.base=a.recibo;a.recibo='';a.evento=uid();a.sincronizado=null;
 a.revisadaEl=a.consolidadaEl=null;
 pasar(a,'revision');UI.vista='revisar';prepararAsesor(a);
 UI.asesorPaso=2;UI.soloPendientes=false;
}
/* Documentos de una sola versión. El Word es un DOCX nativo. */
const formatos={docx:'Relatoría',xlsx:'Matriz',txt:'Texto plano',json:'Jornada'};
const finalReal=a=>a.fase==='final' && confirmado(a) && !a.ensayo;
function encabezado(a){
 return [PRACTICA?'PILOTO FICTICIO':'',a.ensayo?'ENSAYO':finalReal(a)?'FINAL':'BORRADOR',a.espacio,fechaDia(a.datos.fecha),version(a),
  a.recibo?'Recibo '+a.recibo:'',a.sincronizado||''].filter(Boolean).join(' · ');
}
function prefijo(a){
 return nombreArchivo([a.codigo,a.datos.fecha||'sin_fecha',a.ensayo?['ENSAYO',version(a)].filter(Boolean).join('_'):finalReal(a)?version(a):
   a.fase==='entregada'?version(a):'BORRADOR_'+version(a)].join('_'));
}
function transcripcion(a){
 const raiz=document.createElement('div');
 raiz.innerHTML=relatoriaHtml(a);
 const detalle=aportesOrdenados(a).map(x=>[x.cod+' · '+x.momento+' · '+x.tipo,PREG(x.preg).p,
  'Palabras de la comunidad',x.dicho,...COLUMNAS.slice(8,23).map((c,i)=>{
    const v=filaMatriz(a,x)[i+8];return v?c+' — '+v:'';
  }),...camposInforme(x).map(([k,v])=>k+' — '+v)].filter(Boolean).join('\n'));
 return [encabezado(a),...[...raiz.children].map(n=>n.tagName==='TABLE'?
  [...n.rows].map(r=>[...r.cells].map(c=>c.innerText||c.textContent).join(' | ')).join('\n'):n.textContent),
  'Detalle de aportes y análisis',...detalle].join('\n\n');
}
function generar(a,ext){
 if(ext==='docx')return wordNativo(a);
 if(ext==='txt')return new Blob(['\ufeff',transcripcion(a)],{type:'text/plain;charset=utf-8'});
 if(ext==='xlsx'){
   const h=hojaDatos(a);
   h.filas.push(['Versión del documento',encabezado(a)]);
   const analisis=hojaGuia(a);
   return libroXlsx([resumenMatriz(a,!!analisis.length),consultaMatriz([a]),h,{nombre:'Matriz',encabezado:true,anchos:ANCHOS,filas:[COLUMNAS,...aportesOrdenados(a).map(x=>filaMatriz(a,x))]},...analisis]);
 }
 const etiqueta=a.ensayo?'ENSAYO':a.fase==='entregada'?'ENTREGA TÉCNICA':a.fase==='devuelta'?'ACLARACIÓN':'';
 const rotulo=etiqueta?[etiqueta,a.espacio,fechaDia(a.datos.fecha),version(a)].filter(Boolean).join(' · '):encabezado(a);
 return new Blob([JSON.stringify({tipo:'asamblea',v:2,asamblea:a,version:rotulo},null,2)],{type:'application/json'});
}
const paquetes=new Map();
function emitir(a){
 // La ficha llega por separado. Solo Consulta en Excel depende de su recibo.
 const ficha=fichaVigente(a)?.reciboFicha||'';
 let paquete=paquetes.get(a.recibo);
 if(!paquete){
  const archivos={};
  for(const ext in formatos)archivos[ext]=generar(a,ext);
  paquete={ficha,archivos};
  paquetes.set(a.recibo,paquete);
 }else if(paquete.ficha!==ficha){
  paquete.archivos.xlsx=generar(a,'xlsx');
  paquete.ficha=ficha;
 }
 return paquete.archivos;
}
function nombreProducto(a,ext){
 const tipo=ext!=='json'?formatos[ext].replaceAll(' ','_'):a.fase==='entregada'?'Entrega':a.fase==='devuelta'?'Aclaracion':'Asamblea';
 const base=ext==='json'&&['entregada','devuelta'].includes(a.fase)?
  nombreArchivo([a.codigo,a.datos.fecha||'sin_fecha',a.ensayo?'ENSAYO':'',version(a)].filter(Boolean).join('_')):prefijo(a);
 return (PAREJA?'Equipo-'+PAREJA+'_':'')+base+'_'+tipo+'.'+ext;
}
function descargarProducto(a,ext){
 if(ext!=='json'){const fallos=problemasRegistro(a);if(fallos.length){avisar(fallos[0],9000);return}}
 try{
  const archivo=finalReal(a)?emitir(a)[ext]:generar(a,ext);
  descargar(nombreProducto(a,ext),archivo);
 }catch{avisar('No se pudo generar el archivo. Conserve la copia del equipo y vuelva a intentarlo.')}
}
function descargarAsamblea(a){descargarProducto(a,'json')}
function paquete(a){
 const v=oficial(a), f=finalReal(a);
 return `<section class="hoja entrega"><div class="fila"><h2>${f?'Documentos finales':a.ensayo?'Documentos de práctica':'Documentos de trabajo'}</h2>
 <span class="chip ${f?'revisada':'borrador'}">${f?'Final '+version(a):a.ensayo?'Ensayo':'Borrador'}</span></div>
 <p class="nota">${esc(encabezado(a))}</p><div class="fila">
 ${(f||a.fase==='cerrada')&&S.rol===EXP?`<button class="btn principal" data-a="qc-paquete">${icono('bajar')}Cierre ${version(a)} · ZIP de 4 archivos</button>`:''}
  ${Object.entries(formatos).filter(([ext])=>ext!=='json'||!['entregada','devuelta'].includes(a.fase)||responsable(a)!==S.rol).map(([ext,n])=>`<button class="btn" data-a="${({docx:'relatoria',xlsx:'matriz',txt:'texto',json:'bajar-asamblea'})[ext]}" data-id="${esc(a.id)}">${icono('bajar')}${n} · ${ext.toUpperCase()}</button>`).join('')}
 <button class="btn" data-a="relatoria-imp">Imprimir</button>${enlaceFT(a)}${f&&fichaVigente(a)?botonWordVigente(a):''}</div>
 ${f&&!CENTRAL?`<p>Suba manualmente los archivos de ${version(a)} a la carpeta de evidencias de Google Drive.</p>
 ${EQUIPO==='Asesor'?accesoDrive(a):''}
 ${S.drive[a.recibo]?`<p class="aviso ok">Carga declarada el ${fechaCorta(S.drive[a.recibo])} para ${version(a)} en este equipo.</p>`:
 S.rol===EXP?'<button class="btn" data-a="drive">Ya subí esta versión a Drive</button>':'<p class="nota">Sin constancia de carga en este equipo.</p>'}`:''}
 ${v && !f?`<p>El panel mantiene la versión ${version(v)} hasta confirmar el nuevo cierre.</p>`:''}
 ${historial(a).length?`<details><summary>Historial de la jornada</summary>${historial(a).slice().reverse().map(x=>`<div class="fila hversion"><span>${esc(estadoJornada(x))} · ${fechaCorta(x.actualizado)} ${x.recibo?(v?.recibo===x.recibo?'· Vigente':confirmado(x)?'· Histórica':'· Sin verificar'):''} ${esc(x.motivo||x.nota||'')}</span><button class="btn chico" data-a="historia" data-evento="${esc(x.evento)}" data-fase="${x.fase}">Ver versión</button></div>`).join('')}</details>`:''}
 </section>`;
}

/* La clave se mantiene en memoria hasta cambiar de perfil o cerrar la página. */
let acceso='', ocupado=false, ultimoError='', destino='';
function servidor(){
 const u=new URL(SERVIDOR_FIJO||S.ajustes.servidor);
 if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))throw Error('Use HTTPS o un servidor de prueba en este equipo.');
 if(PRACTICA&&u.pathname.replace(/\/$/,'')!==RUTA_PRACTICA)throw Error('La dirección de esta práctica debe terminar en '+RUTA_PRACTICA+'.');
 return u.href.replace(/\/$/,'')+'/v1';
}
async function consulta(accion,dato){
 const dir=servidor();
 if(!acceso||dir!==destino)throw Error('Introduzca la clave de acceso en Ajustes.');
 const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),20000);
 try{
  const r=await fetch(dir,{method:'POST',cache:'no-store',redirect:'error',credentials:'omit',signal:ctrl.signal,
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+acceso},body:JSON.stringify({accion,dato,rol:S.rol})});
  const json=await r.json().catch(()=>{throw Error('Respuesta no válida. Verifique el servidor y reintente. Se conserva la copia local.')});
  if(!r.ok){
   if(r.status===401||r.status===403){acceso=destino='';}
   if(r.status===409 && (accion==='enviar'||accion==='ficha')){
    const cambios=await consulta('recibir');
    incorporar(cambios.lista,true);
    recibidasFT(cambios.fichas);
    if(accion==='ficha'){
     const local=S.fichas?.['territorio-'+dato.codigo];
     if(local?.pendiente===dato.ficha.pendiente)S.fichas['territorio-'+dato.codigo]=copiaParaEditar(local);
    }
    guardar();
   }
   throw Error(json.error||'No se confirmó la recepción.');
  }
  return json;
 }finally{clearTimeout(t)}
}
const responsable = x=>x.fase==='entregada'?TEC:EXP;
function encolar(a){
 if(ARCH.errorLocal){avisar('Asegure una copia del equipo antes de enviar.');return}
 if(!esEnvio(a)||a.ensayo||S.rol!==responsable(a)||a.sincronizado)return;
 if(rescateCierre(a)){avisar('Complete la revisión antes de enviar.');return}
 if(!S.cola.includes(a.evento))S.cola.push(a.evento);
 guardar();
 if(!acceso){UI.vista='ajustes';avisar('Envío guardado en este equipo. Conecte su perfil para continuar.');return}
 if(!navigator.onLine){avisar('Sin conexión. El envío quedó en la cola del equipo.');return}
 sincronizar(false);
}
async function sincronizar(recibir=true,soloLectura=false){
 if(ocupado||ARCH.conflicto)return;
 if(!acceso){UI.vista='ajustes';pintar();avisar('Configure el servidor y la clave de acceso.');return}
 if(CENTRAL){await actualizarPanel();return}
 ocupado=true;UI.consultando=soloLectura;ultimoError='';pintar();
 const cuerpo=$('#app');cuerpo.inert=true;
 try{
  if(!await asegurarGuardado())throw Error('Primero resuelva el guardado local.');
  for(const id of soloLectura?[]:[...S.cola]){
   const item=S.historial.find(x=>x.evento===id&&esEnvio(x));
   if(!item||responsable(item)!==S.rol)continue;
   if(item.fase==='cerrada'&&erroresCierre(item,item.reviso).length)throw Error('Revise el cierre pendiente de '+item.espacio+' en la bandeja.');
   exigirIntegridad(problemasRegistro(item));
   const {dato}=await consulta('enviar',item);
   if(dato?.evento!==id||dato.id!==item.id||dato.aportes?.length!==item.aportes.length||!dato.sincronizado||
      item.fase==='cerrada' && (!dato.recibo||dato.f!==item.f+1))throw Error('Recibo incompleto. Reintente.');
   const recibido=limpia(dato);
   const resultado=aplicar(recibido,true);
   if(resultado==='conflictos'){guardar();throw Error('El recibo requiere comparación. Revise Inicio.')}
   item.sincronizado=dato.sincronizado;
   S.cola=S.cola.filter(x=>x!==id);
   guardar();
   if(!await asegurarGuardado())throw Error('Descargue una copia antes de cerrar.');
   if(recibido.fase==='final'){if(S.activa===recibido.id)UI.vista='documentos';emitir(recibido)}
  }
  if(!soloLectura)await sincronizarFT();
  if(recibir){
   const {lista,fichas}=await consulta('recibir');
   if(EQUIPO==='Tecnico')lista.splice(0,lista.length,...lista.filter(x=>['entregada','devuelta'].includes(x.fase)));
   recibidasFT(fichas);
   incorporar(lista,true);S.ultimaConsulta=ahora();guardar();
   if(EQUIPO==='Asesor'&&UI.vista==='ajustes')UI.vista='inicio';
   if(!await asegurarGuardado())throw Error('Descargue una copia antes de salir.');
  }
  avisar(S.diferencias.length?'Hay versiones por comparar en Inicio.':soloLectura?'Consulta terminada. Los envíos pendientes permanecen en este equipo.':'Sincronización terminada. Consulte el estado de la jornada.');
 }catch(e){
  ultimoError=e instanceof TypeError||e.name==='AbortError'?'No se pudo contactar al servidor. Reintente cuando tenga conexión.':e.message;
  avisar(ultimoError,9000);
 }finally{ocupado=false;UI.consultando=false;cuerpo.inert=!!ARCH.conflicto;pintar()}
}
function preferencias(){
 return `<section class="hoja entrega"><h2>${CENTRAL?'Conexión del panel':'Sincronización'}</h2><p>${CENTRAL?'Use la clave de la Comisión para consultar los cierres del servidor.':EQUIPO==='Asesor'?'Puede recibir el JSON y revisar sin conexión. Sincronice el cierre para publicarlo en el panel.':'El registro y el intercambio por JSON funcionan sin conexión.'} La clave solo se usa durante esta sesión.</p>
 ${WEB_PILOTO?'<p class="aviso">Piloto web · Use solo datos ficticios y la clave individual de este perfil. Los registros guardados en el navegador seguirán en este equipo al desconectarse.</p>':''}
 <div class="dos"><label class="campo"><span>Dirección del servidor</span><input id="servidor" type="url" placeholder="https://…" ${SERVIDOR_FIJO?'readonly':''} value="${esc(SERVIDOR_FIJO||S.ajustes.servidor||'')}"></label>
 <label class="campo"><span>Clave de acceso</span><input type="password" id="clave" autocomplete="off" placeholder="${acceso?'Sesión activa':'Clave entregada por la Comisión'}"></label></div>
 <div class="fila"><button data-a="conectar-red" class="btn principal">${CENTRAL?'Conectar y ver cierres':'Conectar y sincronizar'}</button>
 ${EQUIPO==='Asesor'?'<button class="btn" data-a="conexion-lectura">Solo recibir · Sin enviar pendientes</button>':''}
 ${acceso?'<button class="btn" data-a="salir-red">Desconectar</button>':''}</div>
 ${CENTRAL?'<p class="nota">El panel se actualiza cada minuto mientras esté abierto, visible y conectado. Si pierde la conexión, conserva la última consulta.</p>':` <p class="nota">«Conectar y sincronizar» enviará las entregas pendientes y recibirá las jornadas autorizadas. ${S.cola.length+colaFT().length} pendientes en este equipo.</p>`}
 ${S.cola.map(id=>S.historial.find(x=>x.evento===id && esEnvio(x))).filter(Boolean).map(x=>`<p class="aviso">${esc(x.espacio)} · ${estadoJornada(x)} · Pendiente de envío · ${responsable(x)} ${responsable(x)===S.rol?`<button class="btn chico" data-a="pausar" data-evento="${esc(x.evento)}">Retirar de la cola</button>`:''}</p>`).join('')}
 ${ultimoError?`<p role="alert" class="aviso">${esc(ultimoError)}</p>`:''}
 ${colaFT().map(([k])=>`<p>Ficha territorial · ${esc(k)} · Experto asesor</p>`).join('')}
 <p class="nota">Cuaderno ${VERSION} · Equipo ${esc(S.dispositivo.slice(0,8))}</p></section>`;
}
function etapa(a){
 const faltan=problemas(a), v=avance(a), tec=S.rol===TEC, exp=S.rol===EXP;
 let info='',acciones='';
 const btn=(k,t,dis=false)=>`<button class="btn${k==='enviar'&&a.fase!=='cerrada'?'':' principal'}" data-a="${k}" ${dis?'disabled':''}>${t}</button>`;
 if(normal(a)){
  info='Al preparar la entrega, este registro queda protegido. Después descargue el JSON para pasarlo al asesor en su propio computador.';
  if(tec)acciones=btn('entregar','Preparar entrega al asesor',!!faltan.length);
  else info='El técnico debe preparar la entrega para habilitar la revisión.';
 }else if(a.fase==='entregada'){
  info=exp?'Los testimonios originales quedan protegidos durante la revisión.':a.sincronizado?'El registro ya está en el servidor.':tec?'La descarga no envía el archivo al otro equipo. Confirme la recepción con el asesor.':'Registro listo para revisión.';
  if(exp)acciones=btn('recibir','Iniciar revisión');
 }else if(a.fase==='revision'){
  info=`${v.revisados} de ${v.total} aportes revisados. El experto completa la síntesis y confirma el cierre.`;
  if(exp)acciones=btn('ir-revision','Continuar revisión');
 }else if(a.fase==='devuelta'){
  info='Aclaración para el técnico · '+a.nota;
  if(tec)acciones=btn('aclarar','Atender aclaración');
 }else if(a.fase==='cerrada'){
  info=a.ensayo?'Práctica terminada. Descargue los documentos de ensayo y conserve el JSON como respaldo.':'Cierre guardado en el equipo. La versión final se generará cuando el servidor confirme la recepción. Pulse «Sincronizar cierre» para que la Comisión pueda verla en su panel.';
 }else if(a.fase==='final'){
  info=finalReal(a)?'Los documentos finales corresponden al recibo '+a.recibo+'.':'Actualice desde el servidor para comprobar el recibo antes de incluir esta versión en el panel.';
  if(exp && finalReal(a))acciones=`<details><summary>Preparar una corrección</summary><label class="campo"><span>Motivo de la corrección</span><input id="motivo"></label>${btn('corregir-final','Crear versión de trabajo')}</details>`;
 }
 if(rescateCierre(a)){acciones=rescateCierre(a);info='La versión anterior se conserva en este equipo.'}
 else if(esEnvio(a) && !a.ensayo && responsable(a)===S.rol && !a.sincronizado){
  acciones+=btn('enviar',S.cola.includes(a.evento)?'Reintentar envío':a.fase==='cerrada'?'Sincronizar cierre':a.fase==='devuelta'?'Sincronizar aclaración':'Sincronizar registro');
 }
 return `<section class="hoja entrega"><div class="fila"><h2>${estadoJornada(a)}</h2>
 <span class="chip">${esc(S.rol)}</span></div>${paseJornada(a)}<p>${esc(info)}</p>
 ${a.ensayo?'<p class="nota">Ensayo local. Se excluye del envío y de los totales.</p>':''}
 ${a.legado?'<p class="aviso">Registro anterior a este flujo. Compruebe sus datos y prepare una entrega para la revisión.</p>':''}
 ${a.sincronizado?`<p class="nota">Recepción confirmada el ${fechaCorta(a.sincronizado)}.</p>`:''}
 ${faltan.map(t=>`<p class="aviso">${esc(t)}</p>`).join('')}
 ${archivosPendientes(a)}<div class="fila">${acciones}</div>
 <details><summary>Comprobar cobertura y evidencias · ${v.ejesCon} de 7 ejes</summary>
 <ul class="lista-check">${pendientes(a).filter(x=>x.g!==1).map(x=>`<li>${esc(x.t)}</li>`).join('')||'<li>Sin pendientes de cobertura.</li>'}</ul></details></section>`;
}
function pConsolidar(a){return etapa(a)+paquete(a)}
function cierreExperto(a){
 const n=a.aportes.filter(x=>!x.revisado).length;
 return `<section class="hoja entrega as-sintesis"><h2>Síntesis y cierre</h2>
 <p class="nota">Revise el texto recibido y complete los acuerdos, los desacuerdos y las conclusiones para la relatoría.</p>
 ${compararSintesis(a)}
 <div class="dos">${campo('Resumen de la jornada','resumen',a.resumen,{area:1})}${campo('Posiciones distintas','desacuerdos',a.desacuerdos,{area:1})}</div>
 ${campo('Conclusiones de la asamblea (obligatorias)','conclusiones',a.conclusiones,{area:1})}
 ${!S.usuario.trim()?campo('Nombre del asesor responsable del cierre','S.usuario',S.usuario,{ph:'Nombre y apellido'}):''}
 <div class="fila"><button class="btn sello" data-a="cerrar-jornada" ${n?'disabled':''}>Cerrar la asamblea</button>
 <span id="qc-error" role="status" class="nota">${n?n+' aportes pendientes de revisión':a.ensayo?'El ensayo se guarda únicamente en este equipo.':'Guarde el cierre local y después sincronícelo para obtener los documentos finales.'}</span></div>
 ${aclaracionAsesor(a)}</section>`;
}
function aclaracionAsesor(a){
 return !a.f?`<details><summary>Devolver al técnico para aclaración</summary><p class="nota">Preparar la devolución pausa toda la revisión. El JSON reúne las dudas guardadas por código y esta solicitud general. El técnico debe devolver una nueva versión.</p><div id="qc-preguntas">${listaDudas(a)}</div>${campo('Solicitud general o instrucciones adicionales','nota',a.nota||'',{area:1})}
 <button class="btn" data-a="devolver">Preparar devolución</button></details>`:'';
}
function diferencias(){
 return S.diferencias.map((x,i)=>{
  const m=Object.values(S.asambleas).find(a=>a.espacio===x.espacio);
  return `<section class="aviso" role="alert"><b>Revise los registros de ${esc(x.espacio)}.</b> Se conservó la otra versión por separado.
  <details><summary>Comparar registros</summary><div class="dos">${[m,x].map((a,j)=>a?`<div><b>${j?'Archivo recibido':'En este equipo'} · ${estadoJornada(a)}</b><p>${a.aportes.length} aportes · ${fechaCorta(a.actualizado)}</p>${a.aportes.map(y=>`<p><b>${esc(y.cod)}</b> ${esc(y.dicho)} · ${esc(y.propuesta)}</p>`).join('')}</div>`:'').join('')}</div>
  <div class="fila"><button class="btn" data-a="otra-copia" data-i="${i}">Descargar versión recibida</button>
  ${m&&!oficial(m)&&!borradoresDe(m).length&&!S.cola.includes(m.evento)?`<button class="btn" data-a="elegir-recibida" data-i="${i}">Usar la recibida y archivar la local</button>`:''}
  <button class="btn" data-a="archivar" data-i="${i}">Conservar la local y archivar la recibida</button></div></details></section>`;
 }).join('');
}
function papelera(){
 return S.papelera.length?`<details class="hoja entrega"><summary>Archivos retirados y versiones apartadas (${S.papelera.length})</summary>
 ${S.papelera.map((x,i)=>`<div class="fila"><span>${esc(x.espacio)} · ${fechaCorta(x.actualizado)}</span>
 <button class="btn chico" data-a="sacar" data-i="${i}">Descargar JSON</button></div>`).join('')}</details>`:'';
}
Object.assign(ACC,{
 entregar:()=>{const a=A();if(puedeRegistrar(a)&&!problemas(a).length){a.legado=false;sellar(a,'entregada')}},
 recibir:()=>{const a=A();if(S.rol!==EXP||a.fase!=='entregada')return;
  a.evento=uid();a.sincronizado=null;pasar(a,'revision');UI.vista='revisar';prepararAsesor(a)},
 'ir-revision':()=>{UI.vista='revisar'},
 devolver:()=>devolverAsesor(A()),
 aclarar:()=>{const a=A();if(S.rol!==TEC||a.fase!=='devuelta')return;
  a.respuestaA=a.evento;a.registroAnterior=a.origenR;a.evento='';a.sincronizado=null;pasar(a,'registro');UI.paso='mesas'},
 'cerrar-jornada':()=>mostrarCierre(A()),
 'confirmar-cierre':()=>confirmarCierre(A()),
 'corregir-final':()=>nuevaCorreccion(A()),
 enviar:()=>encolar(A()),
 texto:()=>{descargarProducto(A(),'txt');return false},
 drive:()=>{const a=A();if(finalReal(a)&&S.rol===EXP){S.drive[a.recibo]=ahora();guardar()}},
 historia:d=>{
  const a=historial(A()).find(x=>x.evento===d.evento&&x.fase===d.fase);
  dialogo(`<h2>${esc(a.espacio)} · ${estadoJornada(a)}</h2><p>${esc(a.conclusiones)}</p>
  ${a.aportes.map(x=>`<p><b>${esc(x.cod)}</b> ${esc(x.dicho)}<br>${esc(x.propuesta||relacionAporte(a,x))}</p>`).join('')}
  <button class="btn" data-a="cerrar-dlg">Cerrar</button>`);return false},
 retomar:d=>{
  if(!puedeRegistrar(A())||!PREG(d.c))return false;
  UI.vista='registrar';UI.paso='mesas';UI.eje=PREG(d.c).e;UI.preg=d.c;
  UI.editando=UI.borrador=null;
  UI.nuevoPendiente=d.modo==='nuevo'?A().id+'|'+d.c:null;
 },
 'otra-copia':d=>{descargarAsamblea(S.diferencias[d.i]);return false},
 descartar:()=>{
  const b=UI.borrador;
  if(!b||b.edicion||!puedeRegistrar(A()))return false;
  const resumen=camposPendientes(A(),b).map(k=>`<p><b>${esc(camposAporte[k])}</b> · ${esc(b[k])}</p>`).join('');
  dialogo(`<h2>¿Descartar el borrador de ${esc(b.preg)}?</h2>${resumen}<p>Solo se eliminará este borrador. Se conservan los ${A().aportes.length} aportes registrados de la jornada.</p>`+'<div class="fila"><button class="btn" data-a="cerrar-dlg">Volver</button><button class="btn peligro" data-a="descartar-si">Descartar borrador</button></div>');return false},
 'descartar-si':()=>{delete S.borradores[A().id+'|'+UI.preg];UI.borrador=null;$('#dlg').close();guardar()},
 'elegir-recibida':d=>{
  const x=S.diferencias[d.i],m=Object.values(S.asambleas).find(a=>a.espacio===x.espacio);
  if(!m||oficial(m)||borradoresDe(m).length||S.cola.includes(m.evento))return;
  if(!confirm('¿Archivar la jornada local y continuar con la versión recibida de '+x.espacio+'? Se conserva la anterior en Archivos retirados.'))return false;
  S.papelera.push(clonar(m));delete S.asambleas[m.id];S.diferencias.splice(+d.i,1);
  S.activa=x.id;S.asambleas[x.id]=x;UI.editando=UI.revSel=null;
  if(esEnvio(x))recordar(x);guardar();
 },
 'pausar':d=>{
  if(!confirm('¿Retirar este envío de la cola? La copia de trabajo se conserva en el equipo.'))return false;
  S.cola=S.cola.filter(id=>id!==d.evento);guardar();
 },
 archivar:d=>{S.papelera.push(...S.diferencias.splice(+d.i,1));guardar()},
 sacar:d=>{descargarAsamblea(S.papelera[d.i]);return false},
 restaurar:()=>{$('#restaurar-copia').click();return false},
 'solo-recibir':()=>{if(!acceso){UI.vista='ajustes';return}sincronizar(true,true);return false},
 'conexion-lectura':()=>ACC['conectar-red']({modo:'leer'}),
 'conectar-red':d=>{
  const anterior=S.ajustes.servidor;S.ajustes.servidor=$('#servidor').value.trim();
  try{const url=servidor(), k=$('#clave').value.trim()||(destino===url?acceso:'');
    if(!k)throw Error('Introduzca la clave del perfil.');
    destino=url;acceso=k;UI.soloRecibir=d.modo==='leer';guardar();sincronizar(true,d.modo==='leer');
  }catch(e){S.ajustes.servidor=anterior;avisar(e.message)}
  return false},
 'salir-red':()=>{acceso=destino=ultimoError=''},
 sincronizar:()=>{
  if(CENTRAL){UI.vista='ajustes';return}
  dialogo(`<h2>Sincronización</h2><p>${S.cola.length+colaFT().length} envíos pendientes. ${acceso?'Sesión activa.':'Las jornadas se conservan en este equipo.'}</p>
  <div class="fila"><button class="btn" data-a="cerrar-dlg">Cerrar</button>
  <button class="btn principal" data-a="actualizar">${acceso?'Enviar pendientes y recibir':'Configurar servidor'}</button></div>`);return false},
 actualizar:()=>{$('#dlg').close();sincronizar();return false}
});
window.addEventListener('online',()=>{if(acceso && !UI.soloRecibir && (S.cola.length+colaFT().length))sincronizar(false)});
