"""Cuaderno 0.16.1 · recorrido del asesor sin red, con una asamblea ficticia."""
from pathlib import Path
import json, io, zipfile
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright
import prueba_flujo as p
from servidor.servidor import originales
root=p.R/'pruebas/salida/analisis'
root.mkdir(parents=True,exist_ok=True)
url=(p.R/'dist/Equipos'/'Asesor.html').as_uri()
datos=json.loads((p.R/"src/ensayo-choco.json").read_bytes())['asamblea']
cod=lambda n:'CHO-P1.'+n
c1,c2,c3,c4,c5=[cod(n) for n in ['1-01','1-02','2-01','3-01','F-01']]
ids={v['cod']:v['id'] for v in datos['aportes']}
def iniciar():
 global pg
 pg=b.new_page(offline=True, viewport={'width':1366,'height':768})
 pg.set_default_timeout(7500)
 pg.on("pageerror",lambda e: p.errores.append(str(e)))
 pg.on("dialog",lambda d:d.accept())
 pg.goto(url)
 click('eq-choco')
 click('confirmar-pase')
 p.llenar(pg,'S.usuario','Asesor de ensayo')
 click('recibir')
 pg.wait_for_selector('#ruta-indice')
 pg.add_style_tag(content='#aviso-flotante{visibility:hidden!important}')
def foto(n,sel=None):
 if sel:pg.locator(sel).first.evaluate("e => e.scrollIntoView({block:'center'})")
 else:pg.evaluate('window.scrollTo(0,0)')
 pg.wait_for_timeout(170)
 pg.screenshot(path=root/(n+'.png'),animations='disabled')
def click(op,extra=''):pg.locator('[data-a="'+op+'"]'+extra).first.click()
def marcar(*cs):
 for c in cs:pg.check('[data-marcar="'+ids[c]+'"]')
def eje(n=1):click('ruta-ir','[data-n="'+str(n)+'"]')
def ficha():
 eje(9);click('f-paso','[data-i="2"]')
def paso(n):pg.click('.eje-pasos [data-paso="'+str(n)+'"]')
def propuesta(t,s):
 pg.fill('[data-ej=propuesta]',t)
 optar(s)
def optar(s):
 op=next(t for t in pg.locator('[data-ej=estrategia] option').all_text_contents() if t.startswith(s))
 pg.select_option('[data-ej=estrategia]',label=op)
def ver(c):click('eje-ver','[data-id="'+ids[c]+'"]')
def prioridad(si=1):click('eje-prioridad','[data-si="'+str(si)+'"]')
def f():return pg.evaluate('fichaDe(A())')
def a():return f()['apuestas'][0]
def recargar():
 pg.reload();click('abrir')
def quitar(c):
 btn=pg.locator('[data-a=eje-quitar][data-id="'+ids[c]+'"]')
 if not btn.is_visible():btn.locator('..').locator('summary').first.click()
 btn.click()
t3='Acompañar a los equipos de las asociaciones en la elaboración de presupuestos con sus propios casos de contratación.'
t4='Acordar con la alcaldía un registro de compromisos que indique la tarea, el responsable y la fecha de seguimiento de cada reunión.'
t5='Publicar en la comunidad las obras aprobadas y su avance de ejecución mediante canales accesibles.'
integrada='Acordar con cada consejo comunitario una revisión previa a la actualización catastral. Informar qué trámite falta en su expediente de titulación colectiva, entregarle el mapa discutido y habilitar la solicitud de ajustes.'
def grupo1():
 paso(2);marcar(c1,c2);click('eje-crear')
def resto(unir=False):
 for cs,t,s in [([c3],t3,'1.2.1'),([c4,c5] if unir else [c4],t4,'1.4.1')]+([] if unir else [([c5],t5,'1.3.1')]):
  marcar(*cs);click('eje-crear');propuesta(t,s)

def abrirDetalle(c):
 btn=pg.locator('[data-a=eje-quitar][data-id="'+ids[c]+'"]')
 if not btn.is_visible():btn.locator('..').locator('summary').first.click()
def analisis(k,v):
 text=pg.locator('[data-ej="'+k+'"]')
 if not text.is_visible():text.locator('xpath=ancestor::details').locator('summary').first.click()
 text.fill(v)
