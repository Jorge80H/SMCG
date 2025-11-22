import json
import csv
import re
from datetime import datetime

# Enlaces únicos de empresas de las 10 páginas
company_links = [
    "https://directorio-empresas.einforma.co/informacion-empresa/amarilo-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-capital-bogota-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/marval-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/arquitectura-concreto-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-colpatria-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/jaramillo-mora-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/urbanizadora-marin-valencia-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/construcciones-marval-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/prodesa-compania-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-capital-medell-nsa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-galias-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/cusezar-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-bolivar-bogota-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/ar-construcciones-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/conaltura-construccion-vivienda-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-solanillas-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-contex-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inacar-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-bolivar-cali-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/urbanizadora-santa-fe-bogota-urbansa-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/construcciones-eyvsas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-melendez-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/construcciones-cfc-asociados-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/morros-eos-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/contratistas-asesores-constructores-conaco-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/alicante-constructores-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/ingeurbe-pds-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/leon-aguilera-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/korner-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-alcabama-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/grupo-normandia-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-agata-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/centro-sur-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-jimenez-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/a-schwitzer-cia-sc",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-arrecifes-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/mensula-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/byb-constructores-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/triada-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/incon-ltda",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-reserva-lago-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/nucleo-constructora-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/apiros-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/proyectamos-edificamos-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-oceanus-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-construcciones-calleja-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/ic-constructora-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-mendebal-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/residere-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-campoamalia-sa"
]

# Función para extraer información de una empresa desde el texto markdown
def extract_company_info(markdown_text, url):
    company_data = {
        'url': url,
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

    # Extraer razón social (del título)
    match = re.search(r'^# (.+?)(?:\n|$)', markdown_text, re.MULTILINE)
    if match:
        company_data['razon_social'] = match.group(1).strip()

    # Extraer teléfono
    match = re.search(r'Teléfono.*?(\d{10,})', markdown_text, re.IGNORECASE)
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
    match = re.search(r'Dirección.*?:(.+?)(?:\[|!|\|)', markdown_text, re.IGNORECASE)
    if match:
        company_data['direccion'] = match.group(1).strip()

    # Extraer NIT
    match = re.search(r'NIT.*?(\d+)', markdown_text, re.IGNORECASE)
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
    match = re.search(r'\| Rango Ventas \| (.+?)(?:\[|$)', markdown_text)
    if match:
        company_data['rango_ventas'] = match.group(1).strip()

    return company_data

# Guardar los enlaces en un archivo JSON
output_data = {
    'fecha_extraccion': datetime.now().isoformat(),
    'total_empresas': len(company_links),
    'company_links': company_links
}

with open('empresas_links.json', 'w', encoding='utf-8') as f:
    json.dump(output_data, f, ensure_ascii=False, indent=2)

print(f"Script preparado. {len(company_links)} enlaces guardados en empresas_links.json")
print("\nAhora se debe ejecutar el scraping con Firecrawl para cada empresa.")
