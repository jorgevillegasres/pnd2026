"""Recepción de entregas y cierres. Servicio local tras un proxy HTTPS si se usa en red."""
import argparse
import datetime
import hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import sqlite3
import uuid

BASE = Path(__file__).resolve().parents[1]
DATOS = json.loads((BASE / "src/data.json").read_text(encoding="utf8"))
ESPACIOS = {e["c"]: e["n"] for e in DATOS["espacios"]}
PREGUNTAS = {p["c"] for p in DATOS["preguntas"]}
TECNICO, EXPERTO, COMISION = "Técnico", "Experto asesor", "Comisión Segunda"


class Rechazo(Exception):
    def __init__(self, mensaje, codigo=409):
        super().__init__(mensaje)
        self.codigo = codigo


def exigir(condicion, mensaje, codigo=409):
    if not condicion:
        raise Rechazo(mensaje, codigo)


def texto(valor):
    return isinstance(valor, str) and bool(valor.strip())


def ahora():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")


def clave(val):
    return isinstance(val, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,80}", val)


def serie(obj):
    return json.dumps(obj, sort_keys=True, ensure_ascii=False, allow_nan=False)


def guia_completa(x):
    def valor(k):
        v = x.get(k, "")
        return v.strip() if isinstance(v, str) else ""

    if valor("nivel") not in ("Actividad", "Producto", "Resultado"):
        return False
    origen = valor("origenMeta")
    if origen not in ("Acuerdo de la comunidad", "Propuesta del asesor"):
        return False
    if origen == "Acuerdo de la comunidad" and not valor("refAcuerdo"):
        return False
    if not valor("fuenteIndicador") or not valor("fundamento"):
        return False
    base = [valor(k) for k in ("lineaBase", "fechaBase", "fuenteBase")]
    if any(base) and not all(base):
        return False
    plazo = valor("plazo")
    if not re.search(r"(?<![0-9])(?:19|20|21)[0-9]{2}(?![0-9])", plazo):
        return False
    forma = valor("forma")
    if forma == "Conteo":
        numero = valor("valorMeta")
        if not re.fullmatch("[0-9]+", numero) or float(numero) > 9007199254740991:
            return False
        if not valor("unidad") or not valor("reglaConteo"):
            return False
        objetivo = numero + " " + valor("unidad")
    elif forma == "Porcentaje":
        numero = valor("valorPorcentaje")
        if not re.fullmatch(r"[0-9]+(?:[.,][0-9]+)?", numero) or float(numero.replace(",", ".")) > 100:
            return False
        if not valor("numerador") or not valor("denominador"):
            return False
        objetivo = numero + " %"
    elif forma == "Cualitativo" and valor("logro") and valor("criterio"):
        objetivo = valor("logro")
    else:
        return False
    return valor("meta") == objetivo + " · " + plazo


def diferida(x):
    return all(x.get(k) == 'Por concertar' for k in ('indicador', 'meta', 'origenMeta'))


def analisis_completo(x, guiada=False):
    if texto(x.get("duda")):
        return False
    datos = [texto(x.get(k)) for k in ("propuesta", "indicador", "meta")]
    if x.get("tratamiento") == "Solo testimonio":
        return not any(datos) and texto(x.get("justificacion"))
    if any(x.get(k) == 'Por concertar' for k in ('indicador', 'meta', 'origenMeta')):
        # La regla la fija el servidor, nunca el archivo recibido.
        eje = next((p['e'] for p in DATOS['preguntas'] if p['c'] == x.get('preg')), None)
        opciones = [s['s'] for s in DATOS['catalogo'] if s['e'] == eje]
        opciones.append('No está en las Bases (propuesta nueva de las comunidades)')
        detalle = ('nivel forma unidad reglaConteo numerador denominador criterio fuenteIndicador '
                   'valorMeta valorPorcentaje logro plazo fundamento refAcuerdo lineaBase fechaBase fuenteBase')
        return (guiada and DATOS.get('reglas', {}).get('metaEnTerritorio') is False and diferida(x)
                and datos[0] and x.get('estrategia') in opciones
                and not any(texto(x.get(k)) for k in detalle.split()))
    return (all(datos) and x.get('origenMeta') != 'Por contrastar' and
            (not guiada or guia_completa(x)))


