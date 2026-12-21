"""Guía portátil del piloto. Solo incorpora los textos, los PDF y las viñetas públicas."""
import base64
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def codificar(archivo):
    return base64.b64encode(archivo.read_bytes()).decode("ascii")


def construir(inicial="tecnico"):
    carpeta = RAIZ / "guia"
    datos = json.loads((carpeta / "pasos.json").read_text("utf8"))
    if inicial not in datos:
        raise ValueError("Perfil desconocido")
    for rol, guia in datos.items():
        guia["pdf"] = codificar(carpeta / f"Guia-{rol.capitalize()}.pdf")
        guia["imagen"] = codificar(RAIZ / "src/vinetas" / (guia["foto"] + ".jpg"))
    plantilla = (carpeta / "index.html").read_text("utf8")
    contenido = json.dumps(datos, ensure_ascii=False).replace("<", r"\u003c")
    return plantilla.replace("{{inicial}}", inicial).replace("{{datos}}", contenido).encode()