def comprobarWord():
 _,data=p.bajar(pg,'f-word')
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  txt=' '.join(ET.fromstring(z.read('word/document.xml')).itertext())
  assert not z.testzip()
  for t in [c1,c2,c3,c4,c5,integrada,'Cuatro expedientes',a()['titulo'],'Borrador parcial','cuatro copias previstas','carteleras','sesiones mensuales']:
   assert t in txt,t
  assert 'Por concertar / Por concertar' not in txt
  assert 'Por confirmar / Por confirmar' not in txt
  assert 'En plenaria pedimos' not in a()['solicitud']
 (root/'Ficha Eje 1.docx').write_bytes(data)
def piloto():
 iniciar()
 foto('01-Leer')
 paso(2);marcar(c2,c1)
 pg.select_option('#eje-principal',value=ids[c1]);foto('02-Seleccion')
 click('eje-crear');optar('1.3.1')
 assert 'Borrador' in pg.inner_text('#eje-estado')
 assert not any(v['revisado'] for v in p.actual(pg)['aportes'])
 assert pg.locator('#eje-siguiente').is_disabled()
 assert 'Cuatro expedientes' in pg.locator('#eje-previa').text_content()
 propuesta(integrada,'1.3.1')
 analisis('necesidad','En La Palma, Quibdó, los consejos desconocen los trámites pendientes de titulación colectiva.')
 analisis('evidenciaAnalisis','Cuatro expedientes sin fecha de respuesta (CHO-P1.1-01) y cuatro copias previstas del mapa (CHO-P1.1-02).')
 analisis('razonPrioridad','La comunidad pide revisar los trámites y poder solicitar ajustes al mapa antes de la actualización catastral.')
 foto('03-Analisis','[data-ej=propuesta]')
 pg.locator('#eje-previa summary').click()
 foto('04-Previa','#eje-previa')
 prioridad()
 assert a()['origen']==ids[c1] and a()['solicitud']==integrada
 assert 'Cuatro expedientes' in a()['hallazgo']
 assert a()['n']==1
 resto()
 paso(3)
 lectura=pg.input_value('[data-lectura=texto]')
 assert '4 propuestas' in lectura and len(lectura)<=1000 and integrada in lectura
 assert all(c in lectura for c in (c1,c3,c4,c5))
 foto('05-Lectura')
 click('eje-listo')
 assert pg.evaluate('listoEje(A(),1)')
 ficha()
 comprobarWord()
 pg.fill('[data-ft=solicitud]',integrada+' Revisar el canal de atención.')
 eje();paso(2);ver(c1)
 quitar(c2)
 assert c2 in pg.inner_text('.fuente-alerta') and ids[c2] not in a()['ids']
 assert not pg.evaluate('listoEje(A(),1)')
 assert any('cambio de fuentes' in e for e in pg.evaluate('revisarFT(A(),fichaDe(A()))'))
 recargar()
 assert a()['revisarFuentes']
 foto('06-Fuentes','.fuente-alerta')
 click('eje-deshacer')
 assert not a().get('revisarFuentes') and len(a()['ids'])==2
 quitar(c1);click('eje-deshacer')
 assert a()['origen']==ids[c1] and a()['n']==1 and len(a()['ids'])==2
 assert a()['solicitud'].endswith('atención.')
 abrirDetalle(c2);click('eje-principal')
 assert a()['origen']==ids[c2] and len(a()['ids'])==2 and a()['n']==1
 assert pg.input_value('[data-ej=propuesta]')==integrada
 assert a()['revisarFuentes']
 paso(3)
 assert 'Principal actualizado' in pg.inner_text('.cambio-fuentes')
 click('eje-listo')
 assert pg.evaluate('listoEje(A(),1)') and not a().get('revisarFuentes')
 assert originales(p.actual(pg))==originales(datos) and not p.estado(pg)['cola']
 pg.close()
 iniciar();grupo1();propuesta(integrada,'1.3.1');prioridad();resto(True);paso(3)
 alternativa=pg.input_value('[data-lectura=texto]')
 assert '3 propuestas' in alternativa and alternativa!=lectura
 pg.close()
 assert not p.errores,p.errores
 print('OK · Borrador, cuatro preguntas, vista previa, lectura, Word, cambios de fuentes, restauración y cambio de principal sin red')
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome')
  try:piloto()
  finally:b.close()
