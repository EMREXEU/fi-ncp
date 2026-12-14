#!/bin/bash
# Kääntää fi-ncp:n ja asentaa sen palvelimelle.
#
#   ./deploy/deploy.sh test
#   ./deploy/deploy.sh production
#
# SSH-käyttäjän voi antaa ympäristömuuttujalla, jos se eroaa paikallisesta:
#   EMREX_DEPLOY_USER=matti ./deploy/deploy.sh test
#
# Edellyttää, että palvelimelle on asennettu /usr/local/bin/fi-ncp-deploy
# (ks. deploy/fi-ncp-deploy).

set -euo pipefail

ENV=${1:-}
case "$ENV" in
  test)       HOST=test.emrex.csc.fi ;;
  production) HOST=prod.emrex.csc.fi ;;
  *) echo "käyttö: $0 test|production" >&2; exit 1 ;;
esac

[ -n "${EMREX_DEPLOY_USER:-}" ] && HOST="$EMREX_DEPLOY_USER@$HOST"

cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "VIRHE: työhakemistossa on commitoimattomia muutoksia, war:n commit-hash ei vastaisi sisältöä." >&2
  git status --short >&2
  exit 1
fi

echo "Haara: $(git rev-parse --abbrev-ref HEAD), commit: $(git rev-parse --short HEAD)"

if [ "$ENV" = production ]; then
  read -r -p "Asennetaanko TUOTANTOON ($HOST)? Kirjoita 'kyllä': " answer
  [ "$answer" = "kyllä" ] || { echo "Keskeytetty."; exit 1; }
fi

mvn clean install -P"$ENV"

shopt -s nullglob
wars=(target/fi-ncp-*-"$ENV".war)
[ ${#wars[@]} -eq 1 ] || { echo "VIRHE: odotettiin yksi war target-hakemistossa, löytyi ${#wars[@]}" >&2; exit 1; }
WAR=${wars[0]}
NAME=$(basename "$WAR")

echo "Kopioidaan $NAME -> $HOST:/tmp/"
scp "$WAR" "$HOST:/tmp/$NAME"

echo "Asennetaan palvelimella..."
ssh -t "$HOST" "sudo /usr/local/bin/fi-ncp-deploy /tmp/$NAME"
