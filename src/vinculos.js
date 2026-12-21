/* Cuaderno 0.10. Cada vínculo tiene un único destino, siempre dentro de la jornada. */
const COMPLEMENTO='Aporte complementario',INDEPENDIENTE='Formular propuesta';
const esComplemento=x=>x?.tratamiento===COMPLEMENTO;
const independiente=x=>!!x&&!soloVoz(x)&&!esComplemento(x);
const hijosAporte=(a,x)=>a.aportes.filter(y=>esComplemento(y)&&y.principalId===x.id);
const principalDe=(a,x)=>a?.aportes.find(y=>y.id===x.principalId);
const camposClasificacion=['estrategia','sector','comision'];
function faltasVinculo(x,a,borrador=false){
 const y=principalDe(a,x);
 if(!x.principalId)return ['Seleccione la propuesta principal'];
 if(!independiente(y)||PREG(y.preg).e!==PREG(x.preg).e||y===x||(!borrador&&!y.revisado)||!y.cod||y.cod!==x.principalCod||faltasAnalisis(y,a).length)return ['Revise la propuesta principal o elija otra'];
 if(!noVacio(x.complemento))return ['Explique qué agrega este aporte'];
 if(Object.keys(basesAnalisis).some(k=>noVacio(x[k])))return ['Revise el tratamiento del aporte'];
 return [];
}
function relacionAporte(a,x){
 if(esComplemento(x))return 'Complementa '+(x.principalCod||'una propuesta por elegir')+' · '+(x.complemento||'Pendiente de explicar');
 const codigos=hijosAporte(a,x).map(y=>y.cod);
 return codigos.length?'Complementos · '+codigos.join(', '):'';
}
function pendientesVinculados(a,x){
 for(const y of hijosAporte(a,x))y.revisado=false;
}
function opcionesPrincipales(a,x){
 return aportesOrdenados(a).filter(y=>y!==x&&PREG(y.preg).e===PREG(x.preg).e&&independiente(y)&&conforme(y,a))
  .sort((u,v)=>Number(v.preg===x.preg)-Number(u.preg===x.preg)||Number(PREG(v.preg).e===PREG(x.preg).e)-Number(PREG(u.preg).e===PREG(x.preg).e));
}
function panelVinculo(a,x){
 const lista=opcionesPrincipales(a,x),hijos=hijosAporte(a,x);
 return `<section id="v-panel" ${esComplemento(x)?'':'hidden'}>
 <h3>¿Qué añade a la propuesta?</h3>
 <p class="nota">Conserve el aporte con su código. La propuesta principal reúne el indicador y la meta.</p>
 <label class="campo"><span>Propuesta principal · misma pregunta primero</span>
 <select data-b="R.principalId"><option value="">${lista.length?'Seleccione una propuesta validada…':'Valide primero una propuesta independiente'}</option>
 ${lista.map(y=>`<option value="${esc(y.id)}" ${y.id===x.principalId?'selected':''}>${esc(y.cod)} · ${esc(y.propuesta.slice(0,96))}</option>`).join('')}</select></label>
 <div id="v-fuente"></div>
 ${campo('Qué agrega, precisa o condiciona','R.complemento',x.complemento||'',{area:1,ph:'Describa el matiz que debe incorporarse a la medida. Si cambia el resultado, valore formular otra propuesta.'})}
 ${x.distintas?`<p class="v-posicion"><b>Posición distinta</b> · ${esc(x.distintas)}</p>`:''}
 </section>${hijos.length?`<details class="v-hijos"><summary>Complementos de esta propuesta · ${hijos.length}</summary><p class="nota">Al editar esta propuesta deberá confirmar de nuevo sus vínculos.</p>${hijos.map(y=>`<p><button class="btn chico" data-a="as-relacionado" data-id="${esc(y.id)}">${esc(y.cod)}</button> ${esc(y.complemento)}</p>`).join('')}</details>`:''}`;
}
function mostrarVinculo(a,x){
 const cont=$('#v-panel');
 if(!cont)return;
 cont.hidden=!esComplemento(x);
 if(cont.hidden)return;
 const y=principalDe(a,x);
 $('#v-fuente').innerHTML=y?`<div class="v-original"><button class="v-enlace" data-a="as-relacionado" data-id="${esc(y.id)}">Ver ${esc(y.cod)}</button>
 <p>${esc(y.propuesta||y.dicho)}</p><small>${esc([y.indicador,y.meta].filter(Boolean).join(' · '))}</small>
 ${!independiente(y)||!conforme(y,a)||y.cod!==x.principalCod?'<p>La principal cambió. Valídela antes de confirmar el vínculo.</p>':''}</div>`:
 (x.principalId?`<p class="v-posicion">No se encuentra ${esc(x.principalCod)} en esta entrega. Revise el vínculo.</p>`:'');
}
// Los borradores de otros tratamientos quedan sólo en el equipo del asesor.
function cambiarTratamiento(a,x,t){
 const anterior=x.tratamiento||INDEPENDIENTE;
 if(t===anterior)return;
 if(hijosAporte(a,x).length){
  $('[data-b="R.tratamiento"]').value=anterior;
  avisar('Reasigne primero los complementos de esta propuesta.');return;
 }
 const claves=['tituloBreve',...camposGuia,...camposClasificacion,'propuesta','indicador','meta','origenMeta','principalId','principalCod','complemento','justificacion'];
 const clave=tipo=>[a.id,x.id,tipo].join(':');
 S.borradoresAnalisis??={};
 S.borradoresAnalisis[clave(anterior)]=Object.fromEntries(claves.filter(k=>noVacio(x[k])).map(k=>[k,x[k]]));
 const respaldo=S.borradoresAnalisis[clave(t)]||{};
 for(const k of claves)x[k]=respaldo[k]||'';
 x.tratamiento=t;x.revisado=false;
 recordarAporte(a,x);tocar(a);pintar();
 const panel=$(esComplemento(x)?'#v-panel':soloVoz(x)?'#qc-testimonio':'#qc-propuesta');
 panel?.scrollIntoView({block:'center'});
 if(Object.keys(S.borradoresAnalisis[clave(anterior)]).length)avisar('El borrador anterior se conserva en este equipo. Vuelva al tratamiento anterior para recuperarlo.');
}
function avanceEje(a,n){
 const xs=a.aportes.filter(x=>PREG(x.preg).e===n);
 return xs.filter(x=>x.revisado).length+'/'+xs.length;
}
function refrescarEje(a,x){
 const n=PREG(x.preg).e;
 const el=$('#v-eje');
 if(el)el.textContent='Eje '+n+' · '+avanceEje(a,n);
 for(const opt of document.querySelectorAll('#as-eje option[value]'))if(+opt.value)opt.textContent='Eje '+opt.value+' · '+avanceEje(a,+opt.value)+' · '+EJE(+opt.value).nombre;
}
function atajoClasificar(x){
 const otros=opcionesPrincipales(A(),x).filter(y=>y.preg===x.preg&&camposClasificacion.some(k=>noVacio(y[k])));
 return otros.length?`<details class="v-copiar"><summary>Usar clasificación de un aporte relacionado</summary>
 ${otros.map(y=>`<div class="v-original"><b>${esc(y.cod)}</b><p>${esc(y.propuesta)}</p><p class="nota">${esc(camposClasificacion.map(k=>y[k]).filter(Boolean).join(' · '))}</p>
 <button class="btn chico" data-a="v-copiar" data-id="${esc(y.id)}">Completar campos vacíos desde ${esc(y.cod)}</button></div>`).join('')}
 </details>`:'';
}
function aporteActivo(){
 const a=A(),x=a?.aportes.find(y=>y.id===UI.revSel);
 if(!x||!puedeRevisar(a)||$('.as-editor')?.dataset.id!==x.id||$('.as-derecha')?.hidden)return;
 return x;
}
Object.assign(ACC,{
 'v-copiar':d=>{
  const x=aporteActivo(),a=A(),y=a.aportes.find(z=>z.id===d.id);
  if(!independiente(x)||!independiente(y)||!conforme(y,a)||y.preg!==x.preg)return false;
  const campos=camposClasificacion.filter(k=>!noVacio(x[k])&&noVacio(y[k]));
  if(!campos.length){avisar('No hay campos vacíos que completar.');return false}
  for(const k of campos){
   const el=$('[data-b="R.'+k+'"]');
   el.value=y[k];if(el.value)editarAnalisis(el,k,el.value);
  }
  $('.v-copiar').open=false;$('.g-clasificar').open=true;
  avisar('Revise la clasificación tomada de '+y.cod+'.');return false;
 },
 'v-pausa':()=>{
  const x=aporteActivo();if(!x)return false;
  recordarAporte(A(),x);guardar();
  if(ARCH.conflicto||ARCH.errorLocal){avisar('Revise el guardado antes de pausar.');return false}
  UI.vista='inicio';window.scrollTo(0,0);
 }
});

