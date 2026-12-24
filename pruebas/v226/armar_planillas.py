# planillas de prueba de la v226 (python3 armar_planillas.py)
import openpyxl, datetime
D = datetime.datetime
# 0) como la de Ángel: arriba «Dólar para convertir», la columna del precio en pesos, Historial y Buscar
wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Buscar'
ws.append(['Escribí acá abajo el material que buscás']); ws.append([]); ws.append(['Material', '$ sin IVA'])
ws.append(['FUSIBLE CILINDRICO 10X38 2A', 95])
p = wb.create_sheet('Precios')
p.append(['Dólar para convertir ($ por USD)', 1655, 'Solo afecta a lo cotizado en USD.']); p.append([])
p.append(['Material', 'Unidad', 'Último precio $ sin IVA', 'Fecha', 'Moneda original', 'Precio original sin IVA', 'Proveedor'])
p.append(['FUSIBLE CILINDRICO 10X38 2A', 'u', 95, D(2026, 12, 1), '$', 95, 'Electrosur SRL'])
p.append(['Portafusible tabaquera 10 x 38 mm', 'u', 1655, D(2026, 12, 7), 'USD', 1, 'Electrosur SRL'])
h = wb.create_sheet('Historial')
h.append(['Fecha', 'Material', 'Unidad', 'Moneda', 'Precio unitario sin IVA', 'Proveedor'])
h.append([D(2026, 9, 1), 'FUSIBLE CILINDRICO 10X38 2A', 'u', '$', 70, 'Electrosur SRL'])
h.append([D(2026, 12, 7), 'Portafusible tabaquera 10 x 38 mm', 'u', 'USD', 1, 'Electrosur SRL'])
c = wb.create_sheet('Comparación')
c.append(['Material', 'Electrosur $ sin IVA', 'Precio Jieli']); c.append(['FUSIBLE CILINDRICO 10X38 2A', 95, 80])
wb.save('como_angel.xlsx')
# 1) sin ninguna pista de moneda
wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Lista'
for f in [['Descripción', 'Precio'], ['FUSIBLE CILINDRICO 10X38 2A', 100], ['Portafusible tabaquera 10 x 38 mm', 900]]: ws.append(f)
wb.save('sin_moneda.xlsx')
# 2) columna «Moneda» con pesos y dólares
wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Lista'
for f in [['Descripción', 'Moneda', 'Precio'], ['FUSIBLE CILINDRICO 10X38 2A', 'ARS', 100], ['Portafusible tabaquera 10 x 38 mm', 'USD', 0.6]]: ws.append(f)
wb.save('mixta.xlsx')
# 3) el formato de la celda dice dólares
wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Lista'
for f in [['Descripción', 'Precio'], ['FUSIBLE CILINDRICO 10X38 2A', 0.07], ['Portafusible tabaquera 10 x 38 mm', 0.6]]: ws.append(f)
for r in (2, 3): ws.cell(r, 2).number_format = '[$USD] #,##0.00'
wb.save('formato_usd.xlsx')
print('ok')
