"""Verifica los ZIP de la guía y el traspaso por archivo en contextos sin red."""
import hashlib
import json
import os
import secrets
import socket
import tempfile
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright
import prueba_flujo as p
import prueba_web as web
from servidor.web import ROLES


def probar(browser, directorio, origen, numeros):
    guia = browser.new_page(accept_downloads=True)
    guia.on("pageerror", lambda e: p.errores.append(str(e)))
    guia.goto(origen + "/guia#asesor", timeout=60000)
    guia.wait_for_selector('[data-rol=asesor][aria-pressed=true]')
    assert guia.locator("#equipo option").evaluate_all("xs=>xs.map(x=>x.value)") == [""] + numeros
    assert guia.get_attribute("#paquete", "href") is None
    identidades = set()
    for n in numeros:
        guia.select_option("#equipo", n)
        ruta = origen + "/piloto-equipo-" + n
        archivos = {}
        for rol in ("tecnico", "asesor"):
            guia.click(f"[data-rol={rol}]")
            nombre = rol.capitalize() + "-Equipo-" + n
            assert guia.get_attribute("#paquete", "href") == ruta + "/descargar/" + rol + ".zip"
            assert nombre + ".html" in guia.locator("#pasos").inner_text()
            with guia.expect_download(timeout=60000) as dl:
                guia.click("#paquete")
            descarga = dl.value
            assert descarga.suggested_filename == nombre + ".zip"
            pdf = "Guia-" + rol.capitalize() + ".pdf"
            inicial = "Equipo-" + n + "_Choco_Inicial.json"
            esperados = {nombre + ".html", pdf}
            if rol == "tecnico":
                esperados.add(inicial)
            with zipfile.ZipFile(descarga.path()) as z:
                assert not z.testzip() and set(z.namelist()) == esperados
                assert z.read(pdf) == (p.R / "guia" / pdf).read_bytes()
                if rol == "tecnico":
                    dato = json.loads(z.read(inicial))["asamblea"]
                    assert dato["pareja"] == n and dato["fase"] == "registro" and dato["r"] == 0
                    assert len(dato["aportes"]) == 52 and dato["id"] not in identidades
                    identidades.add(dato["id"])
                z.extractall(directorio / nombre)
            archivo = directorio / nombre / (nombre + ".html")
            pg = browser.new_page(offline=True, accept_downloads=True)
            pg.on("pageerror", lambda e: p.errores.append(str(e)))
            pg.goto(archivo.as_uri())
            pg.wait_for_selector("nav")
            assert pg.evaluate("servidor()") == ruta + "/v1"
            assert pg.evaluate("PERFIL") == ROLES[rol] and pg.evaluate("PAREJA") == n
            archivos[rol] = pg
        t, a = archivos["tecnico"], archivos["asesor"]
        t.set_input_files("#entrada-archivos", directorio / ("Tecnico-Equipo-" + n) / inicial)
        t.wait_for_function("A()?.aportes.length===52")
        p.ir(t, "revisar")
        p.accion(t, "entregar")
        p.ir(t, "inicio")
        nombre, contenido = p.bajar(t, "bajar-asamblea")
        a.set_input_files("#entrada-pase", dict(name=nombre, mimeType="application/json", buffer=contenido))
        p.accion(a, "confirmar-pase")
        a.reload()
        a.wait_for_selector("nav")
        assert p.actual(a)["id"] == dato["id"] and p.actual(a)["r"] == 1
        assert len(p.actual(a)["aportes"]) == 52 and not p.errores
        for pg in archivos.values():
            pg.context.close()
        print("Equipo", n, "· ambos ZIP, perfiles, entrega R1 y reapertura sin red OK", flush=True)
    guia.context.close()


if __name__ == "__main__":
    numeros = ["01", "02", "03", "04", "05"]
    os.environ["PND_PAREJAS"] = json.dumps({
        n: {r: hashlib.sha256(secrets.token_bytes(32)).hexdigest() for r in ROLES}
        for n in numeros + ["qa"]})
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        with socket.socket() as sk:
            sk.bind(("127.0.0.1", 0))
            port = sk.getsockname()[1]
        p.direccion = f"http://127.0.0.1:{port}"
        server = web.iniciar(Path(tmp), port)
        try:
            with pw.chromium.launch(channel="chrome") as br:
                probar(br, Path(tmp), p.direccion, numeros)
        finally:
            server.terminate()
            server.wait()
