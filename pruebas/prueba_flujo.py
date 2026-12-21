"""Prueba de campo aislada, sin datos reales ni servicios externos."""
import io
import json
import pathlib
import secrets
import sys
import tempfile
import threading
import zipfile
from xml.etree import ElementTree as ET

import openpyxl
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(R))
from servidor.servidor import servicio, TECNICO, EXPERTO, COMISION

APP = (R / "pruebas" / "salida" / "Compatibilidad.html").as_uri()
claves = {r:secrets.token_hex(24) for r in (TECNICO,EXPERTO,COMISION)}
errores = []


def estado(pg):
    return pg.evaluate("window.__pnd.S()")


def actual(pg):
    s = estado(pg)
    return s["asambleas"][s["activa"]]


def accion(pg, op):
    pg.locator('[data-a="'+op+'"]').first.click()


def ir(pg, v):
    pg.click('nav [data-v="'+v+'"]')


def paso(pg, v):
    pg.click('.pasos [data-p="'+v+'"]')


def llenar(pg, c, v):
    pg.fill('[data-b="'+c+'"]', v)


def equipo(rol):
    ctx = browser.new_context(offline=True,accept_downloads=True)
    pg = ctx.new_page()
    pg.set_default_timeout(4500)
    pg.on("pageerror",lambda e: (errores.append(str(e)),print("Error JS",e,flush=True)))
    pg.goto(APP)
    llenar(pg,"S.usuario","Prueba "+rol)
    pg.select_option('[data-b="S.rol"]',rol)
    return pg


def bajar(pg, accion_id):
    with pg.expect_download() as dl:
        accion(pg,accion_id)
    return dl.value.suggested_filename,dl.value.path().read_bytes()


def abrir(pg,contenido,restaurar=False):
    pg.set_input_files('#restaurar-copia' if restaurar else '#entrada-archivos',
        {"name":"jornada.json","mimeType":"application/json","buffer":contenido})
    pg.wait_for_timeout(220)


def esperar(pg):
    pg.wait_for_function("!document.querySelector('#app').inert")


def conectar(pg,clave):
    pg.context.set_offline(False)
    ir(pg,'ajustes')
    pg.fill('#servidor',direccion)
    pg.fill('#clave',claves[clave])
    accion(pg,'conectar-red')
    esperar(pg)
    print('Sesión',clave,pg.inner_text('#aviso-flotante'),flush=True)


def completar(pg):
    pg.click('.g-ruta [data-paso="0"]')
    if not pg.input_value('[data-b="R.propuesta"]').strip():
        llenar(pg,'R.propuesta','Acordar una ruta con cada consejo de la jornada de prueba.')
    accion(pg,'g-next')
    pg.select_option('[data-b="R.nivel"]','Producto')
    llenar(pg,'R.indicador','Consejos con ruta acordada')
    llenar(pg,'R.unidad','consejos')
    llenar(pg,'R.reglaConteo','Contar consejos distintos con ruta escrita.')
    llenar(pg,'R.fuenteIndicador','Acta de la jornada')
    accion(pg,'g-next')
    llenar(pg,'R.valorMeta','1')
    llenar(pg,'R.plazo','junio de 2027')
    llenar(pg,'R.fundamento','Estimación de un consejo para el ejercicio.')
    accion(pg,'g-next')


def cierre(pg):
    llenar(pg,'conclusiones','Propuesta de la jornada de prueba')
    accion(pg,'cerrar-jornada')
    accion(pg,'confirmar-cierre')
    assert actual(pg)['fase']=='cerrada'


def productos(pg,n):
    ir(pg,'documentos')
    contenido={}
    for accion_id,ext in [('relatoria','docx'),('matriz','xlsx'),('texto','txt'),('bajar-asamblea','json')]:
        nombre,b=bajar(pg,accion_id)
        assert '_F'+str(n)+'_' in nombre and nombre.endswith('.'+ext),nombre
        contenido[ext]=b
    a=json.loads(contenido['json'])['asamblea']
    with zipfile.ZipFile(io.BytesIO(contenido['docx'])) as z:
        word=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
    libro=openpyxl.load_workbook(io.BytesIO(contenido['xlsx']))
    assert libro['Matriz'].max_column==24 and libro['Matriz'].max_row==3
    assert a['recibo'] in word and a['recibo'] in contenido['txt'].decode() and a['recibo'] in list(libro['Datos'].values)[-1][1]
    for i,x in enumerate(a['aportes']):
        for k,c in [('dicho',8),('propuesta',17)]:
            assert x[k] in word and x[k] in contenido['txt'].decode() and libro['Matriz'].cell(i+2,c).value==x[k]
    return a


