"""Prueba local de la aplicación WSGI. Usa tres perfiles limpios y una base efímera."""
import copy
import io
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import uuid
import zipfile
from collections import Counter
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET

from openpyxl import load_workbook
from playwright.sync_api import sync_playwright
import prueba_flujo as p
from prueba_comision import comprobar_panel
from servidor.respaldo import copiar
from servidor.servidor import revision_completa, originales


def iniciar(directorio, port):
    roles = {k: {'rol': r, 'espacios': ['CHO']} for r, k in p.claves.items()}
    env = dict(os.environ, PND_DIRECTORIO=str(directorio), PND_ACCESOS=json.dumps(roles),
               PORT=str(port), RENDER="false")
    proceso = subprocess.Popen([sys.executable, "-B", "-m", "servidor.web"], cwd=p.R, env=env)
    for _ in range(70):
        if proceso.poll() is not None:
            raise RuntimeError("El servidor de prueba se detuvo.")
        try:
            with urlopen(p.direccion + '/salud', timeout=1) as r:
                if json.load(r)['version'] == '1.1.0':
                    return proceso
        except OSError:
            time.sleep(.1)
    proceso.terminate()
    proceso.wait()
    raise RuntimeError("No responde el control de salud.")


def abrir(nombre):
    pg=p.browser.new_page(accept_downloads=True)
    pg.on('pageerror',lambda e:p.errores.append(str(e)))
    pg.on('console',lambda m:p.errores.append(m.text[:120]) if m.type=='error' else None)
    pg.goto(p.direccion+'/'+nombre.lower())
    pg.wait_for_selector('nav',timeout=8000)
    pg.set_default_timeout(12000)
    return pg


def esperar(pg):
    pg.locator('#app:not([inert])').wait_for()


def conectar(pg,rol):
    p.ir(pg,'ajustes')
    assert pg.input_value('#servidor')==p.direccion
    assert not pg.input_value('#clave')
    pg.fill('#clave',p.claves[rol])
    p.accion(pg,'conectar-red')
    for _ in range(100):
        if p.estado(pg).get('ultimaConsulta') and (rol!=p.EXPERTO or not p.estado(pg)['cola']):
            break
        pg.wait_for_timeout(80)
    else:
        raise RuntimeError("No se confirmó la sincronización")
    esperar(pg)


def probar_consulta(pg,com,f):
    # Formar la ficha del ejercicio en un ensayo del navegador y remitirla al servidor temporal.
    ficha=pg.evaluate('''() => {
        const ejercicio=clonar(A());
        ejercicio.ensayo=true;
        ejemploChocoFT(ejercicio);
        const ft=clonar(fichaDe(ejercicio));
        delete S.fichas[claveFT(ejercicio)];
        guardarFT(A(),ft);
        return ft;
    }''')
    assert len(ficha['apuestas'])==7
    p.ir(pg,'ficha')
    pg.click('[data-a=f-paso][data-i="2"]')
    assert not pg.evaluate("revisarFT(A(),fichaDe(A()))")
    pg.once('dialog',lambda d:d.accept())
    p.accion(pg,'f-enviar')
    esperar(pg)
    assert not pg.evaluate('ultimoError'),pg.evaluate('ultimoError')
    pg.wait_for_selector('.cu-lectura')
    p.ir(pg,'inicio')
    assert 'Ficha v1 recibida' in pg.inner_text('.cu-jornada')
    p.accion(pg,'abrir')
    pg.fill('#eq-comunidad','CHO-P4.2-02')
    assert pg.locator('[data-codigo]').count()==1
    pg.click('.cu-fila [data-a=ir-ficha]')
    assert 'parteras' in pg.inner_text('.cu-pliego h2')
    p.accion(pg,'volver-origen')
    assert pg.input_value('#eq-comunidad')=='CHO-P4.2-02'
    assert p.actual(pg)==f
    p.ir(pg,'registrar')
    pg.click('[data-a=paso][data-p=mesas]')
    p.accion(pg,'ir-fuente')
    assert pg.locator('.cu-fila').count()==1
    p.accion(pg,'volver-origen')
    assert pg.locator('.mesas').count()==1
    p.ir(com,'panel')
    p.accion(com,'actualizar')
    com.locator('.cu-resumen').filter(has_text='Ficha v1').wait_for()
    assert len(p.estado(com)['fichasRecibidas'])==1
    assert '38 fuera' in com.inner_text('body')
    com.click('.cu-tabs [data-k=territorios]')
    assert com.locator('article.fila-espacio').count()==1
    com.click('.cu-tabs [data-k=panorama]')
    com.click('[data-a=explorar-eje][data-eje="4"]')
    assert com.locator('.cu-fila').count()==16
    com.fill('#eq-comunidad','parteras')
    assert com.inner_text('#eq-resultados')=='2 intervenciones · 1 apuesta'
    com.fill('#eq-comunidad','CHO-P004')
    com.click('[data-a=ir-fuente][data-cod="CHO-P4.2-02"]')
    assert com.locator('[data-codigo]').count()==1
    p.accion(com,'volver-origen')
    assert com.input_value('#eq-comunidad')=='CHO-P004' and com.input_value('#cu-eje')=='4'
    com.click('.cu-tabs [data-k=apuestas]')
    assert com.locator('.cu-apuesta').count()==7
    com.locator('[data-a=comparar-apuesta]').nth(0).click()
    com.locator('[data-a=comparar-apuesta]').nth(3).click()
    assert all(cod in com.inner_text('.cu-contraste') for cod in ['CHO-P001','CHO-P004','CHO-P4.2-02'])
    p.accion(com,'ir-ficha')
    for n in range(7):
        com.click(f'[data-a=f-apuesta][data-i="{n}"]')
        assert com.locator('.cu-cita').count()==2
        assert not com.locator('[data-ft],[data-a=f-editar]').count()
    p.accion(com,'volver-origen')
    com.click('.cu-tabs [data-k=encuentros]')
    com.check('.chk-lectura')
    nombre,datos=p.bajar(com,'lectura-doc')
    assert nombre.endswith('.docx')
    with zipfile.ZipFile(io.BytesIO(datos)) as z:
        doc=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
    recibo=p.estado(com)['fichasRecibidas'][0]['ficha']['reciboFicha']
    assert all(v in doc for v in [f['recibo'],recibo,'CHO-P004','CHO-P4.2-02','CHO-P4.2-01','temporada'])
    assert all(x['cod'] in doc for x in f['aportes'])
    assert not p.errores,p.errores
    print('Consulta sin envío, alcance, ficha v1, 7 apuestas, comparación y lectura regional OK')


