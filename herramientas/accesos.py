"""Genera un juego privado de claves para tres personas del piloto. No imprime secretos."""
import argparse
import json
import os
import secrets
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ))
from servidor.servidor import TECNICO, EXPERTO, COMISION, ESPACIOS


def generar(directorio, espacios):
    directorio = directorio.resolve()
    if directorio.is_relative_to(RAIZ):
        raise ValueError("Elija una carpeta privada fuera del proyecto.")
    if not espacios or not set(espacios).issubset(ESPACIOS):
        raise ValueError("Revise los códigos de territorio.")
    directorio.mkdir(mode=0o700, parents=True, exist_ok=False)
    perfiles = {}
    for rol, archivo in [(TECNICO, 'tecnico'), (EXPERTO, 'asesor'), (COMISION, 'comision')]:
        clave = secrets.token_hex(32)
        perfiles[clave] = {"rol": rol, "espacios": espacios}
        (directorio / (archivo+".txt")).write_text(clave, encoding="ascii")
    (directorio / "PND_ACCESOS.txt").write_text(json.dumps(perfiles, separators=(",",":")), encoding="ascii")
    for ruta in directorio.iterdir():
        os.chmod(ruta, 0o600)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directorio", type=Path)
    parser.add_argument("--espacios", nargs="+", default=["CHO"])
    args = parser.parse_args()
    generar(args.directorio, args.espacios)
    print("Claves creadas. Reserve PND_ACCESOS.txt para la configuración privada de Render.")
