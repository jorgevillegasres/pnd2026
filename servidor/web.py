"""Entrada WSGI para el piloto. Los HTML autónomos usan la misma API que la web."""
import base64
import hashlib
import json
import os
import re
import sqlite3
from contextlib import closing
from http import HTTPStatus
from pathlib import Path
from urllib.parse import urlsplit

from .servidor import BASE, Rechazo, exigir, inicializar, procesar, serie

EQUIPOS = ("Tecnico", "Asesor", "Comision")
SEGURIDAD = [
    ("X-Content-Type-Options", "nosniff"),
    ("Referrer-Policy", "no-referrer"),
    ("X-Frame-Options", "DENY"),
    ("Cache-Control", "no-store"),
    ("X-Robots-Tag", "noindex, nofollow"),
]


def politica(pagina):
    # El navegador normaliza los saltos antes de comprobar el script integrado.
    scripts = re.findall(rb"<script>(.*?)</script>", pagina.replace(b"\r\n", b"\n"), re.S)
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(s).digest()).decode() + "'"
              for s in scripts]
    return ("default-src 'none'; base-uri 'none'; frame-ancestors 'none'; "
            "form-action 'none'; connect-src 'self'; img-src 'self' data: blob:; "
            "style-src 'unsafe-inline'; script-src " + (" ".join(hashes) or "'none'"))


def comprobar_base(ruta):
    if not ruta.is_file():
        raise sqlite3.OperationalError("Base no disponible")
    with closing(sqlite3.connect(ruta.as_uri() + "?mode=ro", uri=True, timeout=1)) as db:
        db.execute("SELECT n FROM entregas LIMIT 1")
        db.execute("SELECT numero FROM fichas LIMIT 1")


# Solo las rutas declaradas abren bases de práctica. Se conserva el histórico.
PILOTOS = ("/piloto-0161", "/piloto-100")


def aplicacion(directorio, perfiles, origen):
    principal = crear_app(directorio, perfiles, origen)
    practicas = {ruta: crear_app(directorio, perfiles, origen, ruta) for ruta in PILOTOS}

    def servir(env, inicio):
        camino = env["PATH_INFO"]
        for ruta, practica in practicas.items():
            if camino == ruta or camino.startswith(ruta + "/"):
                return practica(dict(env, PATH_INFO=camino[len(ruta):] or "/"), inicio)
        return principal(env, inicio)

    return servir