def verificar(a, perfil):
    fase = a["fase"]
    exigir(fase in ("entregada", "devuelta", "cerrada"), "Etapa desconocida.", 400)
    exigir(perfil["rol"] == (TECNICO if fase == "entregada" else EXPERTO),
           "El perfil no puede enviar esta etapa.", 403)
    exigir(a.get("ensayo") is False and clave(a["id"]) and clave(a["evento"]) and
           a["codigo"] in ESPACIOS and ESPACIOS[a["codigo"]] == a["espacio"] and
           a["codigo"] in perfil["espacios"], "Jornada no autorizada.", 403)
    exigir(type(a["r"]) is int and a["r"] > 0 and type(a["f"]) is int and a["f"] >= 0,
           "Verifique la versión de origen.", 400)
    d = a["datos"]
    datetime.date.fromisoformat(d["fecha"])
    exigir(texto(d["municipio"]) and texto(d["tecnico"]), "Faltan datos de la jornada.", 400)
    aportes = a["aportes"]
    exigir(isinstance(aportes, list) and aportes and
           all(clave(x["id"]) and x["preg"] in PREGUNTAS and texto(x["dicho"]) for x in aportes)
           and len({x["id"] for x in aportes}) == len(aportes)
           and len({x["cod"] for x in aportes}) == len(aportes), "Revise los aportes y sus códigos.", 400)
    if fase == "cerrada":
        exigir(texto(a["reviso"]) and texto(a["conclusiones"]) and all(
            x["revisado"] is True for x in aportes), "Revisión incompleta.", 400)
        exigir(not a["f"] or texto(a["motivo"]), "Indique el motivo de corrección.", 400)
    if fase == "devuelta":
        exigir(texto(a["nota"]), "Indique la aclaración solicitada.", 400)


def revision_completa(a):
    por_id = {x["id"]: x for x in a["aportes"]}
    guiada = a.get("metodologia") == "guiada"
    for x in a["aportes"]:
        if x.get("tratamiento") == "Aporte complementario":
            pid = x.get("principalId")
            y = por_id.get(pid) if isinstance(pid, str) else None
            if (not guiada or not y or y is x or not y.get("revisado") or
                    x["preg"].split('.')[0] != y["preg"].split('.')[0] or
                    y.get("tratamiento") in ("Solo testimonio", "Aporte complementario") or
                    not texto(y.get("cod")) or y["cod"] != x.get("principalCod") or
                    not texto(x.get("complemento")) or
                    any(texto(x.get(k)) for k in ("duda", "propuesta", "indicador", "meta"))):
                return False
        elif (any(texto(x.get(k)) for k in ("principalId", "principalCod", "complemento")) or
              not analisis_completo(x, guiada)):
            return False
    return True


def originales(a):
    campos = "id cod preg momento tipo dicho municipio lugar poblacion distintas datos instrumento deptoOrigen alcance".split()
    return sorted(tuple(x.get(k, "") for k in campos) for x in a["aportes"])


