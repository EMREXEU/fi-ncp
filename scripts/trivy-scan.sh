#!/bin/bash
# Tarkistaa fi-ncp:n riippuvuudet (pom.xml ja package-lock.json) tunnettujen
# haavoittuvuuksien varalta ja kirjoittaa löydökset korjausversioineen
# tekstitiedostoon scripts/trivy-reports/trivy-raportti-VVVV-KK-PP.txt.
#
#   ./scripts/trivy-scan.sh                  kaikki vakavuustasot
#   ./scripts/trivy-scan.sh HIGH,CRITICAL    vain annetut tasot
#
# Edellyttää, että trivy on asennettu (https://trivy.dev) ja verkkoyhteys toimii:
# trivy päivittää haavoittuvuuskantansa itse.

set -euo pipefail

SEVERITY=${1:-UNKNOWN,LOW,MEDIUM,HIGH,CRITICAL}

command -v trivy >/dev/null || { echo "VIRHE: trivy puuttuu, asennusohje: https://trivy.dev" >&2; exit 1; }

cd "$(dirname "$0")/.."

mkdir -p scripts/trivy-reports
REPORT="scripts/trivy-reports/trivy-raportti-$(date +%F).txt"

trivy fs --scanners vuln --format table --severity "$SEVERITY" \
  --skip-dirs target --skip-dirs '**/node_modules' \
  --output "$REPORT" .

echo "Raportti: $PWD/$REPORT"
