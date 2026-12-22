"""Entrada WSGI para el piloto. Los HTML autónomos usan la misma API que la web."""
import base64
import hashlib
import json
import os
import re
import sqlite3
from contextlib import closing
from functools import lru_cache
from http import HTTPStatus
from pathlib import Path
from urllib.parse import urlsplit

from .guia import construir, paquete, personalizar
from .servidor import COMISION, EXPERTO, TECNICO, BASE, Rechazo, exigir, inicializar, procesar, serie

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


RUTA_EQUIPO = re.compile(r"/piloto-equipo-(?:[0-9]{2}|qa)")
ROLES = {"tecnico": TECNICO, "asesor": EXPERTO, "comision": COMISION}


def perfiles_practica(parejas, perfiles):
    """Cada práctica recibe únicamente las huellas de sus tres claves aleatorias."""
    usadas = {hashlib.sha256(k.encode()).hexdigest() for k in perfiles}
    for numero, huellas in parejas.items():
        ruta = "/piloto-equipo-" + numero
        if not RUTA_EQUIPO.fullmatch(ruta) or set(huellas) != set(ROLES):
            raise ValueError("Revise el número y los perfiles de la práctica.")
        grupo = {}
        for nombre, huella in huellas.items():
            if not re.fullmatch("[0-9a-f]{64}", huella) or huella in usadas:
                raise ValueError("Huella de acceso no válida o repetida.")
            usadas.add(huella)
            grupo[huella] = {"rol": ROLES[nombre], "espacios": ["CHO"], "pareja": numero}
        yield ruta, grupo


def aplicacion(directorio, perfiles, origen, parejas=None):
    principal = crear_app(directorio, perfiles, origen)
    practicas = {ruta: crear_app(directorio, perfiles, origen, ruta) for ruta in PILOTOS}

    for ruta, grupo in perfiles_practica(parejas or {}, perfiles):
        practicas[ruta] = crear_app(directorio, grupo, origen, ruta)

    disponibles = [n for n in (parejas or {}) if n.isdigit()]
    guias = {}
    for rol in ("tecnico", "asesor"):
        pagina = construir(rol, equipos=disponibles, origen=origen)
        headers = SEGURIDAD + [("Content-Type", "text/html; charset=utf-8"),
                               ("Content-Length", str(len(pagina))),
                               ("Content-Security-Policy", politica(pagina))]
        guias["/guia/" + rol] = (pagina, headers)
    guias["/guia"] = guias["/guia/tecnico"]

    def servir(env, inicio):
        camino = env["PATH_INFO"]
        if camino.rstrip("/") in guias and env["REQUEST_METHOD"] in ("GET", "HEAD"):
            guia, cabeceras = guias[camino.rstrip("/")]
            inicio("200 OK", cabeceras.copy())
            return [guia if env["REQUEST_METHOD"] == "GET" else b""]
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
    equipo = RUTA_EQUIPO.fullmatch(prefijo)
    if prefijo and prefijo not in PILOTOS and not equipo:
        raise ValueError("Ruta de ensayo desconocida.")
    practica = prefijo.removeprefix("/piloto-")
    ruta = directorio.resolve() / (f"piloto-{practica}.sqlite3" if prefijo else "cuaderno.sqlite3")
    inicializar(ruta, perfiles)
    comprobar_base(ruta)
    portada = (BASE / "servidor/inicio.html").read_text(encoding="utf8")
    titulo = "Asambleas territoriales"
    aviso = "El ensayo integrado del asesor siempre queda en su equipo."
    direccion = "la dirección de este sitio" + (" con " + prefijo if prefijo else "")
    conexion = (f"En el archivo descargado, escriba en Ajustes {direccion} sin la ruta del perfil "
                "y su clave. En la web la dirección ya está configurada.")
    if prefijo:
        portada = (portada.replace('href="/', f'href="{prefijo}/').replace('src="/', f'src="{prefijo}/')
                   .replace("Piloto de", "Chocó · Base separada · Piloto de"))
    if equipo:
        titulo = "Equipo " + practica.split("-")[-1].upper() + " · Chocó"
        portada = portada.replace("<footer>", '<p><a href="/guia">Guía paso a paso para Técnico y Asesor</a></p><footer>')
        aviso = ("Si tiene el JSON inicial de su equipo, abra Técnico y elija Importar archivos "
                 "antes de crear otra jornada. Compruebe el número de equipo con su pareja.")
        conexion = "La dirección ya está configurada en la web y en el HTML descargado. En Ajustes ingrese su clave."
    if not prefijo or (equipo and practica[-2:].isdigit()):
        consulta = "?equipo=" + practica[-2:] if equipo else ""
        for rol in ("tecnico", "asesor"):
            fin = "Descargar " + ("Técnico" if rol == "tecnico" else "Asesor") + "</a>"
            portada = portada.replace(fin, 'Descargar solo el HTML</a>'
                                      f'<a style="margin-top:12px" href="/guia/{rol}{consulta}">'
                                      'Tutorial y carpeta USB del piloto</a>')
    paginas = {"/": (portada.replace("{{titulo}}", titulo).replace("{{aviso}}", aviso)
                     .replace("{{conexion}}", conexion)).encode()}
    descargas = {}
    for nombre in EQUIPOS:
        contenido = (BASE / "dist/Equipos" / (nombre + ".html")).read_bytes()
        contenido = personalizar(contenido, origen, prefijo, equipo)
        paginas["/" + nombre.lower()] = contenido.replace(
            b"<head>", b'<head><meta name="cuaderno-web" content="piloto">', 1)
        descargas["/descargar/" + nombre.lower()] = (nombre + (f"-Piloto-{practica}" if prefijo else ""), contenido)
    politicas = {k: politica(p) for k, p in paginas.items()}
    imagen = (BASE / "src/vinetas/ribera.jpg").read_bytes()

    numero = practica.removeprefix("equipo-")
    paquetes = {f"/descargar/{rol}.zip": rol for rol in ("tecnico", "asesor")} if equipo and numero.isdigit() else {}

    @lru_cache(maxsize=2)
    def descargar_paquete(rol):
        return paquete(numero, rol, descargas["/descargar/" + rol][1])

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
                auth = env.get("HTTP_AUTHORIZATION", "").encode()
                if equipo:
                    exigir(auth.startswith(b"Bearer "), "Revise la clave de acceso.", 401)
                    auth = b"Bearer " + hashlib.sha256(auth[7:]).hexdigest().encode()
                resultado = procesar(ruta, perfiles, auth,
                                     int(env.get("CONTENT_LENGTH") or 0), env["wsgi.input"])
                return devolver(200, resultado)
            exigir(metodo in ("GET", "HEAD"), "Método no permitido.", 405)
            if camino == "/salud":
                comprobar_base(ruta)
                return devolver(200, {"estado": "disponible", "version": "1.0.0"})
            if camino in paginas:
                cab.append(("Content-Security-Policy", politicas[camino]))
                return devolver(200, paginas[camino], "text/html; charset=utf-8")
            if camino in paquetes:
                nombre, contenido = descargar_paquete(paquetes[camino])
                cab.append(("Content-Disposition", f'attachment; filename="{nombre}"'))
                return devolver(200, contenido, "application/zip")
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
    app = aplicacion(directorio, perfiles, origen, json.loads(os.environ.get("PND_PAREJAS", "{}")))
    serve(app, host="0.0.0.0" if en_render else "127.0.0.1", port=puerto,
          max_request_body_size=8000001, expose_tracebacks=False, threads=4)


if __name__ == "__main__":
    iniciar()
