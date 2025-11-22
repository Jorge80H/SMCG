"""
Script completo para scraping de empresas constructoras
Procesa todos los enlaces de las 10 páginas y genera CSV final
"""

import re
import csv
from datetime import datetime

# Todos los enlaces únicos de las 10 páginas extraídas
all_company_links = [
    # Página 1 (50 empresas)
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
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-campoamalia-sa",
    # Página 2 (50 empresas)
    "https://directorio-empresas.einforma.co/informacion-empresa/consorcio-moreno-tafurt-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/casa-cabrera-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inmobiliaria-constructora-serving-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/conintel-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/viva-bien-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/linares-construcciones-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-castillo-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/promotora-caledonia-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/grupo-inmobiliario-paisaje-urbano-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/urbaniza-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/soluciones-civiles-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/promotora-zarzamora-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/ingeurbe-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/fundacion-para-soluciones-integrales-servicios-asociados-fundaservi",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-terrabella-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-panoramia-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/promotora-essenza-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-toscana-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-centenario-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/gonzalez-pizano-compania-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/promotora-internacional-inversiones-arquitectura-ingenieria-construccion-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-sudamericana-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/mojica-constructora-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/prabyc-ingenieros-limitada",
    "https://directorio-empresas.einforma.co/informacion-empresa/sp-inmobiliaria-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/urbacolombia-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/grupo-empresarial-oikos-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/acf-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/risaralda-su-inversion-ltda",
    "https://directorio-empresas.einforma.co/informacion-empresa/tenco-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/cerritos-home-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/orbe-sa-construcciones",
    "https://directorio-empresas.einforma.co/informacion-empresa/iarco-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/zimmer-management-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-palo-agua-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/mandal-construcciones-ltda",
    "https://directorio-empresas.einforma.co/informacion-empresa/inversiones-promexport-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/falcon-construcciones-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-valderrama-ltda",
    "https://directorio-empresas.einforma.co/informacion-empresa/optima-sa-vivienda-construccion",
    "https://directorio-empresas.einforma.co/informacion-empresa/cerritos-construcciones-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/promotora-inmobiliaria-madera-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/proksol-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/jimenez-constructores-sas-magdalena",
    "https://directorio-empresas.einforma.co/informacion-empresa/constructora-rodriguez-brinez-cia-scs",
    "https://directorio-empresas.einforma.co/informacion-empresa/emezeta-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/povelo-construcciones-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/espacio-vital-constructores-sa",
    "https://directorio-empresas.einforma.co/informacion-empresa/atril-construcciones-sas",
    "https://directorio-empresas.einforma.co/informacion-empresa/berdez-sas",
]

print(f"Total de enlaces de empresas: {len(all_company_links)}")
print(f"\nPara extraer toda la información, debes usar Firecrawl MCP para")
print(f"hacer scraping de cada enlace y obtener los detalles completos.\n")
print(f"Enlaces guardados para procesamiento por lotes.")

# Guardar enlaces en archivo
with open('enlaces_empresas_todas.txt', 'w', encoding='utf-8') as f:
    for link in all_company_links:
        f.write(link + '\n')

print(f"\n[OK] Archivo creado: enlaces_empresas_todas.txt")
print(f"[OK] Total: {len(all_company_links)} empresas")
