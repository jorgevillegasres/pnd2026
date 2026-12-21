/* La ruta y las marcas de revisión se guardan solo en la copia del equipo. */
const porEjes=()=>EQUIPO==='Asesor'&&!S.ajustes.anterior;
const usarRuta=a=>porEjes()&&aptaFT(a)&&['entregada','revision'].includes(a.fase)&&
 (UI.vista==='revisar'||UI.vista==='ficha'&&jornadaFT()?.id===a.id&&puedeRevisar(a));
const vocesEje=(a,n)=>aportesOrdenados(a).filter(x=>PREG(x.preg).e===n);
const titulosRuta=['Regiones','Talento e innovación','Participación','Milagro Social','Milagro Económico','Estado','Resiliencia'];
function rutaLocal(a){
 const todas=S.trabajoEjes??={};
 const k='j-'+a.id;
 if(!todas[k]||todas[k].evento!==a.evento)todas[k]={evento:a.evento,n:1,paso:1,estados:{},retiradas:{}};
 return todas[k];
}
function estadoEje(a,n){
 const ruta=rutaLocal(a);
 return ruta.estados[n]??={paso:1};
}
function firmaEje(a,n){
 // Incluye las revisiones efectuadas desde la interfaz anterior.
 return JSON.stringify(vocesEje(a,n).map(x=>[x.id,x.revisado,x.tratamiento,x.principalId,x.complemento,x.propuesta,x.estrategia,x.sector,x.comision,x.meta,x.indicador,x.duda,x.justificacion,...camposGuia.map(k=>x[k]),...(x.tituloBreve?[x.tituloBreve]:[])]));
}
function listoEje(a,n){
 const m=estadoEje(a,n),o=fichaDe(a).ejes[n-1];
 return m.firma===firmaEje(a,n)&&ejeListo(o)&&vocesEje(a,n).every(x=>conforme(x,a)&&!prioridadDe(a,x)?.revisarFuentes?.length);
}
function menuRuta(){
 return `<details class="ruta-menu"><summary class="btn chico">Herramientas</summary><div>${[['registrar','Registro original'],['documentos','Documentos'],['ajustes','Ajustes']].map(([k,t])=>`<button data-a="ir" data-v="${k}">${icono(k)}${t}</button>`).join('')}<button data-a="copia">${icono('copia')}Copia del equipo</button></div></details>`;
}
function lateralRuta(a){
 const r=rutaLocal(a),activa=UI.vista==='ficha'?9:puedeRevisar(a)?r.n:0;
 const total=D.ejes.filter(e=>listoEje(a,e.n)).length;
 const item=(i,t,detalle,listo=false)=>`<button data-a="ruta-ir" data-n="${i}" ${activa===i?'aria-current="step"':''} ${!puedeRevisar(a)&&i?'disabled':''}>
 <span class="ruta-num">${listo?'✓':i>0&&i<8?i:'·'}</span><span>${esc(t)}<small>${esc(detalle)}</small></span></button>`;
 return `<div id="ruta-indice"><button class="ruta-inicio" data-a="ir" data-v="inicio">← Mis asambleas</button>
 <div class="ruta-territorio"><strong>${esc(a.espacio)}</strong><span>${total}/7 ejes</span></div>
 <div class="ruta-lineas">${item(0,'Recibir la entrega',puedeRevisar(a)?'Recibida':'Por comprobar',puedeRevisar(a))}
 ${D.ejes.map(e=>{
  const xs=vocesEje(a,e.n),listo=listoEje(a,e.n),cuantos=xs.filter(x=>preparado(x,a)).length;
  return item(e.n,titulosRuta[e.n-1],listo?'Listo · '+xs.filter(independiente).length+' propuestas':cuantos||estadoEje(a,e.n).paso>1?'En curso · '+cuantos+'/'+xs.length:xs.length+' aportes',listo)
 }).join('')}
 ${item(8,'Cerrar la asamblea',total===7?'Revisar resumen':'Faltan '+(7-total)+' ejes')}
 ${item(9,'Ficha técnica',fichaDe(a).apuestas.filter(p=>p.solicitud).length+(fichaDe(a).apuestas.filter(p=>p.solicitud).length===1?' prioridad':' prioridades'))}</div></div>`;
}
function refrescarRuta(){
 if($('#ruta-indice'))$('#ruta-indice').outerHTML=lateralRuta(A());
}
function vistaRuta(a){
 const r=rutaLocal(a);
 if(!puedeRevisar(a)||!r.n)return `<div class="titulo-vista"><div><span class="rotulo">Entrega del técnico</span><h1>${esc(a.espacio)}</h1></div></div>`+recepcionAsesor(a,avance(a));
 return r.n===8?cierreEjes(a):pantallaEje(a,r.n);
}
function abrirEje(a,n,paso){
 const r=rutaLocal(a);
 if(n===9){reiniciarFT();UI.vista='ficha'}
 else{
  r.n=n;UI.vista='revisar';
  if(n===8&&D.ejes.every(e=>listoEje(a,e.n))){
   for(const k of ['conclusiones','desacuerdos'])if(!a[k])a[k]=textoCierre(a,k);
  }
  if(paso)estadoEje(a,n).paso=paso;
 }
 UI.marcados=[];guardar();window.scrollTo(0,0);
}
Object.assign(ACC,{
 'modo-ejes':d=>{S.ajustes.anterior=d.modo==='anterior';UI.asesorId=null;guardar()},
 'ruta-ir':d=>abrirEje(A(),+d.n),
 'ruta-paso':d=>abrirEje(A(),rutaLocal(A()).n,+d.paso),
 'ruta-retomar':()=>abrirEje(A(),D.ejes.find(e=>!listoEje(A(),e.n))?.n||8)
});
