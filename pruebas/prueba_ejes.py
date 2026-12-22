"""Prueba reproducible de la rama por ejes. Solo servidor temporal y datos ficticios."""
import io
import json
import socket
import tempfile
import uuid
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
import prueba_flujo as p
import prueba_web as web
from servidor.servidor import originales, revision_completa, DATOS

salida=p.R/'pruebas'/'salida'/'ejes'
salida.mkdir(parents=True,exist_ok=True)
def foto(pg,n):
    pg.add_style_tag(content='#aviso-flotante{visibility:hidden!important}')
    pg.evaluate('window.scrollTo(0,0)')
    pg.wait_for_timeout(100)
    ancho=pg.viewport_size['width']
    for w in (1280,1366):
        pg.set_viewport_size(dict(width=w,height=720 if w==1280 else 768))
        assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),(n,w)
        assert pg.evaluate('''[...document.querySelectorAll('textarea, input, select')].every(e=>{
          const r=e.getBoundingClientRect();
          return !r.width || (r.left>=0 && r.right<=innerWidth);
        })'''),(n,w)
        assert pg.evaluate('''!document.querySelector('.ruta-lineas') ||
          document.querySelector('.ruta-lineas').getBoundingClientRect().bottom<=innerHeight'''),(n,w)
    pg.set_viewport_size(dict(width=ancho,height=720 if ancho==1280 else 768))
    pg.screenshot(path=salida/(n+'.png'),animations='disabled')

def marcar(pg,cod):
    pg.locator('label').filter(has=pg.locator('[data-marcar]')).filter(has_text=cod).locator('input').check()

def paso(pg,n):
    pg.click(f'.eje-pasos [data-paso="{n}"]')

def principio(pg):
    p.llenar(pg,'S.usuario','Asesor de prueba')
    p.accion(pg,'recibir')
    pg.wait_for_selector('#ruta-indice')

def piloto_local():
    pg=p.browser.new_page(offline=True)
    pg.on('pageerror',lambda e:p.errores.append(str(e)))
    pg.set_default_timeout(5000)
    pg.goto((p.R/'dist/Equipos/Asesor.html').as_uri())
    p.accion(pg,'eq-choco')
    p.accion(pg,'confirmar-pase')
    principio(pg)
    for w,h in [(1280,720),(1366,768)]:
        pg.set_viewport_size(dict(width=w,height=h))
        assert pg.evaluate("document.querySelector('.ruta-lineas').getBoundingClientRect().bottom<=innerHeight")
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        foto(pg,'01-Leer-'+str(w))
    paso(pg,2)
    for i,(x,y) in enumerate([('P1.1-01','P1.1-02'),('P1.3-01','P1.F-01')]):
        marcar(pg,x)
        marcar(pg,y)
        p.accion(pg,'eje-crear')
        pg.select_option('[data-ej=estrategia]',index=1)
        voces={v['cod']:v for v in p.actual(pg)['aportes']}
        assert voces['CHO-'+y]['principalCod']=='CHO-'+x
        assert voces['CHO-'+y]['principalId']==voces['CHO-'+x]['id']
        assert not voces['CHO-'+y]['revisado'] and 'Borrador' in pg.inner_text('#eje-estado')
        if not i:foto(pg,'02-Agrupar')
    p.accion(pg,'eje-medir')
    pg.select_option('[data-ej=nivel]',label='Producto')
    for k,v in dict(indicador='Mesas instaladas',fuenteIndicador='Actas de reunión',
                    unidad='mesas',reglaConteo='Una por municipio',valorMeta='5',
                    plazo='en 2028',fundamento='Cobertura propuesta en la plenaria').items():
        pg.fill(f'[data-ej={k}]',v)
    pg.select_option('[data-ej=origenMeta]',label='Acuerdo de la comunidad')
    assert 'referencia del acuerdo' in pg.inner_text('#eje-estado')
    pg.fill('[data-ej=refAcuerdo]','Acta de prueba, punto 3')
    assert 'Borrador' in pg.inner_text('#eje-estado')
    assert pg.locator('#eje-siguiente').is_disabled()
    pg.reload()
    p.accion(pg,'abrir')
    assert pg.locator('[data-marcar]').count()==1
    pg.check('[data-marcar]')
    pg.locator('summary').filter(has_text='Solo testimonio').click()
    p.accion(pg,'eje-voz')
    paso(pg,3)
    assert 'Testimonio' in pg.inner_text('body') or pg.locator('[data-lectura=texto]').count()
    pg.fill('[data-lectura=texto]','Lectura local guardada sin conexión')
    pg.reload()
    p.accion(pg,'abrir')
    assert pg.input_value('[data-lectura=texto]')=='Lectura local guardada sin conexión'
    assert not p.estado(pg)['cola']
    pg.close()
    print('HTML local, dos tamaños, agrupación entre preguntas, testimonio y recarga OK')