def probar():
    tec=equipo(TECNICO)
    tec.select_option('#sel-nueva','Chocó')
    accion(tec,'crear')
    assert tec.locator('[data-b="datos.orgs"]').count() == 0
    llenar(tec,'datos.nOrgs','3')
    llenar(tec,'datos.municipio','Quibdó')
    llenar(tec,'datos.fecha','2026-12-22')
    paso(tec,'mesas')
    for s in ['Aporte uno','Aporte dos']:
        llenar(tec,'B.dicho',s)
        accion(tec,'guardar-aporte')
    llenar(tec,'B.dicho','Texto sin registrar')
    accion(tec,'editar')
    llenar(tec,'B.dicho','Aporte dos corregido')
    tec.reload()
    copia=bajar(tec,'copia')[1]
    otro=equipo(TECNICO)
    abrir(otro,copia,True)
    ir(otro,'registrar')
    paso(otro,'consolidar')
    assert otro.is_disabled('[data-a="entregar"]')
    paso(otro,'mesas')
    assert otro.input_value('[data-b="B.dicho"]')=='Aporte dos corregido'
    accion(otro,'guardar-aporte')
    assert otro.input_value('[data-b="B.dicho"]')=='Texto sin registrar'
    segunda=otro.context.new_page()
    segunda.goto(APP)
    llenar(otro,'B.dicho','Cambio en pestaña 1')
    segunda.wait_for_selector('#proteccion')
    assert segunda.locator('#app').evaluate('n=>n.inert')
    otro.context.close()
    antigua=json.loads(copia)
    antigua['v']=1
    for a0 in antigua['asambleas'].values():
        for k in ('fase','r','f'):
            a0.pop(k,None)
        a0['estado']='revisada'
    migrado=browser.new_page(offline=True)
    migrado.goto(APP)
    migrado.evaluate("o=>localStorage.setItem('pnd-asambleas-v1',JSON.stringify(o))",antigua)
    migrado.reload()
    assert actual(migrado)['fase']=='registro' and actual(migrado)['legado']
    assert json.loads(bajar(migrado,'original-03')[1])==antigua
    assert len(actual(migrado)['aportes'])==2
    migrado.close()
    print('Migración y respaldo original 0.3 OK')
    print('Recuperación de borrador, edición y protección entre pestañas OK',flush=True)
    ir(tec,'registrar')
    paso(tec,'mesas')
    accion(tec,'guardar-aporte')
    llenar(tec,'B.dicho','')
    paso(tec,'consolidar')
    accion(tec,'entregar')
    entrega=bajar(tec,'bajar-asamblea')[1]
    exp=equipo(EXPERTO)
    abrir(exp,entrega)
    abrir(exp,entrega)
    assert len(estado(exp)['asambleas'])==1 and not estado(exp)['diferencias']
    accion(exp,'abrir')
    accion(exp,'recibir')
    accion(exp,'rev-abrir')
    llenar(exp,'R.propuesta','Clasificación inicial')
    completar(exp)
    accion(exp,'rev-listo')
    assert exp.is_disabled('[data-a="cerrar-jornada"]')
    exp.locator('summary').filter(has_text='Devolver al técnico').click()
    llenar(exp,'nota','Verifique el segundo aporte')
    accion(exp,'devolver')
    aclaracion=bajar(exp,'bajar-asamblea')[1]
    ir(tec,'inicio')
    abrir(tec,aclaracion)
    accion(tec,'abrir')
    accion(tec,'aclarar')
    accion(tec,'editar')
    llenar(tec,'B.dicho','Segunda intervención verificada')
    accion(tec,'guardar-aporte')
    paso(tec,'consolidar')
    accion(tec,'entregar')
    assert actual(tec)['r']==2
    entrega=bajar(tec,'bajar-asamblea')[1]
    ir(exp,'inicio')
    abrir(exp,entrega)
    assert actual(exp)['aportes'][0]['revisado'] and not actual(exp)['aportes'][1]['revisado']
    conectar(tec,TECNICO)
    ir(tec,'registrar')
    paso(tec,'consolidar')
    accion(tec,'enviar')
    esperar(tec)
    assert actual(tec)['sincronizado'],tec.inner_text('body')[:600]
    conectar(exp,EXPERTO)
    assert not estado(exp)['diferencias']
    solo_red=equipo(EXPERTO)
    conectar(solo_red,EXPERTO)
    assert actual(solo_red)['fase']=='entregada' and len(actual(solo_red)['aportes'])==2
    ir(solo_red,'revisar')
    accion(solo_red,'recibir')
    assert actual(solo_red)['fase']=='revision'
    solo_red.context.close()
    ir(exp,'revisar')
    accion(exp,'recibir')
    accion(exp,'rev-abrir')
    llenar(exp,'R.propuesta','Otra propuesta')
    completar(exp)
    accion(exp,'rev-listo')
    cierre(exp)
    exp.context.set_offline(True)
    accion(exp,'enviar')
    esperar(exp)
    assert len(estado(exp)['cola'])==1
    exp.reload()
    assert actual(exp)['fase']=='cerrada' and len(estado(exp)['cola'])==1
    conectar(exp,EXPERTO)
    assert actual(exp)['fase']=='final' and not estado(exp)['cola'],exp.inner_text('body')[:700]
    a=productos(exp,1)
    accion(exp,'drive')
    print('Entrega por JSON, devolución, servidor, cierre, reintento y F1 OK',flush=True)
    com=equipo(COMISION)
    conectar(com,COMISION)
    ir(com,'panel')
    assert com.locator('.cifra b').last.inner_text()=='2'
    assert len(estado(com)['asambleas'])==1
    assert productos(com,1)['recibo']==a['recibo']
    ir(exp,'registrar')
    paso(exp,'consolidar')
    exp.locator('summary').filter(has_text='Preparar una corrección').click()
    exp.fill('#motivo','Precisión de análisis')
    accion(exp,'corregir-final')
    accion(exp,'rev-abrir')
    llenar(exp,'R.propuesta','Clasificación ajustada')
    completar(exp)
    accion(exp,'rev-listo')
    cierre(exp)
    ir(exp,'panel')
    assert exp.locator('.cifra b').last.inner_text()=='2'
    ir(exp,'registrar')
    paso(exp,'consolidar')
    accion(exp,'enviar')
    esperar(exp)
    final=productos(exp,2)
    assert final['recibo']!=a['recibo'] and final['recibo'] not in estado(exp)['drive']
    ir(com,'panel')
    accion(com,'actualizar')
    esperar(com)
    assert not estado(com)['diferencias']
    assert com.locator('.cifra b').last.inner_text()=='2'
    assert productos(com,2)['recibo']==final['recibo']
    ir(com,'panel')
    matriz=openpyxl.load_workbook(io.BytesIO(bajar(com,'consolidada')[1]))
    assert matriz['Matriz'].max_row==3 and matriz['Control'].max_row==2
    assert matriz['Control'].cell(2,9).value=='F2' and matriz['Control'].cell(2,10).value==final['recibo']
    com.check('.chk-lectura')
    assert 'Aporte uno' in bajar(com,'lectura-doc')[1].decode()
    assert matriz['Matriz'].cell(2,17).value=='Clasificación ajustada'
    ir(com,'inicio')
    otro_registro=json.loads(entrega)
    otro_registro['asamblea']['aportes'][0]['dicho']='Cambio no acordado'
    abrir(com,json.dumps(otro_registro).encode())
    assert estado(com)['diferencias'][0]['aportes'][0]['dicho']=='Cambio no acordado'
    assert actual(com)['recibo']==final['recibo']
    # El mismo cierre debe devolver un recibo único incluso si se pierde la respuesta.
    import urllib.request, urllib.error
    def enviar(dato,rol):
        payload={'accion':'enviar','rol':rol,'dato':dato}
        req=urllib.request.Request(direccion+'/v1',json.dumps(payload).encode(),
             {'Authorization':'Bearer '+claves[rol],'Content-Type':'application/json'})
        try:
            with urllib.request.urlopen(req,timeout=3) as r:
                return json.load(r)['dato']
        except urllib.error.HTTPError as err:
            return err.code
    copia=next(x for x in estado(exp)['historial'] if x['fase']=='cerrada' and x['f']==0)
    copia['sincronizado']=None
    assert enviar(copia,EXPERTO)['recibo']==a['recibo']
    assert enviar(copia,TECNICO)==403
    copia['evento']='otra-version'
    assert enviar(copia,EXPERTO)==409
    copia['aportes'][0]['fuenteIndicador']=''
    assert enviar(copia,EXPERTO)==400
    copia['aportes'][0]['meta']='   '
    assert enviar(copia,EXPERTO)==400
    print('Permisos, reenvío, conflicto y consolidación nacional OK')
    # Superar el umbral de cambio de almacenamiento y volver a abrir sin servidor.
    grande=equipo(TECNICO)
    grande.evaluate("""() => {
        const a=window.__pnd.S();
        a.prueba='A'.repeat(1650000);
    }""")
    llenar(grande,'S.usuario','Prueba de tamaño')
    grande.wait_for_function("document.querySelector('#estado-guardado').textContent.includes('Guardado en')")
    grande.reload()
    grande.wait_for_selector('#sel-nueva')
    assert grande.evaluate("window.__pnd.S().prueba.length")==1650000
    assert not errores,errores
    print('Corrección, panel único, Drive separado por versión y F2 OK')


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        with servicio(pathlib.Path(tmp)/'prueba.db',{k:{'rol':r,'espacios':['CHO']} for r,k in claves.items()},0) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            direccion='http://127.0.0.1:'+str(server.server_port)
            try:
                browser=pw.chromium.launch(channel='chrome')
                probar()
            finally:
                server.shutdown()
