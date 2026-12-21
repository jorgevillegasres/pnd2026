/* Los IDs del registro, nunca el texto de lectura, determinan las filas del documento. */
function problemasRegistro(a){
 const ids=new Set(),codigos=new Set(),errores=[];
 for(const x of a.aportes){
  if(!x.id||!noVacio(x.cod)||!PREG(x.preg)||ids.has(x.id)||codigos.has(x.cod))
   errores.push('Identificador o código ausente o repetido · '+(x.cod||x.preg||'aporte'));
  ids.add(x.id);codigos.add(x.cod);
  if(esComplemento(x)){
   const y=principalDe(a,x);
   if(!independiente(y)||y.cod!==x.principalCod||PREG(y.preg)?.e!==PREG(x.preg)?.e||!noVacio(x.complemento))
    errores.push(x.cod+' · Compruebe el vínculo con la propuesta principal.');
  }else if(x.principalId||x.principalCod||x.complemento)errores.push(x.cod+' · Revise el vínculo anterior.');
 }
 return errores;
}
function ejeIntegral(a,f,e,i){
 // Las fichas antiguas de elaboración manual pueden citar una selección de voces.
 return e.integral===true||!!(S.trabajoEjes?.['j-'+a.id]?.estados?.[i+1]?.firma&&!f.evento)
  ||(e.estado==='Analizado'&&f.apuestas.some(p=>p.origen));
}
function expedienteFicha(a,f){
 const errores=problemasRegistro(a),porId=new Map(a.aportes.map(x=>[x.id,x]));
 if(f.cierre&&f.cierre!==a.recibo)errores.push('La ficha corresponde a otro cierre. Abra la versión correspondiente.');
 const lecturas=f.ejes.map((e,i)=>{
  const n=i+1,ids=e.ids||[],elegidas=new Set(ids),todas=vocesEje(a,n),integral=ejeIntegral(a,f,e,i);
  if(elegidas.size!==ids.length||ids.some(id=>PREG(porId.get(id)?.preg)?.e!==n))
   errores.push('Eje '+n+' · Hay fuentes repetidas, inexistentes o de otro eje.');
  if(integral&&a.fase==='revision'&&todas.some(x=>!x.revisado))
   errores.push('Eje '+n+' · Hay cambios sin confirmar. Revise de nuevo la lectura.');
  if(integral&&todas.some(x=>!elegidas.has(x.id)))
   errores.push('Eje '+n+' · Faltan fuentes. Vuelva a confirmar la lectura del eje.');
  if(integral&&todas.length&&e.estado!=='Analizado')
   errores.push('Eje '+n+' · Compruebe el estado y los aportes del eje.');
  // Las citas parciales heredadas incluyen el grupo completo de cada referencia.
  const origenes=new Set(todas.filter(x=>elegidas.has(x.id)).map(x=>esComplemento(x)?x.principalId:x.id));
  const xs=todas.filter(x=>origenes.has(esComplemento(x)?x.principalId:x.id));
  const filas=xs.filter(x=>!esComplemento(x)).map(x=>{
   const grupo=grupoAnalisis(a,x);
   if(integral&&!soloVoz(x)&&!noVacio(x.propuesta))errores.push(x.cod+' · Falta la formulación.');
   return {codigos:grupo.map(y=>y.cod),texto:soloVoz(x)?'Testimonio · '+x.dicho+(x.justificacion?'\n'+x.justificacion:''):x.propuesta||x.dicho,
    tipo:soloVoz(x)?'testimonio':noVacio(x.propuesta)?'propuesta':'intervención',
    matices:grupo.filter(y=>noVacio(y.distintas)).map(y=>y.cod+' · '+y.distintas)};
  });
  if(filas.reduce((s,r)=>s+r.codigos.length,0)!==xs.length)errores.push('Eje '+n+' · Compruebe las agrupaciones.');
  return {n,xs,filas};
 });
 const numeros=new Set(),origenes=new Set();
 for(const p of f.apuestas){
  const codigo=codApuesta(a,p.n),ids=p.ids||[],x=porId.get(p.origen);
  if(numeros.has(p.n)||new Set(ids).size!==ids.length||ids.some(id=>!porId.has(id)))
   errores.push(codigo+' · Revise los códigos de origen.');
  const medidas=p.medidas||[];
  if(!Array.isArray(medidas)||medidas.some(m=>!ids.includes(m?.id)||typeof m.texto!=='string'||!noVacio(m.texto)||m.texto.length>220)
     ||new Set(medidas.map(m=>m.id)).size!==medidas.length)
   errores.push(codigo+' · Revise las medidas y sus fuentes vinculadas.');
  if(!f.evento&&ids.some(id=>!p.analisis?.includes(String(PREG(porId.get(id)?.preg)?.e))))
   errores.push(codigo+' · Verifique el eje de cada intervención vinculada.');
  numeros.add(p.n);
  if(p.revisarFuentes?.length)errores.push(codigo+' · Confirme el cambio de fuentes.');
  if(p.origen){
   if(origenes.has(p.origen)||!independiente(x)||!noVacio(x.propuesta)||!p.analisis?.includes(String(PREG(x.preg).e))||
     grupoAnalisis(a,x).some(v=>!ids.includes(v.id)))errores.push(codigo+' · Revise la propuesta y sus intervenciones vinculadas.');
   origenes.add(p.origen);
  }
 }
 const filas=lecturas.flatMap(g=>g.filas);
 return {lecturas,errores:[...new Set(errores)],total:lecturas.reduce((s,g)=>s+g.xs.length,0),
  propuestas:filas.filter(r=>r.tipo==='propuesta').length,matices:filas.reduce((s,r)=>s+r.matices.length,0)};
}
function estadoIntegridad(a,f){
 const r=expedienteFicha(a,f);
 if(r.errores.length)return avisosFT(r.errores);
 return `<p class="ft-control"><b>Fuentes comprobadas</b> · ${r.total} de ${a.aportes.length} aportes en la lectura · ${r.propuestas} propuestas · ${r.matices} posiciones registradas</p>`;
}
function exigirIntegridad(errores){
 if(errores.length)throw Error(errores[0]);
}
function verificarTablas(xml,expediente){
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.getElementsByTagName('parsererror').length)throw Error('Revise los caracteres del documento.');
 const texto=n=>Array.from(n.getElementsByTagNameNS('*','t'),e=>e.textContent).join('');
 const tablas=Array.from(doc.getElementsByTagNameNS('*','tbl')).map(t=>
  Array.from(t.getElementsByTagNameNS('*','tr'),fila=>Array.from(fila.getElementsByTagNameNS('*','tc'),texto))
 ).filter(t=>t[0]?.[0]==='Códigos de origen');
 const grupos=expediente.lecturas.filter(g=>g.filas.length);
 const normal=v=>String(v).replace(/[\r\n]/g,'');
 if(tablas.length!==grupos.length)throw Error('Falta una tabla de fuentes en la ficha.');
 grupos.forEach((g,i)=>{
  const tabla=tablas[i];
  if(tabla.length!==g.filas.length+1)throw Error('Eje '+g.n+' · La cantidad de filas cambió.');
  g.filas.forEach((r,j)=>{
   const c=tabla[j+1];
   if(c[0]!==normal(r.codigos.join(''))||c[1]!==normal(r.texto)||c[2]!==normal(r.matices.join('')||'Sin registro'))
    throw Error('Revise la exportación de '+r.codigos[0]+'.');
  });
 });
}