def prueba_integral():
    base=json.loads((p.R/'src/ensayo-choco.json').read_bytes())['asamblea']
    matriz=json.loads((p.R/'pruebas/analisis_ficticio.json').read_bytes())
    base.update(ensayo=False,id=str(uuid.uuid4()),fase='registro',estado='borrador',r=0,evento='',origenR='',espacio='Chocó')
    tec=web.abrir('Tecnico')
    p.abrir(tec,json.dumps(dict(tipo='asamblea',v=2,asamblea=base)).encode())
    p.ir(tec,'revisar')
    p.accion(tec,'entregar')
    web.conectar(tec,p.TECNICO)
    p.ir(tec,'revisar')
    p.accion(tec,'enviar')
    web.esperar(tec)
    a=web.abrir('Asesor')
    a.set_viewport_size(dict(width=1366,height=768))
    a.get_by_role('button',name='Preparar ficha técnica').click()
    a.select_option('#ft-territorio',value='territorio-CHO')
    a.fill('[data-ft=contexto]','Documento preparatorio anterior a R1')
    web.conectar(a,p.EXPERTO)
    assert a.evaluate('fichaDe(A()).campos.contexto')=='Documento preparatorio anterior a R1'
    p.accion(a,'abrir')
    principio(a)
    a.context.set_offline(True)
    def click(op):p.accion(a,op)
    # Contar cambios de contenido en los controles, por separado de marcar o navegar.
    a.evaluate("""() => {
        window.ediciones=0;window.marcas=0;window.pulsaciones=0;
        document.addEventListener('change',e=>{
            if(e.target.matches('[data-marcar]'))window.marcas++;
            else if(e.target.matches('[data-ej],[data-lectura],[data-ft],[data-b]'))window.ediciones++;
        });
        document.addEventListener('click',e=>{if(e.target.closest('button'))window.pulsaciones++});
    }""")
    complementos=['CHO-P3.4-02','CHO-P4.2-02','CHO-P6.1-02']
    for n in range(1,8):
        paso(a,2)
        for x in base['aportes']:
            cod=x['cod']
            if not x['preg'].startswith('P'+str(n)+'.') or cod in complementos:continue
            marcar(a,cod)
            if cod[:-1]+'2' in complementos:marcar(a,cod[:-1]+'2')
            click('eje-crear')
            a.fill('[data-ej=propuesta]',matriz[cod]['propuesta'])
            a.select_option('[data-ej=estrategia]',label=matriz[cod]['estrategia'])
            if cod in ['CHO-P1.1-01','CHO-P4.2-01','CHO-P7.4-01']:
                a.click('[data-a=eje-prioridad][data-si="1"]')
                if n==1:
                    a.click('[data-a=eje-prioridad][data-si="0"]')
                    a.click('[data-a=eje-prioridad][data-si="1"]')
                    assert a.evaluate('fichaDe(A()).apuestas.length')==1
                    a.click('[data-a=ruta-ir][data-n="9"]')
                    a.click('[data-a=f-paso][data-i="2"]')
                    a.fill('[data-ft=solicitud]','Solicitud revisada por el asesor de prueba')
                    a.click('[data-a=ruta-ir][data-n="1"]')
                    a.fill('[data-ej=propuesta]',matriz[cod]['propuesta']+' Con las autoridades locales.')
                    assert a.evaluate('fichaDe(A()).apuestas[0].solicitud')=='Solicitud revisada por el asesor de prueba'
        assert a.is_enabled('#eje-siguiente'),a.inner_text('#eje-pendientes')
        paso(a,3)
        assert 0<len(a.input_value('[data-lectura=texto]'))<=1000
        if n==4:foto(a,'03-Lectura-del-eje')
        click('eje-listo')
        print('Eje',n,'confirmado')
    foto(a,'04-Cierre')
    assert a.evaluate('fichaDe(A()).apuestas.map(p=>p.n)')==[1,2,3]
    assert a.evaluate('''() => {
        const f=structuredClone(fichaDe(A()));
        f.apuestas[1].ids.pop();
        return revisarFT(A(),f).some(e=>e.includes('intervenciones vinculadas'));
    }''')
    assert a.evaluate('fichaDe(A()).ejes.every(e=>e.demanda&&e.ids.length)')
    # Vincular una segunda propuesta sin convertirla en complemento ni cambiar la matriz.
    a.click('[data-a=ruta-ir][data-n="9"]')
    a.click('[data-a=f-paso][data-i="2"]')
    a.click('[data-a=f-apuesta][data-i="0"]')
    a.get_by_role('button',name='Vincular CHO-P1.1-02').click()
    assert a.locator('[data-medida]').count()==2
    a.locator('summary').filter(has_text='Indicadores, metas y plazo').first.click()
    a.locator('[data-medida]').nth(1).fill('4 consejos con mapa en 2027')
    assert a.evaluate('''() => {
        const f=clonar(fichaDe(A()));
        f.apuestas[0].medidas[0].id='inexistente';
        return expedienteFicha(A(),f).errores.some(t=>t.includes('medidas'));
    }''')
    a.click('[data-a=ruta-ir][data-n="8"]')
    a.click('[data-a=ruta-ficha][data-i="0"]')
    for k in ['contexto','activos','oferta']:
        a.fill(f'[data-ft="{k}"]','Descripción de ensayo para '+k)
        a.fill(f'[data-ft="{k}Fuente"]','Relatoría ficticia del 19 de diciembre')
    a.fill('[data-ft=representados]','Quibdó · piloto ficticio')
    a.locator('[data-ft=instrumentos]').first.locator('xpath=ancestor::details').locator('summary').click()
    a.check('[data-ft=instrumentos][value="Sin información suficiente"]')
    a.select_option('[data-ft=pendientes]',label='Sin información suficiente')
    assert not a.evaluate('revisarFT(A(),fichaDe(A()))'),a.evaluate('revisarFT(A(),fichaDe(A()))')
    a.click('[data-a=ruta-ir][data-n="8"]')
    click('ruta-cerrar')
    click('ruta-confirmar')
    web.esperar(a)
    entradas,marcas,pulsaciones=a.evaluate('[ediciones,marcas,pulsaciones]')
    print('Campos editados, selección de voces y botones',entradas+1,marcas,pulsaciones)
    assert entradas+1<150 and marcas==52
    c=p.actual(a)
    assert c['fase']=='cerrada' and len(p.estado(a)['cola'])==1
    assert originales(c)==originales(base) and revision_completa(c)
    previa=DATOS['reglas']['metaEnTerritorio']
    DATOS['reglas']['metaEnTerritorio']=True
    try: assert not revision_completa(c)
    finally:DATOS['reglas']['metaEnTerritorio']=previa
    a.context.set_offline(False)
    web.conectar(a,p.EXPERTO)
    f=p.actual(a)
    assert f['fase']=='final' and originales(f)==originales(base) and not p.estado(a)['cola']
    p.ir(a,'ficha')
    a.click('[data-a=f-paso][data-i="2"]')
    a.once('dialog',lambda d:d.accept())
    click('f-enviar')
    web.esperar(a)
    assert not a.evaluate('ultimoError'),a.evaluate('ultimoError')
    a.wait_for_selector('.cu-lectura')
    foto(a,'05-Ficha-recibida')
    com=web.abrir('Comision')
    web.conectar(com,p.COMISION)
    assert com.locator('.cifra b').all_inner_texts()==['1 de 1','52','49','3']
    assert p.actual(com)['recibo']==f['recibo']
    ficha=p.estado(com)['fichasRecibidas'][0]['ficha']
    assert len(ficha['apuestas'])==3 and all(v['origen'] in v['ids'] for v in ficha['apuestas'])
    assert ficha['apuestas'][0]['medidas'][0]['texto']=='4 consejos con mapa en 2027'
    assert ficha['apuestas'][0]['solicitud']=='Solicitud revisada por el asesor de prueba'
    p.accion(com,'abrir')
    com.fill('#eq-comunidad','CHO-P4.2-02')
    assert com.locator('.cu-fila [data-a=ir-ficha]').count()==1
    with zipfile.ZipFile(io.BytesIO(p.bajar(com,'matriz')[1])) as z:assert z.testzip() is None
    libro=load_workbook(io.BytesIO(p.bajar(com,'matriz')[1]))
    ws=libro['Matriz']
    consulta=libro['Consulta']
    assert consulta.freeze_panes=='B2' and consulta.max_row==53
    assert consulta['J2'].value==consulta['J3'].value=='CHO-P001'
    assert consulta['D3'].value=='Propuesta' and ficha['reciboFicha'] in consulta['K3'].value
    # El cierre genera el ZIP antes de recibir la ficha. Descargar sin recargar el asesor.
    p.ir(a,'documentos')
    with zipfile.ZipFile(io.BytesIO(p.bajar(a,'qc-paquete')[1])) as z:
        excel=z.read(next(k for k in z.namelist() if k.endswith('.xlsx')))
    asesor=load_workbook(io.BytesIO(excel))
    assert list(asesor['Consulta'].values)==list(consulta.values)
    assert list(asesor['Matriz'].values)==list(ws.values)
    assert ws.max_row==53 and ws.max_column==24
    assert sum(row[19]=='Por concertar' for row in list(ws.values)[1:])==49
    for accion in ['relatoria','word-vigente']:
        with zipfile.ZipFile(io.BytesIO(p.bajar(com,accion)[1])) as z:
            txt=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
        assert 'CHO-P4.2-02' in txt and 'Por concertar' in txt
        if accion=='word-vigente':
            assert 'Códigos de origen' in txt and 'Formulación completa' in txt
            assert matriz['CHO-P4.1-01']['propuesta'] in txt
            assert 'Por concertar / Por concertar' not in txt
            (salida/'Ficha siete ejes.docx').write_bytes(p.bajar(com,accion)[1])
    assert not p.errores,p.errores
    print('Originales, modo estricto, cola, ficha recibida, Comisión, Word y matriz OK')

    # La ficha recibida en F1 debe poder corregirse y enviarse con F2.
    p.ir(a,'revisar')
    a.locator('summary').filter(has_text='Preparar una corrección').first.click()
    a.fill('#motivo','Segunda revisión de la síntesis')
    click('corregir-final')
    for n in range(1,8):
        a.locator(f'#ruta-indice [data-a=ruta-ir][data-n="{n}"]').click()
        paso(a,3)
        if n==4:
            a.fill('[data-lectura=texto]','Nueva lectura del eje 4 para el segundo cierre')
        click('eje-listo')
    click('ruta-cerrar')
    click('ruta-confirmar')
    web.esperar(a)
    assert not a.evaluate('ultimoError'),a.evaluate('ultimoError')
    f2=p.actual(a)
    assert f2['f']==2 and f2['recibo']!=f['recibo']
    com.evaluate('actualizarPanel()')
    assert p.actual(com)['recibo']==f2['recibo'] and not com.evaluate('fichaVigente(A())')
    assert com.evaluate("consultaMatriz([A()]).filas.slice(1).every(r=>!r[9]&&r[10]==='Sin ficha recibida')")
    p.ir(a,'ficha')
    a.click('[data-a=f-paso][data-i="2"]')
    assert not a.evaluate('revisarFT(A(),fichaDe(A()))'),a.evaluate('revisarFT(A(),fichaDe(A()))')
    a.once('dialog',lambda d:d.accept())
    click('f-enviar')
    web.esperar(a)
    assert not a.evaluate('ultimoError'),a.evaluate('ultimoError')
    com.evaluate('actualizarPanel()')
    v2=com.evaluate('fichaVigente(A())')
    assert v2['numero']==2 and v2['cierre']==f2['recibo']
    assert v2['ejes'][3]['demanda']=='Nueva lectura del eje 4 para el segundo cierre'
    assert v2['apuestas'][0]['medidas']==ficha['apuestas'][0]['medidas']
    assert v2['apuestas'][0]['solicitud']==ficha['apuestas'][0]['solicitud']
    assert len(p.estado(a)['fichasRecibidas'])==2
    assert com.locator('.cifra b').all_inner_texts()==['1 de 1','52','49','3']
    assert not p.errores,p.errores
    print('F1, ficha v1, F2 sin ficha anterior y ficha v2 OK')
    p.ir(a,'inicio')
    copia=p.bajar(a,'copia')[1]
    nuevo=web.abrir('Asesor')
    nuevo.context.set_offline(True)
    p.abrir(nuevo,copia,True)
    p.ir(nuevo,'ficha')
    assert 'recibo por verificar' in nuevo.inner_text('main')
    assert not nuevo.locator('[data-a=f-word]').count()
    nuevo.context.set_offline(False)
    web.conectar(nuevo,p.EXPERTO)
    assert nuevo.evaluate('fichaVigente(A())')==v2
    assert not p.estado(nuevo)['diferencias']
    p.ir(nuevo,'ficha')
    for i,nombre in enumerate(['Antes','Durante','Despues']):
        nuevo.click(f'[data-a=f-paso][data-i="{i}"]')
        archivo,datos=p.bajar(nuevo,'f-momento')
        assert nombre in archivo and 'v2' in archivo
        with zipfile.ZipFile(io.BytesIO(datos)) as z:
            txt=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
            assert 'Ficha recibida v2' in z.read('word/footer1.xml').decode()
            assert ('Nueva lectura del eje 4 para el segundo cierre' in txt)==(i==1)
    assert not p.errores,p.errores
    print('Asesor en equipo nuevo, recibo de ficha v2 y tres Word verificados')

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        with socket.socket() as sk:
            sk.bind(('127.0.0.1',0))
            port=sk.getsockname()[1]
        p.direccion='http://127.0.0.1:'+str(port)
        p.browser=pw.chromium.launch(channel='chrome')
        server=web.iniciar(Path(d),port)
        try:
            piloto_local()
            principal=p.direccion
            p.direccion=principal+'/piloto-100'
            prueba_integral()
            p.direccion=principal
            control=web.abrir('Comision')
            web.conectar(control,p.COMISION)
            assert not p.estado(control)['asambleas'] and not p.estado(control).get('fichasRecibidas')
            clave=control.evaluate('CLAVE')
            p.direccion=principal+'/piloto-0161'
            control.goto(p.direccion+'/comision')
            control.wait_for_selector('nav')
            assert control.evaluate('CLAVE')!=clave
            assert control.evaluate('servidor()')==principal+'/piloto-0161/v1'
            historico=control.evaluate('CLAVE')
            web.conectar(control,p.COMISION)
            assert not p.estado(control)['asambleas']
            p.direccion=principal+'/piloto-100'
            control.goto(p.direccion+'/comision')
            control.wait_for_selector('nav')
            assert control.evaluate('CLAVE') not in [clave,historico]
            assert control.evaluate('servidor()')==principal+'/piloto-100/v1'
            assert control.locator('.entidad span').inner_text()=='Ensayo 1.0 · Solo datos ficticios'
            web.conectar(control,p.COMISION)
            assert p.actual(control)['f']==2
            print('Base y almacenamiento del ensayo separados del servicio principal y de 0.16.1 OK')
        finally:
            server.terminate()
            server.wait()
            p.browser.close()
