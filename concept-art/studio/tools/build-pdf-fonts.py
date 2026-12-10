"""Convert the Studio's bundled OFL WOFF2 fonts to TrueType for PDF embedding, plus a metrics table.

Run once when fonts change: python3 concept-art/studio/tools/build-pdf-fonts.py (needs fontTools and brotli,
development-time only). Writes fonts/pdf/*.ttf and fonts/pdf/metrics.json. The PDF writer (src/pdf.js) embeds the
TTF as a Type0/Identity-H font and uses the metrics for glyph ids, advance widths and the font descriptor.
The OFL licences beside the fonts allow embedding.
"""
import json, hashlib
from pathlib import Path
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent.parent / 'fonts'
OUT = HERE / 'pdf'
OUT.mkdir(exist_ok=True)
FILES = {'WSH Display': 'cormorant-garamond-latin-700-normal', 'WSH Text': 'eb-garamond-latin-500-normal', 'WSH Italic': 'eb-garamond-latin-400-italic'}
metrics = {}
for family, stem in FILES.items():
    f = TTFont(HERE / f'{stem}.woff2')
    f.flavor = None
    ttf = OUT / f'{stem}.ttf'
    f.save(ttf)
    upm = f['head'].unitsPerEm
    scale = 1000 / upm
    cmap = dict(f.getBestCmap())
    # The sheets ask for lining figures (font-variant-numeric: lining-nums); apply the font's lnum single
    # substitutions so the PDF uses the same digit glyphs the browser draws.
    if 'GSUB' in f:
        gsub = f['GSUB'].table
        for fr in gsub.FeatureList.FeatureRecord:
            if fr.FeatureTag != 'lnum':
                continue
            for li in fr.Feature.LookupListIndex:
                for st in gsub.LookupList.Lookup[li].SubTable:
                    st = getattr(st, 'ExtSubTable', st)
                    for cp, name in list(cmap.items()):
                        if name in getattr(st, 'mapping', {}):
                            cmap[cp] = st.mapping[name]
    order = f.getGlyphOrder()
    gid = {name: i for i, name in enumerate(order)}
    hmtx = f['hmtx'].metrics
    os2, head = f['OS/2'], f['head']
    metrics[family] = {
        'file': f'pdf/{stem}.ttf', 'sha256': hashlib.sha256(ttf.read_bytes()).hexdigest(),
        'postscriptName': f['name'].getDebugName(6) or stem,
        'ascent': round(os2.sTypoAscender * scale), 'descent': round(os2.sTypoDescender * scale),
        'capHeight': round(getattr(os2, 'sCapHeight', 0) * scale) or 650,
        'bbox': [round(head.xMin * scale), round(head.yMin * scale), round(head.xMax * scale), round(head.yMax * scale)],
        'italicAngle': f['post'].italicAngle, 'bold': os2.usWeightClass >= 600, 'italic': 'italic' in stem,
        'glyphs': {str(cp): [gid[name], round(hmtx[name][0] * scale)] for cp, name in sorted(cmap.items())},
    }
(OUT / 'metrics.json').write_text(json.dumps(metrics, separators=(',', ':')))
print({k: (len(v['glyphs']), v['postscriptName']) for k, v in metrics.items()})
