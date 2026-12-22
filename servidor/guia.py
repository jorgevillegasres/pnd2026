"""Guía portátil del piloto. Solo incorpora los textos, los PDF y las viñetas públicas."""
import base64
import io
import json
import uuid
import zipfile
from html import escape
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def codificar(archivo):
    return base64.b64encode(archivo.read_bytes()).decode("ascii")


def construir(inicial="tecnico", equipos=(), origen="", *, carpeta_usb=False, archivos=None):
    """Página web, portada de una carpeta extraída o landing portátil de un perfil."""
    carpeta = RAIZ / "guia"
    datos = json.loads((carpeta / "pasos.json").read_text("utf8"))
    if inicial not in datos:
        raise ValueError("Perfil desconocido")
    if carpeta_usb or archivos:
        datos = {inicial: datos[inicial]}
    for rol, guia in datos.items():
        if not carpeta_usb:
            guia["pdf"] = codificar(carpeta / f"Guia-{rol.capitalize()}.pdf")
        guia["imagen"] = codificar(RAIZ / "src/vinetas" / (guia["foto"] + ".jpg"))
    plantilla = (carpeta / "index.html").read_text("utf8")
    contenido = json.dumps(datos, ensure_ascii=False).replace("<", r"\u003c")
    descargas = json.dumps({"equipos": sorted(equipos), "origen": origen,
                            "local": carpeta_usb, "archivos": archivos or {}}, ensure_ascii=False)
    return (plantilla.replace("{{inicial}}", inicial)
            .replace("{{descargas}}", descargas.replace("<", r"\u003c"))
            .replace("{{datos}}", contenido).encode())


# Identificadores públicos del ejercicio ficticio ya distribuido en las USB.
# Una segunda descarga debe representar la misma jornada en el mismo equipo.
JORNADAS = {
    "01": "1a2e34c2-67c3-4d4f-b538-4da259000617",
    "02": "2a0ca8f1-cb8d-4776-96e4-67b6674754c9",
    "03": "0dc2c222-af14-4705-b30a-33ca6199c136",
    "04": "4136414b-92e8-423b-8269-a8c4e89b6947",
    "05": "0383d272-78fe-41b3-a96f-7a27c46f2d9d"
}


def registro_inicial(numero):
    """Partir del ejemplo público, sin consultar las bases locales ni las del servidor."""
    a = json.loads((RAIZ / "src/ensayo-choco.json").read_bytes())["asamblea"]
    if not a["ensayo"] or a["codigo"] != "CHO" or len(a["aportes"]) != 52:
        raise ValueError("Revise el ejercicio ficticio del Chocó.")
    identidad = JORNADAS.get(numero) or str(uuid.uuid5(uuid.NAMESPACE_URL, "cuaderno-piloto-cho-" + numero))
    a.update(id=identidad, pareja=numero, ensayo=False, fase="registro", estado="borrador",
             r=0, evento="", origenR="", espacio="Chocó")
    a["datos"].update(orgs="", lugar="Casa del Río · PILOTO FICTICIO 1.0.0 · Equipo " + numero)
    a["conclusiones"] = a["conclusiones"].replace("siete complementos de plenaria", "siete aportes de plenaria")
    a["conclusiones"] += (" El reconocimiento del trabajo de las parteras y los gastos de transporte "
                          "fluvial se verificarán por separado.")
    return json.dumps({"tipo": "asamblea", "v": 2, "asamblea": a}, ensure_ascii=False).encode()


def personalizar(html, origen, prefijo, equipo):
    if prefijo:
        practica = escape(prefijo.removeprefix("/piloto-"))
        html = html.replace(b"<head>", f'<head><meta name="cuaderno-practica" content="{practica}">'.encode(), 1)
    if equipo:
        meta = f'<meta name="cuaderno-servidor" content="{escape(origen + prefijo)}">'
        html = html.replace(b"<head>", b"<head>" + meta.encode(), 1)
    return html


def paquete(numero, rol, html):
    """Un único perfil portátil, su guía y, solo para el técnico, el registro de partida."""
    if rol not in ("tecnico", "asesor") or len(numero) != 2 or not numero.isdigit():
        raise ValueError("Práctica no disponible.")
    nombre = f"{rol.capitalize()}-Equipo-{numero}"
    pdf = f"Guia-{rol.capitalize()}.pdf"
    salida = io.BytesIO()
    with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED, compresslevel=2) as z:
        raiz = nombre + "/"
        z.writestr(raiz + "Inicio.html", construir(rol, [numero], carpeta_usb=True))
        z.writestr(raiz + nombre + ".html", html)
        z.writestr(raiz + pdf, (RAIZ / "guia" / pdf).read_bytes())
        if rol == "tecnico":
            z.writestr(raiz + f"Equipo-{numero}_Choco_Inicial.json", registro_inicial(numero))
    return nombre + ".zip", salida.getvalue()