def crear_app(directorio, perfiles, origen, prefijo=""):
    partes = urlsplit(origen)
    if (not partes.hostname or partes.username or partes.password or partes.path or
            partes.query or partes.fragment or
            not (partes.scheme == "https" or
                 (partes.scheme == "http" and partes.hostname in ("127.0.0.1", "localhost")))):
        raise ValueError("Revise la dirección pública del servicio.")
    if not directorio.is_dir():
        raise RuntimeError("Falta el directorio del disco persistente.")
    if prefijo and prefijo not in PILOTOS:
        raise ValueError("Ruta de ensayo desconocida.")
    practica = prefijo.removeprefix("/piloto-")
    ruta = directorio.resolve() / (f"piloto-{practica}.sqlite3" if prefijo else "cuaderno.sqlite3")
    inicializar(ruta, perfiles)
    comprobar_base(ruta)
    paginas = {"/": (BASE / "servidor/inicio.html").read_bytes()}
    if prefijo:
        paginas["/"] = (paginas["/"].replace(b'href="/', b'href="' + prefijo.encode() + b'/')
                        .replace(b'Piloto de', b'Choc&oacute; &middot; Base separada &middot; Piloto de')
                        .replace("la dirección de este sitio".encode(), ("la dirección de este sitio con " + prefijo).encode()))
    descargas = {}
    for nombre in EQUIPOS:
        contenido = (BASE / "dist/Equipos" / (nombre + ".html")).read_bytes()
        if prefijo:
            contenido = contenido.replace(b"<head>", f'<head><meta name="cuaderno-practica" content="{practica}">'.encode(), 1)
        paginas["/" + nombre.lower()] = contenido.replace(
            b"<head>", b'<head><meta name="cuaderno-web" content="piloto">', 1)
        descargas["/descargar/" + nombre.lower()] = (nombre + (f"-Piloto-{practica}" if prefijo else ""), contenido)
    politicas = {k: politica(p) for k, p in paginas.items()}
    imagen = (BASE / "src/vinetas/ribera.jpg").read_bytes()

    def atender(env, inicio):
        camino, metodo = env["PATH_INFO"], env["REQUEST_METHOD"]
        cab = SEGURIDAD.copy()

        def devolver(estado, contenido, tipo="application/json; charset=utf-8"):
            if not isinstance(contenido, bytes):
                contenido = serie(contenido).encode()
            cab.extend([("Content-Type", tipo), ("Content-Length", str(len(contenido)))])
            inicio(f"{estado} {HTTPStatus(estado).phrase}", cab)
            return [b"" if metodo == "HEAD" else contenido]

        try:
            if camino == "/v1":
                fuente = env.get("HTTP_ORIGIN")
                exigir(fuente in (None, "null", origen), "Origen no admitido.", 403)
                cab.append(("Vary", "Origin"))
                if fuente:
                    cab.append(("Access-Control-Allow-Origin", fuente))
                if metodo == "OPTIONS":
                    cab.extend([("Access-Control-Allow-Methods", "POST, OPTIONS"),
                                ("Access-Control-Allow-Headers", "Authorization, Content-Type")])
                    return devolver(200, {})
                exigir(metodo == "POST", "Se requiere POST.", 405)
                exigir(env.get("CONTENT_TYPE", "").split(";")[0].strip().lower() == "application/json",
                       "Se requiere JSON.", 415)
                exigir(ruta.is_file(), "Base no disponible. Reintente.", 503)
                resultado = procesar(ruta, perfiles, env.get("HTTP_AUTHORIZATION", "").encode(),
                                     int(env.get("CONTENT_LENGTH") or 0), env["wsgi.input"])
                return devolver(200, resultado)
            exigir(metodo in ("GET", "HEAD"), "Método no permitido.", 405)
            if camino == "/salud":
                comprobar_base(ruta)
                return devolver(200, {"estado": "disponible", "version": "1.0.0"})
            if camino in paginas:
                cab.append(("Content-Security-Policy", politicas[camino]))
                return devolver(200, paginas[camino], "text/html; charset=utf-8")
            if camino in descargas:
                nombre, contenido = descargas[camino]
                cab.append(("Content-Disposition", f'attachment; filename="{nombre}.html"'))
                return devolver(200, contenido, "application/octet-stream")
            if camino == "/favicon.ico":
                return devolver(204, b"", "image/x-icon")
            if camino == "/ribera.jpg":
                return devolver(200, imagen, "image/jpeg")
            return devolver(404, {"error": "Ruta desconocida."})
        except Rechazo as exc:
            return devolver(exc.codigo, {"error": str(exc)})
        except (KeyError, TypeError, AttributeError, IndexError, ValueError, RecursionError, OverflowError):
            return devolver(400, {"error": "Revise el formato de la entrega."})
        except sqlite3.Error:
            return devolver(503, {"error": "No se pudo confirmar la operación. Reintente."})

    return atender


def iniciar():
    from waitress import serve
    en_render = os.environ.get("RENDER") == "true"
    puerto = int(os.environ.get("PORT", "8765"))
    origen = (os.environ["RENDER_EXTERNAL_URL"].rstrip("/") if en_render
              else f"http://127.0.0.1:{puerto}")
    directorio = Path(os.environ["PND_DIRECTORIO"])
    if en_render and (not origen.startswith("https://") or directorio != Path("/var/data")):
        raise RuntimeError("Compruebe el dominio y el disco de Render.")
    perfiles = json.loads(os.environ["PND_ACCESOS"])
    app = aplicacion(directorio, perfiles, origen)
    serve(app, host="0.0.0.0" if en_render else "127.0.0.1", port=puerto,
          max_request_body_size=8000001, expose_tracebacks=False, threads=4)


if __name__ == "__main__":
    iniciar()
