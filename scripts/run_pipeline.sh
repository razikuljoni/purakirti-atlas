#!/bin/sh
# Purakirti Atlas data pipeline (rerunnable; downloads are cached in
# data/raw/, pass --force to fetch scripts to refetch).
# Requires: python3, requests, lxml, poppler-utils (pdftotext).
set -e
cd "$(dirname "$0")/.."
python3 scripts/fetch_dept.py "$@"
python3 scripts/parse_dept.py
python3 scripts/fetch_wikidata.py "$@"
python3 scripts/fetch_commons.py "$@"
python3 scripts/build_dataset.py
