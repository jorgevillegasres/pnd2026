"""Dos parejas ficticias en un servidor temporal y sin credenciales de producción."""
import hashlib
import json
import os
import secrets
import socket
import tempfile
import uuid
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from playwright.sync_api import sync_playwright
import prueba_flujo as p
import prueba_web as web
from servidor.web import ROLES


def verificar(url, clave, rol, codigo, dato=None):
    op = "enviar" if dato else "recibir"
    req = Request(url + "/v1", data=json.dumps(dict(accion=op, rol=rol, dato=dato)).encode(),
                  headers={"Content-Type": "application/json", "Authorization": "Bearer " + clave})
    try:
        with urlopen(req, timeout=5) as r:
            assert r.status == codigo
            return json.load(r)
    except HTTPError as e:
        assert e.code == codigo, e.code


def probar(carpeta, origen, claves):
    uno, dos = [origen + "/piloto-equipo-" + n for n in claves]
    k = claves["01"]["tecnico"]
    verificar(dos, k, p.TECNICO, 401)
    verificar(origen + "/piloto-100", k, p.TECNICO, 401)
    verificar(uno, p.claves[p.TECNICO], p.TECNICO, 401)
    verificar(uno, hashlib.sha256(k.encode()).hexdigest(), p.TECNICO, 401)
    verificar(uno, k, p.EXPERTO, 403)
    for i, enlace in enumerate([uno, dos]):
        with urlopen(enlace + "/") as r:
            assert (f"Equipo 0{i+1}").encode() in r.read()
    ctx = p.browser.new_context(offline=True, accept_downloads=True)
    def abrir(url, rol):
        archivo = carpeta / (url.split("-")[-1] + rol + ".html")
        with urlopen(url + "/descargar/" + rol) as r:
            archivo.write_bytes(r.read())
        pg = ctx.new_page()
        pg.goto(archivo.as_uri())
        pg.wait_for_selector("nav", timeout=5000)
        assert pg.evaluate("servidor()") == url + "/v1"
        return pg

    guia = ctx.new_page()
    with urlopen(origen + "/guia") as r:
        archivo = carpeta / "Guia.html"
        archivo.write_bytes(r.read())
    guia.goto(archivo.as_uri())
    for rol in ("tecnico", "asesor"):
        guia.click(f'[data-rol="{rol}"]')
        guia.wait_for_selector(f'[data-rol="{rol}"][aria-pressed=true]')
        assert guia.locator("#pasos details").count() == 6
        with guia.expect_download() as descarga:
            guia.click("#pdf")
        assert descarga.value.path().read_bytes() == (p.R / "guia" / f"Guia-{rol.capitalize()}.pdf").read_bytes()
    guia.close()

    tecnico = abrir(uno, "tecnico")
    assert tecnico.locator("#sel-nueva option").all_text_contents()[1:] == ["Chocó"]
    base = json.loads((p.R / "src/ensayo-choco.json").read_bytes())["asamblea"]
    base.update(id=str(uuid.uuid4()), ensayo=False, fase="registro", estado="borrador",
                r=0, evento="", origenR="", espacio="Chocó", pareja="01")
    p.abrir(tecnico, json.dumps(dict(tipo="asamblea", v=2, asamblea=base)).encode())
    tecnico.reload()
    tecnico.wait_for_selector("nav")
    assert len(p.actual(tecnico)["aportes"]) == 52
    p.ir(tecnico, "revisar")
    p.accion(tecnico, "entregar")
    p.ir(tecnico, "inicio")
    nombre, contenido = p.bajar(tecnico, "bajar-asamblea")
    assert nombre.startswith("Equipo-01_") and nombre.endswith("_Entrega.json")
    traspaso = dict(name=nombre, mimeType="application/json", buffer=contenido)
    otro = abrir(dos, "asesor")
    otro.set_input_files("#entrada-pase", traspaso)
    otro.wait_for_function("document.body.innerText.includes('Verifique el equipo')", timeout=4000)
    assert not p.estado(otro)["asambleas"]
    asesor = abrir(uno, "asesor")
    asesor.set_input_files("#entrada-pase", traspaso)
    p.accion(asesor, "confirmar-pase")
    assert p.actual(asesor)["id"] == base["id"]
    dato = json.loads(contenido)["asamblea"]
    verificar(dos, claves["02"]["tecnico"], p.TECNICO, 403, dato)
    verificar(uno, k, p.TECNICO, 200, dato)
    assert not verificar(dos, claves["02"]["asesor"], p.EXPERTO, 200)["lista"]
    assert len(verificar(uno, claves["01"]["asesor"], p.EXPERTO, 200)["lista"]) == 1
    ctx.close()
    compartido = p.browser.new_context()
    for url in [uno, dos, origen + "/piloto-100"]:
        pg = compartido.new_page()
        pg.goto(url + "/tecnico")
        pg.wait_for_selector("nav")
        assert not p.estado(pg)["asambleas"]
        if url == uno:
            pg.select_option("#sel-nueva", label="Chocó")
            p.accion(pg, "crear")
            assert p.actual(pg)["pareja"] == "01"
    compartido.close()


if __name__ == "__main__":
    claves = {n: {rol: secrets.token_urlsafe(32) for rol in ROLES} for n in ("01", "02")}
    os.environ["PND_PAREJAS"] = json.dumps({
        n: {r: hashlib.sha256(k.encode()).hexdigest() for r, k in grupo.items()}
        for n, grupo in claves.items()})
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        with socket.socket() as sk:
            sk.bind(("127.0.0.1", 0))
            port = sk.getsockname()[1]
        p.direccion = f"http://127.0.0.1:{port}"
        server = web.iniciar(Path(tmp), port)
        try:
            p.browser = pw.chromium.launch(channel="chrome")
            probar(Path(tmp), p.direccion, claves)
            p.browser.close()
        finally:
            server.terminate()
            server.wait()
    print("OK · Perfiles, bases, mismo navegador, HTML sin red y entrega JSON por pareja")