def guardar(db, a, perfil):
    exigir(a.get("pareja", "") == perfil.get("pareja", ""),
           "La jornada pertenece a otro espacio de prueba.", 403)
    verificar(a, perfil)
    db.execute("BEGIN IMMEDIATE")
    anterior = db.execute("SELECT cuerpo, respuesta FROM entregas WHERE evento=?", (a["evento"],)).fetchone()
    if anterior:
        exigir(anterior[0] == serie(a), "El identificador ya se usó para otro contenido.")
        return json.loads(anterior[1])
    # Los reintentos de entregas ya aceptadas conservan su recibo anterior.
    if a["fase"] == "cerrada":
        exigir(not texto(a.get("nota")) and revision_completa(a),
               "Hay aclaraciones pendientes o análisis sin completar.", 400)
    fila = db.execute("SELECT respuesta FROM entregas WHERE espacio=? ORDER BY n DESC LIMIT 1",
                      (a["codigo"],)).fetchone()
    fase = a["fase"]
    if fila:
        m = json.loads(fila[0])
        exigir(a["id"] == m["id"], "Ya existe otra jornada para ese espacio. Compare ambas copias.")
        exigir(a.get("base", "") == m.get("recibo", "") and a["f"] == m["f"],
               "Hay otra versión vigente. Actualice y compare las versiones.")
        relevo_local = (m["fase"] == "entregada" and a["r"] == m["r"] + 1
                         and a.get("registroAnterior") == m["evento"] and clave(a.get("respuestaA")))
        if m["fase"] == "final":
            exigir(fase == "cerrada" and a["r"] == m["r"], "Esta jornada ya tiene un cierre.")
        elif m["fase"] == "entregada" and not relevo_local:
            exigir(fase in ("cerrada", "devuelta") and a["r"] == m["r"] and
                   a["origenR"] == m["evento"], "Existe otra entrega técnica. Actualice la bandeja.")
        elif m["fase"] == "devuelta":
            exigir(a["r"] == m["r"] + 1 and a.get("respuestaA") == m["evento"],
                   "Hay una aclaración pendiente. Reciba la nueva entrega del técnico.")
        if m["fase"] != "devuelta" and not relevo_local:
            exigir(originales(a) == originales(m), "Los testimonios difieren del registro recibido.")
    else:
        exigir(a["f"] == 0 and not a.get("base"), "Falta el cierre anterior en este servidor.")
    respuesta = dict(a)
    respuesta["sincronizado"] = ahora()
    if fase == "cerrada":
        respuesta.update(fase="final", estado="revisada", f=a["f"]+1, recibo=uuid.uuid4().hex)
    db.execute("INSERT INTO entregas(evento,espacio,cuerpo,respuesta) VALUES(?,?,?,?)",
               (a["evento"], a["codigo"], serie(a), serie(respuesta)))
    return respuesta


