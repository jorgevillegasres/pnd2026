"""Genera dos páginas autónomas y las carpetas del piloto a partir del ejemplo público."""
import argparse
import base64
import io
import sys
import zipfile
from pathlib import Path
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from servidor.guia import JORNADAS, RAIZ, construir, paquete, personalizar


def generar(destino, origen):
    url = urlsplit(origen)
    if url.scheme != "https" or not url.hostname or origen != "https://" + url.hostname:
        raise ValueError("Indique solo el dominio HTTPS del piloto.")
    destino.mkdir(parents=True, exist_ok=True)
    for rol in ("tecnico", "asesor"):
        base = (RAIZ / "dist/Equipos" / (rol.capitalize() + ".html")).read_bytes()
        archivos = {}
        for n in JORNADAS:
            pagina = personalizar(base, origen, "/piloto-equipo-" + n, True)
            nombre, bloque = paquete(n, rol, pagina)
            archivos[n] = base64.b64encode(bloque).decode("ascii")
            with zipfile.ZipFile(io.BytesIO(bloque)) as z:
                if z.testzip():
                    raise ValueError("Revise " + nombre)
                z.extractall(destino / "Carpetas USB" / ("Equipo-" + n))
        ruta = destino / ("Cuaderno - " + rol.capitalize() + ".html")
        ruta.write_bytes(construir(rol, JORNADAS, archivos=archivos))
        print(ruta.name, len(archivos), "equipos")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destino", type=Path)
    parser.add_argument("origen")
    args = parser.parse_args()
    generar(args.destino, args.origen)
