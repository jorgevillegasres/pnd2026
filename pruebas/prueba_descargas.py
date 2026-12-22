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


def probar(browser, directorio, origen):
    guia = browser.new_page(accept_downloads=True)
    guia.on("pageerror", lambda e: p.errores.append(str(e)))
    archivos = {}
    for rol in ("tecnico", "asesor"):
        guia.goto(origen + "/guia/" + rol + "?equipo=01", timeout=60000)
        guia.wait_for_selector(f"[data-rol={rol}][aria-pressed=true]")
        assert not guia.locator("#equipo").count()
        perfil = rol.capitalize()
        nombre = "Cuaderno-" + perfil
        assert guia.get_attribute("#paquete", "href") == origen + "/descargar/" + rol + ".zip"
        with guia.expect_download() as dl:
            guia.click("#paquete")
        descarga = dl.value
        assert descarga.suggested_filename == nombre + ".zip"
        pdf = "Guia-" + perfil + ".pdf"
        with zipfile.ZipFile(descarga.path()) as z:
            assert not z.testzip()
            assert set(z.namelist()) == {nombre + "/" + f for f in (perfil + ".html", pdf, "Inicio.html")}
            assert z.read(nombre + "/" + pdf) == (p.R / "guia" / pdf).read_bytes()
            z.extractall(directorio)
        archivo = directorio / nombre / (perfil + ".html")
        pg = browser.new_page(offline=True, accept_downloads=True, locale="en-US")
        pg.set_default_timeout(6000)
        pg.on("pageerror", lambda e: (print(e),p.errores.append(str(e))))
        pg.goto(archivo.with_name("Inicio.html").as_uri())
        assert pg.locator("#pasos details").count() == 6
        assert pg.locator("#abrir").get_attribute("href") == archivo.name
        assert not pg.locator("#equipo").count()
        pg.goto(archivo.as_uri())
        pg.wait_for_selector("nav")
        assert pg.evaluate("servidor()") == origen + "/v1"
        assert pg.evaluate("PERFIL") == ROLES[rol] and not pg.evaluate("PAREJA")
        assert pg.evaluate("D.espacios.length") == 39
        archivos[rol] = pg
    t, a = archivos["tecnico"], archivos["asesor"]
    p.llenar(t,"S.usuario","Técnico de ensayo")
    assert t.locator("#sel-nueva option").count() == 40
    t.select_option("#sel-nueva",label="Guaviare")
    p.accion(t,"crear")
    p.llenar(t,"datos.municipio","San José del Guaviare")
    dia=t.locator("#dia-jornada")
    dia.fill("31/02/2026")
    assert dia.get_attribute("aria-invalid")=="true" and t.evaluate("problemas(A()).some(x=>x.includes('fecha'))")
    dia.fill("")
    dia.press_sequentially("21122026")
    assert dia.input_value()=="21/12/2026" and t.evaluate("A().datos.fecha")=="2026-12-21"
    t.evaluate("""()=>{
        const a=A();
        D.preguntas.forEach((q,i)=>a.aportes.push({...borradorNuevo(),id:uid(),preg:q.c,cod:codigoAporte(a,q.c),
          dicho:'Intervención ficticia de prueba '+q.c,momento:D.momentos[i%2],municipio:a.datos.municipio}));
        tocar(a);
    }""")
    t.reload()
    t.wait_for_selector("nav")
    assert t.evaluate("A().codigo")=="GUV"
    p.ir(t,"documentos")
    for accion,ext in (("relatoria","docx"),("matriz","xlsx"),("texto","txt")):
        (directorio/("GUV."+ext)).write_bytes(p.bajar(t,accion)[1])
    from openpyxl import load_workbook
    wb=load_workbook(directorio/"GUV.xlsx")
    assert wb.sheetnames[0]=="Resumen" and wb["Resumen"]["D13"].value==45
    assert wb["Consulta"].freeze_panes=="B2" and wb["Consulta"].auto_filter.ref=="A1:M46"
    assert [v.value for v in wb["Consulta"]["A"][1:]]==[v.value for v in wb["Matriz"]["X"][1:]]
    for hoja in wb:
        assert all(c.font.name=="Cambria" for fila in hoja for c in fila if c.value is not None)
    for i,hoja in enumerate(wb.sheetnames[1:],16):
        assert wb["Resumen"][f"A{i}"].hyperlink.location==f"'{hoja}'!A1"
    assert wb["Matriz"].max_row==46 and wb["Datos"]["B7"].value.isoformat().startswith("2026-12-21")
    assert "21/12/2026" in (directorio/"GUV.txt").read_text("utf8")
    p.ir(t,"revisar")
    p.accion(t,"entregar")
    p.ir(t,"inicio")
    nombre, contenido = p.bajar(t, "bajar-asamblea")
    dato = json.loads(contenido)["asamblea"]
    assert dato["codigo"]=="GUV" and len(dato["aportes"])==45
    a.set_input_files("#entrada-pase", dict(name=nombre, mimeType="application/json", buffer=contenido))
    p.accion(a, "confirmar-pase")
    a.reload()
    a.wait_for_selector("nav")
    recibido=a.evaluate("A()")
    assert recibido["id"]==dato["id"] and recibido["r"]==1 and len(recibido["aportes"])==45
    for original,copia in zip(dato["aportes"],recibido["aportes"]):
        for clave,valor in original.items():
            assert copia.get(clave)==valor,(clave,valor,copia.get(clave))
    assert not p.errores
    for pg in archivos.values():
        pg.context.close()
    guia.context.close()
    print("Guaviare · 39 espacios, fecha colombiana, documentos y 45 aportes R1 sin conexión OK")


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
                probar(br, Path(tmp), p.direccion)
        finally:
            server.terminate()
            server.wait()
