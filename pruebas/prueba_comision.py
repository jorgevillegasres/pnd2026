'''Pruebas de la Comisión con la copia temporal de Chocó de prueba_web.'''
import io
import zipfile
from xml.etree import ElementTree as ET

from openpyxl import load_workbook
import prueba_flujo as p


def comprobar_panel(com):
    com.context.set_offline(True)
    com.click('.cu-tabs [data-k=aportes]')
    com.select_option('#cu-eje','4')
    wb=load_workbook(io.BytesIO(p.bajar(com,'pn-exportar')[1]))
    assert wb['Matriz'].max_row==wb['Consulta'].max_row==17
    completo=load_workbook(io.BytesIO(p.bajar(com,'consolidada')[1]))
    assert len(completo.sheetnames)==7 and completo['Matriz'].max_row==53
    assert completo['Apuestas'].max_row==8
    com.click('.cu-tabs [data-k=ejes]')
    com.click('[data-a=pn-eje][data-n="4"]')
    com.click('[data-a=pn-elegir]')
    com.click('.cu-tabs [data-k=nacional]')
    def llenar(campo,valor):
        com.fill('[data-ng="'+campo+'"]',valor)
    def seguir():
        p.accion(com,'ng-seguir')
    def elegir(campo,valor):
        com.select_option('[data-ng="'+campo+'"]',label=valor)
    seguir()
    seguir()
    assert 'problema común' in com.inner_text('#ng-errores').lower()
    # Dos solicitudes copiadas y una contradicción de periodos, en memoria.
    assert com.evaluate('''() => {
      const original=contextoPN(borradorPN()).seleccion[0];
      const r=clonar(original);
      const voz=origenesFT(r.a,r.p).find(x=>x.indicador);
      voz.frecuencia='Trimestral';
      r.p.seguimiento='Mensual · Control del servicio';
      const medida=opcionesMedidaPN(r).find(o=>o.m.origenSugerido===voz.cod).m;
      if(medida.frecuencia||!contrastePN(medida,r).diferencias.length)return false;
      const otro=clonar(r);
      otro.a.espacio='Otro territorio';
      otro.p.solicitud='Una iniciativa diferente.';
      const ctx={seleccion:[r,otro],b:{}};
      ctx.b.solicitud=sugerirCamposPN(ctx).solicitud;
      if(!sinSintesisPN(ctx))return false;
      ctx.b.solicitud='Crear una estrategia nacional articulada con los territorios.';
      return !sinSintesisPN(ctx);
    }''')
    llenar('titulo','Prueba de asistencia')
    p.accion(com,'ng-asistir')
    assert com.input_value('[data-ng=titulo]')=='Prueba de asistencia'
    assert com.input_value('[data-ng=problema]') and com.input_value('[data-ng=nombre]')
    for el in com.locator('[data-ng]').all():
        if el.get_attribute('data-ng')!='pregunta':el.fill('Ejercicio '+el.get_attribute('data-ng'))
    seguir()
    p.accion(com,'ng-agregar')
    elegir('tipo','Porcentaje')
    for k,valor in dict(nombre='Pagos oportunos',numerador='Parteras con ambos pagos al día',
                        denominador='Parteras elegibles para ambos pagos',base='20',
                        fechaBase='15/12/2026',fuenteBase='Registro de práctica',meta='95 + 90',
                        plazo='2030',fuente='Comprobantes de pago',verifica='Red de parteras',
                        periodo='Segundo semestre de 2030',criterioResultado='Ambos pagos antes del vencimiento pactado').items():
        llenar(k,valor)
    elegir('frecuencia','Semestral')
    elegir('sentido','Al menos')
    elegir('alcance','Conjunto del componente')
    seguir()
    assert 'porcentaje único' in com.inner_text('.ng-pendientes')
    com.click('#ng-errores [data-a=ng-pendiente]')
    assert com.evaluate('document.activeElement.dataset.ng')=='meta'
    llenar('meta','101')
    seguir()
    assert 'porcentaje único' in com.inner_text('.ng-pendientes')
    llenar('meta','15')
    seguir()
    assert 'Justifique' in com.inner_text('.ng-pendientes')
    llenar('meta','95')
    llenar('fechaBase','31/12/2030')
    seguir()
    assert 'corte de fuentes' in com.inner_text('.ng-pendientes')
    llenar('fechaBase','15/12/2026')
    llenar('fuente','Por definir')
    seguir()
    assert 'medio de verificación' in com.inner_text('.ng-pendientes')
    llenar('fuente','Comprobantes de pago')
    seguir()
    assert com.locator('.ng-vista').count()==2
    llenar('responsable','Responsable de ensayo')
    p.accion(com,'pn-validar')
    assert not com.locator('[data-a=pn-word]').count()
    for el in com.locator('[data-check-pn]').all():
        el.check()
    llenar('responsable','Revisor de ensayo')
    assert com.locator('[data-check-pn]:checked').count()==8
    com.once('dialog',lambda d:d.accept())
    p.accion(com,'pn-validar')
    with zipfile.ZipFile(io.BytesIO(p.bajar(com,'pn-word')[1])) as z:
        doc=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
        assert all(v in doc for v in ['CHO-P004','CHO-P4.2-02','95 %','Parteras elegibles','Comprobantes de pago'])
    with zipfile.ZipFile(io.BytesIO(p.bajar(com,'ng-hoja')[1])) as z:
        hoja=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
        assert all(k in hoja for k in ['¿Respalda la Comisión','Recursos estimados','Asuntos por resolver','Al menos 95 %','Conjunto del componente','Decisión','CHO-P004'])
    com.evaluate("S.fichasRecibidas[0].ficha.reciboFicha='otro';pintar()")
    assert not com.locator('[data-a=pn-word]').count()
    assert not com.locator('[data-a=ng-hoja]').count()
    assert 'Fuentes cambiadas' in com.inner_text('body')
    print('Filtros, resumen, consolidación y control de vigencia OK')
    comprobar_encuentro(com)


