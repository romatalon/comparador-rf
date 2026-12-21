#!/usr/bin/env python3
"""Baixa a curva de juros da ANBIMA (ETTJ: pré, IPCA e inflação implícita) e grava plataforma/src/anbima.json
com o CDI e o IPCA implícitos de cada ano (taxas a termo). Rodar antes do build quando quiser atualizar.
Uso: python3 plataforma/anbima.py [dd/mm/aaaa]   (sem data: tenta os últimos 7 dias)"""
import sys, json, pathlib, datetime, urllib.request, urllib.parse
here = pathlib.Path(__file__).resolve().parent
URL = 'https://www.anbima.com.br/informacoes/est-termo/CZ-down.asp'
def get(d):
    body = urllib.parse.urlencode({'Idioma': 'PT', 'Dt_Ref': d, 'saida': 'csv'}).encode()
    with urllib.request.urlopen(urllib.request.Request(URL, data=body), timeout=30) as r:
        return r.read().decode('latin-1')
def parse(txt):
    lines = txt.splitlines(); i = next(k for k, l in enumerate(lines) if l.startswith('Vertices'))
    pre, ii = {}, {}
    for l in lines[i + 1:]:
        c = l.split(';')
        if len(c) < 4 or not c[0].strip(): break
        v = int(c[0].replace('.', ''))
        if c[2].strip(): pre[v] = float(c[2].replace(',', '.'))
        if c[3].strip(): ii[v] = float(c[3].replace(',', '.'))
    return pre, ii
def fwd(curve):
    out, prev = [], 1.0
    for k in range(1, 40):
        v = 252 * k
        if v not in curve: break
        acc = (1 + curve[v] / 100) ** k; out.append(round((acc / prev - 1) * 100, 2)); prev = acc
    return out
dates = [sys.argv[1]] if len(sys.argv) > 1 else [(datetime.date.today() - datetime.timedelta(days=k)).strftime('%d/%m/%Y') for k in range(0, 8)]
for d in dates:
    try:
        txt = get(d); pre, ii = parse(txt)
        if len(pre) > 5: break
    except Exception as e:
        print('falhou', d, e)
else:
    sys.exit('sem curva')
dd, mm, yy = d.split('/')
res = {'data': f'{yy}-{mm}-{dd}', 'ano0': int(yy) + 1, 'cdi': fwd(pre), 'ipca': fwd(ii)}
(here / 'src' / 'anbima.json').write_text(json.dumps(res), encoding='utf-8')
print(res)
