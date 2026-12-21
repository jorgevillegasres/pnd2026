/* Resumen por eje y confirmación de los dos productos por separado. */
function resumenEjes(a){
 return D.ejes.map(e=>{
  const xs=vocesEje(a,e.n),ps=principales(xs);
  return {n:e.n,ps,cuentas:[xs.length,ps.length,xs.filter(esComplemento).length,xs.filter(soloVoz).length,ps.filter(x=>prioridadDe(a,x)).length]};
 });
}
function textoCierre(a,k){
 return resumenEjes(a).map(({n,ps})=>{
  const elegidas=ps.filter(x=>prioridadDe(a,x));
  const lineas=k==='desacuerdos'?vocesEje(a,n).filter(x=>x.distintas).map(x=>x.cod+' · '+x.distintas):
   (elegidas.length?elegidas:ps).map(x=>[x.propuesta,...hijosAporte(a,x).map(v=>v.complemento)].join(' '));
  return lineas.length?'Eje '+n+' · '+lineas.join(' '):'';
 }).filter(Boolean).join('\n\n');
}
function cierreEjes(a){
 const resumen=resumenEjes(a),f=fichaDe(a),errores=revisarFT(a,f);
 const total=resumen[0].cuentas.map((_,i)=>resumen.reduce((s,r)=>s+r.cuentas[i],0));
 const tds=lista=>lista.map(n=>`<td>${n}</td>`).join('');
 const listos=resumen.filter(r=>listoEje(a,r.n)).length;
 const previo=historial(a).find(x=>x.evento===a.origenR&&x.fase==='entregada');
 const parrafo=(k,label)=>{
  const recibido=a[k]&&a[k]===previo?.[k];
  return `${campo(label,k,a[k],{area:1})}<div class="fila"><span class="nota">${recibido?'Texto del técnico':'Texto de trabajo'}</span><button class="eje-link" data-a="ruta-borrador" data-k="${k}">Preparar borrador con los siete ejes</button></div>`;
 };
 return `<div class="eje-titulo"><div><span class="rotulo">${esc(a.espacio)} · ${listos} de 7 ejes listos</span><h1>Cerrar la asamblea</h1></div></div>
 <section class="hoja eje-cierre"><h2>1. Revise el resumen</h2>
 <div class="eje-tabla"><table><thead><tr><th>Eje</th><th>Aportes</th><th>Propuestas</th><th>Complementos</th><th>Solo testimonio</th><th>Prioridades</th></tr></thead><tbody>
 ${resumen.map(r=>`<tr><td><button class="eje-link" data-a="ruta-ir" data-n="${r.n}">${r.n} · ${titulosRuta[r.n-1]} ${listoEje(a,r.n)?'✓':'…'}</button></td>${tds(r.cuentas)}</tr>`).join('')}
 </tbody><tfoot><tr><td>Total</td>${tds(total)}</tr></tfoot></table></div>${sintesisVinculos(a,a.aportes.filter(esComplemento),true)}</section>
 <section class="hoja eje-cierre"><h2>2. Confirme la síntesis</h2>
 ${compararSintesis(a)}
 ${campo('Resumen de la jornada','resumen',a.resumen,{area:1})}
 ${parrafo('conclusiones','Conclusiones y prioridades')}${parrafo('desacuerdos','Posiciones distintas')}
 </section>
 <section class="hoja eje-cierre"><h2>3. Complete la ficha técnica</h2>
 <div class="eje-tramos">${['Antes · Radiografía','Durante · Lectura','Después · Apuestas'].map((t,i)=>`<button class="btn" data-a="ruta-ficha" data-i="${i}">${t}<small>${esc(avancesFT(a,f)[i])}</small></button>`).join('')}</div>
 ${errores.length?`<details><summary>Revisar la ficha · ${errores.length} pendientes</summary>${avisosFT(errores)}</details>`:'<p>Ficha lista para revisar y entregar.</p>'}
 <p class="nota">El cierre y la ficha tienen confirmaciones independientes. Puede completar la ficha después del cierre.</p></section>
 <section class="hoja eje-cierre"><h2>4. Cierre y envío</h2>
 ${campo('Asesor responsable','S.usuario',S.usuario)}
 ${soportesAsesor(a)}
 <div id="ruta-control" role="status"></div>
 <div class="fila"><button class="btn principal" data-a="ruta-cerrar">${a.ensayo?'Cerrar ensayo en este equipo':'Cerrar la asamblea y sincronizar'}</button>
 <button class="btn" data-a="ir" data-v="documentos">Descargar documentos de trabajo</button></div>
 <p class="nota">${a.ensayo?'Este ejemplo permanece en su equipo.':'Sin internet, el cierre queda en la cola. Al volver a conectarse, compruebe el recibo antes de usar los documentos finales.'}</p></section>`;
}
function controlarCierreEjes(){
 const btn=$('[data-a=ruta-cerrar]');if(!btn)return;
 const a=A(),faltan=D.ejes.filter(e=>!listoEje(a,e.n));
 const problemas=erroresCierre(a).filter(t=>!t.startsWith('Complete la revisión de '));
 if(faltan.length)problemas.unshift('Revise los ejes '+faltan.map(e=>e.n).join(', ')+'.');
 if(a.aportes.some(x=>!conforme(x,a))&&!faltan.length)problemas.push('Revise los aportes pendientes.');
 btn.disabled=!!problemas.length||!!ARCH.conflicto||!!ARCH.errorLocal;
 $('#ruta-control').innerHTML=problemas.length?avisosFT(problemas):`<p class="aviso ok">${a.aportes.length} aportes revisados · ${a.aportes.filter(diferida).length} propuestas con indicador y meta por concertar</p>`;
}
document.addEventListener('input',e=>{if(e.target.closest('.eje-cierre'))controlarCierreEjes()});
ACC['ruta-borrador']=d=>{
 const a=A(),k=d.k;
 if(!['conclusiones','desacuerdos'].includes(k))return false;
 const t=textoCierre(a,k);if(!t){avisar('Aún no hay información suficiente.');return false}
 if(a[k]&&!confirm('¿Sustituir este texto por el borrador? El original del técnico seguirá disponible para comparar.'))return false;
 a[k]=t;tocar(a);
};
ACC['ruta-ficha']=d=>{abrirEje(A(),9);FT.paso=+d.i};
ACC['ruta-cerrar']=()=>{
 const a=A();if(erroresCierre(a).length||D.ejes.some(e=>!listoEje(a,e.n)))return false;
 UI.asesorPaso=3;mostrarCierre(a);
 const btn=$('[data-a=confirmar-cierre]');
 if(btn){
  btn.dataset.a='ruta-confirmar';
  btn.textContent=a.ensayo?'Confirmar ensayo':'Confirmar y enviar cierre';
  if(!a.ensayo)btn.parentElement.insertAdjacentHTML('beforebegin','<p>Se enviará el cierre a la Comisión cuando haya conexión. La ficha se entrega aparte.</p>');
 }
 return false;
};
ACC['ruta-confirmar']=()=>{
 const a=A();
 if(!puedeRevisar(a)||D.ejes.some(e=>!listoEje(a,e.n)))return false;
 confirmarCierre(a);
 if(a.fase==='cerrada'&&!a.ensayo)encolar(a);
 window.scrollTo(0,0);
};
