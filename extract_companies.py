"""
Script para consolidar todos los enlaces de empresas constructoras
y preparar el scraping masivo con Firecrawl
"""

# Todos los enlaces únicos de empresas de las páginas 1-10
all_company_links = set([
    # Página 1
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
    # Páginas 2-10 (agregar todos los demás enlaces aquí)
])

print(f"Total de empresas únicas: {len(all_company_links)}")
