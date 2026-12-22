"""Genera las descargas generales, las webs autónomas y la USB sin datos privados."""
import argparse
import base64
import io
import sys
import zipfile
from pathlib import Path
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from servidor.guia import RAIZ, construir, paquete, personalizar


def generar(destino, origen):
    url = urlsplit(origen)
    if url.scheme != "https" or not url.hostname or origen != "https://" + url.hostname:
        raise ValueError("Indique solo el dominio HTTPS del piloto.")
    usb = destino / "USB"
    usb.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(destino / "Cuaderno-USB.zip", "w", zipfile.ZIP_DEFLATED) as ambos:
        for rol in ("tecnico", "asesor"):
            base = (RAIZ / "dist/Equipos" / (rol.capitalize() + ".html")).read_bytes()
            pagina = personalizar(base, origen)
            nombre, bloque = paquete(rol, pagina)
            (destino / nombre).write_bytes(bloque)
            with zipfile.ZipFile(io.BytesIO(bloque)) as z:
                if z.testzip():
                    raise ValueError("Revise " + nombre)
                z.extractall(usb)
                for f in z.namelist():
                    ambos.writestr(f, z.read(f))
            sitio = destino / "Web" / rol
            sitio.mkdir(parents=True, exist_ok=True)
            (sitio / "index.html").write_bytes(construir(
                rol, origen, archivo=base64.b64encode(bloque).decode("ascii")))
            print(nombre, len(bloque), "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destino", type=Path)
    parser.add_argument("origen")
    args = parser.parse_args()
    generar(args.destino, args.origen)
