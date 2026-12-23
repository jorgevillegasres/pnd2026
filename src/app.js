'use strict';
/* Asambleas PND 2026-2030. Aplicación local: todo se guarda en este equipo y, si se elige, en un archivo de trabajo. */
const D = JSON.parse(document.getElementById('datos').textContent);
const VERSION = '1.1.0';
const WEB_PILOTO = !!document.querySelector('meta[name="cuaderno-web"]') && /^https?:$/.test(location.protocol);
const PRACTICA=document.querySelector('meta[name="cuaderno-practica"]')?.content||'';
const RUTA_PRACTICA=PRACTICA?'/piloto-'+PRACTICA:'';
const PAREJA=PRACTICA.startsWith('equipo-')?PRACTICA.slice(7):'';
const SERVIDOR_WEB=location.origin+RUTA_PRACTICA;
const SERVIDOR_FIJO=WEB_PILOTO?SERVIDOR_WEB:document.querySelector('meta[name="cuaderno-servidor"]')?.content||'';
// Solo se usa al reabrir sesiones antiguas. Las descargas generales no llevan esta marca.
if(PAREJA){
 D.espacios=D.espacios.filter(e=>e.c==='CHO');
 document.title='Equipo '+PAREJA.toUpperCase()+' · '+document.title;
}
const EQUIPO=document.body.dataset.equipo||'';
const PERFIL=({Tecnico:'Técnico',Asesor:'Experto asesor',Comision:'Comisión Segunda'})[EQUIPO]||'';
const CENTRAL=EQUIPO==='Comision';
const CLAVE = 'pnd-asambleas-v1'+(PRACTICA?'-piloto-'+PRACTICA:'')+(EQUIPO?'-'+EQUIPO:'');
const EJE = n => D.ejes.find(e => e.n === +n);
const PREG = c => D.preguntas.find(p => p.c === c);
const PREGS_EJE = n => D.preguntas.filter(p => p.e === +n);
const ESPACIOS_REALES = D.espacios;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const ahora = () => new Date().toISOString();
const hora = iso => iso ? new Date(iso).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : '';
const fechaCorta = iso => iso ? new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) + ', ' + hora(iso) : '';
// La fecha se presenta en español y solo viaja como ISO cuando es válida.
function isoJornada(valor){
 const s=String(valor||'').trim();
 const iso=s.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/,'$3-$2-$1');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso.startsWith('0000'))return '';
 const dia=new Date(iso+'T00:00:00Z');
 return Number.isFinite(dia.getTime())&&dia.toISOString().slice(0,10)===iso?iso:'';
}
const fechaDia=s=>String(s||'').replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$3/$2/$1');
function fechaRegistro(fecha,dis){
 const error=fecha&&!isoJornada(fecha);
 return `<div class="campo"><label for="dia-jornada">Fecha</label>
 <div class="fecha-registro">
  <input id="dia-jornada" data-b="datos.fecha" type="text" inputmode="numeric" placeholder="dd/mm/aaaa" maxlength="10" autocomplete="off" aria-describedby="error-dia" aria-invalid="${!!error}" value="${esc(fechaDia(fecha))}" ${dis?'disabled':''}>
  ${dis?'':`<button type="button" id="abrir-fecha" aria-label="Abrir calendario" title="Abrir calendario"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/></svg></button><input type="date" id="calendario-jornada" tabindex="-1" aria-hidden="true" value="${isoJornada(fecha)}">`}
 </div><small id="error-dia" role="status" ${error?'':'hidden'}>Escriba una fecha válida en formato dd/mm/aaaa.</small></div>`;
}
function editarFecha(el,event){
 let s=el.value.trim();
 if(/^\d{8}$/.test(s))s=s.replace(/^(\d\d)(\d\d)(\d{4})$/,'$1/$2/$3');
 if(event.inputType==='insertText'&&/^\d\d(?:\/\d\d)?\d$/.test(s)&&el.selectionStart===el.value.length)s=s.slice(0,-1)+'/'+s.slice(-1);
 const iso=isoJornada(s);
 if(iso)s=fechaDia(iso);
 if(el.value!==s)el.value=s;
 const calendario=$('#calendario-jornada');
 if(calendario)calendario.value=iso;
 const mal=!!s&&!iso&&(s.length>=10||event.type==='focusout');
 el.setAttribute('aria-invalid',String(mal));$('#error-dia').hidden=!mal;
 return iso||s;
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#abrir-fecha'))return;
 const calendario=$('#calendario-jornada');
 try{calendario.showPicker()}catch{$('#dia-jornada').focus()}
});
document.addEventListener('focusout',e=>{if(e.target.id==='dia-jornada')editarFecha(e.target,e)});
document.addEventListener('change',e=>{
 if(e.target.id!=='calendario-jornada')return;
 const entrada=$('#dia-jornada');
 entrada.value=fechaDia(e.target.value);
 entrada.dispatchEvent(new Event('input',{bubbles:true}));
});
const nombreArchivo = s => String(s).normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim();

/* ---------- Estado ---------- */
let S = { ...(PAREJA?{pareja:PAREJA}:{}), v: 1, dispositivo: uid(), usuario: '', rol: PERFIL||'Técnico', asambleas: {}, borradores: {}, activa: null, ajustes: { tema: 'a', servidor: '' }, guardado: null };
const UI = { vista: CENTRAL?'panel':'inicio', paso: 'datos', eje: 1, preg: 'P1.1', momento: D.momentos[0], borrador: null, editando: null, revEje: 0, revSel: null, lectura: null };
const ARCH = { handle: null, nombre: '', ultimo: null, error: '', temporizador: null, pendiente: null, tLocal: null };
const hayFS = 'showSaveFilePicker' in window;

let ultimoLocal=null;
function conflictoLocal(texto){
 ARCH.conflicto=ARCH.errorLocal=texto;
 clearTimeout(ARCH.temporizador);ARCH.handle=null;
 if(!$('#proteccion')){
   const n=document.createElement('div');n.id='proteccion';n.className='aviso';
   n.innerHTML=`<p>${esc(texto)}</p><div class="fila"><button class="btn" data-a="copia">Guardar copia de esta pestaña</button><button class="btn" data-a="recargar">Volver a leer el equipo</button></div>`;
   document.body.prepend(n);
 }
 $('#app').inert=true;
}
// El índice de un archivo grande se publica únicamente tras completar la transacción.
// Las dos últimas escrituras de cada ruta se alternan para conservar la anterior.
function abrirDeposito(){
 return new Promise((ok,no)=>{
  const q=indexedDB.open('cuaderno-pnd-v2'+EQUIPO+(PAREJA?'-'+PRACTICA:''),1);
  q.onupgradeneeded=()=>q.result.createObjectStore('jornadas');
  q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
 });
}
async function leerDeposito(id){
 const db=await abrirDeposito();
 try{return await new Promise((ok,no)=>{
  const q=db.transaction('jornadas').objectStore('jornadas').get(id);
  q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
 })}finally{db.close()}
}
function guardarGrande(t){
 ARCH.siguiente=t;
 if(ARCH.proceso)return;
 ARCH.proceso=(async()=>{
  const db=await abrirDeposito();
  try{
   while(ARCH.siguiente&&!ARCH.conflicto){
    const datos=ARCH.siguiente;ARCH.siguiente=null;
    const previo=ultimoLocal?.startsWith('{"deposito":')?JSON.parse(ultimoLocal).deposito:null;
    const id=location.pathname+'|'+(previo?.endsWith('|1')?'2':'1');
    const cambio=uid();
    await new Promise((ok,no)=>{
     const tx=db.transaction('jornadas','readwrite'),tabla=tx.objectStore('jornadas');
     tx.oncomplete=ok;tx.onabort=()=>no(tx.error);
     const leer=tabla.get(id);
     leer.onsuccess=()=>{
      if(localStorage.getItem(CLAVE)!==ultimoLocal){tx.abort();return}
      tabla.put({datos,cambio},id);
     };
    });
    if(localStorage.getItem(CLAVE)!==ultimoLocal){conflictoLocal('La otra pestaña modificó el equipo. Guarde esta copia antes de continuar.');return}
    const ref=JSON.stringify({deposito:id,cambio});
    localStorage.setItem(CLAVE,ref);ultimoLocal=ref;ARCH.errorLocal='';
   }
  }finally{db.close()}
 })().catch(()=>{ARCH.errorLocal='No se pudo guardar el conjunto de jornadas. Descargue una copia antes de salir.'})
 .finally(()=>{ARCH.proceso=null;pintarEstado()});
}
async function asegurarGuardado(){
 if(!persistir())return false;
 if(ARCH.proceso)await ARCH.proceso;
 return !ARCH.errorLocal&&!ARCH.conflicto;
}
async function cargar(){
 try{
  ultimoLocal=localStorage.getItem(CLAVE);
  if(ultimoLocal!==null){
   let o=JSON.parse(ultimoLocal);
   if(o.deposito){
    const guardado=await leerDeposito(o.deposito);
    if(guardado?.cambio!==o.cambio)throw Error();
    o=JSON.parse(guardado.datos);
   }
   if(!archivoValido(o) || !Object.values(o.asambleas).every(x=>x?.datos&&Array.isArray(x.aportes)))throw Error();
   if(o.v===1 && Object.keys(o.asambleas).length){
    // Guardar intacta la copia previa a la migración de estados.
    if(!localStorage.getItem(CLAVE+'-original-03')){
     try{localStorage.setItem(CLAVE+'-original-03',ultimoLocal)}
     catch{throw Error('No hay espacio para preservar el original.')}
    }
   }
   if(PERFIL && o.rol!==PERFIL)throw Error();
   S=Object.assign(S,o);
  }
  iniciarV4();
  ARCH.anterior=!!localStorage.getItem(CLAVE+'-original-03');
  if(!S.asambleas[S.activa])S.activa=Object.keys(S.asambleas)[0]||null;
 }catch{
  iniciarV4();conflictoLocal('No se pudo abrir el almacenamiento. Se protegió el contenido anterior. Guarde una copia antes de recuperar los datos en otro perfil.');
 }
}
function persistir(){
 if(ARCH.conflicto)return false;
 try {
  if(localStorage.getItem(CLAVE)!==ultimoLocal){
   conflictoLocal('Otra pestaña modificó los datos. Guarde su copia antes de volver a leer el equipo.');return false;
  }
  const t=JSON.stringify(S);
  if(t.length>1500000||ARCH.proceso||ultimoLocal?.startsWith('{"deposito":')){
   guardarGrande(t);
  }else{
   try{localStorage.setItem(CLAVE,t);ultimoLocal=t;ARCH.errorLocal=''}
   catch(e){if(e.name==='QuotaExceededError')guardarGrande(t);else throw e}
  }
 }catch{ARCH.errorLocal='Error de guardado. Descargue una copia antes de salir.'}
 pintarEstado();return !ARCH.errorLocal;
}
function guardar(){
 if(ARCH.conflicto)return;
 S.guardado=ahora();
 if(ARCH.handle){clearTimeout(ARCH.temporizador);ARCH.temporizador=setTimeout(escribirArchivo,700)}
 persistir();
}
window.addEventListener('storage',e=>{
 if((e.key===CLAVE||e.key===null)&&localStorage.getItem(CLAVE)!==ultimoLocal)
  conflictoLocal('Hay cambios en otra pestaña. Esta quedó en pausa para evitar sobrescribirlos.');
});

function tocar(a) { a.actualizado = ahora(); guardar(); }
const A = () => S.asambleas[S.activa] || null;
const bloqueada = a => a && !puedeRegistrar(a);

function nuevaAsamblea(esp, ensayo) {
  const mesas = {}; D.ejes.forEach(e => mesas[e.n] = { vocero: '', participantes: '', distintas: '' });
  return {
    ...(PAREJA?{pareja:PAREJA}:{}), id: uid(), fase:'registro', r:0, f:0, espacio: esp.n, codigo: esp.c, tipo: esp.t, ensayo: !!ensayo, estado: 'borrador', creado: ahora(), actualizado: ahora(), sincronizado: null,
    consolidadaEl: null, revisadaEl: null, region: '',
    datos: { municipio: '', lugar: '', fecha: '', horaInicio: '', horaFin: '', delegado: '', experto: '', tecnico: S.rol === 'Técnico' ? S.usuario : '', elabora: S.usuario, telefono: '', asistentes: '', mujeres: '', jovenes: '', nOrgs: '', orgs: '', nMesas: '', ejesJuntos: '', observaciones: '' },
    apertura: { armonizacion: '', instalacion: '' }, contexto: '', resumen: '', conclusiones: '', desacuerdos: '', reviso: '',
    mesas, aportes: [],
    evidencias: { asistencia: { ok: false, n: '' }, autorizaciones: { ok: false, n: '' }, fotos: { ok: false, n: '' }, relatoria: { ok: false, n: '' } }
  };
}
function codigoAporte(a, preg) {
  const usados = new Set(a.aportes.filter(x => x.preg === preg).map(x => x.cod));
  let n = Math.max(0,...[...usados].map(s=>Number(String(s).split('-').at(-1))||0),
    ...historial(a).flatMap(v=>v.aportes.filter(x=>x.preg===preg).map(x=>Number(x.cod.split('-').at(-1))||0))) + 1, c;
  do { c = `${a.codigo}-${preg}-${String(n).padStart(2, '0')}`; n++; } while (usados.has(c));
  return c;
}
const borradorNuevo = () => ({ preg: UI.preg, momento: UI.momento, tipo: D.tipos[0], dicho: '', municipio: '', lugar: '', poblacion: D.poblaciones[0], distintas: '', datos: '', instrumento: '', deptoOrigen: '', alcance: '' });

