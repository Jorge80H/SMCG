"""
Procesador de datos de empresas constructoras
Extrae información estructurada desde markdown y genera CSV
"""

import re
import csv
from datetime import datetime

# Datos de muestra extraídos (se agregarán más después del scraping completo)
companies_markdown = []

def extract_company_info(markdown_text):
    """Extrae información de una empresa desde el texto markdown"""
    company_data = {
        'razon_social': '',
        'telefono': '',
        'ciudad': '',
        'departamento': '',
        'direccion': '',
        'nit': '',
        'actividad': '',
        'forma_juridica': '',
        'rango_ventas': ''
    }

    # Extraer razón social (del título h1)
    match = re.search(r'^# (.+?)$', markdown_text, re.MULTILINE)
    if match:
        company_data['razon_social'] = match.group(1).strip()

    # Extraer teléfono
    match = re.search(r'Teléfono.*?(\d{10,})', markdown_text, re.IGNORECASE | re.DOTALL)
    if match:
        company_data['telefono'] = match.group(1).strip()

    # Extraer ciudad
    match = re.search(r'\| Ciudad \| (.+?) \|', markdown_text)
    if match:
        company_data['ciudad'] = match.group(1).strip()

    # Extraer departamento
    match = re.search(r'\| Departamento \| (.+?) \|', markdown_text)
    if match:
        company_data['departamento'] = match.group(1).strip()

    # Extraer dirección
    match = re.search(r'Dirección:(.+?)(?:!|\[)', markdown_text, re.IGNORECASE)
    if match:
        company_data['direccion'] = match.group(1).strip()

    # Extraer NIT
    match = re.search(r'NIT (\d+)', markdown_text, re.IGNORECASE)
    if match:
        company_data['nit'] = match.group(1).strip()

    # Extraer actividad
    match = re.search(r'\| Actividad \| (.+?) \|', markdown_text)
    if match:
        company_data['actividad'] = match.group(1).strip()

    # Extraer forma jurídica
    match = re.search(r'\| Forma jurídica \| (.+?) \|', markdown_text)
    if match:
        company_data['forma_juridica'] = match.group(1).strip()

    # Extraer rango de ventas
    match = re.search(r'\| Rango Ventas \| (.+?)(?:\[|\*\*)', markdown_text)
    if match:
        company_data['rango_ventas'] = match.group(1).strip()

    return company_data

# Ejemplo de uso con empresas de prueba
test_data = [
    """# Consorcio Moreno Tafurt S A
| Razón Social | Consorcio Moreno Tafurt S A |
| Teléfono | ## Teléfono  de Consorcio Moreno Tafurt S A  6028880182 |
| Ciudad | CALI |
| Departamento | VALLE |
| Dirección actual | Dirección:CALLE 6 NTE 2 36 TO B OF 401![como_llegar.png]
| NIT | ## [NIT 8050265004]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Entre 20.000.000.000 y 100.000.000.000 COP [**Consultar**]""",

    """# Casa Cabrera S A S
| Razón Social | Casa Cabrera S A S |
| Teléfono | ## Teléfono  de Casa Cabrera S A S  3174288278 |
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 12 A 83 75 OFICINA 501![como_llegar.png]
| NIT | ## [NIT 9014139202]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Entre 20.000.000.000 y 100.000.000.000 COP [**Consultar**]"""
]

# Procesar datos de prueba
processed_companies = []
for markdown in test_data:
    company = extract_company_info(markdown)
    processed_companies.append(company)

# Crear archivo CSV
csv_filename = f'empresas_constructoras_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'

with open(csv_filename, 'w', newline='', encoding='utf-8-sig') as csvfile:
    fieldnames = ['razon_social', 'telefono', 'ciudad', 'departamento', 'direccion', 'nit', 'actividad', 'forma_juridica', 'rango_ventas']
    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)

    writer.writeheader()
    for company in processed_companies:
        writer.writerow(company)

print(f"[OK] Archivo CSV creado: {csv_filename}")
print(f"[OK] Total empresas procesadas: {len(processed_companies)}")
print("\n--- Vista previa ---")
for i, company in enumerate(processed_companies[:3], 1):
    print(f"\n{i}. {company['razon_social']}")
    print(f"   NIT: {company['nit']}")
    print(f"   Ciudad: {company['ciudad']}, {company['departamento']}")
    print(f"   Teléfono: {company['telefono']}")
