#!/usr/bin/env python3
"""Converte le pagine delle dispense in immagini WebP (public/dispense/pNNN.webp).
Uso: python3 scripts/render_pages.py <dispense.pdf>   (richiede poppler-utils e Pillow)"""
import sys, os, subprocess, tempfile
from PIL import Image
pdf = sys.argv[1]; out = 'public/dispense'; os.makedirs(out, exist_ok=True)
n = int([l for l in subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout.splitlines() if l.startswith('Pages')][0].split()[1])
with tempfile.TemporaryDirectory() as tmp:
    for i in range(1, n + 1):
        subprocess.run(['pdftoppm', '-r', '115', '-f', str(i), '-l', str(i), '-png', '-singlefile', pdf, f'{tmp}/p'], check=True)
        Image.open(f'{tmp}/p.png').convert('RGB').save(f'{out}/p{i:03d}.webp', 'WEBP', quality=72, method=4)
        if i % 50 == 0: print(i, '/', n)
print('fatto:', n, 'pagine')