/* ---------- Seguimiento ---------- */
function avance(a) {
  const ejesCon = D.ejes.filter(e => a.aportes.some(x => PREG(x.preg) && PREG(x.preg).e === e.n)).length;
  const finales = D.ejes.filter(e => a.aportes.some(x => x.preg === `P${e.n}.F`)).length;
  const ev = Object.values(a.evidencias).filter(v => v.ok).length;
  const revisados = a.aportes.filter(x => x.revisado).length;
  return { ejesCon, finales, ev, revisados, total: a.aportes.length };
}
function pendientes(a) {
  const p = [], d = a.datos, av = avance(a);
  if (!isoJornada(d.fecha)) p.push({ t: d.fecha?'Revise la fecha de la jornada (dd/mm/aaaa)':'Falta la fecha de la jornada', g: 1 });
  if (!d.municipio) p.push({ t: 'Falta el municipio de la jornada', g: 1 });
  if (!d.tecnico) p.push({ t: 'Falta el nombre del técnico', g: 1 });
  if (!a.aportes.length) p.push({ t: 'No hay aportes registrados', g: 1 });
  D.ejes.forEach(e => {
    const n = a.aportes.filter(x => PREG(x.preg) && PREG(x.preg).e === e.n).length;
    if (!n) p.push({ t: `Eje ${e.n} sin respuestas`, g: 2 });
    else if (!a.aportes.some(x => x.preg === `P${e.n}.F`)) p.push({ t: `Eje ${e.n} sin la pregunta final`, g: 2 });
  });
  if (!d.asistentes) p.push({ t: 'Falta el número de asistentes', g: 2 });
  if (av.ev < 4) p.push({ t: `Evidencias por recibir: ${4 - av.ev} de 4`, g: 2 });
  return p;
}
const etiquetaEstado = a => estadoJornada(a);

/* ---------- Archivo de trabajo ---------- */
async function escribirArchivo(){
 const turno=ARCH.temporizador,h=ARCH.handle;
 if(!h||ARCH.conflicto)return;
 if(ARCH.escribiendo){ARCH.temporizador=setTimeout(escribirArchivo,250);return}
 ARCH.escribiendo=true;
 try{
  const anterior=await (await h.getFile()).text();
  if(anterior!==ARCH.valor)throw Error();
  if(ARCH.conflicto||h!==ARCH.handle)return;
  const t=JSON.stringify(S);
  const w=await h.createWritable();await w.write(t);await w.close();
  ARCH.valor=t;
  if(turno===ARCH.temporizador)ARCH.temporizador=null;
  ARCH.ultimo=ahora();ARCH.error='';
 }catch{ARCH.error='El archivo cambió o no se pudo escribir. Descargue una copia y revise el original.';ARCH.handle=null}
 finally{ARCH.escribiendo=false;pintarEstado()}
}

