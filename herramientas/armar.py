"""Genera las tres aplicaciones locales. --pruebas añade la variante de regresión."""
import sys
import json
import base64
import pathlib
R = pathlib.Path(__file__).resolve().parents[1]
css = (R / 'src/app.css').read_text(encoding='utf8')
js = (R / 'src/app.js').read_text(encoding='utf8')
flujo = (R / 'src/flujo.js').read_text(encoding='utf8')
flujo += '\n' + (R / 'src/ficha.js').read_text(encoding='utf8')
css += '\n' + (R / 'src/ficha.css').read_text(encoding='utf8')
flujo += '\n' + (R / 'src/cuaderno.js').read_text(encoding='utf8')
css += '\n' + (R / 'src/cuaderno.css').read_text(encoding='utf8')
flujo += '\n' + (R / 'src/asesor.js').read_text(encoding='utf8')
css += '\n' + (R / 'src/asesor.css').read_text(encoding='utf8')
flujo += '\n' + (R / 'src/calidad.js').read_text(encoding='utf8')
css += '\n' + (R / 'src/calidad.css').read_text(encoding='utf8')
flujo += '\n' + (R / 'src/guiada.js').read_text(encoding='utf8')
css += '\n' + (R / 'src/guiada.css').read_text(encoding='utf8')
# Las viñetas se distribuyen dentro del HTML para abrirlo sin red en ambos equipos.
flujo += '\n' + (R / 'src/vinculos.js').read_text(encoding='utf8')
flujo += '\n' + (R / 'src/equipos.js').read_text(encoding='utf8')
css += '\n' + (R / 'src/equipos.css').read_text(encoding='utf8')
for ext in ('js','css'):
    texto = (R / ('src/consulta.' + ext)).read_text(encoding='utf8')
    if ext == 'js':
        flujo += '\n' + texto
    else:
        css += '\n' + texto
for modulo in ('ruta','analisis','integridad','momentos','temas','eje','cierre','documentos'):
    flujo += '\n' + (R / ('src/' + modulo + '.js')).read_text(encoding='utf8')
css += '\n' + (R / 'src/ruta.css').read_text(encoding='utf8')
for archivo in sorted((R / 'src/vinetas').glob('*.jpg')):
    etiqueta = 'vineta-' + archivo.stem + '.jpg'
    assert etiqueta in css
    css = css.replace(etiqueta, 'data:image/jpeg;base64,' + base64.b64encode(archivo.read_bytes()).decode('ascii'))
assert 'url(vineta-' not in css
assert js.count('/* INCLUIR_FLUJO */') == 1
js = js.replace('/* INCLUIR_FLUJO */', flujo)
datos = (R / 'src/data.json').read_text(encoding='utf8').replace('</', '<\\/')
assert '</script' not in js.lower(), 'app.js no puede contener el cierre de script'
html = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITULO__</title>
<style>
{css}
</style>
</head>
<body data-tema="a" data-equipo="__EQUIPO__">
<div id="app"></div>
<dialog id="dlg"></dialog>
<div id="impresion"></div>
<noscript>Esta aplicación necesita un navegador con JavaScript activo (Chrome o Edge).</noscript>
__EJEMPLO__\n<script type="application/json" id="datos">{datos}</script>
<script>
{js}
</script>
</body>
</html>
'''
destino = R / 'dist' / 'Equipos'
destino.mkdir(exist_ok=True,parents=True)
ensayo = (R/'src/ensayo-choco.json').read_text(encoding='utf8')
a = json.loads(ensayo)['asamblea']
assert a['ensayo'] and a['codigo']=='CHO' and a['fase']=='entregada' and len(a['aportes'])==52
ejemplo = '<script type="application/json" id="ensayo-choco">'+ensayo.replace('</','<\\/')+'</script>'
perfiles = {'Tecnico':'Técnico','Asesor':'Asesor','Comision':'Comisión Segunda'}
if '--pruebas' in sys.argv:
    perfiles['']='Pruebas de compatibilidad'
for equipo,nombre in perfiles.items():
    salida = destino / (equipo+'.html') if equipo else R/'pruebas'/'salida'/'Compatibilidad.html'
    salida.parent.mkdir(parents=True,exist_ok=True)
    pagina = html.replace('__EQUIPO__',equipo).replace('__TITULO__',nombre+' · Cuaderno PND 2026–2030')
    pagina = pagina.replace('__EJEMPLO__',ejemplo if equipo=='Asesor' else '')
    if equipo == 'Comision':
        panel_js = '\n'.join((R / 'src' / f'{m}.js').read_text(encoding='utf8') for m in ('comision', 'nacional'))
        panel_css = '\n'.join((R / 'src' / f'{m}.css').read_text(encoding='utf8') for m in ('comision', 'nacional'))
        assert '</script' not in panel_js.lower()
        pagina = pagina.replace('</style>', panel_css + '\n</style>', 1)
        pagina = pagina.replace('cargar().then(', panel_js + '\ncargar().then(', 1)
    salida.write_text(pagina,encoding='utf8')
    print('Listo:',salida.name,len(pagina.encode('utf8')))

# Portada portátil con enlaces relativos a las tres aplicaciones de la misma carpeta.
indice = (R / "servidor/inicio.html").read_text("utf8")
imagen = base64.b64encode((R / "src/vinetas/ribera.jpg").read_bytes()).decode("ascii")
indice = indice.replace("/ribera.jpg", "data:image/jpeg;base64," + imagen)
for perfil in ("Tecnico","Asesor","Comision"):
    for prefijo in ("/", "/descargar/"):
        indice = indice.replace('href="'+prefijo+perfil.lower()+'"', 'href="'+perfil+'.html"')
indice = indice.replace("Descargar ", "Guardar copia de ").replace("la dirección de este sitio", "la dirección HTTPS del servidor que le entregó la coordinación")
indice = indice.replace("Piloto de sincronización · 1.1.0", "Aplicaciones locales · 1.1.0")
(destino/"Inicio.html").write_text(indice, encoding="utf8")
