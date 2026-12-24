# planillas de prueba de la v224 (python3 armar_planillas.py)
import openpyxl
def xl(nom, hojas):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    for tit, filas in hojas:
        ws = wb.create_sheet(tit)
        for f in filas: ws.append(f)
    wb.save(nom)
xl('varios.xlsx', [('Lista', [
    ['Proveedor', 'Código', 'Descripción', 'Precio unitario', 'Precio USD'],
    ['Electro Norte', 'F-210', 'FUSIBLE CILINDRICO 10X38 2A', 120, 0.08],
    ['Electro Norte', 'C-416', 'Cable acometido 4x16 mm2 IMSA', 21389.41, 14.2],
    ['Electro Norte', 'G-1', 'Gaseosa cola 2,25 L', 3000, 2],
    ['Richetta', 'P-1038', 'Portafusible tabaquera 10 x 38 mm', 950.5, 0.6],
    ['Richetta', 'J-1500', 'Jabalina copperweld 14,6 x 1500 IRAM 2309', 12500.5, 8.3],
    ['Richetta', 'F-210', 'FUSIBLE CILINDRICO 10X38 2A', 130, 0.09],
])])
xl('por_hoja.xlsx', [
    ('Electro Norte', [['Descripción', 'Precio'], ['FUSIBLE CILINDRICO 10X38 2A', 125]]),
    ('Richetta', [['Descripción', 'Precio'], ['Portafusible tabaquera 10 x 38 mm', 960]]),
])
print('ok')
