"""Prueba local de los tres Word. Admite como argumento una copia del ensayo del eje 4."""
import io, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright
import prueba_flujo as p

url=(p.R/'dist/Equipos/Asesor.html').as_uri()
out=p.R/'pruebas/salida/momentos'
out.mkdir(parents=True,exist_ok=True)

def abrir():
    global pg
    pg=b.new_page(offline=True,viewport={'width':1366,'height':850})
    pg.set_default_timeout(7500)
    pg.on('dialog',lambda d:d.accept())
    pg.on('pageerror',lambda e:p.errores.append(str(e)))
    pg.goto(url)
    pg.add_style_tag(content='#aviso-flotante{visibility:hidden!important}')

def click(op,s=''):
    pg.locator('[data-a="'+op+'"]'+s).first.click()

def exportar(nombre):
    archivo,datos=p.bajar(pg,'f-word' if nombre=='Completa' else 'f-momento')
    assert nombre=='Completa' or nombre in archivo
    with zipfile.ZipFile(io.BytesIO(datos)) as z:
        assert z.testzip() is None
        xml=ET.fromstring(z.read('word/document.xml'))
        w='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
        for parte in (xml,ET.fromstring(z.read('word/header1.xml')),ET.fromstring(z.read('word/footer1.xml'))):
            assert {n.get(w+'ascii') for n in parte.iter(w+'rFonts')}=={'Cambria'}
            assert all(n.get(w+'fill')=='F1F3F3' for n in parte.iter(w+'shd'))
        destinos=[n.get(w+'name') for n in xml.iter(w+'bookmarkStart')]
        assert len(destinos)==len(set(destinos))
        assert all(n.get(w+'anchor') in destinos for n in xml.iter(w+'hyperlink'))
        t=' '.join(xml.itertext())
    (out/(nombre+'.docx')).write_bytes(datos)
    return t

def marcar(k,n=0):
    el=pg.locator('[data-ft="'+k+'"]').nth(n)
    if not el.is_visible():
        el.locator('xpath=ancestor::details[1]').locator('summary').first.click()
    el.check()

def escribir(k,v):
    pg.fill('[data-ft="'+k+'"]',v)

def antes():
    assert pg.locator('[data-ft=financia]').count()==9
    assert pg.locator('[data-ft=instrumentos]').count()==11
    marcar('instrumentos',9)
    marcar('instrumentos',0)
    assert pg.locator('[data-ft=instrumentos]:checked').count()==1
    for k,v in dict(representados='Las Orillas, Quibdó · ejercicio ficticio',
        contexto='La movilidad por río condiciona el acceso a los servicios de salud y a los espacios de participación.',
        activos='Las redes de parteras y los equipos comunitarios de agua sostienen servicios en el territorio.',
        oferta='Se propone contrastar la cobertura de los puestos de salud con la autoridad territorial.',
        aportesInstrumentos='Plan de etnodesarrollo de Las Orillas (simulado). Propone fortalecer la partería y la gestión comunitaria del agua.',
        instrumentosFuente='Plan ficticio de Las Orillas, diciembre de 2026.').items():
        escribir(k,v)
        if k in ['contexto','activos','oferta']:
            escribir(k+'Fuente','Conversación preparatoria simulada, diciembre de 2026.')
    pg.select_option('[data-ft=pendientes]',label='Sin información suficiente')
    t=exportar('Antes')
    assert 'Plan ficticio' in t and 'Sin información suficiente' in t and 'Lectura por eje' not in t and 'CHO-P4' not in t

def preparar():
    if len(sys.argv)>1:
        p.abrir(pg,Path(sys.argv[1]).read_bytes(),True)
        click('abrir')
        click('ruta-ir','[data-n="4"]')
        click('ruta-paso','[data-paso="2"]')
        return
    click('eq-choco')
    click('confirmar-pase')
    p.llenar(pg,'S.usuario','Asesor de ensayo')
    click('recibir')
    click('ruta-ir','[data-n="4"]')
    click('ruta-paso','[data-paso="2"]')
    ids=pg.evaluate('Object.fromEntries(vocesEje(A(),4).map(x=>[x.cod,x.id]))')
    for i in [*range(1,15),'F']:
        cod=f'CHO-P4.{i}-01'
        for c in ([cod,'CHO-P4.2-02'] if i==2 else [cod]):
            pg.check('[data-marcar="'+ids[c]+'"]')
        click('eje-crear')
        pg.fill('[data-ej=propuesta]','Propuesta de verificación '+cod)
        pg.select_option('[data-ej=estrategia]',index=1)
        if i in (2,12,'F'):
            click('eje-prioridad','[data-si="1"]')