async function conectarArchivo() {
  if (!hayFS) return descargarCopia();
  try {
    const h = await window.showSaveFilePicker({ suggestedName: 'asambleas-pnd'+(EQUIPO?'-'+EQUIPO:'')+'.json', types: [{ description: 'Archivo de trabajo de asambleas', accept: { 'application/json': ['.json'] } }] });
    await usarArchivo(h);
  } catch (e) { /* la persona cerró el cuadro */ }
}
async function usarArchivo(h) {
  let r=null,t='';if(ARCH.escribiendo||ARCH.temporizador){avisar('Espere a que termine el guardado.');return}
  try {
    t=await (await h.getFile()).text();
    if (t.trim()) {
      const o = JSON.parse(t);
      if(o.tipo==='asamblea'){avisar('Use Importar archivos para abrir una entrega. Se conservó sin cambios.');return}
      if(o.v===1){avisar('Para conservar el archivo de la versión anterior, use Restaurar copia y conecte un archivo nuevo.');return}
      if(o.v>=2 && o.dispositivo!==S.dispositivo){avisar('Use Restaurar copia para abrir el respaldo de otro equipo. Se conservó sin cambios.');return}
      if(o.v>=2 && o.guardado!==S.guardado && Object.keys(S.asambleas).length){
        if(o.guardado>S.guardado || !archivoValido(o) || !Object.values(o.asambleas).every(a=>S.asambleas[a.id]&&a.espacio===S.asambleas[a.id].espacio) || h!==ARCH.pendiente){
          avisar('Este archivo contiene otros cambios. Use Restaurar copia en otro perfil. Se conservó sin cambios.');return;
        }
      }else r=restaurar(o);

    }
  } catch {
    avisar('No se pudo leer el archivo. Se conservó sin cambios. Elija un archivo vacío o un JSON de Asambleas PND.', 8500);
    return;
  }
  clearTimeout(ARCH.temporizador);
  ARCH.temporizador = null;
  ARCH.valor=t; ARCH.handle = h; ARCH.nombre = h.name; ARCH.pendiente = null; recordarArchivo(h); await escribirArchivo();
  if (!ARCH.handle) { avisar(ARCH.error); pintar(); return; }
  avisar(`Archivo de trabajo conectado: ${h.name}.` + (r && (r.nuevas || r.actualizadas) ? ` Se recuperaron ${r.nuevas + r.actualizadas} asambleas que estaban en el archivo.` : '')); pintar();
}
function baseArchivos() { return new Promise((ok, no) => { const q = indexedDB.open('pnd-archivo'+EQUIPO+(PRACTICA?'-'+PRACTICA:''), 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); }
async function recordarArchivo(h) { try { const db = await baseArchivos(); db.transaction('h', 'readwrite').objectStore('h').put(h, 'trabajo'); } catch (e) { /* sin memoria de archivo */ } }
async function buscarArchivoRecordado() { if (!hayFS) return; try { const db = await baseArchivos(), q = db.transaction('h').objectStore('h').get('trabajo'); q.onsuccess = () => { if (q.result && !ARCH.handle) { ARCH.pendiente = q.result; pintar(); } }; } catch (e) { /* sin memoria de archivo */ } }
async function reconectarArchivo() { const h = ARCH.pendiente; if (!h) return conectarArchivo(); try { if (await h.requestPermission({ mode: 'readwrite' }) === 'granted') await usarArchivo(h); } catch (e) { conectarArchivo(); } }
function descargar(nombre, contenido, tipo) {
  const blob = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo || 'application/octet-stream' });
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = PAREJA && !nombre.startsWith('Equipo-'+PAREJA+'_')?'Equipo-'+PAREJA+'_'+nombre:nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function descargarCopia(){descargar('Asambleas_respaldo_'+(EQUIPO?EQUIPO+'_':'')+ahora().replace(/[:.]/g,'-')+'.json',ARCH.conflicto && !S.guardado && ultimoLocal ? ultimoLocal : JSON.stringify(S),'application/json');avisar('Conserve la copia completa en un lugar seguro.')}

const limpio = v => String(v ?? '').replace(/[^\w-]/g, '').slice(0, 80);
function sanear(a) {
  if (!a || typeof a !== 'object' || !a.espacio) return null;
  const base = nuevaAsamblea({ n: String(a.espacio), c: limpio(a.codigo) || 'SIN', t: String(a.tipo || '') }, !!a.ensayo), tx = v => (v == null ? '' : String(v));
  const o = Object.assign(base, { id: limpio(a.id) || base.id, estado: ['borrador', 'consolidada', 'revisada'].includes(a.estado) ? a.estado : 'borrador', creado: tx(a.creado), actualizado: tx(a.actualizado), sincronizado: a.sincronizado ? tx(a.sincronizado) : null, consolidadaEl: a.consolidadaEl ? tx(a.consolidadaEl) : null, revisadaEl: a.revisadaEl ? tx(a.revisadaEl) : null, region: tx(a.region), origen: tx(a.origen), contexto: tx(a.contexto), resumen: tx(a.resumen), conclusiones: tx(a.conclusiones), desacuerdos: tx(a.desacuerdos), reviso: tx(a.reviso) });
  Object.keys(base.datos).forEach(k => base.datos[k] = tx(a.datos && a.datos[k]));
  Object.keys(base.apertura).forEach(k => base.apertura[k] = tx(a.apertura && a.apertura[k]));
  D.ejes.forEach(e => { const m = a.mesas && a.mesas[e.n] || {}; base.mesas[e.n] = { vocero: tx(m.vocero), participantes: tx(m.participantes), distintas: tx(m.distintas) }; });
  Object.keys(base.evidencias).forEach(k => { const v = a.evidencias && a.evidencias[k] || {}; base.evidencias[k] = { ok: !!v.ok, n: tx(v.n) }; });
  const campos = ['momento', 'tipo', 'dicho', 'municipio', 'lugar', 'poblacion', 'distintas', 'datos', 'instrumento', 'deptoOrigen', 'alcance', 'propuesta', 'estrategia', 'sector', 'indicador', 'meta', 'comision', 'obs'];
  o.aportes = (Array.isArray(a.aportes) ? a.aportes : []).filter(x => x && PREG(x.preg)).map(x => { const y = { id: limpio(x.id) || uid(), cod: tx(x.cod).slice(0, 40), preg: x.preg, revisado: !!x.revisado }; campos.forEach(k => y[k] = tx(x[k]));
    for(const k of ['tratamiento','justificacion','origenMeta','duda','principalId','principalCod','complemento','tituloBreve',...camposGuia])if(x[k])y[k]=tx(x[k]);
    return y; });
  return flujoSaneado(a,o);
}

/* ---------- Excel: escritura y lectura sin librerías ---------- */
const TABLA_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TABLA_CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(archivos) {
  const enc = new TextEncoder(), partes = [], central = []; let pos = 0;
  archivos.forEach(f => {
    const nombre = enc.encode(f.nombre), datos = f.bytes || enc.encode(f.texto), crc = crc32(datos);
    const loc = new DataView(new ArrayBuffer(30));
    loc.setUint32(0, 0x04034b50, true); loc.setUint16(4, 20, true); loc.setUint16(6, 0x0800, true); loc.setUint16(8, 0, true); loc.setUint16(10, 0, true); loc.setUint16(12, 0x21, true);
    loc.setUint32(14, crc, true); loc.setUint32(18, datos.length, true); loc.setUint32(22, datos.length, true); loc.setUint16(26, nombre.length, true); loc.setUint16(28, 0, true);
    partes.push(new Uint8Array(loc.buffer), nombre, datos);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x0800, true); cen.setUint16(10, 0, true); cen.setUint16(12, 0, true); cen.setUint16(14, 0x21, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, datos.length, true); cen.setUint32(24, datos.length, true); cen.setUint16(28, nombre.length, true); cen.setUint32(42, pos, true);
    central.push(new Uint8Array(cen.buffer), nombre);
    pos += 30 + nombre.length + datos.length;
  });
  const tamCentral = central.reduce((s, p) => s + p.length, 0), fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true); fin.setUint32(12, tamCentral, true); fin.setUint32(16, pos, true);
  return new Blob([...partes, ...central, new Uint8Array(fin.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xmlTexto = s => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const colLetra = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
function libroXlsx(hojas) {
  const ct = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((h, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${hojas.map((h, i) => `<sheet name="${xmlTexto(h.nombre).replace(/"/g, '&quot;')}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${hojas.map((h,i)=>h.encabezado?`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xmlTexto(h.nombre).replaceAll("'","''")}'!$A:$A,'${xmlTexto(h.nombre).replaceAll("'","''")}'!$1:$1</definedName>`:'').join('')}</definedNames></workbook>`;
  const wbrels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((h, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
  const estilos = estilosMatriz();
  return zip([{ nombre: '[Content_Types].xml', texto: ct }, { nombre: '_rels/.rels', texto: rels }, { nombre: 'xl/workbook.xml', texto: wb }, { nombre: 'xl/_rels/workbook.xml.rels', texto: wbrels }, { nombre: 'xl/styles.xml', texto: estilos }, ...hojas.map((h, i) => ({ nombre: `xl/worksheets/sheet${i + 1}.xml`, texto: hojaXml(h) }))]);
}
async function leerXlsx(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let fin = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { fin = i; break; }
  if (fin < 0) throw new Error('no es un archivo de Excel');
  const n = dv.getUint16(fin + 10, true); let p = dv.getUint32(fin + 16, true); const ent = {};
  for (let i = 0; i < n; i++) {
    const met = dv.getUint16(p + 10, true), tc = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    ent[dec.decode(u8.subarray(p + 46, p + 46 + ln))] = { met, tc, off }; p += 46 + ln + le + lc;
  }
  const texto = async nombre => {
    const e = ent[nombre]; if (!e) return null;
    const ini = e.off + 30 + dv.getUint16(e.off + 26, true) + dv.getUint16(e.off + 28, true), cuerpo = u8.subarray(ini, ini + e.tc);
    if (e.met === 0) return dec.decode(cuerpo);
    const s = new Blob([cuerpo]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await new Response(s).text();
  };
  const xml = async nombre => { const t = await texto(nombre); return t ? new DOMParser().parseFromString(t, 'application/xml') : null; };
  const ss = await xml('xl/sharedStrings.xml'), cadenas = ss ? [...ss.getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : [];
  const wb = await xml('xl/workbook.xml'), rl = await xml('xl/_rels/workbook.xml.rels'), destino = {};
  [...rl.getElementsByTagName('Relationship')].forEach(r => destino[r.getAttribute('Id')] = r.getAttribute('Target'));
  const hojas = {};
  for (const sh of [...wb.getElementsByTagName('sheet')]) {
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let ruta = destino[rid] || ''; ruta = ruta.startsWith('/') ? ruta.slice(1) : 'xl/' + ruta;
    const doc = await xml(ruta); if (!doc) continue; const filas = [];
    [...doc.getElementsByTagName('c')].forEach(c => {
      const m = /^([A-Z]+)(\d+)$/.exec(c.getAttribute('r') || ''); if (!m) return;
      let col = 0; for (const ch of m[1]) col = col * 26 + ch.charCodeAt(0) - 64; col--; const fil = +m[2] - 1, t = c.getAttribute('t');
      const v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0];
      let val = ''; if (t === 's') val = cadenas[+(v ? v.textContent : -1)] ?? ''; else if (t === 'inlineStr') val = is ? [...is.getElementsByTagName('t')].map(x => x.textContent).join('') : ''; else if (v) val = t === 'n' || !t ? (isNaN(+v.textContent) ? v.textContent : +v.textContent) : v.textContent;
      (filas[fil] = filas[fil] || [])[col] = val;
    });
    hojas[sh.getAttribute('name')] = filas;
  }
  return hojas;
}

/* ---------- Matriz (23 columnas del Anexo 4 y el código del aporte) ---------- */
const COLUMNAS = ['Asamblea o encuentro', 'N.º de pregunta', 'Eje', 'Tema', 'Pregunta', 'Momento', 'Tipo de aporte', 'Lo que dijo la comunidad', 'Municipio', 'Lugar (consejo comunitario, vereda, río o barrio)', 'Población a la que se refiere', 'Posiciones distintas', 'Datos concretos mencionados', 'Instrumento propio que lo respalda', 'Departamento de origen (encuentros)', 'Alcance en la región (encuentros)', 'Propuesta formulada', 'Estrategia de las Bases relacionada', 'Sector del Gobierno', 'Indicador propuesto', 'Meta o resultado esperado', 'Comisión del Espacio Nacional', 'Observaciones del equipo', 'Código del aporte'];
const ANCHOS = [20, 9, 26, 26, 44, 13, 12, 60, 16, 24, 18, 30, 24, 24, 18, 22, 44, 36, 24, 36, 30, 14, 30, 16];
function filaMatriz(a, x) {
  const p = PREG(x.preg) || { e: 0, t: '', p: '' }, e = EJE(p.e);
  return [a.espacio, x.preg, e ? `Eje ${e.n}. ${e.nombre}` : '', p.t, p.p, x.momento, x.tipo, x.dicho, x.municipio, x.lugar, x.poblacion, x.distintas, x.datos, x.instrumento, x.deptoOrigen, x.alcance, x.propuesta || '', x.estrategia || '', x.sector || '', x.indicador || '', x.meta || '', x.comision || '', detalleAnalisis(x,a), x.cod];
}
const ordenPreg = c => D.preguntas.findIndex(p => p.c === c);
const aportesOrdenados = a => [...a.aportes].sort((x, y) => ordenPreg(x.preg) - ordenPreg(y.preg) || x.cod.localeCompare(y.cod));
function hojaDatos(a) {
  const d = a.datos, ev = a.evidencias, sn = v => v ? 'Sí' : 'No';
  return { nombre: 'Datos', anchos: [58, 60], filas: [['Datos de la asamblea o del encuentro', ''], ['', ''], ['Asamblea o encuentro', a.espacio], ['Código de origen', a.codigo], ['Tipo de espacio', a.tipo], ['Municipio y lugar de la jornada', [d.municipio, d.lugar].filter(Boolean).join(', ')], ['Fecha', fechaDia(d.fecha)], ['Delegado del Espacio Nacional de Consulta Previa', d.delegado], ['Experto asesor', d.experto], ['Técnico que llena la matriz', d.tecnico], ['Número de asistentes, según el listado de asistencia', d.asistentes], ['De ellos, mujeres (si el listado de asistencia lo trae)', d.mujeres], ['De ellos, jóvenes (si el listado de asistencia lo trae)', d.jovenes], ['Número de consejos comunitarios y organizaciones presentes', d.nOrgs], d.orgs ? ['Nombres de los consejos comunitarios y organizaciones presentes', d.orgs] : ['', ''], ['Número de mesas de trabajo conformadas', d.nMesas], ['Ejes que se trabajaron juntos en una misma mesa, si los hubo', d.ejesJuntos], ['Observaciones de la jornada', d.observaciones], ['', ''], ['Documentos que van en la carpeta de la asamblea', ''], ['Relatoría de la asamblea (Anexo 2)', sn(ev.relatoria.ok)], ['Listado de asistencia firmado (Anexo 1)', sn(ev.asistencia.ok)], ['Autorizaciones firmadas (Anexo 3)', sn(ev.autorizaciones.ok)], ['Registro fotográfico', sn(ev.fotos.ok)], ['', ''], ['Estado de la relatoría', etiquetaEstado(a)]] };
}
const consolidadas = () => vigentes().sort((x,y)=>x.espacio.localeCompare(y.espacio));

function exportarConsolidada() {
  if(CENTRAL)return libroComision();
  const as = consolidadas(); if (!as.length) return avisar('Todavía no hay relatorías consolidadas para llevar a la matriz.');
  const filas = [COLUMNAS]; as.forEach(a => aportesOrdenados(a).forEach(x => filas.push(filaMatriz(a, x))));
  const control = [['Asamblea o encuentro', 'Código', 'Estado', 'Fecha', 'Aportes', 'Ejes con respuestas', 'Evidencias recibidas', 'Última actualización','Versión','Recibo']];
  as.forEach(a => { const v = avance(a); control.push([a.espacio, a.codigo, etiquetaEstado(a), fechaDia(a.datos.fecha), v.total, v.ejesCon, v.ev, fechaCorta(a.actualizado),version(a),a.recibo]); });
  descargar(`Matriz consolidada PND 2026-2030 - ${new Date().toISOString().slice(0, 10)}.xlsx`, libroXlsx([consultaMatriz(as),{ nombre: 'Matriz', encabezado: true, anchos: ANCHOS, filas }, { nombre: 'Control', encabezado: true, anchos: [34, 16, 24, 22, 16, 21, 22, 25, 18, 39], filas: control }]));
}
async function asambleaDesdeExcel(buf, nombre) {
  const h = await leerXlsx(buf), dt = h['Datos'], mz = h['Matriz'];
  if (!dt || !mz) throw new Error('no tiene las hojas Datos y Matriz');
  const v = f => (dt[f] && dt[f][1] != null ? String(dt[f][1]).trim() : ''), esp = D.espacios.find(e => e.n === v(2));
  if (!esp) throw new Error('la hoja Datos no dice qué asamblea es');
  const a = nuevaAsamblea(esp); a.id = 'excel-' + esp.c; a.origen = 'Excel: ' + nombre; a.legado=true;
  const fx = dt[6] ? dt[6][1] : '', esSerie = typeof fx === 'number' && fx > 30000 && fx < 80000;
  const fecha = esSerie ? new Date(Date.UTC(1899, 11, 30) + Math.round(fx) * 86400000).toISOString().slice(0, 10) : isoJornada(v(6));
  Object.assign(a.datos, { municipio: v(5), fecha, delegado: v(7), experto: v(8), tecnico: v(9), asistentes: v(10), mujeres: v(11), jovenes: v(12), nOrgs: v(13), orgs: v(14), nMesas: v(15), ejesJuntos: v(16), observaciones: [v(17), !fecha && v(6) ? 'Fecha anotada en el Excel: ' + v(6) + '.' : ''].filter(Boolean).join(' ') });
  a.evidencias.relatoria.ok = v(20) === 'Sí'; a.evidencias.asistencia.ok = v(21) === 'Sí'; a.evidencias.autorizaciones.ok = v(22) === 'Sí'; a.evidencias.fotos.ok = v(23) === 'Sí';
  mz.slice(1).forEach(f => {
    if (!f) return; const c = i => (f[i] != null ? String(f[i]).trim() : ''); const preg = c(1); if (!PREG(preg)) return;
    a.aportes.push({ id: uid(), cod: codigoAporte(a, preg), preg, momento: c(5) || D.momentos[0], tipo: c(6) || D.tipos[0], dicho: c(7), municipio: c(8), lugar: c(9), poblacion: c(10), distintas: c(11), datos: c(12), instrumento: c(13), deptoOrigen: c(14), alcance: c(15), propuesta: c(16), estrategia: c(17), sector: c(18), indicador: c(19), meta: c(20), comision: c(21), obs: c(22), revisado: false });
  });
  return a;
}

/* ---------- Relatoría (formato del Anexo 2) ---------- */
function relatoriaHtml(a, enBlanco) {
  const d = a.datos, t = s => esc(s || '').replace(/\n/g, '<br>'), fila = (k, v) => `<tr><td style="width:42%">${k}</td><td>${t(v)}</td></tr>`;
  let h = `<p style="text-align:center"><b>ESPACIO NACIONAL DE CONSULTA PREVIA<br>COMISIÓN SEGUNDA</b></p><h1 style="text-align:center">RELATORÍA DE LA ASAMBLEA</h1><p style="text-align:center">Consulta previa del Plan Nacional de Desarrollo 2026-2030 con las comunidades negras, afrocolombianas, raizales y palenqueras</p>`;
  h += `<h2>1. Identificación de la asamblea</h2><table>${fila('Asamblea o encuentro', a.espacio)}${fila('Código de origen', a.codigo)}${fila('Municipio', d.municipio)}${fila('Lugar de realización', d.lugar)}${fila('Fecha', fechaDia(d.fecha))}${fila('Hora de inicio', d.horaInicio)}${fila('Hora de finalización', d.horaFin)}${fila('Total de participantes', d.asistentes)}${fila('Número de mesas de trabajo conformadas', d.nMesas)}${fila('Ejes que se trabajaron juntos en una misma mesa, si los hubo', d.ejesJuntos)}${fila('Delegado del Espacio Nacional de Consulta Previa', d.delegado)}${fila('Experto asesor', d.experto)}${fila('Técnico', d.tecnico)}${fila('Persona que elabora la relatoría', d.elabora)}${fila('Teléfono de contacto', d.telefono)}</table>`;
  h += `<h2>2. Apertura de la asamblea</h2><table>${fila('Consejos comunitarios y demás formas y expresiones organizativas presentes', organizacionesJornada(d))}${fila('Armonización inicial', a.apertura.armonizacion)}${fila('Instalación a cargo del delegado', a.apertura.instalacion)}</table>`;
  h += `<h2>3. Contextualización</h2><table>${fila('Preguntas y aclaraciones de los asistentes', a.contexto)}</table><h2>4. Resumen del desarrollo de la asamblea</h2><table>${fila('Cómo transcurrió la jornada', a.resumen)}</table><h2>5. Resultados por eje</h2>`;
  D.ejes.forEach(e => {
    const m = a.mesas[e.n] || {};
    h += `<h3>Eje ${e.n}. ${esc(e.nombre)}</h3><table><tr><td style="width:60%">Vocero de la mesa: ${t(m.vocero)}</td><td>Número de participantes en la mesa: ${t(m.participantes)}</td></tr></table><table><tr><th style="width:9%">N.º</th><th style="width:36%">Pregunta</th><th>Respuesta de la mesa</th></tr>`;
    PREGS_EJE(e.n).forEach(p => {
      const ap = a.aportes.filter(x => x.preg === p.c && x.momento !== 'Plenaria');
      const resp = ap.map(x => `<p><b>${esc(x.tipo)}.</b> ${t(x.dicho)}${[x.municipio, x.lugar].filter(Boolean).length ? `<br>Lugar: ${esc([x.lugar, x.municipio].filter(Boolean).join(', '))}.` : ''}${x.poblacion ? ` Para: ${esc(x.poblacion)}.` : ''}${x.datos ? `<br>Datos concretos: ${t(x.datos)}` : ''}${x.instrumento ? `<br>Instrumento propio: ${t(x.instrumento)}` : ''}${x.distintas ? `<br>Posiciones distintas: ${t(x.distintas)}` : ''} <i>(${esc(x.cod)})</i></p>`).join('');
      h += `<tr><td>${esc(p.c.slice(1))}</td><td>${p.f ? '<b>Pregunta final del eje.</b> ' : `<b>${esc(p.t)}.</b> `}${esc(p.p)}</td><td>${enBlanco ? '<div class="renglones"></div>' : resp}</td></tr>`;
    });
    h += `</table><table>${fila('Posiciones distintas en la mesa', m.distintas)}</table>`;
  });
  h += `<h2>6. Plenaria</h2><table><tr><th style="width:30%">Eje</th><th>Aportes de la asamblea a lo presentado por la mesa</th></tr>`;
  D.ejes.forEach(e => {
    const ap = a.aportes.filter(x => x.momento === 'Plenaria' && PREG(x.preg) && PREG(x.preg).e === e.n);
    h += `<tr><td>Eje ${e.n}<br>${esc(e.nombre)}</td><td>${ap.map(x => `<p><b>${esc(x.preg.slice(1))}. ${esc(x.tipo)}.</b> ${t(x.dicho)}${x.datos ? `<br>Datos concretos: ${t(x.datos)}` : ''}${x.distintas ? `<br>Posiciones distintas: ${t(x.distintas)}` : ''} <i>(${esc(x.cod)})</i></p>`).join('')}</td></tr>`;
  });
  h += `</table><h2>7. Conclusiones generales</h2><table>${fila('Puntos en los que coincidieron las mesas y propuestas principales de la asamblea', a.conclusiones)}</table><h2>8. Posiciones distintas o desacuerdos</h2><table>${fila('Asuntos en los que la asamblea no se puso de acuerdo', a.desacuerdos)}</table><h2>9. Elaboración</h2><table><tr><td style="width:50%;height:50pt">Elaboró (nombre y firma): ${t(d.elabora)}</td><td>Revisó (nombre y firma): ${t(a.reviso)}</td></tr></table>`;
  return h;
}
function documentoWord(titulo, cuerpo) {
  return '\ufeff' + `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>@page{size:21.59cm 27.94cm;margin:2.5cm}body{font-family:Arial;font-size:11pt;color:#000}h1{font-size:14pt}h2{font-size:12pt;margin-top:14pt}h3{font-size:11pt;margin-top:10pt}table{width:100%;border-collapse:collapse;margin:4pt 0 8pt}td,th{border:1px solid #000;padding:4pt 5pt;vertical-align:top;text-align:left;font-size:10.5pt}p{margin:0 0 5pt}</style></head><body>${cuerpo.replace(/<table>/g, '<table border="1" cellspacing="0" cellpadding="5" width="100%">')}</body></html>`;
}

function imprimir(html) { $('#impresion').innerHTML = html; window.print(); }
function hojasDeMesa() {
  return D.ejes.map((e, i) => `<div class="${i ? 'salto' : ''}"><p><b>ESPACIO NACIONAL DE CONSULTA PREVIA. COMISIÓN SEGUNDA</b></p><h1>Hoja de mesa. Eje ${e.n}. ${esc(e.nombre)}</h1><p>Cada propuesta o exigencia se escribe así: «Pedimos ___, en ___, para ___».</p><table><tr><td style="width:60%">Vocero de la mesa:</td><td>Número de participantes:</td></tr></table><table><tr><th style="width:8%">N.º</th><th style="width:38%">Pregunta</th><th>Respuesta de la mesa</th></tr>${PREGS_EJE(e.n).map(p => `<tr><td>${esc(p.c.slice(1))}</td><td>${p.f ? '<b>Pregunta final del eje.</b> ' : `<b>${esc(p.t)}.</b> `}${esc(p.p)}</td><td><div class="renglones"></div></td></tr>`).join('')}</table><table><tr><td><div class="renglones">Posiciones distintas en la mesa:</div></td></tr></table></div>`).join('');
}
function lecturaHtml(titulo, ids) {
  const as = ids.map(id => oficial(S.asambleas[id])).filter(Boolean);
  let h = `<p><b>ESPACIO NACIONAL DE CONSULTA PREVIA. COMISIÓN SEGUNDA</b></p><h1>${esc(titulo)}</h1><p>Lo que dijeron las asambleas, eje por eje, según la matriz de recolección. Espacios incluidos: ${esc(as.map(a => a.espacio).join(', '))}.</p>`;
  h+=procedenciaRegional(as);
  D.ejes.forEach(e => {
    h += `<h2>Eje ${e.n}. ${esc(e.nombre)}</h2>`;
    h+=apuestasRegionales(as,e.n);
    PREGS_EJE(e.n).forEach(p => {
      const filas = []; as.forEach(a => aportesOrdenados(a).filter(x => x.preg === p.c).forEach(x => filas.push(`<tr><td style="width:20%">${esc(a.espacio)}<br><i>${esc(x.cod)}</i></td><td>${esc(x.dicho).replace(/\n/g, '<br>')}${relacionAporte(a,x)?`<br>${esc(relacionAporte(a,x))}`:''}${x.propuesta ? `<br><b>Propuesta formulada:</b> ${esc(x.propuesta)}` : ''}</td></tr>`)));
      if (filas.length) h += `<h3>${esc(p.c.slice(1))}. ${p.f ? 'Pregunta final del eje' : esc(p.t)}</h3><p>${esc(p.p)}</p><table>${filas.join('')}</table>`;
    });
  });
  return h;
}

/* ---------- Asamblea de ensayo (datos ficticios) ---------- */
function crearEnsayo() {
  const a = nuevaAsamblea({ n: 'Asamblea de ensayo', c: 'ENS', t: 'Ensayo' }, true);
  Object.assign(a.datos, { municipio: 'Municipio de ensayo', lugar: 'Salón comunal (ensayo)', fecha: new Date().toISOString().slice(0, 10), delegado: 'Delegado de ensayo', experto: 'Experto de ensayo', tecnico: S.usuario || 'Técnico de ensayo', asistentes: '60', mujeres: '34', jovenes: '12', nOrgs: '8', nMesas: '7' });
  const m = [['P1.1', 'Exigencia', 'Pedimos que el catastro no avance en el territorio hasta resolver las solicitudes de titulación colectiva pendientes (texto de ensayo).'], ['P1.F', 'Propuesta', 'Pedimos que el Plan nombre de forma expresa los territorios colectivos (texto de ensayo).'], ['P2.4', 'Exigencia', 'Pedimos recursos y docentes formados para que la Cátedra se dicte en todos los colegios (texto de ensayo).'], ['P4.2', 'Propuesta', 'Pedimos que las parteras sean reconocidas y pagadas por el sistema de salud (texto de ensayo).'], ['P4.12', 'Propuesta', 'Pedimos un acueducto comunitario administrado por el consejo comunitario (texto de ensayo).'], ['P5.4', 'Exigencia', 'Pedimos señal de internet y apoyo a la emisora comunitaria (texto de ensayo).'], ['P7.1', 'Postura', 'No aceptamos reasentamientos sin consulta previa (texto de ensayo).']];
  m.forEach(([preg, tipo, dicho]) => a.aportes.push({ id: uid(), cod: codigoAporte(a, preg), preg, momento: D.momentos[0], tipo, dicho, municipio: 'Municipio de ensayo', lugar: 'Vereda de ensayo', poblacion: D.poblaciones[0], distintas: '', datos: '', instrumento: '', deptoOrigen: '', alcance: '' }));
  S.asambleas[a.id] = a; S.activa = a.id; guardar();
}

/* ---------- Interfaz ---------- */
function avisar(texto, ms) { let n = $('#aviso-flotante'); if (!n) { n = document.createElement('div'); n.id = 'aviso-flotante'; n.setAttribute('role', 'status'); document.body.appendChild(n); } n.textContent = texto; n.hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(() => n.hidden = true, ms || 4200); }
function pintarEstado() {
  const n = $('#estado-guardado'); if (!n) return;
  const pendiente = ARCH.proceso || ARCH.tLocal || (ARCH.handle && ARCH.temporizador);
  const mensaje = ARCH.errorLocal || ARCH.error || (pendiente ? 'Guardando…' : ARCH.handle ? `Guardado en ${ARCH.nombre} · ${hora(ARCH.ultimo)}` : S.guardado ? `Guardado en este equipo · ${hora(S.guardado)}` : 'Sin cambios todavía');
  n.innerHTML = `<i class="punto ${ARCH.errorLocal || ARCH.error ? 'ambar' : pendiente || !S.guardado ? 'gris' : ''}"></i>${esc(mensaje)}`;
}
const campo = (rot, ruta, v, o = {}) => `<label class="campo ${o.cl || ''}"><span>${rot}</span>${o.area ? `<textarea data-b="${ruta}" ${o.dis ? 'disabled' : ''} placeholder="${esc(o.ph || '')}">${esc(v)}</textarea>` : o.ops ? `<select data-b="${ruta}" ${o.dis ? 'disabled' : ''} ${o.rep ? 'data-rep="1"' : ''}>${o.vacio != null ? `<option value="">${esc(o.vacio)}</option>` : ''}${o.ops.map(x => `<option value="${esc(x)}" ${x === v ? 'selected' : ''}>${esc(ruta==='R.comision'?nombreComision(x):x)}</option>`).join('')}</select>` : `<input data-b="${ruta}" type="${o.tipo || 'text'}" value="${esc(v)}" ${o.dis ? 'disabled' : ''} placeholder="${esc(o.ph || '')}" ${o.tipo === 'number' ? 'min="0" inputmode="numeric"' : ''}>`}</label>`;
function ponerRuta(obj, ruta, valor) { const p = ruta.split('.'); let o = obj; for (let i = 0; i < p.length - 1; i++) o = o[p[i]]; o[p[p.length - 1]] = valor; }

const trazos = {
  consulta: 'M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0M15 15l6 6',
  nube:'M7 18H6a5 5 0 1 1 1-10A6 6 0 0 1 19 10a4 4 0 0 1-1 8h-1M12 10v10m-3-3 3 3 3-3',
  ficha: 'M7 4H4v18h16V4h-3M8 2h8v5H8zM8 11h8m-8 4h8m-8 4h5',
  inicio: 'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
  registrar: 'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M10 14l1-4 8-8 3 3-8 8Z',
  revisar: 'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
  panel: 'M4 20V11h3v9zM11 20V4h3v16zM18 20V8h3v12z',
  documentos: 'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
  ajustes: 'M4 6h4m4 0h8M4 12h9m4 0h3M4 18h2m4 0h10M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  importar: 'M12 16V3m-5 5 5-5 5 5M3 14v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5',
  bajar: 'M12 3v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  seguir: 'M4 12h16m-7-7 7 7-7 7',
  ensayo: 'M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
  archivo: 'M3 5h18v12H3zM1 20h22',
  copia: 'M4 9v6c0 5 16 5 16 0V9M4 10c0 5 16 5 16 0M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v4m16-4v4',
  quitar: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  equipo: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M5 7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M16 4a3.5 3.5 0 0 1 0 7m1 3a5 5 0 0 1 5 5v2',
  aporte: 'M3 4h18v13H10l-6 4v-4H3zM8 9h8m-8 4h5',
  pin: 'M12 22Q4 14 4 10A8 8 0 1 1 20 10Q20 14 12 22ZM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0'
};
const icono = nombre => `<svg class="icono" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${trazos[nombre]}"/></svg>`;
const marca = `<div class="nombre"><svg aria-hidden="true" viewBox="0 0 54 54"><circle cx="27" cy="16" r="12" fill="#ffc559"/><g stroke="#193c31" stroke-width="2.3" stroke-linejoin="round"><path d="M3 20Q14 18 27 26Q39 18 51 20V44Q39 43 27 50Q15 43 3 44Z" fill="#ffc559"/><path d="M5 15Q16 14 27 22Q39 14 49 15V39Q39 38 27 45Q15 38 5 39Z" fill="#fff9e3"/><path d="M27 22V45M10 23l12 4M10 30l12 4M32 27l12-4M32 34l12-4" fill="none"/></g></svg><div>Asambleas<small>PND 2026–2030</small></div></div>`;

function pintar() {
  if(PERFIL)ajustarVista();
  const desplazamiento = $('.ejes')?.scrollTop || 0;
  document.body.dataset.tema = S.ajustes.tema;
  document.body.dataset.vista = UI.vista;
  document.body.dataset.asesor = S.rol===EXP?'si':'no';
  const a = A(), lista = Object.values(S.asambleas).sort((x, y) => x.espacio.localeCompare(y.espacio));
  const ruta=usarRuta(a);document.body.dataset.ruta=ruta?'si':'no';
  const vistas = [['inicio', S.rol===EXP?'Bandeja':'Inicio'], ['registrar', S.rol===TEC?'Registrar':'Jornada'], ['revisar', S.rol===EXP?'Revisar':S.rol===TEC?'Entrega':'Revisión'], ['panel', 'Seguimiento'], ['documentos', 'Documentos']];
  if(S.rol===EXP)vistas.splice(1,4,['revisar','Revisión y cierre'],['ficha','Ficha técnica'],['documentos','Documentos'],['registrar','Registro original'],['panel','Seguimiento']);
  if(PERFIL)vistas.splice(0,vistas.length,...vistasEquipo(a));
  $('#app').innerHTML = `<div class="marco">
    <header class="cab">
      <div class="entidad"><b>Comisión Segunda</b><span>${PAREJA?'Equipo '+PAREJA.toUpperCase()+' · Práctica ficticia':PRACTICA?'Ensayo '+(PRACTICA==='0161'?'0.16.1':'1.0')+' · Solo datos ficticios':WEB_PILOTO?'Piloto · Solo datos ficticios':'Espacio Nacional de Consulta Previa'}</span></div>
      ${lista.length && !CENTRAL && !(EQUIPO==='Asesor'&&UI.vista==='inicio') && !(UI.vista==='ficha'&&S.rol===EXP) ? `<select id="sel-activa" aria-label="Asamblea en la que se trabaja">${lista.map(x => `<option value="${esc(x.id)}" ${x.id === S.activa ? 'selected' : ''}>${esc(x.espacio)} (${esc(x.codigo)})</option>`).join('')}</select>` : ''}
      ${ruta?menuRuta():''}<button class="rol-activo" title="Ver mi perfil de trabajo" data-a="perfil">${icono('equipo')}${esc(PERFIL?etiquetaPerfil():S.rol)}</button>
      <span class="estado-guardado" id="estado-guardado" role="status"></span>
      <button class="btn" id="btn-sinc" data-a="sincronizar" title="Información sobre el guardado y la sincronización">${icono('archivo')}${CENTRAL?(acceso?'Conexión':'Modo local'):ocupado?'Sincronizando…':(S.cola.length+colaFT().length)?(S.cola.length+colaFT().length)+' pendientes':acceso?'Sincronizar':'Modo local'}</button></header>
    <nav class="nav" aria-label="Secciones">${PERFIL?marcaEquipo():marca}${ruta?lateralRuta(a):`<div class="enlaces">${[...vistas, ['ajustes','Ajustes']].map(([k, t]) => `<button data-a="ir" data-v="${k}" ${UI.vista === k ? 'aria-current="page"' : ''}>${icono(k)}${t}</button>`).join('')}</div><div class="paisaje-lateral" aria-hidden="true"></div>`}</nav>
    <main class="main"><div class="ancho">${ocupado?'<p role="status" class="aviso">'+(UI.consultando?'Consultando sin enviar pendientes…':'Confirmando entregas con el servidor…')+'</p>':''}${({ consulta:detalleComision, inicio: vInicio, ficha:vistaFT, registrar: vRegistrar, revisar: vRevisar, panel: vPanel, documentos: vDocumentos, ajustes: vAjustes }[UI.vista])(a)}</div></main></div>`;
  document.querySelectorAll('.ft-cuerpo[data-solo-lectura="true"] :is([data-catalogo],[data-medida],[data-vincular],[data-descartar-medida],[data-ft],[data-a="f-traer"],[data-a="f-agregar"],[data-a="f-quitar"])').forEach(el=>el.disabled=true);
  if ($('.ejes')) $('.ejes').scrollTop = desplazamiento;
  if($('.as-lista'))centrarAporte();
  if(ruta){refrescarAgrupacion();controlarCierreEjes()}
  actualizarCierre();
  pintarEstado();
}

function vInicio() {
  const lista = Object.values(S.asambleas).sort((x, y) => (y.actualizado || '').localeCompare(x.actualizado || ''));
  const libres = ESPACIOS_REALES.filter(e => !lista.some(a => a.espacio === e.n));
  const ensayo = PAREJA?'':`<button class="btn" data-a="ensayo">${icono('ensayo')}Crear asamblea de ensayo</button>`;
  return `${portadaCuaderno(libres)}
  <input type="file" id="entrada-archivos" accept=".json,.xlsx" multiple hidden>
  ${S.rol===EXP?bandejaAsesor(lista):`<section class="locales hoja">
    <div class="fila"><h2>Asambleas en este equipo</h2><span class="cantidad">${lista.length}</span><button class="btn chico" data-a="abrir-archivo" title="Abrir asambleas o matrices de Excel (.json, .xlsx)">${icono('importar')}Importar archivos</button>${lista.length ? ensayo : ''}</div>
    ${lista.length ? lista.map(a => {
      const v = avance(a);
      return `<article class="local">
        <div class="territorio"><span class="sigla">${esc(a.codigo)}</span><div><h3>${esc(a.espacio)}</h3><span class="nota">${fechaCorta(a.actualizado)}</span></div></div>
        <span class="chip ${a.ensayo ? 'ensayo' : esc(a.estado)}">${a.ensayo ? 'Ensayo · ' : ''}${etiquetaEstado(a)}</span>
        <span>${v.total} ${v.total === 1 ? 'aporte' : 'aportes'}</span>
        <span>${v.ejesCon} de 7 ejes<progress max="7" value="${v.ejesCon}" aria-label="Ejes con respuestas"></progress></span>
        <div class="fila">
          <button class="btn chico" data-a="abrir" data-id="${esc(a.id)}">${S.rol===EXP&&a.fase==='entregada'?'Ver entrega':S.rol===TEC&&a.fase==='devuelta'?'Ver aclaración':puedeRevisar(a)?'Revisar':'Abrir'} ${icono('seguir')}</button>
          <button class="btn chico solo" title="${a.fase==='entregada'?'Descargar entrega JSON':a.fase==='devuelta'?'Descargar aclaración JSON':'Descargar JSON de la jornada'}" aria-label="Descargar archivo de ${esc(a.espacio)}" data-a="bajar-asamblea" data-id="${esc(a.id)}">${icono('bajar')}</button>
          ${puedeRegistrar(a)&&!a.r?`<button class="btn chico solo peligro" title="Quitar del equipo" aria-label="Quitar ${esc(a.espacio)} del equipo" data-a="borrar" data-id="${esc(a.id)}">${icono('quitar')}</button>`:''}
        </div>
      </article>`;
    }).join('') : `<div class="vacio"><span class="medallon">${icono('documentos')}</span><div><h3>Aún no hay asambleas guardadas</h3><p class="nota">${PAREJA?'Importe el JSON inicial de su equipo o empiece un registro ficticio de Chocó.':'Puede practicar con datos de ejemplo. El ensayo queda fuera de la matriz consolidada.'}</p></div>${ensayo}</div>`}
  </section>`}
  <section class="hoja respaldo">
    <span class="medallon">${icono('copia')}</span>
    <div><h2>Respaldo de este equipo</h2>${ARCH.anterior?'<button class="btn chico" data-a="original-03">Descargar respaldo previo a la actualización</button>':''}
    <p class="nota">La copia completa incluye todas sus jornadas. Consérvela en este computador. ${ARCH.handle ? `Conectado a <b>${esc(ARCH.nombre)}</b>. Los cambios también se guardan en ese archivo.` : hayFS ? 'Para guardar también en un archivo, conéctelo cada vez que abra la aplicación.' : 'Descargue una copia al terminar la jornada. En Chrome o Edge de computador puede conectar un archivo.'}</p></div>
    <div class="fila">${hayFS && ARCH.pendiente && !ARCH.handle ? `<button class="btn" data-a="reconectar">Reconectar ${esc(ARCH.pendiente.name)}</button><button class="btn" data-a="conectar">Usar otro archivo</button>` : hayFS ? `<button class="btn" data-a="conectar">${icono('documentos')}${ARCH.handle ? 'Cambiar archivo' : 'Conectar archivo'}</button>` : ''}<button class="btn" data-a="copia">${icono('bajar')}Descargar copia</button><button class="btn" data-a="restaurar">Restaurar copia</button><input hidden type="file" accept=".json" id="restaurar-copia"></div>
  </section>${papelera()}`;
}

function vRegistrar(a) {
  if (!a) return sinAsamblea('Registrar');
  if(S.rol===EXP&&UI.paso!=='consolidar'){
    const original=historial(a).find(x=>x.fase==='entregada'&&x.evento===a.origenR);
    if(original)a=original;
  }
  const pasos = [['datos', 'Datos'], ['apertura', 'Apertura'], ['mesas', 'Mesas y plenaria'], ['cierre', 'Síntesis'], ['evidencias', 'Evidencias'], ['consolidar', 'Entrega']];
  const dis = bloqueada(a);
  const v = avance(a);
  return `<div class="titulo-vista jornada"><div class="fila"><h1>${esc(a.espacio)}</h1><span class="chip ${esc(a.estado)}">${etiquetaEstado(a)}</span>${a.ensayo ? '<span class="chip ensayo">Ensayo</span>' : ''}</div>
    <div class="fila resumen-jornada"><span>${esc(a.codigo)}</span>${icono('aporte')}${v.total} ${v.total === 1 ? 'aporte' : 'aportes'}<span>${v.ejesCon} de 7 ejes con aportes</span></div></div>
  ${dis&&UI.paso!=='consolidar'?`<div class="aviso ok">Consulta del registro original. ${S.rol===EXP?'<button class="btn chico" data-a="ir" data-v="revisar">Volver a revisión y cierre</button>':'<button class="btn chico" data-a="paso" data-p="consolidar">Ver entrega y documentos</button>'}</div>`:a.nota&&normal(a)?`<div class="aviso">${esc(a.nota)}</div>`:''}
  <ol class="pasos">${pasos.map(([k, t], i) => `<li><button data-a="paso" data-p="${k}" ${UI.paso === k ? 'aria-current="step"' : ''}><span class="n">${i + 1}</span>${t}</button></li>`).join('')}</ol>
  ${({ datos: pDatos, apertura: pApertura, mesas: pMesas, cierre: pCierre, evidencias: pEvidencias, consolidar: pConsolidar }[UI.paso])(a, dis)}`;
}
const sinAsamblea = t => `<div class="titulo-vista"><h1>${t}</h1></div><div class="hoja"><p>${S.rol===EXP?'En Bandeja, importe el JSON que descargó el técnico desde Entrega.':S.rol===COM?'Consulte los registros desde Seguimiento.':'Primero abra o empiece una asamblea.'}</p><div class="fila" style="margin-top:10px"><button class="btn principal" data-a="ir" data-v="inicio">${S.rol===EXP?'Ir a la bandeja':S.rol===COM?'Ir al inicio':'Ir a Mis asambleas'}</button></div></div>`;
function pDatos(a, dis) {
  const d = a.datos, o = { dis };
  return `<div class="hoja"><h2>Datos de la jornada</h2><div class="tres">${campo('Municipio', 'datos.municipio', d.municipio, o)}${campo('Lugar de realización', 'datos.lugar', d.lugar, o)}${fechaRegistro(d.fecha,dis)}${campo('Hora de inicio', 'datos.horaInicio', d.horaInicio, { dis, tipo: 'time' })}${campo('Hora de finalización', 'datos.horaFin', d.horaFin, { dis, tipo: 'time' })}${a.tipo === 'Asamblea territorial' ? campo('Encuentro macrorregional al que va', 'region', a.region, { dis, ops: D.espacios.filter(e => e.t !== 'Asamblea territorial').map(e => e.n), vacio: 'Por definir' }) : ''}</div></div>
  <div class="hoja"><h2>Equipo</h2><div class="tres">${campo('Delegado del Espacio Nacional de Consulta Previa', 'datos.delegado', d.delegado, o)}${campo('Experto asesor', 'datos.experto', d.experto, o)}${campo('Técnico', 'datos.tecnico', d.tecnico, o)}${campo('Persona que elabora la relatoría', 'datos.elabora', d.elabora, o)}${campo('Teléfono de contacto', 'datos.telefono', d.telefono, { dis, tipo: 'tel' })}</div></div>
  <div class="hoja"><h2>Participación</h2><div class="cuatro">${campo('Asistentes, según el listado', 'datos.asistentes', d.asistentes, { dis, tipo: 'number' })}${campo('De ellos, mujeres', 'datos.mujeres', d.mujeres, { dis, tipo: 'number' })}${campo('De ellos, jóvenes', 'datos.jovenes', d.jovenes, { dis, tipo: 'number' })}${campo('Mesas de trabajo conformadas', 'datos.nMesas', d.nMesas, { dis, tipo: 'number' })}${campo('Consejos comunitarios y organizaciones presentes (número)', 'datos.nOrgs', d.nOrgs, { dis, tipo: 'number' })}${campo('Ejes que se trabajaron juntos en una misma mesa, si los hubo', 'datos.ejesJuntos', d.ejesJuntos, { dis, cl: 'todo', ph: 'Por ejemplo: ejes 1 y 6' })}${S.rol === EXP && d.orgs ? campo('Nombres de los consejos comunitarios y demás formas organizativas presentes', 'datos.orgs', d.orgs, { dis: true, area: 1, cl: 'todo' }) : ''}</div></div>
  <div class="fila" style="margin-top:14px"><button class="btn principal" data-a="paso" data-p="apertura">Seguir con la apertura</button></div>`;
}
function pApertura(a, dis) {
  return `<div class="hoja"><h2>Apertura y contextualización</h2><div class="dos">${campo('Armonización inicial: quién la orientó y cómo se hizo', 'apertura.armonizacion', a.apertura.armonizacion, { dis, area: 1 })}${campo('Instalación a cargo del delegado: ideas principales', 'apertura.instalacion', a.apertura.instalacion, { dis, area: 1 })}${campo('Preguntas y aclaraciones de los asistentes sobre el Plan, la consulta previa y la forma de trabajo', 'contexto', a.contexto, { dis, area: 1, cl: 'todo' })}</div></div>
  <div class="fila" style="margin-top:14px"><button class="btn principal" data-a="paso" data-p="mesas">Seguir con las mesas</button></div>`;
}
// En el eje social el tema también incluye el número de sección del PND.
// Mostrar solo el subtema evita confundirlo con el código de pregunta.
const temaCorto = q => q.e === 4 ? q.t.replace(/^4\.\d+ (?:[^.]+\. )?/, '') : q.t;
function pMesas(a, dis) {
  const e = EJE(UI.eje), p = PREG(UI.preg) || PREGS_EJE(UI.eje)[0], m = a.mesas[e.n];
  const cuenta = c => a.aportes.filter(x => x.preg === c).length;
  const clave = a.id + '|' + p.c;
  const edicion=S.borradores[claveEdicion(a,p.c)];
  const corregir=edicion && (UI.editando===edicion.edicion || camposPendientes(a,edicion).length);
  const nuevo=UI.nuevoPendiente===clave && !!S.borradores[clave];
  if(!nuevo)UI.nuevoPendiente=null;
  if(dis){UI.borrador=borradorNuevo();UI.editando=null}
  else if(corregir&&!nuevo){UI.borrador=edicion;UI.editando=edicion.edicion}
  else {
    UI.editando=null;
    UI.borrador=S.borradores[clave] ||= {...borradorNuevo(),preg:p.c};
    if(!camposPendientes(a,UI.borrador).length)UI.borrador.momento=UI.momento;
  }
  const b = UI.borrador, esEncuentro = a.tipo !== 'Asamblea territorial';
  const lista = a.aportes.filter(x => x.preg === p.c);
  if (b.momento) UI.momento = b.momento;
  const pos = ordenPreg(p.c);
  const respondidas = new Set(a.aportes.map(x => x.preg)).size;
  const mover = (dir, texto) => {
    const q = D.preguntas[pos + dir];
    return `<button class="btn chico" data-a="mover" data-dir="${dir}" aria-label="${texto}" title="${q ? esc(temaCorto(q)) : texto}" ${!q || UI.editando ? 'disabled' : ''}>${icono('seguir')}</button>`;
  };
  const marcadas=new Set(borradoresDe(a).map(([,b])=>b.preg));
  const borrador = q => marcadas.has(q.c);
  return `<div class="mesas">
  <div class="selector-mesa hoja">
    <label class="campo"><span>Eje</span><select id="eje-movil">${D.ejes.map(x => `<option value="${x.n}" ${x.n === e.n ? 'selected' : ''}>${x.n}. ${esc(x.nombre)}</option>`).join('')}</select></label>
    <label class="campo"><span>Pregunta</span><select id="preg-movil">${PREGS_EJE(e.n).map(q => `<option value="${q.c}" ${q.c === p.c ? 'selected' : ''}>${q.c.slice(1)} · ${esc(temaCorto(q))} (${cuenta(q.c)})${borrador(q) ? ' · Borrador' : ''}</option>`).join('')}</select></label>
  </div>
  <nav class="ejes" aria-label="Ejes y preguntas">
    <div class="indice">Ejes de trabajo <span class="nota">Aportes</span></div>
    <div class="avance-preguntas"><progress max="${D.preguntas.length}" value="${respondidas}" aria-label="Preguntas con respuesta"></progress>${respondidas} de ${D.preguntas.length} preguntas con aportes</div>
    ${D.ejes.map(x => {
      const preguntas = PREGS_EJE(x.n), ab = x.n === e.n;
      const n = preguntas.reduce((s,q) => s + cuenta(q.c), 0);
      return `<button class="eje-btn" data-eje="${x.n}" data-a="eje" data-n="${x.n}" aria-expanded="${ab}">
        <span class="num">${x.n}</span><span class="nom">${esc(x.nombre)}</span><span class="cta">${n}</span></button>
        ${ab ? `<ul class="pregs" data-eje="${x.n}">${preguntas.map(q => {
          const k = cuenta(q.c);
          return `<li><button data-a="preg" data-c="${q.c}" title="${esc(q.t)}" ${q.c === p.c ? 'aria-current="true"' : ''}><span class="cod">${q.c.slice(1)}</span><span>${esc(temaCorto(q))}${borrador(q) ? '<small class="en-curso">Borrador</small>' : ''}</span><span class="n ${k ? '' : 'cero'}">${k}</span></button></li>`;
        }).join('')}</ul>` : ''}`;
    }).join('')}
  </nav>
  <div class="trabajo">
  <section class="hoja pregunta" data-eje="${e.n}">
    <div class="enunciado">
      <div class="fila">
        <span class="cod">${p.c.slice(1)}</span><strong class="tema-pregunta">${esc(temaCorto(p))}</strong>
        <div class="fila avanzar">${mover(-1,'Pregunta anterior')}<span>${pos + 1} de ${D.preguntas.length}</span>${mover(1,'Pregunta siguiente')}</div>
      </div>
      <p class="texto">${esc(p.p)}</p>
      <details id="orientacion"><summary>Guía para quien registra</summary><p class="guia-anotar">${esc(p.i)}</p></details>
    </div>
    ${dis ? '' : `<div class="formulario" id="form-aporte">
      <div class="fila cab-form"><h2>${UI.editando ? 'Corregir aporte' : 'Nuevo aporte'}</h2>
        <span class="seg momento" role="group" aria-label="Momento de la jornada">${D.momentos.map(mo => `<button data-a="momento" data-m="${esc(mo)}" aria-pressed="${b.momento === mo}">${esc(mo)}</button>`).join('')}</span>
      </div>
      <div class="fila tipo-aporte" role="group" aria-label="Tipo de aporte">${D.tipos.map(t => `<button data-a="tipo" data-t="${esc(t)}" aria-pressed="${b.tipo === t}">${esc(t)}</button>`).join('')}</div>
      ${campo('Lo que dijo la comunidad', 'B.dicho', b.dicho, { area: 1, ph: 'Escriba el aporte con las palabras de la comunidad…' })}
      <div class="ubicacion">
        ${campo('Municipio', 'B.municipio', b.municipio, { ph: a.datos.municipio })}
        ${campo('Lugar', 'B.lugar', b.lugar, {ph:'Consejo, vereda, río o barrio'})}
        ${campo('Población', 'B.poblacion', b.poblacion, { ops: D.poblaciones })}
      </div>
      ${esEncuentro ? `<div class="dos region">${campo('Departamento de origen', 'B.deptoOrigen', b.deptoOrigen, { ops: D.espacios.filter(x => x.t === 'Asamblea territorial').map(x => x.n), vacio: 'Sin indicar' })}${campo('Alcance en la región', 'B.alcance', b.alcance, { ops: D.alcances, vacio: 'Sin indicar' })}</div>` : ''}
      <details id="adicional" ${b.instrumento || b.datos || b.distintas ? 'open' : ''}>
        <summary>Instrumentos propios, datos y posiciones distintas</summary>
        <div class="dos">
          ${campo('Instrumento propio que lo respalda', 'B.instrumento', b.instrumento, {cl:'todo',ph:'Plan de etnodesarrollo, reglamento o mandato'})}
          ${campo('Datos concretos mencionados', 'B.datos', b.datos, {area:1})}
          ${campo('Posiciones distintas, si las hubo', 'B.distintas', b.distintas, {area:1})}
        </div>
      </details>
      <div class="fila guardar-fila">
        <span class="nota" id="estado-aporte">${estadoBorrador(a,b)}</span>
        ${UI.editando ? '<button class="btn" data-a="cancelar-edicion">Cancelar corrección</button>' : '<button class="btn" data-a="descartar">Limpiar borrador</button>'}
        <button class="btn principal" data-a="guardar-aporte">${UI.editando ? 'Guardar la corrección' : 'Guardar el aporte'}<kbd>Ctrl + Enter</kbd></button>
      </div>
    </div>`}
  </section>
  <section class="hoja historial"><h2>Aportes de esta pregunta <span class="cantidad">${lista.length}</span></h2>
  ${lista.slice().reverse().map(x => `<div class="aporte"><div class="cab-ap"><span class="cod-ap">${esc(x.cod)}</span><span class="chip">${esc(x.tipo)}</span><span class="chip">${esc(x.momento)}</span>${dis&&EQUIPO==='Asesor'&&finalReal(A())&&A().aportes.some(v=>v.id===x.id&&v.cod===x.cod)?`<button class="btn chico" data-a="ir-fuente" data-id="${esc(a.id)}" data-cod="${esc(x.cod)}">Ver análisis</button>`:''}${dis || UI.editando || (nuevo&&corregir) ? '' : `<span style="margin-left:auto" class="fila"><button class="btn chico" data-a="editar" data-id="${esc(x.id)}">Corregir</button><button class="btn chico peligro" data-a="quitar-aporte" data-id="${esc(x.id)}">Quitar</button></span>`}</div><p class="dicho">${esc(x.dicho)}</p><p class="donde">${esc([x.lugar, x.municipio].filter(Boolean).join(', '))}${x.poblacion ? ` · Para: ${esc(x.poblacion)}` : ''}${x.distintas ? `<br>Posiciones distintas: ${esc(x.distintas)}` : ''}</p></div>`).join('') || `<p class="nota" style="margin-top:8px">Aún no hay aportes en esta pregunta.</p>`}
  </section>
  <details class="hoja datos-mesa"><summary>Vocería y participación del eje ${e.n}</summary>
    <div class="dos">${campo('Vocero de la mesa', `mesas.${e.n}.vocero`, m.vocero, { dis })}${campo('Participantes en la mesa', `mesas.${e.n}.participantes`, m.participantes, {dis,tipo:'number'})}${campo('Posiciones distintas en la mesa', `mesas.${e.n}.distintas`, m.distintas, {dis,area:1,cl:'todo',ph:'Número de la pregunta y lo que opinó cada parte'})}</div>
  </details>
  <div class="fila fin-mesa"><button class="btn" data-a="paso" data-p="cierre">Seguir con la síntesis ${icono('seguir')}</button></div>
  </div></div>`;
}
function pCierre(a, dis) {
  return `<div class="hoja"><h2>Síntesis de la jornada</h2><div class="dos">${campo('Cómo transcurrió la jornada: ambiente, participación, hechos destacados, ajustes a la agenda', 'resumen', a.resumen, { dis, area: 1, cl: 'todo' })}${campo('Conclusiones generales: puntos en los que coincidieron las mesas y propuestas principales', 'conclusiones', a.conclusiones, { dis, area: 1 })}${campo('Posiciones distintas o desacuerdos de la asamblea (se anotan las dos posiciones)', 'desacuerdos', a.desacuerdos, { dis, area: 1 })}${campo('Observaciones de la jornada', 'datos.observaciones', a.datos.observaciones, { dis, area: 1, cl: 'todo' })}</div></div>
  <div class="fila" style="margin-top:14px"><button class="btn principal" data-a="paso" data-p="evidencias">Seguir con las evidencias</button></div>`;
}
function pEvidencias(a, dis) {
  const ev = a.evidencias, items = [['asistencia', 'Listado de asistencia firmado (Anexo 1)', 'Hojas'], ['autorizaciones', 'Autorizaciones firmadas (Anexo 3)', 'Autorizaciones recibidas'], ['fotos', 'Registro fotográfico', 'Fotos'], ['relatoria', 'Hojas de mesa de los voceros', 'Hojas']];
  return `<div class="hoja"><h2>Evidencias de la jornada</h2><p class="nota" style="margin-bottom:10px">Las firmas se toman en papel. Aquí se deja constancia de lo que se recibió. Entregue las fotos y los escaneos por separado. El JSON solo incluye las cantidades y el estado de recepción.</p>
  <table class="t"><tr><th>Documento</th><th>Recibido</th><th>Cantidad</th></tr>${items.map(([k, t, u]) => `<tr><td>${t}</td><td><label><input type="checkbox" data-b="evidencias.${k}.ok" ${ev[k].ok ? 'checked' : ''} ${dis ? 'disabled' : ''}> Sí</label></td><td><input class="entrada" style="max-width:150px" type="number" min="0" data-b="evidencias.${k}.n" value="${esc(ev[k].n)}" ${dis ? 'disabled' : ''} aria-label="${u}"></td></tr>`).join('')}</table>
  <p class="nota" style="margin-top:10px">Nombre sugerido para la carpeta de la asamblea: <b>${esc(a.codigo)} - ${esc(a.espacio)}</b>, con las subcarpetas 1 Asistencia, 2 Autorizaciones, 3 Relatoría y matriz, 4 Fotos.</p></div>
  <div class="fila" style="margin-top:14px"><button class="btn principal" data-a="paso" data-p="consolidar">Revisar la entrega</button></div>`;
}

function vRevisar(a) {
  if(S.rol===EXP)return mesaAsesor(a);
  if(!a)return sinAsamblea(S.rol===TEC?'Entrega':'Revisar');
  return `<div class="titulo-vista"><h1>${esc(a.espacio)} · ${S.rol===TEC?'Entrega':'Revisión'}</h1>${enlaceFT(a)}</div>${etapa(a)}${normal(a)?'<button class="btn" data-a="ir" data-v="registrar">Ver registro</button>':paquete(a)}`;
}

const filtrosPanel = CENTRAL?{todos:'Todos los espacios',ficha:'Ficha por entregar',disenso:'Con disenso',pendiente:'Concertación pendiente',revisada:'Cierre confirmado',falta:'Sin cierre confirmado',ejes:'Ejes sin respuesta',evidencia:'Evidencias pendientes'}:{
  todos: 'Todos los estados', borrador: 'En registro', consolidada: 'En trámite',
  revisada: 'Confirmados', falta: 'Sin registro', ejes: 'Ejes sin respuesta', evidencia: 'Evidencias pendientes'
};
const panel = { texto: '', filtro: 'todos', pagina: 0, filas: [] };
const normalizar = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function filasPanel() {
  const visibles = panel.filas.filter(({ e, a, v }) => {
    const coincide = normalizar([e.n, e.c, a?.datos.tecnico, CENTRAL?a?.region:'',...(CENTRAL&&a?a.aportes.flatMap(x=>[x.municipio,x.lugar,x.poblacion]):[])].join(' ')).includes(normalizar(panel.texto.trim()));
    if (!coincide) return false;
    switch (panel.filtro) {
      case 'todos': return true;
      case 'falta': return !a;
      case 'ficha': return a && territorial(a) && !fichaVigente(a);
      case 'pendiente':
      case 'disenso': return a && fichaVigente(a)?.apuestas.some(p=>p.acuerdo===(panel.filtro==='disenso'?'Con disenso':'Pendiente'));
      case 'ejes': return a && v.ejesCon < 7;
      case 'evidencia': return a && v.ev < 4;
      default: return a?.estado === panel.filtro;
    }
  });
  const total = visibles.length, limite = 8;
  panel.pagina = Math.min(panel.pagina, Math.max(0, Math.ceil(total / limite) - 1));
  const inicio = panel.pagina * limite;
  return `<div class="directorio">
    <div class="fila-espacio rotulos"><span>Espacio</span><span>Estado</span><span>Aportes</span><span>Ejes</span><span>Evidencias</span><span>Acción</span></div>
    ${visibles.slice(inicio, inicio + limite).map(({e, a, v}) => {
      const estado = a?.estado || 'falta';
      const etiqueta = a ? estadoJornada(a) : CENTRAL?'Sin cierre confirmado':'Sin registro';
      const revisar = estado === 'consolidada' && S.rol===EXP && !['ejes', 'evidencia'].includes(panel.filtro);
      const abrir = a ? `data-a="abrir" data-id="${esc(a.id)}" data-destino="${revisar ? 'revisar' : panel.filtro === 'ejes' ? 'mesas' : panel.filtro === 'evidencia' ? 'evidencias' : 'datos'}"` : `data-a="preparar" data-espacio="${esc(e.n)}"`;
      const faltas = a ? pendientes(a).map(p => p.t) : [];
      return `<article class="fila-espacio">
        <div class="territorio"><span class="sigla">${esc(e.c)}</span><div><strong>${esc(e.n)}</strong>
        ${a ? `<div class="nota">${esc([a.datos.tecnico, fechaDia(a.datos.fecha)].filter(Boolean).join(' · '))}</div>` : ''}${CENTRAL&&a?resumenTerritorio(a):''}</div></div>
        <span class="chip ${estado}">${etiqueta}</span>
        <span data-rotulo="Aportes">${v?.total ?? '—'}</span>
        <span data-rotulo="Ejes">${v ? v.ejesCon + '/7' : '—'}</span>
        <span data-rotulo="Evidencias">${v ? v.ev + '/4' : '—'}</span>
        ${a||S.rol===TEC?`<button class="btn chico" ${abrir}>${a ? revisar ? 'Revisar' : 'Abrir' : 'Preparar'} ${icono('seguir')}</button>`:'<span>—</span>'}
        ${faltas.length ? `<details class="faltantes"><summary>${faltas.length} ${faltas.length === 1 ? 'pendiente' : 'pendientes'}</summary>
        <ul>${faltas.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <button class="btn chico" data-a="abrir" data-id="${esc(a.id)}" data-destino="consolidar">Ver relatoría</button></details>` : ''}
      </article>`;
    }).join('') || `<p class="sin-resultados">No hay espacios que coincidan. <button class="btn chico" data-a="limpiar-panel">Limpiar filtros</button></p>`}
  </div>
  <div class="fila paginacion">
    <span class="nota" role="status">${total ? `${inicio + 1}–${Math.min(inicio + limite, total)} de ${total}` : '0'} espacios</span>
    <button class="btn chico" data-a="pagina" data-salto="-1" ${inicio ? '' : 'disabled'}>Anterior</button>
    <button class="btn chico" data-a="pagina" data-salto="1" ${inicio + limite >= total ? 'disabled' : ''}>Siguiente</button>
  </div>`;
}
function refrescarPanel(filtro, salto = 0, desplazar = false) {
  panel.pagina = salto ? panel.pagina + salto : 0;
  panel.filtro = filtro;
  $('#filtro-panel').value = filtro;
  $('#resultados-panel').innerHTML = filasPanel();
  document.querySelectorAll('[data-a="filtrar"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtro === filtro)));
  if (desplazar) {
    $('#titulo-directorio').focus({preventScroll:true});
    $('#espacios').scrollIntoView({block:'start'});
  }
  return false;
}

function vPanel() {
  const todas=CENTRAL?vigentes():Object.values(S.asambleas).filter(a=>!a.ensayo),porEspacio=Object.create(null);
  for(const a of todas)porEspacio[a.espacio]=oficial(a)||{...a,estado:normal(a)?'borrador':'consolidada'};
  const repetidos=[];
  const reg = D.espacios.map(e => porEspacio[e.n]).filter(Boolean);
  const fuera = Object.values(porEspacio).filter(a => !reg.includes(a));
  const cons=reg.filter(a=>a.estado==='revisada'),rev=cons;
  const enMatriz = cons.reduce((s, a) => s + a.aportes.length, 0), enRegistro = reg.filter(a => a.estado !== 'revisada').reduce((s, a) => s + a.aportes.length, 0);
  const porEje = D.ejes.map(e => cons.reduce((s, a) => s + a.aportes.filter(x => PREG(x.preg) && PREG(x.preg).e === e.n).length, 0)), max = Math.max(1, ...porEje);
  const ensayos = Object.values(S.asambleas).filter(a => a.ensayo).length;
  const L = UI.lectura, nTerr = D.espacios.filter(e => e.t === 'Asamblea territorial').length, nEnc = D.espacios.length - nTerr;
  const terrC = cons.filter(a => a.tipo === 'Asamblea territorial').length, encC = cons.filter(a => a.tipo !== 'Asamblea territorial').length;
  const fases = [['Asambleas territoriales', '19 a 30 de diciembre de 2026', `${terrC} de ${nTerr} con relatoría consolidada`, terrC / nTerr], ['Encuentros macrorregionales', '10 a 15 de enero de 2027', `${encC} de ${nEnc} con relatoría consolidada`, encC / nEnc], ['Sistematización', '15 a 18 de enero de 2027', `${rev.length} de ${D.espacios.length} espacios revisados por el experto`, rev.length / D.espacios.length], ['Documento base', '18 a 21 de enero de 2027', `${enMatriz} aportes disponibles en la matriz consolidada`, 0]];
  const sinRegistro = D.espacios.filter(e => !porEspacio[e.n] && (!CENTRAL||S.alcance?.includes(e.c)));
  panel.filas = [
    ...reg.map(a => ({e:{n:a.espacio, c:a.codigo}, a, v:avance(a)}))
      .sort((x,y) => x.a.estado.localeCompare(y.a.estado) || x.e.n.localeCompare(y.e.n,'es')),
    ...sinRegistro.map(e => ({e}))
  ];
  const estados = [
    ['revisada', rev.length, '#08766d'], ['consolidada', reg.filter(a=>a.estado==='consolidada').length, '#477eb4'],
    ['borrador', reg.length - cons.length, '#e8a339'], ['falta', sinRegistro.length, '#e1e9ed']
  ];
  let desde = 0;
  const tramos = estados.map(([, n, color]) => {
    const inicio = desde;
    desde += 100 * n / panel.filas.length;
    return `${color} ${inicio}% ${desde}%`;
  });
  const cifras = [
    ['equipo', `${reg.length} de ${D.espacios.length}`, 'Espacios con registro'],
    ['revisar', reg.filter(a=>a.estado==='consolidada').length, 'Jornadas en trámite'],
    ['documentos', rev.length, 'Cierres confirmados'],
    ['aporte', enMatriz, 'Aportes consolidados']
  ];
  const breves = ['Regiones','Talento e innovación','Patriotismo constitucional','Milagro Social','Milagro Económico','Transformación del Estado','Reconstrucción y resiliencia'];
  const filtro = (k, n, color) => `<button data-a="filtrar" data-filtro="${k}" aria-pressed="${panel.filtro === k}">
    ${color ? `<i style="background:${color}"></i>` : ''}${filtrosPanel[k]}<strong>${n}</strong>${icono('seguir')}</button>`;
  if(CENTRAL)return panelComision(cons,porEje,max,breves,filtro);
  return `<div class="titulo-vista"><div><h1>Panel de seguimiento</h1><p>${nTerr} asambleas territoriales y ${nEnc} encuentros macrorregionales${ensayos ? ` · Ensayos excluidos (${ensayos})` : ''}.</p></div><div class="acciones"><button class="btn" data-a="abrir-archivo">${icono('importar')}Importar archivos</button><button class="btn principal" data-a="consolidada">${icono('bajar')}Matriz consolidada (Excel)</button></div><input type="file" id="entrada-archivos" accept=".json,.xlsx" multiple hidden></div>
  ${diferencias()}<p class="nota alcance-panel">Solo los cierres confirmados suman aportes. ${S.ultimaConsulta?'Última consulta · '+fechaCorta(S.ultimaConsulta):'Vista del equipo · Sin consulta central.'} <button class="btn chico" data-a="actualizar">Actualizar desde el servidor</button></p>
  ${fuera.length?'<p class="aviso">Hay jornadas fuera del listado oficial. Consulte Inicio.</p>':''}
  <div class="cifras">${cifras.map(([ico,n,t]) => `<div class="cifra"><span class="medallon">${icono(ico)}</span><div><b>${n}</b><span>${t}</span></div></div>`).join('')}</div>
  <div class="graficos">
    <section class="hoja"><h2>${CENTRAL?'Cierres por espacio':'Estado de los espacios'}</h2>
      <div class="distribucion">
        <div class="anillo" style="background:conic-gradient(${tramos.join(',')})"><div><strong>${Math.round(100 * reg.length / panel.filas.length)}%</strong>${CENTRAL?'con cierre':'con registro'}</div></div>
        <div class="estados">${estados.map(x => filtro(...x)).join('')}</div>
      </div>
    </section>
    <section class="hoja"><h2>Aportes por eje <span class="cantidad">${enMatriz} consolidados</span></h2>
      <div class="barras">${D.ejes.map((e,i) => `<div class="barra" data-eje="${e.n}" title="${esc(e.nombre)}">
        <span>${e.n}. ${breves[i]}</span><span class="pista"><span class="lleno" style="width:${porEje[i] / max * 100}%"></span></span>
        <strong>${porEje[i]}</strong></div>`).join('')}</div>
      ${enRegistro ? `<p class="nota">${enRegistro} aportes en registro se excluyen de esta gráfica.</p>` : ''}
    </section>
  </div>
  ${directorioPanel(reg,filtro)}
  ${CENTRAL?'':`<details class="hoja cronograma"><summary>Cronograma y avance de las fases</summary>
  <ol class="fases">${fases.map(f => `<li><h3>${f[0]}</h3><p class="nota">${f[1]}</p><div class="pista"><span style="width:${Math.round(f[3] * 100)}%"></span></div><p>${f[2]}</p></li>`).join('')}</ol></details>`}
  ${encuentroPanel(cons)}`;
}
function directorioPanel(reg,filtro){
 return `  <section class="hoja" id="espacios">
    <div class="fila herramientas">
      <h2 id="titulo-directorio" tabindex="-1">Seguimiento por espacio</h2>
      <input type="search" class="entrada" id="buscar-panel" placeholder="${CENTRAL?'Espacio, región, lugar o técnico':'Buscar espacio o técnico'}" aria-label="Buscar por espacio, código, comunidad o técnico" value="${esc(panel.texto)}">
      <select class="entrada" id="filtro-panel" aria-label="Filtrar espacios">${Object.entries(filtrosPanel).map(([k,n]) => `<option value="${k}" ${panel.filtro === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    </div>
    <div class="fila pendientes-panel">${filtro('ejes',reg.filter(a => avance(a).ejesCon < 7).length)}${filtro('evidencia',reg.filter(a => avance(a).ev < 4).length)}
      <button data-a="limpiar-panel">Limpiar filtros</button>
    </div>
    ${CENTRAL?'<p class="nota">Evidencias cuenta tipos reportados. Verifique los archivos por separado en Drive.</p>':''}
    <div id="resultados-panel">${filasPanel()}</div>
  </section>
`;
}
function encuentroPanel(cons){
 const L=UI.lectura;
 return `  <div class="hoja"><h2>Lectura para un encuentro macrorregional</h2><p class="nota" style="margin-bottom:10px">Reúne, eje por eje, lo que dijeron los departamentos que usted escoja. Incluye los recibos, las apuestas de cada ficha vigente y las preguntas para el encuentro.</p>
    ${cons.filter(a => a.tipo === 'Asamblea territorial').length ? `<div class="fila"><select class="entrada" id="sel-encuentro" style="max-width:340px" aria-label="Encuentro">${D.espacios.filter(e => e.t !== 'Asamblea territorial').map(e => `<option ${L && L.enc === e.n ? 'selected' : ''}>${esc(e.n)}</option>`).join('')}</select></div><div class="fila" style="margin:10px 0">${cons.filter(a => a.tipo === 'Asamblea territorial').map(a => `<label class="chip" style="cursor:pointer"><input type="checkbox" class="chk-lectura" value="${esc(a.id)}" ${L?.ids ? L.ids.includes(a.id) : a.region && L && a.region === L.enc ? 'checked' : ''}> ${esc(a.espacio)}</label>`).join('')}</div><div class="fila"><button class="btn principal" data-a="lectura-doc">Descargar la lectura (Word)</button><button class="btn" data-a="lectura-imp">Imprimir</button></div>` : '<p class="nota">Se activa cuando haya al menos una relatoría territorial consolidada.</p>'}</div>`;
}

function vDocumentos() {
  const materiales = [['Guía metodológica e instrumento de recolección', 'Delegado, experto asesor y técnico', 'Antes y durante la jornada'], ['Síntesis de las Bases para las comunidades', 'Asistentes y equipo', 'Lectura previa'], ['Presentación de las Bases', 'Experto asesor', 'Contextualización'], ['Anexo 1. Listado de asistencia', 'Equipo logístico y técnico', 'Registro, en papel y con firma'], ['Anexo 3. Autorización de datos, imagen y voz', 'Cada asistente', 'Registro, en papel y con firma']];
  const docs = [
    ['equipo','Hojas de mesa','Una hoja por eje para que los voceros anoten las respuestas.', 'hojas', 'Imprimir hojas'],
    ['aporte','Preguntas de los siete ejes','38 preguntas y 7 finales con orientaciones para el equipo.', 'bateria', 'Imprimir preguntas'],
    ['documentos','Relatoría de la asamblea','Anexo 2 en Word con los aportes de la jornada.', 'relatoria','Descargar Word'],
    ['panel','Matriz de recolección','Anexo 4 en Excel con los aportes y su clasificación.', 'matriz','Descargar Excel']
  ];
  return `<div class="titulo-vista"><div><h1>Documentos e insumos</h1><p>Materiales de mesa y archivos de la jornada disponibles sin conexión.</p></div></div>
    ${S.rol===EXP&&A()?'<div class="fila as-volver"><button class="btn" data-a="ir" data-v="revisar">Volver a revisión y cierre</button></div>':''}
    ${A()?paquete(A()):''}<div class="biblioteca">${docs.slice(0,2).map(([ico,n,d,accion,rotulo],i) => `<article class="hoja">
      <span class="medallon">${icono(ico)}</span>
      <div><h2>${n}</h2><p class="nota">${d}</p>
      ${i > 1 && A() ? `<p class="nota">${esc(A().espacio)} · ${etiquetaEstado(A())}${A().ensayo ? ' · Ensayo' : ''}</p>` : ''}</div>
      ${i > 1 && !A() ? '<button class="btn" data-a="ir" data-v="inicio">Elegir asamblea</button>' : `<button class="btn" data-a="${accion}">${i > 1 ? icono('bajar') : ''}${rotulo}</button>`}
    </article>`).join('')}</div>
    <div class="hoja paquete"><h2>Paquete de la ruta metodológica</h2>
    <p class="nota">El equipo entrega estos materiales por separado.</p>
    ${materiales.map(([n,para,cuando]) => `<div><strong>${n}</strong><span>${para}</span><span>${cuando}</span></div>`).join('')}</div>`;
}
function vAjustes() {
  return `<div class="titulo-vista"><h1>Ajustes</h1><span class="chip">Cuaderno ${VERSION}</span></div>
  ${EQUIPO==='Asesor'?`<section class="hoja entrega"><h2>Revisión de la asamblea</h2><div class="fila"><button class="btn" data-a="modo-ejes" data-modo="ejes" aria-pressed="${!S.ajustes.anterior}">Por ejes</button><button class="btn" data-a="modo-ejes" data-modo="anterior" aria-pressed="${!!S.ajustes.anterior}">Vista anterior</button></div><p class="nota">Ambas vistas comparten las propuestas. Los cambios en los aportes requieren revisar de nuevo la lectura de su eje.</p></section>`:''}
  <div class="hoja"><h2>Apariencia</h2><div class="dos estilos">
    ${[['a','Cuaderno','Viñetas de la asamblea y navegación lateral.'],['b','Tablero','Navegación superior y tablas más anchas.']].map(([k,n,d]) => `<button data-a="tema" data-t="${k}" aria-pressed="${S.ajustes.tema === k}"><span class="muestra"></span><span><b>${n}</b><span class="nota">${d}</span></span></button>`).join('')}
  </div></div>
  <div class="hoja"><h2>Quién usa este equipo</h2><div class="dos">${campo('Su nombre', 'S.usuario', S.usuario)}${PERFIL?'':campo('Su rol', 'S.rol', S.rol, { ops: ['Técnico', 'Experto asesor', 'Comisión Segunda'] })}</div></div>
  ${preferencias()}${PERFIL&&!CENTRAL?ajusteDrive():''}`;
}

/* ---------- Acciones ---------- */
function dialogo(html) { const d = $('#dlg'); d.innerHTML = html; d.showModal(); }
const ACC = {
  ir: d => { UI.camino=[]; if(d.v==='revisar'&&S.rol===EXP&&UI.asesorId!==S.activa)prepararAsesor(A()); if(d.v==='ficha'&&UI.vista!=='ficha'){reiniciarFT();if(S.ultimoTerritorioFT&&!A())FT.territorio=S.ultimoTerritorioFT} UI.vista = d.v; },
  paso: d => { UI.paso = d.p; UI.editando = null; },
  eje: d => { UI.eje = +d.n; UI.preg = PREGS_EJE(UI.eje)[0].c; UI.editando = null; UI.borrador = null; },
  preg: d => { UI.preg = d.c; UI.editando = null; UI.borrador = null; },
  mover: d => {
    const q = D.preguntas[ordenPreg(UI.preg) + Number(d.dir)];
    if (!q || UI.editando) return false;
    UI.eje = q.e;
    UI.preg = q.c;
    UI.borrador = null;
  },
  momento: d => { UI.momento = d.m; UI.borrador.momento = d.m; },
  tipo: d => { UI.borrador.tipo = d.t; },
  crear: () => { if(S.rol!==TEC)return;const n = $('#sel-nueva').value, e = D.espacios.find(x => x.n === n); if (!e) { $('#sel-nueva').focus(); avisar('Escoja primero la asamblea o el encuentro.'); return false; } UI.editando = null; UI.revSel = null; const a = nuevaAsamblea(e); S.asambleas[a.id] = a; S.activa = a.id; UI.vista = 'registrar'; UI.paso = 'datos'; guardar(); },
  ensayo: () => { UI.editando = null; UI.revSel = null; crearEnsayo(); if(S.rol===EXP){A().datos.tecnico='Técnico de ensayo';sellar(A(),'entregada');return} UI.vista = 'registrar'; UI.paso = 'mesas'; UI.eje = 1; UI.preg = 'P1.1'; avisar('Asamblea de ensayo creada, con datos ficticios.'); },
  abrir: d => {
    UI.camino=[];
    UI.editando = UI.borrador = UI.revSel = null;
    S.activa = d.id;
    if(CENTRAL){UI.vista='consulta';reiniciarFT();guardar();return}
    UI.vista=(S.rol===EXP&&(!d.destino||d.destino==='revisar'))||d.destino==='revisar'?'revisar':'registrar';
    UI.paso=UI.vista==='registrar'?(d.destino||(!normal(A())?'consolidar':'datos')):'datos';
    UI.revEje = 0; UI.soloPendientes = false;
    if(S.rol===EXP)prepararAsesor(A());
    guardar();
  },
  preparar: d => {
    UI.vista = 'inicio';
    pintar();
    $('#sel-nueva').value = d.espacio;
    $('#sel-nueva').focus();
    return false;
  },
  filtrar: d => refrescarPanel(panel.filtro === d.filtro ? 'todos' : d.filtro, 0, true),
  pagina: d => refrescarPanel(panel.filtro, +d.salto, true),
  'limpiar-panel': () => {
    panel.texto = $('#buscar-panel').value = '';
    return refrescarPanel('todos', 0, true);
  },
  borrar: d => { const a = S.asambleas[d.id]; dialogo(`<h2>Quitar ${esc(a.espacio)} de este equipo</h2><p>Se apartan sus ${a.aportes.length} aportes de la lista activa. Podrá descargarla en Archivos retirados. Guarde una copia completa si tiene borradores.</p><div class="fila"><button class="btn" data-a="cerrar-dlg">Conservar</button><button class="btn peligro" data-a="borrar-si" data-id="${esc(a.id)}">Quitar de este equipo</button></div>`); return false; },
  'borrar-si': d => { if(!puedeRegistrar(S.asambleas[d.id])||S.asambleas[d.id].r)return;S.papelera.push(S.asambleas[d.id]); delete S.asambleas[d.id]; if (S.activa === d.id) S.activa = Object.keys(S.asambleas)[0] || null; $('#dlg').close(); guardar(); },
  'cerrar-dlg': () => { $('#dlg').close(); return false; },
  'bajar-asamblea': d => { descargarAsamblea(S.asambleas[d.id]); return false; },
  conectar: () => { conectarArchivo(); return false; },
  reconectar: () => { reconectarArchivo(); return false; },
  copia: () => { descargarCopia(); return false; },
  'abrir-archivo': () => { $('#entrada-archivos').click(); return false; },
  'guardar-aporte': () => {
    const a = A(), b = UI.borrador;
    if(!puedeRegistrar(a))return false;
    if (!b.dicho.trim()) {
      avisar('Escriba primero lo que dijo la comunidad.');
      $('#form-aporte textarea')?.focus();
      return false;
    }
    if(UI.editando){const x=a.aportes.find(y=>y.id===UI.editando);const {edicion,...cambios}=b;
      if(!x||x.preg!==b.preg){avisar('No se encontró el aporte original. Conserve una copia antes de continuar.');return false}
      if(camposPendientes(a,b).length)Object.assign(x,cambios,{revisado:false});
      delete S.borradores[claveEdicion(a,b.preg)];UI.editando=null;}
    else {
      a.aportes.push(Object.assign({ id: uid(), cod: codigoAporte(a, b.preg) }, b, { municipio: b.municipio || a.datos.municipio }));
      delete S.borradores[a.id + '|' + b.preg];
    }
    UI.borrador = null; tocar(a); avisar('Aporte guardado.', 1600);
    setTimeout(() => { const t = $('#form-aporte textarea'); if (t) t.focus(); }, 0);
  },
  editar: d => { UI.nuevoPendiente=null; const x = A().aportes.find(y => y.id === d.id); UI.editando = x.id; UI.borrador = { edicion:x.id, preg: x.preg, momento: x.momento, tipo: x.tipo, dicho: x.dicho, municipio: x.municipio, lugar: x.lugar, poblacion: x.poblacion, distintas: x.distintas, datos: x.datos, instrumento: x.instrumento, deptoOrigen: x.deptoOrigen, alcance: x.alcance }; S.borradores[claveEdicion(A(),x.preg)]=UI.borrador;guardar(); },
  'cancelar-edicion':()=>{delete S.borradores[claveEdicion(A(),UI.preg)];UI.editando=UI.borrador=null;guardar()},
  'quitar-aporte': d => { const a = A(), x = a.aportes.find(y => y.id === d.id); dialogo(`<h2>Quitar el aporte ${esc(x.cod)}</h2><p>${esc(x.dicho.slice(0, 220))}</p><div class="fila"><button class="btn" data-a="cerrar-dlg">Conservar</button><button class="btn peligro" data-a="quitar-aporte-si" data-id="${esc(x.id)}">Quitar el aporte</button></div>`); return false; },
  'quitar-aporte-si': d => { const a = A(); const k=claveEdicion(a,UI.preg); if(S.borradores[k]?.edicion===d.id&&!camposPendientes(a,S.borradores[k]).length)delete S.borradores[k]; a.aportes = a.aportes.filter(y => y.id !== d.id); $('#dlg').close(); tocar(a); },
  'original-03':()=>{descargar('Cuaderno_0.3_antes_de_actualizar.json',localStorage.getItem(CLAVE+'-original-03'),'application/json');return false},
  recargar:()=>location.reload(),
  'ir-cierre':()=>{UI.asesorPaso=3},
  relatoria:()=>{descargarProducto(A(),'docx');return false},
  'relatoria-imp':()=>{imprimir('<article class="documento-papel"><p>'+esc(encabezado(A()))+'</p>'+relatoriaHtml(A())+'</article>');return false},
  matriz:()=>{descargarProducto(A(),'xlsx');return false},

  consolidada: () => { exportarConsolidada(); return false; },


  hojas: () => { imprimir(hojasDeMesa()); return false; },
  bateria: () => { imprimir(`<h1>Batería de preguntas por eje</h1>` + D.ejes.map(e => `<h2>Eje ${e.n}. ${esc(e.nombre)}</h2><table><tr><th style="width:8%">N.º</th><th style="width:20%">Tema</th><th style="width:36%">Pregunta</th><th>Qué conviene anotar</th></tr>${PREGS_EJE(e.n).map(p => `<tr><td>${esc(p.c.slice(1))}</td><td>${esc(p.t)}</td><td>${esc(p.p)}</td><td>${esc(p.i).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`).join('')); return false; },
  'lectura-doc': () => { const ids = [...document.querySelectorAll('.chk-lectura:checked')].map(c => c.value), enc = $('#sel-encuentro').value; if (!ids.length) { avisar('Marque al menos un departamento.'); return false; } descargar(nombreArchivo(`Lectura para el ${enc}.doc`), documentoWord('Lectura ' + enc, lecturaHtml('Lectura para el ' + enc, ids)), 'application/msword'); return false; },
  'lectura-imp': () => { const ids = [...document.querySelectorAll('.chk-lectura:checked')].map(c => c.value), enc = $('#sel-encuentro').value; if (!ids.length) { avisar('Marque al menos un departamento.'); return false; } imprimir(lecturaHtml('Lectura para el ' + enc, ids)); return false; },
  tema: d => { S.ajustes.tema = d.t; guardar(); },

};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = ACC[b.dataset.a]; if (!f) return;
  if (['ir', 'paso', 'abrir', 'recibir'].includes(b.dataset.a) && $('#aviso-flotante')) $('#aviso-flotante').hidden = true;
  if (['tipo', 'momento'].includes(b.dataset.a)) {
    f(b.dataset);
    $('#estado-aporte').textContent=estadoBorrador(A(),UI.borrador);
    b.parentElement.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
    guardar();
    return;
  }
  if (f(b.dataset) === false) return;
  const teclado = ev.detail === 0;
  pintar();
  if (['ir','as-paso','ir-cierre','confirmar-cierre','as-retomar','as-original','ir-revision', 'perfil', 'paso', 'abrir','entregar','devolver','recibir','aclarar', 'crear', 'ensayo','f-paso','f-abrir','f-eje','f-apuesta','f-agregar','f-panel'].includes(b.dataset.a)) window.scrollTo(0, 0);
  if (['preg','mover','eje'].includes(b.dataset.a)) {
    const indice = $('.ejes'), activa = $('.pregs [aria-current]');
    if (activa && indice.clientHeight) {
      const y = activa.getBoundingClientRect().top - indice.getBoundingClientRect().top;
      if (y < 0 || y + activa.offsetHeight > indice.clientHeight) indice.scrollTop += y - indice.clientHeight / 3;
    }
    const caja = $('.pregunta').getBoundingClientRect();
    if (caja.top < 0 || caja.top > innerHeight * .4) $('.pregunta').scrollIntoView({block:'start'});
  }
  if (['editar','retomar'].includes(b.dataset.a)) $('#form-aporte textarea')?.focus();
  if (['rev-abrir','rev-listo','rev-posponer','rev-pendiente','as-relacionado','as-quitar-filtro'].includes(b.dataset.a)) {
    if(!$('.as-editor'))window.scrollTo(0,0);
    else if(innerWidth<860||$('.as-editor').getBoundingClientRect().top<0)$('.as-editor').scrollIntoView({block:'start'});
  }
  if (teclado || ['tema', 'tipo', 'momento', 'eje', 'preg', 'rev-eje'].includes(b.dataset.a)) {
    const objetivo = [...document.querySelectorAll('#app [data-a]')].find(el =>
      Object.keys(b.dataset).every(k => el.dataset[k] === b.dataset[k]));
    objetivo?.focus({ preventScroll: true });
    if (b.dataset.a !== 'preg' || teclado) objetivo?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
});
function alCambiar(ev) {
  if (ev.target.id === 'buscar-panel') {
    panel.texto = ev.target.value;
    return refrescarPanel(panel.filtro);
  }
  const el = ev.target, r = el.dataset && el.dataset.b; if (!r) return;
  const v = r==='datos.fecha'?editarFecha(el,ev):el.type === 'checkbox' ? el.checked : el.value;
  if(PERFIL&&r==='S.rol')return;
  if(r.startsWith('S.')){if(r==='S.rol' && S.rol!==v){acceso=destino='';UI.editando=UI.revSel=null;S.rol=v;if(v===EXP)prepararAsesor(A());guardar();pintar();return}ponerRuta(S,r.slice(2),v);guardar()}
  else if (r.startsWith('B.')) {
    UI.borrador[r.slice(2)] = v;
    $('#estado-aporte').textContent=estadoBorrador(A(),UI.borrador);
    guardar();

  }
  else if(r.startsWith('R.'))editarAnalisis(el,r.slice(2),v);
  else { const a = A(); if (a) { ponerRuta(a, r, v); tocar(a);
    const indicador=$('[data-original="'+r+'"]');
    if(indicador)indicador.textContent=historial(a).find(x=>x.evento===a.origenR)?.[r]===v?'Sin cambios':'Editado';
  } }
  if($('.as-sintesis'))actualizarCierre();
}
document.addEventListener('input', alCambiar);
document.addEventListener('change', ev => {
  if (ev.target.id === 'solo-pendientes') {
    UI.soloPendientes = ev.target.checked;
    if(UI.soloPendientes&&A()?.aportes.find(x=>x.id===UI.revSel)?.revisado)UI.revSel=null;
    UI.buscaAsesor='';pintar();
    $('#solo-pendientes').focus({preventScroll:true});
    return;
  }
  if (ev.target.id === 'filtro-panel') return refrescarPanel(ev.target.value);
  if (['eje-movil', 'preg-movil'].includes(ev.target.id)) {
    if (ev.target.id === 'eje-movil') ACC.eje({ n: ev.target.value });
    else ACC.preg({ c: ev.target.value });
    pintar();
    document.getElementById(ev.target.id).focus({ preventScroll: true });
    return;
  }
  if (ev.target.id === 'sel-activa') { UI.camino=[]; reiniciarFT(); S.activa = ev.target.value; UI.borrador = null; UI.editando = null; UI.revSel = null; if(S.rol===EXP){prepararAsesor(A());if(UI.vista==='revisar')window.scrollTo(0,0)}guardar(); pintar(); return; }
  if(ev.target.id==='restaurar-copia'){abrirArchivos([...ev.target.files],true);ev.target.value='';return}
  if (ev.target.id === 'entrada-archivos') { const fs = [...ev.target.files]; ev.target.value = ''; if (fs.length) abrirArchivos(fs); return; }
  if(CENTRAL&&ev.target.matches('.chk-lectura,#sel-encuentro'))return cambiarRegional(ev.target);
  if(ev.target.matches('.chk-lectura'))UI.lectura={enc:$('#sel-encuentro').value,ids:[...document.querySelectorAll('.chk-lectura:checked')].map(el=>el.value)};
  if (ev.target.id === 'sel-encuentro') { UI.lectura = { enc: ev.target.value }; pintar(); return; }
  if (ev.target.tagName === 'SELECT' || ev.target.type === 'checkbox') alCambiar(ev);
});
document.addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter' && ev.target.closest('#form-aporte')) { ev.preventDefault(); if (ACC['guardar-aporte']() !== false) pintar(); } });
window.addEventListener('online', pintarEstado); window.addEventListener('offline', pintarEstado);
window.addEventListener('beforeunload',ev=>{if(ARCH.proceso||ARCH.errorLocal&&!ARCH.conflicto || ARCH.handle && (ARCH.escribiendo||ARCH.temporizador)){ev.preventDefault();ev.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ARCH.handle&&ARCH.temporizador&&!ARCH.escribiendo){clearTimeout(ARCH.temporizador);escribirArchivo()}});
/* INCLUIR_FLUJO */
cargar().then(()=>{pintar();if(!CENTRAL)buscarArchivoRecordado()});
window.__pnd = { S: () => S, leerXlsx, libroXlsx, asambleaDesdeExcel, incorporar, exportarConsolidada, relatoriaHtml, pintar };
