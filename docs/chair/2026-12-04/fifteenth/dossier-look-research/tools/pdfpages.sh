#!/bin/sh
# Render pages of a PDF to PNG for inspection. usage: pdfpages.sh <file.pdf> <out-prefix> <first> <last> [dpi=72]
pdftoppm -r "${5:-72}" -f "$3" -l "$4" -png "$1" "$2"