def guardar_ficha(db, q, perfil):
    """La ficha tiene su propio recibo. No modifica el evento de cierre."""
    codigo, f = q["codigo"], q["ficha"]
    exigir(perfil["rol"] == EXPERTO and codigo in perfil["espacios"]
           and not codigo.startswith('MR-'), "Ficha no autorizada.", 403)
    evento = f["pendiente"]
    exigir(clave(evento) and clave(q["asamblea"]) and clave(f["cierre"]), "Falta la referencia del cierre.", 400)
    db.execute("BEGIN IMMEDIATE")
    previa = db.execute("SELECT cuerpo,respuesta FROM fichas WHERE evento=?", (evento,)).fetchone()
    if previa:
        exigir(previa[0] == serie(q), "La entrega ya existe con otro contenido.")
        return json.loads(previa[1])
    fila = db.execute("SELECT respuesta FROM entregas WHERE espacio=? ORDER BY n DESC LIMIT 1",
                      (codigo,)).fetchone()
    exigir(fila, "Se requiere un cierre confirmado.")
    a = json.loads(fila[0])
    exigir(a["id"] == q["asamblea"] and a["fase"] == "final" and a["recibo"] == f["cierre"]
           and not a["ensayo"] and a["tipo"] == "Asamblea territorial",
           "La ficha no corresponde al cierre vigente. Actualice la jornada.")
    exigir(isinstance(f["campos"], dict) and len(f["ejes"]) == 7 and f["apuestas"],
           "La ficha no tiene los tres momentos.", 400)
    origen = {x["id"]: x["preg"].split('.')[0] for x in a["aportes"]}
    por_ejes = any(p.get("origen") for p in f["apuestas"])
    for i, eje in enumerate(f["ejes"], 1):
        ids = eje.get("ids", [])
        exigir(isinstance(ids, list) and all(isinstance(x, str) for x in ids)
               and len(ids) == len(set(ids)), "Fuentes del eje inválidas o repetidas.", 400)
        if eje.get("integral") or (por_ejes and eje.get("estado") == "Analizado"):
            esperados = {ident for ident, grupo in origen.items() if grupo == "P"+str(i)}
            exigir(set(ids) == esperados and (not esperados or eje.get("estado") == "Analizado"),
                   "Faltan aportes o hay fuentes ajenas al eje.", 400)
        exigir(eje["estado"] in ("Analizado", "No abordado", "Sin información suficiente")
               and all(len(eje.get(k, "")) <= 1000 for k in ("problema","demanda","fuente"))
               and all(origen.get(x) == "P"+str(i) for x in eje.get("ids", [])),
               "Verifique los ejes y sus referencias.", 400)
    exigir(all(texto(p.get("solicitud")) and p["ids"] and set(p["ids"]).issubset(origen)
               and p["analisis"] and set(p["analisis"]).issubset("1234567") for p in f["apuestas"]),
           "Revise las apuestas y sus códigos de origen.", 400)
    # Una apuesta creada desde el eje conserva el grupo completo del cierre.
    principales = {x["id"] for x in a["aportes"] if x.get("tratamiento") not in
                   ("Solo testimonio", "Aporte complementario") and texto(x.get("propuesta"))}
    for p in f["apuestas"]:
        exigir(len(p["ids"]) == len(set(p["ids"])), "Hay fuentes repetidas en la apuesta.", 400)
        exigir(not p.get("revisarFuentes"), "Confirme los cambios de fuentes de la apuesta.", 400)
        medidas = p.get("medidas", [])
        exigir(isinstance(medidas, list) and all(
            isinstance(m, dict) and m.get("id") in p["ids"] and texto(m.get("texto"))
            and len(m["texto"]) <= 220 for m in medidas)
            and len({m["id"] for m in medidas}) == len(medidas),
            "Verifique las medidas y sus códigos de origen.", 400)
        exigir(all(origen[ident][1:] in p["analisis"] for ident in p["ids"]),
               "Cada aporte de la apuesta debe corresponder a un eje seleccionado.", 400)
        pid = p.get("origen")
        if not pid:
            continue
        exigir(isinstance(pid, str) and pid in principales and origen[pid][1:] in p["analisis"]
               and pid in p["ids"] and all(x["id"] in p["ids"] for x in a["aportes"]
                                          if x.get("principalId") == pid),
               "Revise la propuesta de origen y sus complementos.", 400)
        principales.remove(pid)
    anterior = db.execute("SELECT recibo,numero FROM fichas WHERE espacio=? ORDER BY numero DESC LIMIT 1",
                          (codigo,)).fetchone() or ("",0)
    exigir(anterior[0] == f.get("base",""), "Ya existe otra versión de la ficha. Actualice la bandeja y compare.")
    recibo, numero = uuid.uuid4().hex, anterior[1]+1
    registrada = dict(f, reciboFicha=recibo, evento=evento, entrega=ahora(), numero=numero)
    registrada.pop("pendiente",None)
    respuesta = {"asamblea":a["id"], "ficha":registrada}
    db.execute("INSERT INTO fichas VALUES (?,?,?,?,?,?)",
               (evento,codigo,numero,recibo,serie(q),serie(respuesta)))
    return respuesta


