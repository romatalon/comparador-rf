#!/usr/bin/env python3
"""Monta mesa/index.html: o motor (Comparador RF v57, com os ajustes da Mesa) + a casca em mesa/src.
Uso: python3 mesa/build.py            (atualiza a casca dentro de mesa/index.html)
     python3 mesa/build.py --do-zero  (recria a partir do index.html da raiz, v57)"""
import sys, pathlib, re
here = pathlib.Path(__file__).resolve().parent
out = here / 'index.html'
INI, FIM = '<!-- MESA:INI -->', '<!-- MESA:FIM -->'
if '--do-zero' in sys.argv or not out.exists():
    html = (here.parent / 'index.html').read_text(encoding='utf-8')
    # 1) o Resumo da carteira usa a mesma alternativa da proposta (a escolhida na troca, se houver)
    old = "return {a,i,best,reason:errors.join(' · ')||'Sem alternativa calculável'}"
    assert html.count(old) == 1, 'trecho do resumo não encontrado'
    new = ("{let pk=null;try{pk=sPick(a)}catch(_){}if(best&&pk&&pk!==best.o.uid){const o=model.offers.find(o=>o.uid===pk);"
           "if(o&&sourceAllowed(o.source)&&offerAllowed(a,o,P)){const z=compute(a,o,P);if(z.R.ok)best=z}}}" + old)
    html = html.replace(old, new)
    # 1b) proposta: ganho no vencimento e a valor presente lado a lado (como no Resumo)
    old2 = "signed(R.diff)+'<br><span style=\"font-weight:400;color:#666\">em '+fd(R.T1)+'</span></td></tr>'});"
    assert html.count(old2) == 1, 'trecho da proposta não encontrado'
    html = html.replace(old2, "signed(R.diff)+'<br><span style=\"font-weight:400;color:#666\">em '+fd(R.T1)+'</span></td><td style=\"'+tdr+';color:#1d6b3a;font-weight:700\">'+signed(R.pvDiff)+'<br><span style=\"font-weight:400;color:#666\">valor presente</span></td></tr>'});")
    old3 = "tbl([['Sair de'],['Comprar'],['Valor a investir (líq.)',1],['Ganho líquido',1]],sRows)"
    assert html.count(old3) == 1, 'cabeçalho da proposta não encontrado'
    html = html.replace(old3, "tbl([['Sair de'],['Comprar'],['Valor a investir (líq.)',1],['Ganho líquido na data',1],['Ganho a valor presente',1]],sRows)")
    # 1c) dados separados do Comparador RF: chaves próprias no navegador (prefixo 'mesarf.' em vez de 'comparador.')
    n = html.count("'comparador.")
    assert n >= 10, n
    html = html.replace("'comparador.", "'mesarf.")
    # 2) título
    html = html.replace('<title>Comparador RF | Carteira</title>', '<title>Mesa RF</title>', 1)
else:
    html = out.read_text(encoding='utf-8')
    html = re.sub(re.escape(INI) + r'.*?' + re.escape(FIM), '', html, flags=re.S)
css = (here / 'src' / 'mesa.css').read_text(encoding='utf-8')
js = (here / 'src' / 'mesa.js').read_text(encoding='utf-8')
import base64
vlog = (here / 'src' / 'versoes.html').read_text(encoding='utf-8').strip()
vver = re.search(r'<h3>(v[\d.]+)', vlog).group(1)
venc = base64.b64encode(bytes(c ^ b'xp'[i % 2] for i, c in enumerate(vlog.encode('utf-8')))).decode()
calc = base64.b64encode((here / 'src' / 'calculos.html').read_bytes()).decode()
js = "const MX_VER='" + vver.lstrip('v') + "',MX_LOG='" + venc + "',MX_CALC='" + calc + "';\n" + js
assert '</script' not in js
bp = here / 'src' / 'base.json'
base = bp.read_text(encoding='utf-8') if bp.exists() else ''
assert '</script' not in base
layer = INI + '<style id="mesaCss">' + css + '</style>' + ('<script id="mesaBase" type="application/json">' + base + '</script>' if base else '') + '<script id="mesaJs">' + js + '</script>' + FIM
assert html.rstrip().endswith('</html>')
html = html.rstrip()[:-len('</html>')] + layer + '</html>\n'
out.write_text(html, encoding='utf-8')
print('ok', out, len(html))
