# Plataforma de Renda Fixa

App de uma página (offline) para o assessor olhar **um título novo** (oferta ou título das planilhas do dia) contra **todas as posições da carteira do cliente**.

Link: https://romatalon.github.io/comparador-rf/plataforma/

## Fluxo
1. **Entrada**: planilhas do dia (base embutida), cliente e projeção (ANBIMA, Focus ou próprias).
2. **Título novo**: oferta cadastrada ou qualquer título das planilhas; início hoje ou na liquidação.
3. **Comparação**: por posição, custo de sair, comparação, outras projeções, gráfico e hexágono; no fim, carteira antes/depois, todos juntos e tabela. Visão **Árvore** com todos os clientes.
4. **Proposta** de 1 página sem ROA.

Fórmulas e Versões ficam em links discretos no topo.

## Como gerar
- `python3 plataforma/anbima.py` baixa a curva ETTJ da ANBIMA mais recente para `src/anbima.json`.
- `python3 plataforma/build.py` monta `plataforma/index.html` a partir de `mesa/index.html` (motor + base do dia) + `src/plat.css`, `src/plat.js`, `src/versoes.html`.
- Dados salvos no navegador com o prefixo `plataformarf.` (separado da Mesa).
