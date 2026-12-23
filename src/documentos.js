/* Una sola plantilla Word para la memoria y la ficha. Medidas en twips. */
const estiloInstitucional={
 fuente:'Cambria',tinta:'20272B',verde:'254C48',texto:'262B2D',
 gris:'515C61',linea:'D6DCDB',cabecera:'F1F3F3'
};
function plantillaCuaderno(memoria=false){
 const ns='http://schemas.openxmlformats.org/',w=ns+'wordprocessingml/2006/main',r=ns+'officeDocument/2006/relationships';
 const {fuente,tinta,verde,texto,gris,linea,cabecera}=estiloInstitucional;
 const valor=v=>Array.isArray(v)?v.join(', '):String(v??'');
 const juntar=(...v)=>[...new Set(v.filter(noVacio).map(valor))].join(' / ');
 const run=(t,tam=22,b=false,col=texto,linea=false,cursiva=false)=>`<w:r><w:rPr><w:rFonts w:ascii="${fuente}" w:hAnsi="${fuente}"/>${b?'<w:b/>':''}${cursiva?'<w:i/>':''}<w:color w:val="${col}"/><w:sz w:val="${tam}"/>${linea?'<w:u w:val="single"/>':''}<w:lang w:val="es-CO"/></w:rPr>${valor(t).split('\n').map(s=>`<w:t xml:space="preserve">${xmlTexto(s)}</w:t>`).join('<w:br/>')}</w:r>`;
 const par=(contenido,antes=0,despues=65,opts='',fin='')=>`<w:p><w:pPr>${opts}<w:spacing w:before="${antes}" w:after="${despues}" w:line="${memoria?258:240}" w:lineRule="auto"/>${fin}</w:pPr>${contenido}</w:p>`;
 const link=(dest,t,subrayado=true)=>`<w:hyperlink w:anchor="ft${dest}">${run(t,20,false,verde,subrayado)}</w:hyperlink>`;
 const titulo=(t,num)=>par(`<w:bookmarkStart w:id="${num}" w:name="ft${num}"/>${run(t,num===0?44:34,true,tinta)}<w:bookmarkEnd w:id="${num}"/>`,0,105,'<w:keepNext/>','<w:outlineLvl w:val="0"/>');
 const banda=(t,der,nueva=true)=>par(run(t,20,false,gris)+(der?'<w:r><w:tab/></w:r>'+run(der,20,true,verde):''),0,96,
  '<w:keepNext/>'+(nueva?'<w:pageBreakBefore/>':'')+'<w:tabs><w:tab w:val="right" w:pos="9970"/></w:tabs>');
 const sub=t=>par(run(t,memoria?27:25,true,verde),memoria?205:123,memoria?90:49,'<w:keepNext/>','<w:outlineLvl w:val="1"/>');
 const nota=(t,unir=false)=>par(run(t,20,false,gris),46,memoria?110:72,unir?'<w:keepNext/>':'');
 const Bloque=xml=>({xml});
 function tabla(anchos,filas,{cab=false,pad=48,min=0,borde=false,unirPreguntas=false,unirFilas=false}={}){
  const bordes=borde?(memoria?[]:['top','left','bottom','right','insideH','insideV']):['insideH','bottom'];
  const regla=k=>`<w:${k} w:val="single" w:sz="4" w:color="${linea}"/>`;
  const cuerpo=filas.map((fila,i)=>{
   const head=cab&&i===0;
   const celdas=fila.map((cel,j)=>{
    const fondo=head?cabecera:'';
    let contenido=cel?.xml??par(run(cel,head?20:21,head,head?tinta:texto),0,0);
    if(head||(unirPreguntas&&fila.pregunta)||(unirFilas&&i<filas.length-1))contenido=contenido.replace('<w:pPr>','<w:pPr><w:keepNext/>');
    return `<w:tc><w:tcPr><w:tcW w:w="${anchos[j]}" w:type="dxa"/>${fondo?`<w:shd w:val="clear" w:fill="${fondo}"/>`:''}</w:tcPr>${contenido}</w:tc>`;
   }).join('');
   // Word permite continuar una fila si supera una página completa.
   const corta=fila.every(v=>String(v?.xml??v).replace(/<[^>]+>/g,'').length<2000);
   return `<w:tr><w:trPr>${corta?'<w:cantSplit/>':''}${!head&&min?`<w:trHeight w:val="${min}" w:hRule="atLeast"/>`:''}${head?'<w:tblHeader/>':''}</w:trPr>${celdas}</w:tr>`;
  }).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="10000" w:type="dxa"/><w:tblBorders>${bordes.map(regla).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${pad}" w:type="dxa"/><w:left w:w="112" w:type="dxa"/><w:bottom w:w="${pad}" w:type="dxa"/><w:right w:w="112" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${anchos.map(an=>`<w:gridCol w:w="${an}"/>`).join('')}</w:tblGrid>${cuerpo}</w:tbl>`;
 }
 const cel=(t,tam=21,b=false,col=texto)=>Bloque(par(run(t,tam,b,col),0,0));
 const datos=(filas,ancho=2000,pad=36,tam=21,juntas=false)=>{
  const lista=filas.filter(([,v])=>noVacio(v));
  return lista.length?tabla([ancho,10000-ancho],lista.map(([k,v])=>[cel(k,20,false,gris),cel(v,tam)]),{pad,unirFilas:juntas&&lista.map(([,v])=>valor(v)).join('').length<1800}):'';
 };
 const pregunta=(k,t)=>tabla([2000,8000],[[cel(k,20,true,verde),Bloque(par(run(t,22,false,tinta,false,true),0,0))]],{pad:78});
 function empaquetar(a,c,estado,expediente){
 const xmlHeader=`<w:hdr xmlns:w="${w}"><w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="5" w:space="6" w:color="91A19E"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9960"/></w:tabs><w:spacing w:before="0" w:after="0"/></w:pPr>${run('Espacio Nacional de Consulta Previa',19,false,gris)}<w:r><w:tab/></w:r>${run('Comisión Segunda',19,false,gris)}</w:p></w:hdr>`;

 // Los campos de página heredan la fuente del documento también al actualizar en Word.
 const pagina=nombre=>`<w:fldSimple w:instr="${nombre}">${run('1',18,false,gris)}</w:fldSimple>`;
 const xmlFooter=`<w:ftr xmlns:w="${w}"><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="10000"/></w:tabs><w:spacing w:before="0" w:after="0"/></w:pPr>${run('PND 2026–2030    ·    '+a.codigo+'    ·    '+estado,18,false,gris)}<w:r><w:tab/></w:r>${run('Página ',18,false,gris)}${pagina('PAGE')}${run(' de ',18,false,gris)}${pagina('NUMPAGES')}</w:p></w:ftr>`;
 const rel=(tipo,destino)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${r}/${tipo}" Target="${destino}"/></Relationships>`;
 const documento=`<w:document xmlns:w="${w}" xmlns:r="${r}"><w:body>${c}<w:sectPr><w:headerReference w:type="default" r:id="rId2"/><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1180" w:bottom="970" w:left="1120" w:right="1120" w:header="450" w:footer="480" w:gutter="0"/></w:sectPr></w:body></w:document>`;
 if(expediente)verificarTablas(documento,expediente);
 const bin=zip([
  {nombre:'[Content_Types].xml',texto:`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>`},
  {nombre:'_rels/.rels',texto:rel('officeDocument','word/document.xml')},
  {nombre:'word/_rels/document.xml.rels',texto:rel('footer','footer1.xml').replace('</Relationships>',`<Relationship Id="rId2" Type="${r}/header" Target="header1.xml"/>`+'</Relationships>')},
  {nombre:'word/header1.xml',texto:xmlHeader},
  {nombre:'word/footer1.xml',texto:xmlFooter},
  {nombre:'word/document.xml',texto:documento}
 ]);
 return new Blob([bin],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 }
 return {tinta,verde,texto,gris,valor,juntar,run,par,link,titulo,banda,sub,nota,Bloque,tabla,cel,datos,pregunta,empaquetar};
}

function organizacionesJornada(d){
 return [d.nOrgs!==''&&d.nOrgs!=null?'Cantidad registrada · '+d.nOrgs:'',d.orgs].filter(Boolean).join('\n');
}
function tratamientoRegistro(x){
 if(esComplemento(x))return 'Complemento de '+x.principalCod;
 if(soloVoz(x))return 'Solo testimonio';
 return noVacio(x.propuesta)?'Propuesta':'Por analizar';
}
function balanceVoces(xs){
 const plenaria=xs.filter(x=>x.momento==='Plenaria');
 const recuento=grupo=>[grupo.filter(x=>independiente(x)&&noVacio(x.propuesta)).length,
  grupo.filter(esComplemento).length,grupo.filter(soloVoz).length,
  grupo.filter(x=>independiente(x)&&!noVacio(x.propuesta)).length];
 const mesa=xs.filter(x=>x.momento!=='Plenaria');
 return [['Momento','Voces','Propuestas','Complementos','Testimonios','Por analizar'],
  ...[['Mesa',mesa],['Plenaria',plenaria],['Total',xs]].map(([k,g])=>[k,g.length,...recuento(g)].map(String))];
}
function wordNativo(a){
 const {tinta,verde,texto,gris,run,par,link,titulo,banda,sub,nota,Bloque,tabla,cel,datos,empaquetar}=plantillaCuaderno(true);
 const numero=(n,total=false)=>Bloque(par(run(n,21,total,tinta),0,0,'','<w:jc w:val="center"/>'));
 const xs=aportesOrdenados(a),estado=[PRACTICA?'Piloto ficticio':'',a.ensayo?'Ensayo':finalReal(a)?'Final':'Borrador',version(a)].filter(Boolean).join(' · ');
 const indices=new Map(xs.map((x,i)=>[x.id,i]));
 const marca=(x,analisis=false)=>20+indices.get(x.id)*2+Number(analisis);
 const ancla=(n,xml)=>`<w:bookmarkStart w:id="${n}" w:name="ft${n}"/>${xml}<w:bookmarkEnd w:id="${n}"/>`;
 const grupo=x=>esComplemento(x)?principalDe(a,x)||x:x;
 const filaVoz=x=>{
  const cab=ancla(marca(x),run(x.cod,20,true,tinta));
  const izq=par(cab,0,30)+par(run([x.momento,x.tipo].filter(Boolean).join('\n'),19,false,gris),0,42)+(analizada?par(link(marca(x,true),'Ir al análisis'),0,0):'');
  const info=[['Lugar',[x.lugar,x.municipio,x.deptoOrigen].filter(Boolean).join(', ')],['Población',x.poblacion],['Alcance',x.alcance],['Datos',x.datos],['Instrumento propio',x.instrumento],['Posiciones distintas',x.distintas]];
  const der=par(run(x.dicho,23),0,62)+info.filter(([,v])=>noVacio(v)).map(([k,v])=>par(run(k+'  ·  ',19,true,gris)+run(v,20,false,gris),20,10)).join('');
  return [Bloque(izq),Bloque(der)];
 };
 const interrogante=p=>[cel(p.c,20,false,gris),Bloque(par(run(p.f?'Pregunta final del eje':p.t,22,true,verde),0,30,'<w:keepNext/>')+par(run(p.p,21,false,gris,false,true),0,0,'<w:keepNext/>'))];
 // Compartir el texto de la relatoría con la versión imprimible sin mezclarlo con el análisis.
 const caja=document.createElement('div');caja.innerHTML=relatoriaHtml(a);
 caja.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
 const d=a.datos,ter=a.tipo==='Asamblea territorial';
 const analizada=xs.some(x=>x.propuesta||x.obs||x.revisado||esComplemento(x)||soloVoz(x));
 const relato=(rotulo,valor,unir=false)=>par(run(rotulo,21,true,tinta),110,40,'<w:keepNext/>')+
  par(run(valor||'Sin información registrada.',23,false,valor?texto:gris),0,115,unir?'<w:keepNext/>':'');
 const ficha=(k,v)=>Bloque(par(run(k,19,false,gris),0,30)+par(run(v||'Sin registrar',22,true,tinta),0,0));
 // Mantener el cierre breve y las firmas en la misma página cuando caben.
 const cierreBreve=[a.conclusiones,a.desacuerdos].join('').length<1650;
 const seccion=n=>{
  const h=caja.querySelectorAll('h2')[n-1];
  const filas=Array.from(h.nextElementSibling.rows,r=>Array.from(r.cells,c=>c.textContent));
  if(n===9){
   const firma=(rotulo,nombre)=>Bloque(par(run(rotulo,20,false,gris),0,65)+par(run(nombre||'Nombre pendiente',22,true,tinta),0,450)+par(run('Firma',18,false,gris),0,0,'<w:pBdr><w:top w:val="single" w:sz="5" w:space="3" w:color="AAB4B4"/></w:pBdr>'));
   return sub('9. Elaboración y revisión')+tabla([5000,5000],[[firma('Elaboró',d.elabora),firma('Revisó',a.reviso)]],{pad:115,borde:true});
  }
  const nombre=n===2?'2. Apertura de la jornada':n===4?'4. Desarrollo de la jornada':h.textContent;
  return sub(nombre)+filas.filter(([,v])=>n!==2||v).map(([k,v])=>relato(k,v,(n===7&&cierreBreve)||(n===8&&String(v).length<1050))).join('')+
   (n===2&&!filas.some(([,v])=>v)?nota('Sin información registrada.'):'' );
 };
 let c=banda('Plan Nacional de Desarrollo 2026–2030',estado,false);
 c+=titulo(ter?'Relatoría de la asamblea':'Relatoría del encuentro',0);
 c+=par(run(a.espacio,31,false,verde)+run('    ·    '+a.codigo,20,false,gris),0,80,'<w:keepNext/>');
 c+=nota('Consulta previa con las comunidades negras, afrocolombianas, raizales y palenqueras.');
 c+=sub('1. Identificación de la jornada');
 c+=tabla([3650,2850,3500],[
  [ficha('Municipio',d.municipio),ficha('Fecha',fechaDia(d.fecha)),ficha('Horario',[d.horaInicio,d.horaFin].filter(Boolean).join(' – '))],
  [ficha('Participantes',d.asistentes),ficha('Mesas',d.nMesas),ficha('Intervenciones',String(xs.length))]
 ],{pad:96});
 c+=datos([['Lugar de realización',d.lugar],['Encuentro asociado',a.region],['Ejes trabajados juntos',d.ejesJuntos],
 ['Delegado del ENCP',d.delegado],['Asesor',d.experto],['Técnico',d.tecnico],['Elaboración',d.elabora],['Contacto',d.telefono],
 ['Constancia',a.recibo?[a.recibo,a.sincronizado].filter(Boolean).join(' · '):'']],2800,52);
 c+=sub('Intervenciones por eje');
 c+=nota('Seleccione un eje para ir a sus registros. Una misma persona puede intervenir varias veces.',true);
 const directorio=D.ejes.map(e=>{
  const eje=xs.filter(x=>PREG(x.preg).e===e.n),n=eje.filter(x=>x.momento==='Plenaria').length;
  return [Bloque(par(link(4+e.n,'Eje '+e.n+' · '+e.nombre,false),0,0)),numero(eje.length-n),numero(n),numero(eje.length)];
 });
 const totalPlenaria=xs.filter(x=>x.momento==='Plenaria').length;
 c+=tabla([5710,1350,1590,1350],[['Eje',...['Mesa','Plenaria','Total'].map(k=>numero(k,true))],...directorio,
  [cel('Total',21,true,tinta),...[xs.length-totalPlenaria,totalPlenaria,xs.length].map(n=>numero(n,true))]],{cab:true,pad:75});
 c+=par(link(1,'Mesas')+run('       ')+link(2,'Plenaria')+run('       ')+link(3,'Conclusiones')+(analizada?run('       ')+link(4,'Análisis del asesor'):''),135,80);
 c+=banda('Memoria de la jornada',a.espacio,true);
 c+=seccion(2)+seccion(3)+seccion(4);
 if(noVacio(d.observaciones))c+=relato('Observaciones de la jornada',d.observaciones);
 c+=titulo('5. Resultados por eje',1);
 c+=nota('Cada intervención conserva su código y las palabras de la comunidad.'+(analizada?' Los enlaces permiten contrastarla con el análisis del asesor.':''),true);
 for(const e of D.ejes){
  const m=a.mesas[e.n]||{};
  c+=par(ancla(4+e.n,run('Eje '+e.n+' · '+e.nombre,27,true,verde)),200,65,'<w:keepNext/>','<w:outlineLvl w:val="1"/>');
  c+=par(run('Vocería · '+(m.vocero||'Sin registrar')+'     /     Participantes · '+(m.participantes||'Sin registrar'),20,false,gris),0,85,'<w:keepNext/>');
  const filas=[['Referencia','Pregunta y voz de la comunidad']],sinVoz=[];
  for(const p of PREGS_EJE(e.n)){
   const voces=xs.filter(x=>x.preg===p.c&&x.momento!=='Plenaria');
   if(!voces.length){sinVoz.push(p.c);continue}
   filas.push(Object.assign(interrogante(p),{pregunta:true}));
   filas.push(...voces.map(filaVoz));
  }
  if(sinVoz.length)filas.push(['Sin registro de mesa',sinVoz.join(' · ')]);
  if(m.distintas)filas.push([cel('Matices de la mesa',20,true,gris),m.distintas]);
  c+=tabla([2310,7690],filas,{cab:true,pad:66,unirPreguntas:true});
 }
 c+=banda('Intervenciones de la asamblea',a.espacio,true)+titulo('6. Plenaria',2);
 const pl=xs.filter(x=>x.momento==='Plenaria');
 c+=pl.length?tabla([2310,7690],[['Referencia','Aporte de plenaria'],...pl.map(x=>{
  const fila=filaVoz(x);
  fila[0].xml=par(run('Eje '+PREG(x.preg).e+' · '+x.preg,19,true,gris),0,30)+fila[0].xml;
  return fila;
 })],{cab:true,pad:66}):nota('Sin intervenciones de plenaria registradas.');
 c+=ancla(3,seccion(7))+seccion(8)+seccion(9)+par(link(0,'Volver al inicio'),140,0);
 if(!analizada)return empaquetar(a,c,estado,null);
 c+=banda('Anexo de lectura técnica',a.espacio,true)+titulo('Análisis del asesor',4);
 c+=nota('Una intervención de plenaria puede generar una propuesta propia o ampliar otra. Cada complemento conserva su código y se cuenta una sola vez como intervención.');
 const balance=balanceVoces(xs).map(([momento,...valores],i)=>[
  cel(momento,20,i===0||i===3,tinta),...valores.map(v=>numero(v,i===0||i===3))
 ]);
 c+=tabla([1590,970,1760,2060,1760,1760],balance,{cab:true,pad:64});
 c+=nota('Los códigos subrayados llevan a la voz original. Las metas se presentan con el origen consignado en la revisión.');
 for(const e of D.ejes){
  const principales=xs.filter(x=>PREG(x.preg).e===e.n&&grupo(x)===x);
  if(!principales.length)continue;
  c+=sub('Eje '+e.n+' · '+e.nombre);
  const filas=principales.map(x=>{
   const hijos=hijosAporte(a,x);
   const fuentes=[x,...hijos].map(y=>par(ancla(marca(y,true),link(marca(y),y.cod)),0,18)+par(run(tratamientoRegistro(y),19,false,gris),0,64)).join('');
   let formulacion=par(run(soloVoz(x)?detalleAnalisis(x,a):x.propuesta||x.obs||'Pendiente de revisión',22,false,tinta),0,63);
   const dato=(k,v)=>noVacio(v)?par(run(k+'  ·  ',19,true,gris)+run(v,21),28,13):'';
   for(const y of hijos)formulacion+=dato('Complemento '+y.cod,y.complemento);
   if(independiente(x)){
    formulacion+=dato('Indicador',x.indicador)+dato(['Meta',x.origenMeta].filter(Boolean).join(' · '),diferida(x)?'Por concertar':x.meta);
    for(const [k,v] of camposInforme(x))if(['Regla','Fuente','Sustento','Acuerdo','Necesidad','Evidencia','Razón de prioridad','Verifica','Frecuencia'].includes(k))formulacion+=dato(k,v);
   }
   return [Bloque(fuentes),Bloque(formulacion)];
  });
  c+=tabla([2310,7690],[['Fuentes','Formulación y verificación'],...filas],{cab:true,pad:78});
 }
 c+=par(link(0,'Volver al inicio'),120,0);
 return empaquetar(a,c,estado,null);
}

/* La lectura breve se deriva de la misma versión que la matriz de intercambio. */
function consultaMatriz(asambleas,incluir=()=>true){
 const filas=[['Código','Momento','Voz de la comunidad','Tratamiento','Propuesta o complemento','Indicador','Meta y plazo','Origen de la meta','Códigos relacionados','Apuesta vinculada','Versión de ficha','Asamblea','Cierre']];
 for(const a of asambleas){
  const f=fichaVigente(a);
  for(const x of aportesOrdenados(a)){
   if(!incluir(a,x))continue;
   const raiz=esComplemento(x)?principalDe(a,x):x;
   const relacion=raiz?[raiz,...hijosAporte(a,raiz)].filter(y=>y.id!==x.id).map(y=>y.cod).join(', '):'';
   const apuestas=f?.apuestas.filter(p=>p.ids?.includes(x.id)).map(p=>codApuesta(a,p.n)).join(', ');
   filas.push([x.cod,x.momento,x.dicho,tratamientoRegistro(x),esComplemento(x)?x.complemento:x.propuesta,
    x.indicador,x.meta,x.origenMeta,relacion,apuestas,f?'v'+f.numero+' · '+f.reciboFicha:'Sin ficha recibida',a.espacio,version(a)]);
  }
 }
 return {nombre:'Consulta',encabezado:true,anchos:[21,18,46,24,48,35,31,26,26,23,36,25,16],filas};
}
// La portada resume la versión exportada. Las hojas de detalle conservan sus columnas de importación.
function resumenMatriz(a,conAnalisis){
 const titulos=['Eje temático','Mesa','Plenaria','Total'];
 const filas=[
  ['Espacio Nacional de Consulta Previa    ·    Comisión Segunda    ·    PND 2026–2030'],
  ['Matriz de aportes · '+a.espacio],
  [encabezado(a)],
  ['Intervenciones por eje    ·    '+a.codigo],
  titulos
 ];
 for(const eje of D.ejes){
  const aportes=a.aportes.filter(x=>PREG(x.preg)?.e===eje.n);
  filas.push([eje.n+'. '+eje.nombre,...D.momentos.map(m=>aportes.filter(x=>x.momento===m).length),aportes.length]);
 }
 filas.push(['Total de intervenciones',...D.momentos.map(m=>a.aportes.filter(x=>x.momento===m).length),a.aportes.length],
  ['Cada intervención cuenta una vez. Los complementos conservan su propio código.'],
  ['Hojas del libro    ·    Seleccione un nombre para abrir la hoja']);
 const links=[['Consulta','Testimonios, propuestas, metas y códigos relacionados.'],['Datos','Identificación, participación, evidencias y versión.'],['Matriz','Registro completo de las intervenciones en 24 columnas.']];
 if(conAnalisis)links.push(['Análisis guiado','Formulación, medición, fuentes y criterios de prioridad.']);
 return {nombre:'Resumen',filas:filas.concat(links),links};
}
function xmlResumen(h){
 const uniones=[],cuerpo=h.filas.map((f,i)=>{
  const r=i+1,alto=r===2?(f[0].length>44?62:38):r===3?40:r===1||r===5?28:r>15?41:34;
  if(f.length===1)uniones.push('A'+r+':D'+r);
  if(f.length===2)uniones.push('B'+r+':D'+r);
  const celdas=f.map((v,j)=>{
   const s=r===2?9:r===1||r===3||r===14?7:r===4||r===15?8:
    r===5?(j?3:1):r===13?(j?13:4):r>15?(j?6:10):(j?12:6);
   const inicio='<c r="'+colLetra(j)+r+'" s="'+s+'"';
   return typeof v==='number'?inicio+'><v>'+v+'</v></c>':inicio+' t="inlineStr"><is><t>'+xmlTexto(v)+'</t></is></c>';
  }).join('');
  // Excel dibuja un borde por celda, incluso dentro de un rango combinado.
  const borde=f.length===2?`<c r="C${r}" s="6"/><c r="D${r}" s="6"/>`:'';
  return '<row r="'+r+'" ht="'+alto+'" customHeight="1">'+celdas+borde+'</row>';
 }).join('');
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
 <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
 <sheetPr><tabColor rgb="FF${estiloInstitucional.verde}"/><pageSetUpPr fitToPage="1"/></sheetPr>
 <sheetViews><sheetView showGridLines="0" zoomScale="90" workbookViewId="0"/></sheetViews>
 <cols><col min="1" max="1" width="49" customWidth="1"/><col min="2" max="4" width="19" customWidth="1"/></cols>
 <sheetData>${cuerpo}</sheetData>
 <mergeCells count="${uniones.length}">${uniones.map(ref=>'<mergeCell ref="'+ref+'"/>').join('')}</mergeCells>
 <hyperlinks>${h.links.map(([nombre],i)=>`<hyperlink ref="A${16+i}" location="'${nombre}'!A1" display="${nombre}"/>`).join('')}</hyperlinks>
 <pageMargins left="0.4" right="0.4" top="0.5" bottom="0.55" header="0.2" footer="0.25"/>
 <pageSetup orientation="portrait" fitToWidth="1" fitToHeight="1"/>
 <headerFooter><oddFooter>&amp;L&amp;"Cambria,Regular"&amp;10ENCP · Comisión Segunda&amp;R&amp;"Cambria,Regular"&amp;10Página &amp;P de &amp;N</oddFooter></headerFooter></worksheet>`;
}
function estilosMatriz(){
 const {fuente,tinta,verde,texto,gris,cabecera,linea}=estiloInstitucional;
 const fuentes=[[texto],[tinta,true],[verde,true],[gris,false,10],[tinta,true,18],[verde,false,11,true],[verde,true,12]];
 // Fuente, relleno, borde, alineación vertical y horizontal. El índice 11 es la fecha de Datos.
 const estilos=[
  [0,0,0], [1,2,1,'center'], [0,0,1], [1,2,1,'center','center'],
  [1,0,2,'center'], [2,0,1], [0,0,1,'center'], [3,0,0,'center'],
  [6,0,0,'center'], [4,0,0,'center'], [5,0,1,'center'], [0,0,1],
  [0,0,1,'center','center'], [1,0,2,'center','center'], [3,0,1], [1,0,1]
 ];
 const borde=color=>`<border><left/><right/><top/>${color?`<bottom style="thin"><color rgb="FF${color}"/></bottom>`:'<bottom/>'}<diagonal/></border>`;
 const formatos=estilos.map(([letra,fondo,regla,vertical='top',horizontal],i)=>{
  const alineacion=horizontal?'horizontal="center"':'horizontal="left" indent="1"';
  return `<xf numFmtId="${i===11?164:0}" applyNumberFormat="1" fontId="${letra}" fillId="${fondo}" borderId="${regla}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="${vertical}" ${alineacion} wrapText="1"/></xf>`;
 });
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="1"><numFmt numFmtId="164" formatCode="dd&quot;/&quot;mm&quot;/&quot;yyyy"/></numFmts>
<fonts count="${fuentes.length}">${fuentes.map(([color,b,tam=11,subrayar])=>`<font>${b?'<b/>':''}${subrayar?'<u/>':''}<sz val="${tam}"/><color rgb="FF${color}"/><name val="${fuente}"/></font>`).join('')}</fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${cabecera}"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="3">${borde('')}${borde(linea)}${borde('91A19E')}</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${estilos.length}">${formatos.join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
function hojaXml(h){
 if(h.nombre==='Resumen')return xmlResumen(h);
 const consulta=h.nombre==='Consulta',matriz=h.nombre==='Matriz',guia=h.nombre==='Análisis guiado',datos=h.nombre==='Datos';
 const fija=h.fijar||consulta||guia||matriz||h.nombre==='Control';
 const clave=matriz?23:0;
 const estilo=(r,c)=>{
  if(datos)return [0,19].includes(r)?1:c===0?14:r===26?15:2;
  if(h.encabezado&&!r)return 1;
  if(c===clave)return 5;
  if(consulta&&c===3&&String(h.filas[r][c]).startsWith('Complemento'))return 15;
  return 2;
 };
 const filas=h.filas.map((f,r)=>{
  const lineas=Math.max(1,...f.map((v,c)=>String(v??'').split('\n').reduce((n,t)=>n+Math.max(1,Math.ceil(t.length/Math.max(12,((h.anchos?.[c]||18)-4)*.83))),0)));
  const altura=h.encabezado&&!r?(matriz?74:58):datos&&[0,19].includes(r)?32:Math.min(409,12+17*lineas);
  return `<row r="${r+1}"${altura?' ht="'+altura+'" customHeight="1"':''}>`+f.map((v,c)=>{
   if(v==null||v==='')return `<c r="${colLetra(c)}${r+1}" s="${estilo(r,c)}"/>`;
   if(datos&&r===6&&c===1&&isoJornada(v)){
    const serial=Date.parse(isoJornada(v)+'T00:00:00Z')/86400000+25569;
    return `<c r="B7" s="11"><v>${serial}</v></c>`;
   }
   const celda=`<c r="${colLetra(c)}${r+1}" s="${estilo(r,c)}"`;
   return typeof v==='number'?celda+'><v>'+v+'</v></c>':celda+' t="inlineStr"><is><t xml:space="preserve">'+xmlTexto(v)+'</t></is></c>';
  }).join('')+'</row>';
 }).join('');
 const cols=(h.anchos||[]).map((an,i)=>{
  const opcional=guia&&i>=5&&i<=25&&!h.filas.slice(1).some(f=>noVacio(f[i]));
  const ancho=matriz?Math.max(an,i===23?21:19):Math.max(18,an);
  return `<col min="${i+1}" max="${i+1}" width="${ancho}" customWidth="1"${opcional?' hidden="1" outlineLevel="1"':''}/>`;
 }).join('');
 const ult=colLetra(Math.max(0,(h.filas[0]||[]).length-1))+Math.max(1,h.filas.length);
 const panel=h.encabezado?`<pane ${fija?'xSplit="1" ':''}ySplit="1" topLeftCell="${fija?'B2':'A2'}" activePane="${fija?'bottomRight':'bottomLeft'}" state="frozen"/>`:'';
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
 <sheetPr><tabColor rgb="FF${estiloInstitucional.verde}"/><pageSetUpPr fitToPage="1"/></sheetPr>
 <sheetViews><sheetView showGridLines="0" zoomScale="90" workbookViewId="0">${panel}</sheetView></sheetViews>
 ${cols?'<cols>'+cols+'</cols>':''}<sheetData>${filas}</sheetData>${h.encabezado&&h.filas.length>1?' <autoFilter ref="A1:'+ult+'"/>':''}
 <pageMargins left="0.3" right="0.3" top="0.55" bottom="0.55" header="0.25" footer="0.25"/>
 <pageSetup orientation="${datos?'portrait':'landscape'}" fitToWidth="${datos?1:consulta?2:3}" fitToHeight="0"/>
 <headerFooter><oddHeader>&amp;L&amp;"Cambria,Regular"&amp;10Espacio Nacional de Consulta Previa&amp;R&amp;"Cambria,Regular"&amp;10Comisión Segunda</oddHeader><oddFooter>&amp;L&amp;"Cambria,Regular"&amp;10PND 2026–2030 · &amp;A&amp;R&amp;"Cambria,Regular"&amp;10Página &amp;P de &amp;N</oddFooter></headerFooter></worksheet>`;
}
