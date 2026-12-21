"""Regresión de Entrega con 45 aportes ficticios y una anotación en P1.3."""
from playwright.sync_api import sync_playwright
import prueba_flujo as p


def probar(browser, url):
    t = browser.new_page(accept_downloads=True, viewport={"width": 1420, "height": 900})
    t.on("pageerror", lambda e: p.errores.append(str(e)))
    t.goto(url, timeout=60000)
    t.set_default_timeout(7000)
    t.wait_for_selector("nav")
    t.context.set_offline(True)
    p.llenar(t, "S.usuario", "Prueba local")
    t.select_option("#sel-nueva", label="Caldas")
    p.accion(t, "crear")
    p.llenar(t, "datos.municipio", "Manizales")
    p.llenar(t, "datos.fecha", "2026-12-21")
    t.evaluate("""() => {
        const a=A();
        for(const q of D.preguntas) {
            a.aportes.push({...borradorNuevo(), id:uid(), preg:q.c, cod:codigoAporte(a,q.c),
                dicho:'Voz ficticia '+q.c, municipio:'Manizales'});
        }
        tocar(a);
    }""")
    inicial = p.actual(t)["aportes"]
    assert len(inicial) == 45
    p.paso(t, "mesas")
    t.click('[data-a=preg][data-c="P1.3"]')
    p.accion(t, "editar")
    p.ir(t, "revisar")
    assert t.is_enabled("[data-a=entregar]")
    p.ir(t, "registrar")
    p.paso(t, "mesas")
    p.llenar(t, "B.municipio", "Manizales")
    assert "Falta" in t.inner_text("#estado-aporte")
    p.paso(t, "consolidar")
    assert t.is_disabled("[data-a=entregar]")
    assert "Municipio" in t.inner_text(".pendiente-registro")
    assert "P1.3" in t.inner_text(".pendiente-registro")
    p.accion(t, "retomar")
    assert t.input_value('[data-b="B.municipio"]') == "Manizales"
    p.accion(t, "descartar")
    assert "Manizales" in t.inner_text("#dlg")
    p.accion(t, "descartar-si")
    p.ir(t, "revisar")
    assert t.is_enabled("[data-a=entregar]") and p.actual(t)["aportes"] == inicial
    p.ir(t, "registrar")
    p.paso(t, "mesas")
    p.llenar(t, "B.dicho", "Voz ficticia P1.3")
    p.accion(t, "editar")
    p.llenar(t, "B.lugar", "Lugar corregido")
    t.reload()
    t.wait_for_selector("nav")
    p.ir(t, "revisar")
    assert t.locator("[data-a=retomar]").count() == 2
    assert "coincide con CAL-P1.3-01" in t.inner_text(".pendiente-registro:has([data-modo=nuevo])")
    t.click("[data-a=retomar][data-modo=nuevo]")
    assert "Nuevo aporte" in t.inner_text("#form-aporte h2")
    p.llenar(t, "B.dicho", "Una intervención diferente")
    p.accion(t, "guardar-aporte")
    p.ir(t, "revisar")
    assert t.is_disabled("[data-a=entregar]")
    t.click("[data-a=retomar][data-modo=edicion]")
    assert t.input_value('[data-b="B.lugar"]') == "Lugar corregido"
    p.accion(t, "guardar-aporte")
    p.ir(t, "revisar")
    p.accion(t, "entregar")
    a = p.actual(t)
    assert a["fase"] == "entregada" and len(a["aportes"]) == 46
    assert a["aportes"][-1]["dicho"] == "Una intervención diferente"
    assert next(x for x in a["aportes"] if x["cod"] == "CAL-P1.3-01")["lugar"] == "Lugar corregido"
    assert not p.errores, p.errores
    t.context.close()
    print("Caldas · 45 aportes, corrección sin cambios, dato suelto, duplicado y dos borradores independientes OK")


if __name__ == "__main__":
    with sync_playwright() as pw, pw.chromium.launch(channel="chrome") as br:
        probar(br, (p.R / "dist/Equipos/Tecnico.html").as_uri())