def comprobar_encuentro(com):
    '''Ensayo aislado en memoria. Nunca se escribe en el servidor.'''
    com.evaluate('''() => {
      const a=clonar(vigentes().find(v=>v.codigo==='CHO'));
      const e=D.espacios.find(e=>e.c==='MR-PAC');
      Object.assign(a,{id:uid(),evento:uid(),codigo:e.c,espacio:e.n,tipo:e.t,recibo:uid(),region:''});
      a.aportes=a.aportes.slice(0,2).map(x=>({...x,id:uid(),cod:x.cod.replace('CHO-',e.c+'-')}));
      S.asambleas[a.id]=a;S.historial.push(a);S.recibos.push(a.recibo);
      if(!S.alcance.includes(e.c))S.alcance.push(e.c);
      UI.seccion='panorama';pintar();
    }''')
    assert '2 intervenciones aparte' in com.inner_text('.pn-strip')
    assert int(com.locator('.cifra b').nth(1).inner_text())==com.evaluate('vigentes().filter(territorial).reduce((n,a)=>n+a.aportes.length,0)')
    com.click('.cu-tabs [data-k=encuentros]')
    com.select_option('#pn-refs',index=0)
    p.accion(com,'pn-vincular')
    com.select_option('#pn-voz',index=1)
    com.once('dialog',lambda d:d.accept())
    com.click('[data-a=pn-vincular][data-nueva]')
    com.click('.cu-tabs [data-k=aportes]')
    p.accion(com,'borrar-busqueda')
    com.select_option('#pn-tipo',label='Encuentros macrorregionales')
    wb=load_workbook(io.BytesIO(p.bajar(com,'pn-exportar')[1]))
    filas=list(wb['Consulta'].values)[1:]
    assert len(filas)==2 and {r[14] for r in filas}=={'Nuevo','Retomado'}
    assert any('CHO-' in (r[15] or '') for r in filas)
    assert wb['Matriz'].max_row==3
    print('Encuentro aislado, fuente territorial, clasificación y separación de conteos OK')
