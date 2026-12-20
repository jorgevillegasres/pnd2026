"""Crea una copia consistente de SQLite o verifica una restauración independiente."""
import argparse
import os
import sqlite3
from contextlib import closing
from pathlib import Path


def copiar(origen, destino):
    if not origen.is_file():
        raise FileNotFoundError("La base de origen no existe.")
    # Reservar exclusivamente. Nunca sustituir la base activa ni un respaldo.
    os.close(os.open(destino, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600))
    try:
        with closing(sqlite3.connect(origen.resolve().as_uri()+"?mode=ro", uri=True)) as actual:
            with closing(sqlite3.connect(destino)) as copia:
                actual.backup(copia)
                if copia.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
                    raise ValueError("La copia no pasó el control de integridad.")
                copia.execute("SELECT espacio, respuesta FROM entregas LIMIT 1")
                copia.execute("SELECT espacio, respuesta FROM fichas LIMIT 1")
    except BaseException:
        destino.unlink(missing_ok=True)
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origen", type=Path)
    parser.add_argument("destino", type=Path)
    args = parser.parse_args()
    copiar(args.origen, args.destino)
    print("Copia verificada. Guárdela también en una ubicación privada independiente.")
