"""Cut Recursive (SIL OFL 1.1) into three fixed styles, each with only the weight axis left.

Recursive is one variable font with MONO and CASL axes. Browsers can set those axes on
page text, but xterm measures its cells without them, and a font whose name already means
monospace is simpler everywhere. Run after updating @fontsource-variable/recursive:

    python3 -m venv .venv && .venv/bin/pip install fonttools brotli
    .venv/bin/python scripts/make-fonts.py
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'node_modules/@fontsource-variable/recursive/files/recursive-latin-full-normal.woff2'
OUT = ROOT / 'src/lib/assets/fonts'

STYLES = {
    'recursive-sans': ('Recursive Sans', {'MONO': 0, 'CASL': 0}),
    'recursive-mono': ('Recursive Mono', {'MONO': 1, 'CASL': 0}),
    'recursive-casual': ('Recursive Mono Casual', {'MONO': 1, 'CASL': 1}),
}

for file, (family, axes) in STYLES.items():
    font = TTFont(SRC)
    limits = {**axes, 'slnt': 0, 'CRSV': 0.5, 'wght': (400, 800)}
    font = instantiateVariableFont(font, limits, updateFontNames=False)
    names = font['name']
    for rec in list(names.names):
        if rec.nameID in (1, 16):
            names.setName(family, rec.nameID, rec.platformID, rec.platEncID, rec.langID)
        elif rec.nameID in (4,):
            names.setName(family + ' Regular', rec.nameID, rec.platformID, rec.platEncID, rec.langID)
        elif rec.nameID == 6:
            names.setName(family.replace(' ', '') + '-Regular', rec.nameID, rec.platformID, rec.platEncID, rec.langID)
    font.flavor = 'woff2'
    out = OUT / f'{file}.woff2'
    font.save(out)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, 'KB')
