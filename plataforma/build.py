#!/usr/bin/env python3
"""Monta plataforma/index.html: a Mesa RF inteira (motor + casca, escondida) + a casca da Plataforma em plataforma/src.
Uso: python3 plataforma/build.py   (para atualizar a curva ANBIMA antes: python3 plataforma/anbima.py)"""
import pathlib, re, base64, json
here = pathlib.Path(__file__).resolve().parent
html = (here.parent / 'mesa' / 'index.html').read_text(encoding='utf-8')
# dados separados da Mesa, do Painel e do Comparador: chaves próprias no navegador
n = html.count("'mesarf.")
assert n >= 5, n
html = html.replace("'mesarf.", "'plataformarf.")
html = html.replace('<title>Mesa RF</title>', '<title>Plataforma de Renda Fixa</title>', 1)
css = (here / 'src' / 'plat.css').read_text(encoding='utf-8')
log = (here / 'src' / 'versoes.html').read_text(encoding='utf-8').strip()
ver = re.search(r'<h3>(v[\d.]+)', log).group(1)
enc = base64.b64encode(bytes(c ^ b'xp'[i % 2] for i, c in enumerate(log.encode('utf-8')))).decode()
calc = base64.b64encode((here.parent / 'mesa' / 'src' / 'calculos.html').read_bytes()).decode()
anb = json.loads((here / 'src' / 'anbima.json').read_text(encoding='utf-8'))
js = (here / 'src' / 'plat.js').read_text(encoding='utf-8')
js = "const PF_VER='" + ver + "',PF_LOG='" + enc + "',PF_CALC='" + calc + "';\n" + js
assert '</script' not in js
INI, FIM = '<!-- PLAT:INI -->', '<!-- PLAT:FIM -->'
layer = (INI + '<style id="pfCss">' + css + '</style><script id="pfAnbima" type="application/json">' + json.dumps(anb) +
         '</script><script id="pfJs">' + js + '</script>' + FIM)
assert html.rstrip().endswith('</html>')
html = html.rstrip()[:-len('</html>')] + layer + '</html>\n'
(here / 'index.html').write_text(html, encoding='utf-8')
print('ok', ver, len(html))
