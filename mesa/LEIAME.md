# Mesa RF

App novo, separado do Comparador RF: **o mesmo motor da v57**, com as telas reorganizadas pelo desenho aprovado (canvas "Mapa da reorganização").

- Abrir: `mesa/index.html` (offline, um arquivo só) ou pelo GitHub Pages em `/comparador-rf/mesa/`.
- O `index.html` da raiz (Comparador RF) não muda.
- Os dados ficam separados: a Mesa grava no navegador com chaves próprias (`mesarf.*`) e nunca lê nem altera as do Comparador RF (`comparador.*`). "Limpar todo o cache" de um não apaga o outro.

## O que muda (sem tirar nenhum gráfico, filtro ou análise)

- **Um menu só nos três modos**: Cliente (Carteira, Trocas, Proposta), Mercado (Mercado do dia, Nova alocação, Simulador), Base (Premissas, Importação e origens, Clientes, Versões). O modo (Nova alocação, Realocação, Completo) só escolhe por onde o app começa.
- **Topo fixo**: busca, Premissas (fonte da projeção, reinvestimento, data de comparação), ⚑ Cenário quando ligado, Importação, Cliente e filtros ativos.
- **Painel de filtros único**: vale para trocas, Mercado do dia e Nova alocação (rating, público e "Só FGC e Tesouro" ligados entre si; filtros de título do Mercado também filtram as alternativas das trocas).
- **Carteira** em abas: Resumo, Mapa, Concentração, Risco de juros, Saída e preço, Escada de vencimentos.
- **Troca** em abas: Resumo, No tempo, Alternativas, Cenários, Valores e IR, Saída e preço.
- **Equilíbrio** (aba Cenários): deslocamento da curva das premissas (Focus) em p.p., por indexador (CDI, IPCA e os dois juntos), com choque no prazo todo, só no começo e só no fim. O "Precisa de" das tabelas usa o mesmo deslocamento.
- **Mesmos números em todo lugar**: o Resumo da carteira e a proposta usam a mesma alternativa (a de maior ganho a.a. ou a escolhida na troca); ganho na data e a valor presente lado a lado.
- **Tela cheia** em todos os gráficos (Esc fecha) e **Colunas ▾** nas tabelas (sem quebra de linha e sem rolagem lateral).

## Código

- `mesa/src/mesa.css` e `mesa/src/mesa.js`: a casca nova.
- `python3 mesa/build.py`: recoloca a casca dentro de `mesa/index.html`.
- `python3 mesa/build.py --do-zero`: recria a partir do `index.html` da raiz (v57) com os ajustes do motor (resumo e proposta com a mesma alternativa; proposta com ganho a valor presente).