def probar():
    abrir()
    pg.get_by_role('button',name='Preparar ficha técnica').click()
    pg.select_option('#ft-territorio',value='territorio-CHO')
    antes()
    assert pg.evaluate('!A()')
    p.ir(pg,'inicio')
    copia_antes=p.bajar(pg,'copia')[1]
    pg.close()
    abrir()
    p.abrir(pg,copia_antes,True)
    pg.get_by_role('button',name='Preparar ficha técnica').click()
    assert pg.input_value('#ft-territorio')=='territorio-CHO'
    assert 'Plan ficticio' in exportar('Antes')
    pg.close()
    print('Antes sin entrega del técnico OK')
    abrir()
    preparar()
    pg.fill('[data-filtro-eje=texto]','cho-p4.2-02')
    assert pg.locator('.lista-temas button:visible').count()==1
    pg.click('.lista-temas button:visible')
    assert 'CHO-P4.2-01' in pg.inner_text('.eje-form')
    click('limpiar-temas')
    pg.select_option('[data-filtro-eje=estado]',label='Prioridades')
    assert pg.locator('.lista-temas button:visible').count()==3
    pg.locator('.directorio').scroll_into_view_if_needed()
    pg.screenshot(path=out/'grupos.png')
    click('ruta-paso','[data-paso="3"]')
    click('eje-generar')
    lectura=pg.input_value('[data-lectura=texto]')
    print(lectura)
    assert '15 propuestas' in lectura and '…' not in lectura and len(lectura)<=1000
    for texto in (lectura,lectura.replace('Disensos y condiciones','Matices'), 'Síntesis ajustada… sin encabezados.'):
        pg.fill('[data-lectura=texto]',texto)
        click('eje-listo')
        click('ruta-ir','[data-n="9"]')
        validar(exportar('Completa'))
        click('ruta-ir','[data-n="4"]')
        click('ruta-paso','[data-paso="3"]')
    pg.fill('[data-lectura=texto]',lectura)
    click('eje-listo')
    click('ruta-ir','[data-n="9"]')
    antes()
    click('f-paso','[data-i="1"]')
    click('f-panel','[data-vista="transversal"]')
    assert pg.locator('[data-ft=derechos]').count()==15
    for n in [6,9]:marcar('derechos',n)
    escribir('brechas','Las dificultades de transporte y mantenimiento afectan la atención de salud y el acceso al agua segura.')
    escribir('voces','Falta contrastar las condiciones de acceso con personas mayores de las comunidades ribereñas.')
    escribir('recuperar','Realizar una ronda accesible antes del encuentro y validar sus conclusiones con las vocerías.')
    pg.locator('[data-ft=brechas]').scroll_into_view_if_needed()
    pg.screenshot(path=out/'derechos.png')
    t=exportar('Durante')
    validar(t)
    assert 'Derecho a la salud' in t and 'Derecho a la vivienda' in t and 'ronda accesible' in t and 'Plan ficticio' not in t
    click('f-paso','[data-i="2"]')
    assert not pg.locator('[data-ft=linea]').count()
    pg.locator('summary').filter(has_text='Ubicación y mecanismo').first.click()
    pg.select_option('[data-catalogo=eje]',value='4')
    pg.select_option('[data-catalogo=tema]',label='4.6 Desarrollo integral de los pueblos y comunidades étnicas')
    pg.select_option('[data-catalogo=estrategia]',index=1)
    estrategia=pg.input_value('[data-catalogo=estrategia]')
    pg.locator('summary').filter(has_text='Responsables, financiación').first.click()
    marcar('comisiones',2)
    escribir('garantia','Publicar los acuerdos y contrastar los pagos con las parteras cada semestre.')
    for i,garantia in enumerate([
        'Acordar el presupuesto de mantenimiento y publicar los resultados de las verificaciones del agua con los equipos comunitarios.',
        'Incluir la accesibilidad en los contratos de transporte y verificar los recorridos con las personas usuarias.'
    ],1):
        click('f-apuesta',f'[data-i="{i}"]')
        pg.locator('summary').filter(has_text='Responsables, financiación').first.click()
        marcar('comisiones',1)
        escribir('garantia',garantia)
    t=exportar('Despues')
    assert 'cada semestre' in t and 'Protección social, salud' in t and estrategia in t
    assert 'Plan ficticio' not in t and 'Línea base' not in t and 'Códigos de origen' not in t
    validar(exportar('Completa'))
    assert pg.evaluate("""() => {
      const a=A(),f=structuredClone(fichaDe(a));
      f.ejes[3].ids.pop();
      try{generarFichaVerificada(a,f);return false}catch(e){return e.message.includes('Faltan fuentes')}
    }""")
    p.ir(pg,'inicio')
    copia=p.bajar(pg,'copia')[1]
    (out/'Ensayo.json').write_bytes(copia)
    pg.close()
    abrir()
    p.abrir(pg,copia,True)
    click('abrir')
    click('ruta-ir','[data-n="9"]')
    t=exportar('Completa')
    validar(t)
    assert all(v in t for v in ['cada semestre','Plan ficticio','ronda accesible',estrategia])
    assert not p.errores,p.errores
    print('Tres momentos, 16 voces, 15 propuestas, 16 posiciones, filtros, control y recuperación OK')

def validar(t):
    xs=pg.evaluate('vocesEje(A(),4)')
    ps=[x['propuesta'] for x in xs if not x.get('principalId')]
    assert len(ps)==15 and len(xs)==16
    assert all(x['cod'] in t and x['distintas'] in t for x in xs) and all(s in t for s in ps)

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    try:probar()
    finally:b.close()
