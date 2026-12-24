# arma las planillas de prueba de la v223 (python3 armar_planillas.py)
import openpyxl
def xl(nom, filas):
    wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Lista'
    for f in filas: ws.append(f)
    wb.save(nom)
xl('lista.xlsx', [
    ['Lista de precios ELECTRO NORTE — precios sin IVA'], [],
    ['Código', 'Descripción', 'Unidad', 'Precio unitario'],
    ['F-210', 'FUSIBLE CILINDRICO 10X38 2A', 'u', 120],
    ['P-1038', 'Portafusible tabaquera 10 x 38 mm', 'u', 950.5],
    ['J-1500', 'Jabalina copperweld 14,6 x 1500 IRAM 2309', 'u', '12.500,50'],
    ['G-1', 'Gaseosa cola 2,25 L', 'u', 3000],
    ['T-9', 'Tornillo autoperforante 8 x 1', 'u', 50],
])
xl('sin_titulos.xlsx', [
    ['ORDEN DE COMPRA N° 4455 — Proveedor: Richetta'],
    ['FUSIBLE CILINDRICO 10X38 2A', 20, '$ 130,00'],
    ['Gaseosa cola 2,25 L', 2, '$ 3.000,00'],
])
open('lista.csv', 'w', encoding='utf-8').write('Código;Descripción;Precio c/IVA\nF-210;FUSIBLE CILINDRICO 10X38 2A;"145,20"\nG-1;Gaseosa cola 2,25 L;3000\n')
open('viejo.xls', 'wb').write(bytes([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]) + b'\0' * 504)
print('ok')