def probar():
    a=json.loads((p.R/'src/ensayo-choco.json').read_bytes())['asamblea']
    ejemplo=json.loads((p.R/'pruebas/analisis_ficticio.json').read_bytes())
    plantilla={x['dicho']:dict(ejemplo[x['cod']],cod=x['cod']) for x in a['aportes']}
    assert a['ensayo'] and len(plantilla)==52
    com=abrir('Comision')
    assert com.locator('.cifra b').all_inner_texts()==['—']*4
    conectar(com,p.COMISION)
    assert p.estado(com)['alcance']==['CHO']
    assert com.locator('.cifra b').first.inner_text()=='0 de 1'
    assert not p.estado(com)['asambleas']
    pg=abrir('Asesor')
    p.ir(pg,'ajustes')
    pg.click('[data-modo=anterior]')
    def click(op):p.accion(pg,op)
    def paso(n):pg.click('.as-ruta [data-n="'+str(n)+'"]')
    def fill(k,v):p.llenar(pg,'R.'+k,v)
    def select(k,v):pg.select_option('[data-b="R.'+k+'"]',v)

    # Jornada ficticia independiente. Solo el proceso local del test admite esta prueba.
    b=copy.deepcopy(a)
    b.update(ensayo=False,id=str(uuid.uuid4()),fase="registro",estado="borrador",r=0,
             evento="",origenR="",espacio='Chocó')
    sim=json.dumps(dict(tipo='asamblea',v=2,asamblea=b)).encode()
    tec=abrir('Tecnico')
    p.abrir(tec,sim)
    p.ir(tec,'revisar')
    p.accion(tec,'entregar')
    assert p.actual(tec)['fase']=='entregada'
    conectar(tec,p.TECNICO)
    p.ir(tec,'revisar')
    p.accion(tec,'enviar')
    esperar(tec)
    assert p.actual(tec)['sincronizado']
    conectar(pg,p.EXPERTO)
    click('abrir')
    assert p.actual(pg)['fase']=='entregada'
    assert not com.evaluate("async()=> (await consulta('recibir')).lista.length")
    print('Técnico y asesor R1, Comisión vacía')
    p.llenar(pg,'S.usuario','Luis Estero · Piloto')
    click('recibir')
    conteo=Counter()
    avisos=[]
    mem=[]
    for i in range(52):
     code=pg.inner_text('.as-editor .cod')
     x=plantilla[pg.locator('blockquote').evaluate('e=>Array.from(e.childNodes).find(n=>n.nodeType===3).textContent.trim()')]
     assert code==x['cod'] and code not in mem
     mem.append(code)
     if not i:
        paso(3)
        assert pg.is_disabled('[data-a=cerrar-jornada]')
        paso(2)
     if code in ('CHO-P4.2-02','CHO-P3.4-02','CHO-P6.1-02'):
        select('tratamiento','Aporte complementario')
        assert pg.is_disabled('[data-a=rev-listo]')
        y=next(y for y in a['aportes'] if y['cod']==code[:-1]+'1')
        select('principalId',y['id'])
        fill('complemento',x['propuesta'])
        assert pg.is_enabled('[data-a=rev-listo]'),pg.inner_text('#qc-falta')
        click('rev-listo')
        conteo['complemento']+=1
        continue
     if code.endswith('-01'):
        pg.click('.g-clasificar summary')
        for k in ['estrategia','sector','comision']:select(k,x[k])
     if code.endswith('-02'):
        pg.click('.v-copiar summary')
        click('v-copiar')
        for k in ['estrategia','sector','comision']:assert pg.input_value('[data-b="R.'+k+'"]')==x[k]
     fill('propuesta',x['propuesta'])
     if not i:
        click('v-pausa')
        pg.reload()
        pg.wait_for_selector('.eq-tarea')
        click('abrir')
        assert pg.input_value('[data-b="R.propuesta"]')==x['propuesta']
        pg.click('.g-ruta [data-paso="0"]')
     click('g-next')
     select('nivel','Producto')
     fill('indicador',x['indicador'])
     n,unidad=x['meta'].split()[:2]
     es_pct=unidad=='%'
     if es_pct:
        select('forma','Porcentaje')
        fill('numerador',x['indicador'])
        fill('denominador','Compromisos del piloto en 2027')
        conteo['porcentaje']+=1
     else:
        fill('unidad',unidad)
        fill('reglaConteo','Contar una vez cada expediente con ruta escrita y constancia de revisión con el consejo.' if not i else 'Contar una vez cada registro distinto que cumpla el indicador. Unidad del piloto: '+unidad+'.')
        conteo['conteo']+=1
     fill('fuenteIndicador','Acta de revisión y ruta por expediente · piloto' if not i else 'Registro ficticio del piloto')
     click('g-next')
     fill('valorPorcentaje' if es_pct else 'valorMeta',n)
     fill('plazo',x['meta'].split(maxsplit=2)[2] if not es_pct else 'en 2027')
     fill('fundamento','La mesa menciona cuatro expedientes sin fecha de respuesta. Se propone revisar los cuatro a junio de 2027, sujeto a validación con los consejos.' if not i else 'Referencia ilustrativa del piloto, pendiente de contraste con la comunidad. '+x['meta'])
     if pg.locator('#g-alerta').is_visible():
        avisos.append(code)
     click('g-next')
     assert pg.is_enabled('[data-a=rev-listo]'),code
     click('rev-listo')
     if i%13==12: print('Avance',i+1)
    assert len(mem)==52 and conteo['complemento']==3
    print('Avisos de revisión',len(avisos))
    p.llenar(pg,'conclusiones',a['conclusiones']+' Ejercicio con tres complementos vinculados.')
    click('cerrar-jornada')
    click('confirmar-cierre')
    c=p.actual(pg)
    assert c['fase']=='cerrada' and revision_completa(c) and originales(c)==originales(a)
    click('enviar')
    assert len(p.estado(pg)['cola'])==1
    pg.reload()
    pg.wait_for_selector('nav')
    assert len(p.estado(pg)['cola'])==1 and p.actual(pg)['fase']=='cerrada'
    assert not com.evaluate("async()=> (await consulta('recibir')).lista.length")
    p.ir(pg,'ajustes')
    pg.fill('#clave',p.claves[p.EXPERTO])
    click('conexion-lectura')
    esperar(pg)
    assert len(p.estado(pg)['cola'])==1 and p.actual(pg)['fase']=='cerrada'
    assert not com.evaluate("async()=> (await consulta('recibir')).lista.length")
    conectar(pg,p.EXPERTO)
    f=p.actual(pg)
    assert f['fase']=='final' and f['f']==1 and originales(f)==originales(a) and f['recibo']
    assert all(u.get(k,'')==v.get(k,'') for u,v in zip(f['aportes'],c['aportes']) for k in set(u)|set(v))
    assert not p.estado(pg)['cola']
    if not pg.locator('[data-a=qc-paquete]').count():p.ir(pg,'documentos')
    file,data=p.bajar(pg,'qc-paquete')
    with zipfile.ZipFile(io.BytesIO(data)) as z:
     print(z.namelist())
     def archivo(ext):return z.read(next(k for k in z.namelist() if k.endswith(ext)))
     with zipfile.ZipFile(io.BytesIO(archivo('.docx'))) as doc:
        raiz=ET.fromstring(doc.read('word/document.xml'))
        word=''.join(raiz.itertext())
        ns='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
        marcas=[e.get(ns+'name') for e in raiz.iter(ns+'bookmarkStart')]
        assert len(marcas)==len(set(marcas))
        assert all(e.get(ns+'anchor') in marcas for e in raiz.iter(ns+'hyperlink'))
        assert len(list(raiz.iter(ns+'tblHeader')))>=7
        assert b'NUMPAGES' in doc.read('word/footer1.xml')
        assert ['Plenaria','7','4','3','0','0'] in [
           [''.join(c.itertext()) for c in fila.findall(ns+'tc')] for fila in raiz.iter(ns+'tr')]
     txt=archivo('.txt').decode()
     libro=load_workbook(io.BytesIO(archivo('.xlsx')))
     assert libro['Matriz'].max_column==24 and libro['Matriz'].max_row==53
     assert libro['Análisis guiado'].max_row==53
     vista=libro['Consulta']
     assert vista.freeze_panes=='B2' and vista.auto_filter.ref=='A1:M53'
     assert [r[0] for r in list(vista.values)[1:]]==[r[23] for r in list(libro['Matriz'].values)[1:]]
     assert vista['I22'].value=='CHO-P4.2-02' and vista['I23'].value=='CHO-P4.2-01'
     assert all(r[10]=='Sin ficha recibida' for r in list(vista.values)[1:])
     assert sum(r[1]=='Aporte complementario' for r in libro['Análisis guiado'].values)==3
     assert json.loads(archivo('.json'))['asamblea']==f
     assert f['recibo'] in word and f['recibo'] in txt and f['recibo'] in list(libro['Datos'].values)[-1][1]
     assert {x['dicho'] for x in a['aportes']}=={row[7] for row in list(libro['Matriz'].values)[1:]}
     for k in ['cod','dicho','distintas','datos']:
        for tipo in ('Plenaria','Mesa de trabajo'):
            xx=[x[k] for x in a['aportes'] if x['momento']==tipo and x[k]]
            assert all(t in word and t in txt for t in xx)
            print(k,tipo,len(xx),'Word',sum(t in word for t in xx),'TXT',sum(t in txt for t in xx))
     print('Verificación recibos y archivo de asamblea OK')
    p.accion(com,'actualizar')
    com.get_by_text("1 de 1",exact=True).first.wait_for(timeout=7500)
    assert p.actual(com)['recibo']==f['recibo']
    assert com.locator('.cifra b').all_inner_texts()==['1 de 1','52','49','3']
    assert load_workbook(io.BytesIO(p.bajar(com,'consolidada')[1]))['Matriz'].max_row==53
    p.accion(com,'abrir')
    com.fill('#eq-comunidad','parteras')
    assert com.inner_text('#eq-resultados')=='2 intervenciones'
    assert not p.errores,p.errores
    print('Panel F1 y matriz única con 52 voces, 49 propuestas, 3 complementos')
    probar_consulta(pg,com,f)
    return f['recibo']


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        with socket.socket() as sk:
            sk.bind(('127.0.0.1',0))
            port=sk.getsockname()[1]
        p.direccion='http://127.0.0.1:'+str(port)
        p.browser=pw.chromium.launch(channel='chrome')
        base=Path(d)/'cuaderno.sqlite3'
        copia=Path(d)/'copia.sqlite3'
        restaurado=Path(d)/'recuperacion'
        restaurado.mkdir()
        server=iniciar(Path(d),port)
        try:
            recibo=probar()
            copiar(base,copia)
        finally:
            server.terminate()
            server.wait()
        copiar(copia,restaurado/base.name)
        server=iniciar(restaurado,port)
        try:
            com=abrir('Comision')
            conectar(com,p.COMISION)
            assert p.actual(com)['recibo']==recibo
            print("Recuperación en otra base después del reinicio OK")
            comprobar_panel(com)
        finally:
            server.terminate()
            server.wait()
            p.browser.close()
