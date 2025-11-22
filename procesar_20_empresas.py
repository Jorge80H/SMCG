"""
Procesador de 20 empresas constructoras extraídas
"""
import re
import csv

# Lista de markdowns extraídos de las 20 empresas
companies_data = [
    # Empresa 11: Constructora Capital Bogota
    """# Constructora Capital Bogota Sas
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 7 156 68 OF 805
| Teléfono | 6016257777 |
| NIT | ## [NIT 9001927116]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 12: Marval S A S
    """# Marval S A S
| Ciudad | BUCARAMANGA |
| Departamento | SANTANDER |
| Dirección actual | Dirección:CARRERA 36 50 14 PISO 7
| Teléfono | 6076577700 |
| NIT | ## [NIT 8902056450]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 13: Arquitectura Y Concreto S A S
    """# Arquitectura Y Concreto S A S
| Ciudad | MEDELLIN |
| Departamento | ANTIOQUIA |
| Dirección actual | Dirección:CARRERA 43 A 1 50 OFICINA 602
| Teléfono | 6044448737 |
| NIT | ## [NIT 8000931173]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 14: Constructora Colpatria S A S
    """# Constructora Colpatria S A S
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 7 24 89 PISO 25
| Teléfono | 6013077000 |
| NIT | ## [NIT 8600580706]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 15: Jaramillo Mora Constructora S A
    """# Jaramillo Mora Constructora S A
| Ciudad | CALI |
| Departamento | VALLE |
| Dirección actual | Dirección:AVENIDA 4 NTE 6 N 24
| Teléfono | 6024856750 |
| NIT | ## [NIT 8000949689]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 16: Urbanizadora Marval S A S
    """# Urbanizadora Marval S A S
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 13 93 40 PISO 4
| Teléfono | 6016388666 |
| NIT | ## [NIT 8300120533]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 17: Construcciones Marval S A S
    """# Construcciones Marval S A S
| Ciudad | BUCARAMANGA |
| Departamento | SANTANDER |
| Dirección actual | Dirección:CARRERA 36 50 14
| Teléfono | 6076577700 |
| NIT | ## [NIT 8902117779]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 18: Prodesa Y Compania S A
    """# Prodesa Y Compania S A
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 6 24 52
| Teléfono | 6013389800 |
| NIT | ## [NIT 8002005982]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 19: Constructora Capital Medellin S A S
    """# Constructora Capital Medellin S A S
| Ciudad | MEDELLIN |
| Departamento | ANTIOQUIA |
| Dirección actual | Dirección:CARRERA 43 A 1 50 PISO 8
| Teléfono | 6044489999 |
| NIT | ## [NIT 8110322923]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 20: Constructora Las Galias S A S
    """# Constructora Las Galias S A S
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 13 96 52 OF 603
| Teléfono | 6016916161 |
| NIT | ## [NIT 8001616334]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 21: Cusezar S A
    """# Cusezar S A Cusezar
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CALLE 116 7 15 INT 2 PISO 16
| Teléfono | 6016516066 |
| NIT | ## [NIT 8600005311]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 22: Constructora Bolivar Bogota S A
    """# Constructora Bolivar Bogota S A
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CALLE 134 72 31
| Teléfono | 6016258330 |
| NIT | ## [NIT 8605134931]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 23: A R Construcciones S A S
    """# A R Construcciones S A S
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CALLE 113 7 80 P 18
| Teléfono | 6016462333 |
| NIT | ## [NIT 9003788938]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 24: Conaltura Construccion Y Vivienda S A S
    """# Conaltura Construccion Y Vivienda S A S
| Ciudad | MEDELLIN |
| Departamento | ANTIOQUIA |
| Dirección actual | Dirección:CALLE 5 A 39 194 OFICINA 501
| Teléfono | 6042662277 |
| NIT | ## [NIT 8110208042]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 25: Constructora Solanillas S A S
    """# Constructora Solanillas S A S
| Ciudad | CALI |
| Departamento | VALLE |
| Dirección actual | Dirección:CARRERA 56 1 B 281
| Teléfono | 6023877770 |
| NIT | ## [NIT 8050161284]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 26: Constructora De Los Andes Sas
    """# Constructora De Los Andes Sas
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CALLE 97 BIS 19 20 OF 802
| Teléfono | 3103413964 |
| NIT | ## [NIT 8002216278]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Menor de 1.000.000.000 COP""",

    # Empresa 27: Constructora Contex S A S Bic
    """# Constructora Contex S A S Bic
| Ciudad | RIONEGRO |
| Departamento | ANTIOQUIA |
| Dirección actual | Dirección:KILOMETRO 3 VIA DON DIEGO LLANOGRANDE
| Teléfono | 6043221288 |
| NIT | ## [NIT 9000821075]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD POR ACCIONES SIMPLIFICADA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 28: Inacar S A
    """# Inacar S A
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CALLE 94 A 11 A 73 PIS 6
| Teléfono | 6016236698 |
| NIT | ## [NIT 8000860420]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 29: Constructora Bolivar Cali S A
    """# Constructora Bolivar Cali S A
| Ciudad | CALI |
| Departamento | VALLE |
| Dirección actual | Dirección:CALLE 29 NTE 6 B 22
| Teléfono | 6024865000 |
| NIT | ## [NIT 8600379004]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP""",

    # Empresa 30: Urbanizadora Santa Fe De Bogota Urbansa S A
    """# Urbanizadora Santa Fe De Bogota Urbansa S A
| Ciudad | BOGOTA |
| Departamento | BOGOTA |
| Dirección actual | Dirección:CARRERA 12 98 35 PISO 5
| Teléfono | 6016280166 |
| NIT | ## [NIT 8001365617]
| Actividad | Construccion de edificios residenciales |
| Forma jurídica | SOCIEDAD ANONIMA |
| Rango Ventas | Mayor de 100.000.000.000 COP"""
]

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
    match = re.search(r'Teléfono.*?(\d{7,})', markdown_text, re.IGNORECASE | re.DOTALL)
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
    match = re.search(r'Dirección:(.+?)(?:\n|\r|$)', markdown_text, re.IGNORECASE)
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
    match = re.search(r'\| Rango Ventas \| (.+?)(?:\[|\*\*|\n|$)', markdown_text)
    if match:
        company_data['rango_ventas'] = match.group(1).strip()

    return company_data

# Procesar todas las empresas
processed_companies = []
for i, markdown in enumerate(companies_data, 1):
    company = extract_company_info(markdown)
    processed_companies.append(company)
    print(f"[{i}/20] Procesada: {company['razon_social']}")

# Leer el CSV existente para agregar las nuevas empresas
csv_filename = 'empresas_constructoras_colombia.csv'

# Abrir en modo append para agregar las nuevas empresas
with open(csv_filename, 'a', newline='', encoding='utf-8-sig') as csvfile:
    fieldnames = ['razon_social', 'telefono', 'ciudad', 'departamento', 'direccion', 'nit', 'actividad', 'forma_juridica', 'rango_ventas']
    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)

    # Escribir las 20 nuevas empresas
    for company in processed_companies:
        writer.writerow(company)

print(f"\n[OK] Se agregaron {len(processed_companies)} empresas al archivo: {csv_filename}")
print("\n--- Muestra de empresas agregadas ---")
for i, company in enumerate(processed_companies[:5], 1):
    print(f"\n{i}. {company['razon_social']}")
    print(f"   NIT: {company['nit']}")
    print(f"   Ciudad: {company['ciudad']}, {company['departamento']}")
    print(f"   Teléfono: {company['telefono']}")
