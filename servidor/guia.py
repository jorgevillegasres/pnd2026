"""Material público de Cuaderno. Las entregas, credenciales y copias nunca se empaquetan."""
import base64
import io
import json
import zipfile
from html import escape
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def codificar(archivo):
    return base64.b64encode(archivo.read_bytes()).decode("ascii")


def construir(inicial="tecnico", origen="", *, carpeta_usb=False, archivo=None):
    carpeta = RAIZ / "guia"
    datos = json.loads((carpeta / "pasos.json").read_text("utf8"))
    if inicial not in datos:
        raise ValueError("Perfil desconocido")
    if carpeta_usb or archivo:
        datos = {inicial: datos[inicial]}
    for rol, guia in datos.items():
        if not carpeta_usb:
            guia["pdf"] = codificar(carpeta / f"Guia-{rol.capitalize()}.pdf")
        guia["imagen"] = codificar(RAIZ / "src/vinetas" / (guia["foto"] + ".jpg"))
    plantilla = (carpeta / "index.html").read_text("utf8")
    contenido = json.dumps(datos, ensure_ascii=False).replace("<", r"\u003c")
    descargas = json.dumps({"origen": origen, "local": carpeta_usb, "archivo": archivo})
    return (plantilla.replace("{{inicial}}", inicial)
            .replace("{{descargas}}", descargas.replace("<", r"\u003c"))
            .replace("{{datos}}", contenido).encode())


def personalizar(html, origen, prefijo=""):
    if prefijo:
        practica = escape(prefijo.removeprefix("/piloto-"))
        html = html.replace(b"<head>", f'<head><meta name="cuaderno-practica" content="{practica}">'.encode(), 1)
    meta = f'<meta name="cuaderno-servidor" content="{escape(origen + prefijo)}">'
    return html.replace(b"<head>", b"<head>" + meta.encode(), 1)


def paquete(rol, html):
    if rol not in ("tecnico", "asesor"):
        raise ValueError("Perfil desconocido")
    perfil = rol.capitalize()
    raiz = "Cuaderno-" + perfil
    pdf = "Guia-" + perfil + ".pdf"
    salida = io.BytesIO()
    with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED, compresslevel=3) as z:
        z.writestr(raiz + "/Inicio.html", construir(rol, carpeta_usb=True))
        z.writestr(raiz + "/" + perfil + ".html", html)
        z.writestr(raiz + "/" + pdf, (RAIZ / "guia" / pdf).read_bytes())
    return raiz + ".zip", salida.getvalue()
