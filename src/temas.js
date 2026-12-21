/* El tema organiza la revisión, nunca modifica los vínculos de los aportes. */
const temasSocial=['Salud y alimentación','Prosperidad compartida','Cuidado e inclusión','Cultura y deporte','Hábitat, servicios y movilidad','Participación y garantías'];
const titulosSocial=['Acceso a la salud','Salud intercultural y medicina ancestral','Soberanía alimentaria','Economía social','Inclusión productiva','Género y autonomía económica','Inclusión y diversidades','Identidades y lenguas propias','Cultura y oportunidades económicas','Recreación e infraestructura','Formación y talento deportivo','Servicios públicos y movilidad','Hábitat y permanencia territorial','Participación y garantías presupuestales'];
function temaGrupo(x){
 const q=PREG(x.preg);
 if(q.f)return 'Otras demandas';
 const codigo=q.t.split(' ')[0];
 if(q.e===4)return codigo+' '+temasSocial[+codigo.split('.')[1]-1];
 return q.t.split('. ')[0];
}
function tituloTematico(x){
 if(x.tituloBreve?.trim())return x.tituloBreve.trim();
 const q=PREG(x.preg);
 if(q.f)return 'Pregunta abierta · '+EJE(q.e).nombre;
 return q.e===4?titulosSocial[Number(q.c.split('.')[1])-1]:q.t.split('. ').at(-1);
}
function agruparTemas(ps){
 const grupos=new Map();
 for(const x of ps){
  const k=temaGrupo(x);
  if(!grupos.has(k))grupos.set(k,[]);
  grupos.get(k).push(x);
 }
 return Array.from(grupos);
}
function tituloDirectorio(a,x){
 const p=prioridadDe(a,x);
 return x.tituloBreve?.trim()||p?.titulo?.trim()||tituloGrupo(x);
}
function sintesisTematica(a,xs,ps){
 const plenaria=xs.filter(x=>x.momento==='Plenaria').length,prioridades=ps.filter(x=>prioridadDe(a,x));
 const grupos=agruparTemas(ps);
 const codigos=prioridades.map(x=>x.cod).join(', ');
 const lineas=[`Participación · ${xs.length-plenaria} de mesa y ${plenaria} de plenaria.`,
  `Demandas · ${ps.length} propuestas en ${grupos.length} temas.`,
  'Prioridades · '+(codigos.length>240?prioridades.length+' seleccionadas':codigos||'Sin selección'),
  'Disensos y condiciones · '+xs.filter(x=>noVacio(x.distintas)).length+' posiciones registradas.'];
 let i=2;
 for(const [t,lista] of grupos){
  const nombres=[...new Set(lista.map(x=>tituloDirectorio(a,x)))].join(', ');
  const base=t+' ('+lista.length+')';
  const usar=base+' · '+nombres;
  const largo=lineas.join('\n').length;
  if(largo+base.length>940){lineas.splice(i,0,'Consulte los demás temas en la tabla de fuentes.');break}
  const reserva=grupos.slice(i-1).reduce((n,[tema])=>n+tema.length+8,0);
  lineas.splice(i++,0,largo+usar.length+reserva<940?usar:base);
 }
 return lineas.join('\n');
}
const filtrosEje=new Map();
function directorioPropuestas(a,n,ps,actual){
 const clave=a.id+'/'+n,grupos=agruparTemas(ps),f=filtrosEje.get(clave)||{};
 const sel=(k,t,op)=>`<select aria-label="${t}" data-filtro-eje="${k}"><option value="">${t}</option>${op.map(v=>`<option ${v===f[k]?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
 return `<div class="directorio" data-clave="${esc(clave)}">
 <h2>Buscar propuestas</h2>
 <input type="search" data-filtro-eje="texto" aria-label="Buscar por código, propuesta o voz" placeholder="Código, propuesta o voz…" value="${esc(f.texto||'')}">
 <div>${sel('tema','Todos los temas',grupos.map(([t])=>t))}${sel('estado','Todas',['Prioridades','Por confirmar','Confirmadas'])}</div>
 <div><small role="status"></small><button class="eje-link" data-a="limpiar-temas">Limpiar filtros</button></div>
 <div class="lista-temas">${grupos.map(([t,lista])=>`<section data-tema="${esc(t)}"><h3>${esc(t)}</h3>${lista.map(x=>`<button data-a="eje-ver" data-id="${esc(x.id)}" aria-pressed="${x===actual}"><b></b><span></span></button>`).join('')}</section>`).join('')}</div>
 </div>`;
}
function filtrarDirectorio(){
 const d=$('.directorio');if(!d)return;
 const f=Object.fromEntries(Array.from(d.querySelectorAll('[data-filtro-eje]'),el=>[el.dataset.filtroEje,el.value]));
 filtrosEje.set(d.dataset.clave,f);
 const a=A(),q=normalizar(f.texto.trim());
 let total=0,visibles=0;
 for(const g of d.querySelectorAll('[data-tema]')){
  let cantidad=0;
  for(const b of g.querySelectorAll('button')){
   const x=a.aportes.find(v=>v.id===b.dataset.id),titulo=tituloDirectorio(a,x),prioridad=!!prioridadDe(a,x);
   const datos=[g.dataset.tema,titulo,...grupoAnalisis(a,x).flatMap(v=>[v.cod,v.dicho,v.datos,v.distintas,v.propuesta,v.complemento])];
   b.querySelector('b').textContent=x.cod+(prioridad?' · Prioridad':'')+(x.revisado?' ✓':'');
   b.querySelector('span').textContent=titulo;
   b.hidden=!!((f.tema&&f.tema!==g.dataset.tema)||(q&&!normalizar(datos.join(' ')).includes(q))||
    (f.estado==='Prioridades'&&!prioridad)||(f.estado==='Por confirmar'&&x.revisado)||(f.estado==='Confirmadas'&&!x.revisado));
   if(!b.hidden)cantidad++;
   total++;
  }
  g.hidden=!cantidad;visibles+=cantidad;
 }
 d.querySelector('small').textContent=visibles?visibles+' de '+total+' propuestas':'Sin coincidencias';
}
document.addEventListener('input',ev=>{if(ev.target.dataset.filtroEje)filtrarDirectorio()});
ACC['limpiar-temas']=()=>{for(const el of document.querySelectorAll('[data-filtro-eje]'))el.value='';filtrarDirectorio();return false};
