/* Una sola plantilla Word para la memoria y la ficha. Medidas en twips. */
function plantillaCuaderno(){
 const ns='http://schemas.openxmlformats.org/',w=ns+'wordprocessingml/2006/main',r=ns+'officeDocument/2006/relationships';
 const tinta='123847',verde='00695F',texto='1C3640',gris='405F6D',ambar='814909';
 const valor=v=>Array.isArray(v)?v.join(', '):String(v??'');
 const juntar=(...v)=>[...new Set(v.filter(noVacio).map(valor))].join(' / ');
 const run=(t,tam=22,b=false,col=texto,linea=false)=>`<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>${b?'<w:b/>':''}<w:color w:val="${col}"/><w:sz w:val="${tam}"/>${linea?'<w:u w:val="single"/>':''}<w:lang w:val="es-CO"/></w:rPr>${valor(t).split('\n').map(s=>`<w:t xml:space="preserve">${xmlTexto(s)}</w:t>`).join('<w:br/>')}</w:r>`;
 const par=(contenido,antes=0,despues=65,opts='',fin='')=>`<w:p><w:pPr>${opts}<w:spacing w:before="${antes}" w:after="${despues}" w:line="240" w:lineRule="auto"/>${fin}</w:pPr>${contenido}</w:p>`;
 const link=(dest,t)=>`<w:hyperlink w:anchor="ft${dest}">${run(t,20,true,verde,true)}</w:hyperlink>`;
 const titulo=(t,num)=>par(`<w:bookmarkStart w:id="${num}" w:name="ft${num}"/>${run(t,39,true,tinta)}<w:bookmarkEnd w:id="${num}"/>`,0,105,'<w:keepNext/>','<w:outlineLvl w:val="0"/>');
 const banda=(t,der,nueva=true)=>par(run('  '+t.toUpperCase(),19,true,'FFFFFF')+'<w:r><w:tab/></w:r>'+run(der+'  ',19,true,'C1F3E7'),0,145,'<w:keepNext/>'+(nueva?'<w:pageBreakBefore/>':'')+'<w:pBdr><w:top w:val="single" w:sz="28" w:space="0" w:color="'+tinta+'"/><w:bottom w:val="single" w:sz="28" w:space="0" w:color="'+tinta+'"/></w:pBdr><w:shd w:val="clear" w:fill="'+tinta+'"/><w:tabs><w:tab w:val="right" w:pos="9970"/></w:tabs>');
 const sub=t=>par(run(t,25,true,verde),123,49,'<w:keepNext/>','<w:outlineLvl w:val="1"/>');
 const nota=t=>par(run(t,20,false,gris),46,72);
 const Bloque=(xml,fondo)=>({xml,fondo});
 function tabla(anchos,filas,{cab=false,pad=48,min=0,borde=false,unirPreguntas=false,unirFilas=false}={}){
  const linea=borde?'B8CFD2':'FFFFFF';
  const regla=k=>`<w:${k} w:val="single" w:sz="5" w:color="${linea}"/>`;
  const cuerpo=filas.map((fila,i)=>{
   const head=cab&&i===0;
   const celdas=fila.map((cel,j)=>{
    const fondo=head?tinta:cel?.fondo||(i%2?'F0F6F6':'F8FAFA');
    let contenido=cel?.xml??par(run(cel,head?20:21,head,head?'FFFFFF':texto),0,0);
    if(head||(unirPreguntas&&fila.pregunta)||(unirFilas&&i<filas.length-1))contenido=contenido.replace('<w:pPr>','<w:pPr><w:keepNext/>');
    return `<w:tc><w:tcPr><w:tcW w:w="${anchos[j]}" w:type="dxa"/><w:shd w:val="clear" w:fill="${fondo}"/></w:tcPr>${contenido}</w:tc>`;
   }).join('');
   // Word permite continuar una fila si supera una página completa.
   const corta=fila.every(v=>String(v?.xml??v).replace(/<[^>]+>/g,'').length<2000);
   return `<w:tr><w:trPr>${corta?'<w:cantSplit/>':''}${!head&&min?`<w:trHeight w:val="${min}" w:hRule="atLeast"/>`:''}${head?'<w:tblHeader/>':''}</w:trPr>${celdas}</w:tr>`;
  }).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="10000" w:type="dxa"/><w:tblBorders>${(borde?['top','left','bottom','right','insideH','insideV']:['insideH','insideV']).map(regla).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${pad}" w:type="dxa"/><w:left w:w="112" w:type="dxa"/><w:bottom w:w="${pad}" w:type="dxa"/><w:right w:w="112" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${anchos.map(an=>`<w:gridCol w:w="${an}"/>`).join('')}</w:tblGrid>${cuerpo}</w:tbl>`;
 }
 const cel=(t,tam=21,b=false,col=texto,bg)=>Bloque(par(run(t,tam,b,col),0,0),bg);
 const datos=(filas,ancho=2000,pad=36,tam=21,juntas=false)=>{
  const lista=filas.filter(([,v])=>noVacio(v));
  return lista.length?tabla([ancho,10000-ancho],lista.map(([k,v])=>[cel(k,20,true,tinta,'E2F0ED'),cel(v,tam)]),{pad,unirFilas:juntas&&lista.map(([,v])=>valor(v)).join('').length<1800}):'';
 };
 const pregunta=(k,t)=>tabla([2000,8000],[[cel(k,20,true,ambar,'F7E6C5'),cel(t,22,true,tinta,'FFF4DF')]],{pad:78});
 function empaquetar(a,c,estado,expediente){
 const xmlFooter=`<w:ftr xmlns:w="${w}"><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="10000"/></w:tabs><w:spacing w:before="0" w:after="0"/></w:pPr>${run('ENCP   /   PND 2026–2030   /   '+a.codigo+'   /   '+estado,18,true,gris)}<w:r><w:tab/></w:r>${run('Página ',18,false,gris)}<w:fldSimple w:instr="PAGE"/>${run(' de ',18,false,gris)}<w:fldSimple w:instr="NUMPAGES"/></w:p></w:ftr>`;
 const rel=(tipo,destino)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${r}/${tipo}" Target="${destino}"/></Relationships>`;
 const documento=`<w:document xmlns:w="${w}" xmlns:r="${r}"><w:body>${c}<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="785" w:bottom="970" w:left="1120" w:right="1120" w:header="450" w:footer="480" w:gutter="0"/></w:sectPr></w:body></w:document>`;
 if(expediente)verificarTablas(documento,expediente);
 const bin=zip([
  {nombre:'[Content_Types].xml',texto:`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`},
  {nombre:'_rels/.rels',texto:rel('officeDocument','word/document.xml')},
  {nombre:'word/_rels/document.xml.rels',texto:rel('footer','footer1.xml')},
  {nombre:'word/footer1.xml',texto:xmlFooter},
  {nombre:'word/document.xml',texto:documento}
 ]);
 return new Blob([bin],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 }
 return {tinta,verde,texto,gris,ambar,valor,juntar,run,par,link,titulo,banda,sub,nota,Bloque,tabla,cel,datos,pregunta,empaquetar};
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
 const {tinta,verde,gris,ambar,run,par,link,titulo,banda,sub,nota,Bloque,tabla,cel,datos,empaquetar}=plantillaCuaderno();
 const xs=aportesOrdenados(a),estado=[PRACTICA_161?'Piloto ficticio':'',a.ensayo?'Ensayo':finalReal(a)?'Final':'Borrador',version(a)].filter(Boolean).join(' · ');
 const indices=new Map(xs.map((x,i)=>[x.id,i]));
 const marca=(x,analisis=false)=>20+indices.get(x.id)*2+Number(analisis);
 const ancla=(n,xml)=>`<w:bookmarkStart w:id="${n}" w:name="ft${n}"/>${xml}<w:bookmarkEnd w:id="${n}"/>`;
 const grupo=x=>esComplemento(x)?principalDe(a,x)||x:x;
 const filaVoz=x=>{
  const cab=ancla(marca(x),run(x.cod,21,true,tinta));
  const izq=par(cab,0,30)+par(run([x.momento,x.tipo].filter(Boolean).join(' · '),19,true,verde),0,42)+par(link(marca(x,true),'Ir al análisis'),0,0);
  const info=[['Lugar',[x.lugar,x.municipio,x.deptoOrigen].filter(Boolean).join(', ')],['Población',x.poblacion],['Alcance',x.alcance],['Datos',x.datos],['Instrumento propio',x.instrumento],['Posiciones distintas',x.distintas]];
  const der=par(run(x.dicho,22),0,43)+info.filter(([,v])=>noVacio(v)).map(([k,v])=>par(run(k+' · ',19,true,k==='Posiciones distintas'?ambar:verde)+run(v,20),20,10)).join('');
  return [Bloque(izq,'E1F0EC'),Bloque(der)];
 };
 const interrogante=p=>[cel(p.c,20,true,tinta,'E1F0EC'),cel([p.f?'Pregunta final del eje':p.t,p.p].filter(Boolean).join(' · '),20,true,tinta,'E1F0EC')];
 // Compartir el texto del acta con la versión imprimible sin mezclarlo con el análisis.
 const caja=document.createElement('div');caja.innerHTML=relatoriaHtml(a);
 caja.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
 const seccion=n=>{
  const h=caja.querySelectorAll('h2')[n-1];
  const filas=Array.from(h.nextElementSibling.rows,r=>Array.from(r.cells,c=>c.textContent));
  return sub(h.textContent)+(n===9?tabla([5000,5000],filas,{min:930,borde:true}):datos(filas,3260,44));
 };
 let c=banda('ENCP     /     Comisión Segunda     /     PND 2026–2030',estado,false);
 c+=titulo('Relatoría de la asamblea · '+a.espacio,0)+nota(caja.querySelector('h1 + p').textContent);
 c+=nota(encabezado(a));
 c+=par(link(1,'Mesas')+run('        ')+link(2,'Plenaria')+run('        ')+link(3,'Conclusiones')+run('        ')+link(4,'Análisis del asesor'));
 c+=seccion(1)+seccion(2)+seccion(3)+seccion(4);
 c+=sub('Guía de lectura · Intervenciones por eje');
 c+=nota('Elija el eje para consultar la mesa. Una misma persona puede intervenir varias veces. Los totales cuentan intervenciones.');
 const directorio=D.ejes.map(e=>{
  const eje=xs.filter(x=>PREG(x.preg).e===e.n),n=eje.filter(x=>x.momento==='Plenaria').length;
  return [Bloque(par(link(4+e.n,'Eje '+e.n+' · '+e.nombre),0,0),'E1F0EC'),String(eje.length-n),String(n),String(eje.length)];
 });
 const totalPlenaria=xs.filter(x=>x.momento==='Plenaria').length;
 c+=tabla([5710,1350,1590,1350],[['Eje','Mesa','Plenaria','Total'],...directorio,
  ['Total',String(xs.length-totalPlenaria),String(totalPlenaria),String(xs.length)].map(v=>cel(v,21,true,tinta,'E1F0EC'))],{cab:true,pad:75});
 c+=nota('Las conclusiones y los desacuerdos pertenecen al acta. El anexo técnico registra por separado la interpretación del asesor.');
 c+=par(link(2,'Consultar plenaria')+run('        ')+link(4,'Abrir el análisis'));
 c+=banda('05     /     Intervenciones de las mesas',a.codigo)+titulo('Resultados por eje',1);
 c+=nota('Cada código identifica una intervención. El enlace al análisis permite consultar la propuesta y las fuentes relacionadas.');
 for(const e of D.ejes){
  const m=a.mesas[e.n]||{};
  c+=par(ancla(4+e.n,run('Eje '+e.n+' · '+e.nombre,25,true,verde)),123,49,'<w:keepNext/>','<w:outlineLvl w:val="1"/>');
  c+=par(run('Vocería · '+(m.vocero||'Sin registrar')+'     /     Participantes · '+(m.participantes||'Sin registrar'),20,true,gris),0,60,'<w:keepNext/>');
  const filas=[['Referencia','Pregunta y voz de la comunidad']];
  for(const p of PREGS_EJE(e.n)){
   const voces=xs.filter(x=>x.preg===p.c&&x.momento!=='Plenaria');
   filas.push(Object.assign(interrogante(p),{pregunta:true}));
   if(!voces.length)filas.push(['','Sin intervención de mesa registrada.']);
   filas.push(...voces.map(filaVoz));
  }
  if(m.distintas)filas.push([cel('Matices de la mesa',20,true,ambar,'FFF4DF'),m.distintas]);
  c+=tabla([2310,7690],filas,{cab:true,pad:66,unirPreguntas:true});
 }
 c+=banda('06     /     Intervenciones de la asamblea',a.codigo)+titulo('Plenaria',2);
 const pl=xs.filter(x=>x.momento==='Plenaria');
 c+=pl.length?tabla([2310,7690],[['Referencia','Aporte de plenaria'],...pl.map(x=>{
  const fila=filaVoz(x);
  fila[0].xml=par(run('Eje '+PREG(x.preg).e+' · '+x.preg,19,true,gris),0,30)+fila[0].xml;
  return fila;
 })],{cab:true,pad:66}):nota('Sin intervenciones de plenaria registradas.');
 c+=par(ancla(3,link(0,'Volver al inicio')),110,0,'<w:keepNext/>')+seccion(7)+seccion(8)+seccion(9);
 c+=banda('Anexo     /     Lectura técnica',a.codigo)+titulo('Análisis del asesor',4);
 c+=nota('Una intervención de plenaria puede generar una propuesta propia o ampliar otra. Cada complemento conserva su código y se cuenta una sola vez como intervención.');
 c+=tabla([1700,900,1700,2090,1750,1860],balanceVoces(xs),{cab:true,pad:64});
 c+=nota('Los códigos subrayados llevan a la voz original. Las metas se presentan con el origen consignado en la revisión.');
 for(const e of D.ejes){
  const principales=xs.filter(x=>PREG(x.preg).e===e.n&&grupo(x)===x);
  if(!principales.length)continue;
  c+=sub('Eje '+e.n+' · '+e.nombre);
  const filas=principales.map(x=>{
   const hijos=hijosAporte(a,x);
   const fuentes=[x,...hijos].map(y=>par(ancla(marca(y,true),link(marca(y),y.cod)),0,18)+par(run(tratamientoRegistro(y),19,false,gris),0,64)).join('');
   let texto=par(run(soloVoz(x)?detalleAnalisis(x,a):x.propuesta||x.obs||'Pendiente de revisión',21,true,tinta),0,46);
   const dato=(k,v)=>noVacio(v)?par(run(k+' · ',19,true,verde)+run(v,20),22,8):'';
   for(const y of hijos)texto+=dato('Complemento '+y.cod,y.complemento);
   if(independiente(x)){
    texto+=dato('Indicador',x.indicador)+dato(['Meta',x.origenMeta].filter(Boolean).join(' · '),diferida(x)?'Por concertar':x.meta);
    for(const [k,v] of camposInforme(x))if(['Regla','Fuente','Sustento','Acuerdo','Necesidad','Evidencia','Razón de prioridad','Verifica','Frecuencia'].includes(k))texto+=dato(k,v);
   }
   return [Bloque(fuentes,'E1F0EC'),Bloque(texto)];
  });
  c+=tabla([2310,7690],[['Fuentes','Formulación y verificación'],...filas],{cab:true,pad:78});
 }
 c+=par(link(0,'Volver al inicio'),120,0);
 return empaquetar(a,c,estado);
}

/* La lectura breve se deriva de la misma versión que la matriz de intercambio. */
function consultaMatriz(asambleas){
 const filas=[['Código','Momento','Voz de la comunidad','Tratamiento','Propuesta o complemento','Indicador','Meta y plazo','Origen de la meta','Códigos relacionados','Apuesta vinculada','Versión de ficha','Asamblea','Cierre']];
 for(const a of asambleas){
  const f=fichaVigente(a);
  for(const x of aportesOrdenados(a)){
   const raiz=esComplemento(x)?principalDe(a,x):x;
   const relacion=raiz?[raiz,...hijosAporte(a,raiz)].filter(y=>y.id!==x.id).map(y=>y.cod).join(', '):'';
   const apuestas=f?.apuestas.filter(p=>p.ids?.includes(x.id)).map(p=>codApuesta(a,p.n)).join(', ');
   filas.push([x.cod,x.momento,x.dicho,tratamientoRegistro(x),esComplemento(x)?x.complemento:x.propuesta,
    x.indicador,x.meta,x.origenMeta,relacion,apuestas,f?'v'+f.numero+' · '+f.reciboFicha:'Sin ficha recibida',a.espacio,version(a)]);
  }
 }
 return {nombre:'Consulta',encabezado:true,anchos:[21,18,46,24,48,35,31,26,26,23,36,25,16],filas};
}
function estilosMatriz(){
 const fuentes=[['1C3640',false],['FFFFFF',true],['123847',true],['00695F',true]];
 const colores=['123847','00695F','87501B','E1F0EC','F0F6F6','FFF4DF'];
 const estilos=[[0,0],[1,2],[0,0],[1,3],[1,4],[2,5],[0,6],[2,7],[3,0]];
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="${fuentes.length}">${fuentes.map(([color,b])=>`<font>${b?'<b/>':''}<sz val="11"/><color rgb="FF${color}"/><name val="Calibri"/></font>`).join('')}</fonts>
<fills count="${2+colores.length}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${colores.map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${estilos.length}">${estilos.map(([fuente,fondo],i)=>`<xf numFmtId="0" fontId="${fuente}" fillId="${fondo}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="${[1,3,4].includes(i)?'center':'top'}" wrapText="1" indent="1"/></xf>`).join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
function hojaXml(h){
 const consulta=h.nombre==='Consulta',matriz=h.nombre==='Matriz',guia=h.nombre==='Análisis guiado',datos=h.nombre==='Datos';
 const fija=consulta||guia||matriz||h.nombre==='Control';
 const clave=matriz?23:0;
 const estilo=(r,c)=>{
  if(datos)return [0,19].includes(r)?1:c===0?5:r===26?7:2;
  if(h.encabezado&&!r){
   if(consulta)return c<3?1:c<8?3:4;
   if(matriz)return c<16?1:c<22?3:4;
   if(guia)return c<5?1:c<20?3:4;
   return 1;
  }
  if(c===clave)return 5;
  if(consulta&&c===3&&String(h.filas[r][c]).startsWith('Complemento'))return 7;
  return r%2?2:6;
 };
 const filas=h.filas.map((f,r)=>{
  const altura=h.encabezado&&!r?(matriz?70:49):datos&&[0,19].includes(r)?26:0;
  return `<row r="${r+1}"${altura?' ht="'+altura+'" customHeight="1"':''}>`+f.map((v,c)=>{
   if(v==null||v==='')return '';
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
 <sheetPr><tabColor rgb="FF${consulta?'00695F':'123847'}"/><pageSetUpPr fitToPage="1"/></sheetPr>
 <sheetViews><sheetView showGridLines="0" zoomScale="90" workbookViewId="0">${panel}</sheetView></sheetViews>
 ${cols?'<cols>'+cols+'</cols>':''}<sheetData>${filas}</sheetData>${h.encabezado&&h.filas.length>1?' <autoFilter ref="A1:'+ult+'"/>':''}
 <pageMargins left="0.3" right="0.3" top="0.55" bottom="0.55" header="0.25" footer="0.25"/>
 <pageSetup orientation="${datos?'portrait':'landscape'}" fitToWidth="${datos?1:consulta?2:3}" fitToHeight="0"/>
 <headerFooter><oddFooter>&amp;LCuaderno · &amp;A&amp;RPágina &amp;P de &amp;N</oddFooter></headerFooter></worksheet>`;
}
