#!/usr/bin/env python3
"""Monta painel/index.html: o motor da Mesa RF (mesa/index.html, sem a casca da Mesa) + a casca do Painel em painel/src.
Uso: python3 painel/build.py"""
import pathlib, re
here = pathlib.Path(__file__).resolve().parent
html = (here.parent / 'mesa' / 'index.html').read_text(encoding='utf-8')
html = re.sub(re.escape('<!-- MESA:INI -->') + r'.*?' + re.escape('<!-- MESA:FIM -->'), '', html, flags=re.S)
# dados separados da Mesa e do Comparador: chaves próprias no navegador
n = html.count("'mesarf.")
assert n >= 5, n
html = html.replace("'mesarf.", "'painelrf.")
# nomes completos nos seletores de opção (o motor cortava em 22 letras)
# ajustes pontuais no motor (nomes completos nos seletores e nas faixas)
import json
for a, z in json.loads((here / 'src' / 'patches.json').read_text(encoding='utf-8')):
    assert html.count(a) >= 1, a
    html = html.replace(a, z)
html = html.replace('<title>Mesa RF</title>', '<title>Painel RF</title>', 1)
css = (here / 'src' / 'painel.css').read_text(encoding='utf-8')
import base64
log = (here / 'src' / 'versoes.html').read_text(encoding='utf-8').strip()
ver = re.search(r'<h3>(v[\d.]+)', log).group(1)
enc = base64.b64encode(bytes(c ^ b'xp'[i % 2] for i, c in enumerate(log.encode('utf-8')))).decode()
motor = (here / 'src' / 'motor.js').read_text(encoding='utf-8')
js = (here / 'src' / 'painel.js').read_text(encoding='utf-8')
js = "const PN_VER='" + ver + "',PN_LOG='" + enc + "';\n" + motor + '\n' + js
assert '</script' not in js
INI, FIM = '<!-- PAINEL:INI -->', '<!-- PAINEL:FIM -->'
layer = INI + '<style id="pnCss">' + css + '</style><script id="pnJs">' + js + '</script>' + FIM
assert html.rstrip().endswith('</html>')
html = html.rstrip()[:-len('</html>')] + layer + '</html>\n'
(here / 'index.html').write_text(html, encoding='utf-8')
print('ok', len(html))
