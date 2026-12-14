# Mesa RF

App novo, separado do Comparador RF: **o mesmo motor da v57**, com as telas reorganizadas pelo desenho aprovado (canvas "Mapa da reorganização").

- Abrir: `mesa/index.html` (offline, um arquivo só) ou pelo GitHub Pages em `/comparador-rf/mesa/`.
- O `index.html` da raiz (Comparador RF) não muda.
- Os dados ficam separados: a Mesa grava no navegador com chaves próprias (`mesarf.*`) e nunca lê nem altera as do Comparador RF (`comparador.*`). "Limpar todo o cache" de um não apaga o outro.

## Mesa RF 2.0: três usos, poucas telas

O app não monta carteira nem faz asset allocation: serve para olhar todas as opções de título e decidir se vale trocar.

- **Topo comum aos três usos**: escolha do uso, busca, Premissas (abre por cima, com a data de comparação), ⚑ Cenário quando ligado, Importação e origens (abre por cima e volta para a mesma tela), Cliente e o painel de filtros único.
- **Nova alocação (1 tela)**: pedido do cliente (valor, prazo, % do CDI, só FGC e Tesouro, não qualificado), gráfico prazo × taxa de todos os títulos, os melhores pelo ganho líquido sobre o CDI em R$, detalhe do título com fluxo de pagamentos e a lista completa recolhida.
- **Realocação (1 tela)**: carteira à esquerda, ordenada pelo maior ganho; à direita a troca (sair de → comprar, manter × trocar, diferença na data e a valor presente, "Precisa de", gráfico, quanto custa sair, riscos e prazos, outras opções clicáveis) e a proposta em PDF ou imagem.
- **Completo**: menu curto (Carteira, Troca, Mapa, Concentração e risco, Mercado do dia, Simulador, Proposta), cada item uma tela inteira, sem abas. A Troca é uma página só, com cenários e equilíbrio pelo Focus no fim.
- **Equilíbrio**: deslocamento da curva das premissas (Focus) em p.p., por indexador (CDI, IPCA e os dois juntos), com choque no prazo todo, só no começo e só no fim. O "Precisa de" usa o mesmo deslocamento.
- **Mesmos números em todo lugar**: a Realocação, o Resumo da carteira, a Troca e a proposta usam a mesma alternativa (a de maior ganho a.a. ou a escolhida).
- **Tela cheia** em todos os gráficos (Esc fecha) e **Colunas ▾** nas tabelas grandes.

## Código

- `mesa/src/mesa.css` e `mesa/src/mesa.js`: a casca nova.
- `python3 mesa/build.py`: recoloca a casca dentro de `mesa/index.html`.
- `python3 mesa/build.py --do-zero`: recria a partir do `index.html` da raiz (v57) com os ajustes do motor (resumo e proposta com a mesma alternativa; proposta com ganho a valor presente).