def procesar(ruta, perfiles, auth, cantidad, entrada):
    perfil = next((p for k, p in perfiles.items()
                   if hmac.compare_digest(auth, ("Bearer "+k).encode())), None)
    exigir(perfil, "Revise la clave de acceso.", 401)
    exigir(0 < cantidad <= 8000000, "Tamaño de entrega no admitido.", 413)
    q = json.loads(entrada.read(cantidad))
    exigir(q["rol"] == perfil["rol"], "La clave no corresponde al perfil elegido.", 403)
    db = sqlite3.connect(ruta)
    try:
        with db:
            if q["accion"] == "recibir":
                lista = [json.loads(v) for c, v in db.execute(
                    "SELECT espacio,respuesta FROM entregas ORDER BY n") if c in perfil["espacios"]]
                fichas = []
                if perfil["rol"] in (EXPERTO, COMISION):
                    fichas = [json.loads(v) for c, v in db.execute(
                        "SELECT espacio,respuesta FROM fichas ORDER BY numero") if c in perfil["espacios"]]
                if perfil["rol"] == COMISION:
                    # El panel solo recibe el último cierre confirmado de cada espacio.
                    finales = {a["codigo"]: a for a in lista if a.get("fase") == "final"
                               and a.get("recibo") and not a.get("ensayo")}
                    lista = list(finales.values())
                    recibos = {a["id"]: a["recibo"] for a in lista}
                    fichas = [q for q in fichas if q.get("asamblea") in recibos and
                              q["ficha"].get("cierre") == recibos[q["asamblea"]]]
                elif perfil["rol"] == TECNICO:
                    lista = [a for a in lista if a.get("fase") in ("entregada", "devuelta")]
                res = {"lista": lista, "fichas": fichas}
                if perfil["rol"] == COMISION:
                    res["alcance"] = sorted(set(perfil["espacios"]))
            elif q["accion"] == "ficha":
                res = {"ficha": guardar_ficha(db, q["dato"], perfil)}
            elif q["accion"] == "enviar":
                res = {"dato": guardar(db, q["dato"], perfil)}
            else:
                raise Rechazo("Operación desconocida.", 400)
    finally:
        db.close()
    return res


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def responder(self, codigo, obj):
        b = serie(obj).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "null")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.responder(200, {})

    def do_POST(self):
        try:
            exigir(self.path == "/v1", "Ruta desconocida.", 404)
            auth = self.headers.get("Authorization", "").encode()
            cantidad = int(self.headers.get("Content-Length", 0))
            res = procesar(self.server.ruta, self.server.perfiles, auth, cantidad, self.rfile)
            self.responder(200, res)
        except Rechazo as e:
            self.responder(e.codigo, {"error": str(e)})
        except (TypeError, KeyError, AttributeError, ValueError, RecursionError):
            self.responder(400, {"error": "Revise el formato de la entrega."})
        except sqlite3.Error:
            self.responder(503, {"error": "No se pudo confirmar la escritura. Reintente."})


def inicializar(ruta, perfiles):
    if not perfiles or any(len(k) < 24 or not k.isascii() or not k.isprintable()
                           or p["rol"] not in (TECNICO, EXPERTO, COMISION)
                           or not isinstance(p["espacios"], list)
                           or not set(p["espacios"]).issubset(ESPACIOS) for k, p in perfiles.items()):
        raise ValueError("Revise perfiles, espacios y claves de 24 caracteres o más.")
    db = sqlite3.connect(ruta)
    db.execute("""CREATE TABLE IF NOT EXISTS entregas(
        n INTEGER PRIMARY KEY, evento TEXT UNIQUE, espacio TEXT, cuerpo TEXT, respuesta TEXT)""")
    db.execute("""CREATE TABLE IF NOT EXISTS fichas(
        evento TEXT PRIMARY KEY, espacio TEXT, numero INTEGER, recibo TEXT UNIQUE,
        cuerpo TEXT, respuesta TEXT, UNIQUE(espacio,numero))""")
    db.close()


def servicio(ruta, perfiles, puerto=8765):
    inicializar(ruta, perfiles)
    srv = ThreadingHTTPServer(("127.0.0.1", puerto), Handler)
    srv.ruta, srv.perfiles = ruta, perfiles
    return srv


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--puerto", type=int, default=8765)
    parser.add_argument("--base", type=Path, default=Path.home() / "asambleas-pnd.sqlite3")
    args = parser.parse_args()
    perfiles = json.loads(os.environ["PND_ACCESOS"])
    with servicio(args.base, perfiles, args.puerto) as httpd:
        print("Servicio de recepción en 127.0.0.1", args.puerto, flush=True)
        httpd.serve_forever()
