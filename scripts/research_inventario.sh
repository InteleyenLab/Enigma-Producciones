#!/bin/bash
# Investigación de especificaciones técnicas para el inventario ENIGMA (Ronda 7)
mkdir -p /home/z/my-project/scripts/research/inventario
cd /home/z/my-project/scripts/research/inventario

declare -A Q=(
  [rcf-evox12]="RCF EVOX 12 specifications power SPL frequency"
  [audiocenter-hdl20a]="AudioCenter HDL 20-A line array active module specifications"
  [audiocenter-ma118]="AudioCenter MA118 active subwoofer 18 inch specifications"
  [audiocenter-s3218a]="AudioCenter S3218A subwoofer specifications"
  [shure-pgadrumkit7]="Shure PGADRUMKIT7 PGA Drum Kit 7 microphones included"
  [ldsystems-mon15a]="LD Systems MON 15 A G3 stage monitor specifications"
  [sennheiser-ewiemg4]="Sennheiser EW IEM G4 in-ear wireless specifications frequency range"
  [sennheiser-p2]="Sennheiser P2 in-ear monitor wireless system"
  [obsidian-nxp]="Obsidian NX-P lighting console ONYX specifications universes"
  [novastar-bx100]="NovaStar BX100 LED video processor specifications"
  [yorkville-monitor]="Yorkville 15 inch powered stage monitor specifications"
  [truss-290]="truss aluminio 290x290 mm F34 especificaciones carga tubo 50mm"
)

for key in "${!Q[@]}"; do
  echo "=== $key : ${Q[$key]}"
  z-ai function -n web_search -a "{\"query\": \"${Q[$key]}\", \"num\": 5}" -o "$key.json" 2>&1 | tail -1
  sleep 1
done
echo "LISTO"