const cifrasMesa='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' ').map(s=>normalizar(s));
const nombresUnidad=['expedientes','consejos','familias','personas','organizaciones','sedes','comunidades','municipios','solicitudes','proyectos','sesiones','acuerdos','hogares','brigadas','jóvenes','viviendas','escuelas','rutas','informes','cupos'];
function raizUnidad(u){
 const palabra=normalizar((u||'').trim()).split(/\s+/)[0];
 return ({reuniones:'sesion',reunion:'sesion',sesiones:'sesion',organizaciones:'organizacion',jovenes:'joven',solicitudes:'solicitud',actividades:'actividad',comunidades:'comunidad'})[palabra]||palabra.replace(/s$/,'');
}
function unidadesMesa(x){
 return normalizar(x.datos||'').split(/[^a-z0-9]+/).map(raizUnidad);
}
function compararMeta(x){
 if(formaGuia(x)!=='Conteo'||!noVacio(x.datos)||!noVacio(x.unidad))return '';
 const u=raizUnidad(x.unidad),palabras=normalizar(x.datos).match(/[a-z]+|[0-9]+(?:[.,][0-9]+)*/g)||[];
 if(u.length<3)return '';
 const indices=palabras.map((s,i)=>raizUnidad(s)===u?i:-1).filter(i=>i>=0);
 if(!indices.length)return 'Unidad por revisar · «'+x.datos+'» → '+x.unidad+'. Explique la relación en el sustento.';
 if(!/^\d+$/.test(x.valorMeta||''))return '';
 for(const i of indices){
  const p=palabras[i-1];
  const n=/^\d+$/.test(p)?Number(p):['un','una'].includes(p)?1:cifrasMesa.indexOf(p);
  if(n>=0&&n!==Number(x.valorMeta))return 'Revise la cantidad · La mesa menciona '+n+' y la meta propone '+x.valorMeta+' '+x.unidad+'. Justifique la diferencia o corrija la meta.';
 }
 return '';
}
function sugerenciasMedicion(x){
 const opciones=[...new Set([...nombresUnidad.filter(u=>unidadesMesa(x).includes(raizUnidad(u))),...A().aportes.filter(y=>y.revisado&&formaGuia(y)==='Conteo'&&y.unidad).map(y=>y.unidad),...nombresUnidad])];
 return `<datalist id="v-unidades">${opciones.map(u=>`<option value="${esc(u)}"></option>`).join('')}</datalist>`;
}
function modeloRegla(x){
 const u=(x.unidad||'').trim();
 return u?'Contar solo '+u+' que cumplan la condición del indicador y tengan respaldo documental. Excluir duplicados por identificador.':'';
}
ACC['v-regla']=()=>{
 const x=aporteActivo(),el=$('[data-b="R.reglaConteo"]');
 if(!independiente(x)||!modeloRegla(x)||noVacio(x.reglaConteo))return false;
 el.value=modeloRegla(x);editarAnalisis(el,'reglaConteo',el.value);
 el.focus();el.select();return false;
};

function sintesisVinculos(a,grupo,confirmar){
 if(!grupo.length)return '';
 const enlace=x=>confirmar?esc(x.cod):`<button class="btn chico" data-a="as-relacionado" data-id="${esc(x.id)}">${esc(x.cod)}</button>`;
 const ids=new Set(grupo.map(y=>y.principalId));
 return `<details class="v-hijos" open><summary>Complementos vinculados · ${grupo.length}</summary>
 ${aportesOrdenados(a).filter(x=>ids.has(x.id)).map(x=>`<div class="v-original">
 <p><b>${enlace(x)}</b> · ${esc(x.propuesta)}</p>
 ${grupo.filter(y=>y.principalId===x.id).map(y=>`<p>↳ ${enlace(y)} · ${esc(y.complemento)}</p>`).join('')}
 </div>`).join('')}</details>`;
}
