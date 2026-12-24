# planillas de prueba de la v225 (python3 armar_planillas.py)
import openpyxl
def xl(nom, filas):
    wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Lista'
    for f in filas: ws.append(f)
    wb.save(nom)
xl('totales.xlsx', [
    ['Descripción', 'Cantidad', 'Unidad', 'Importe total'],
    ['FUSIBLE CILINDRICO 10X38 2A', 20, 'u', 2400],
    ['Portafusible tabaquera 10 x 38 mm', 4, 'u', 3802],
])
xl('mal_unitario.xlsx', [
    ['Descripción', 'Cantidad', 'Precio unitario'],
    ['FUSIBLE CILINDRICO 10X38 2A', 20, 1800],
])
print('ok')
