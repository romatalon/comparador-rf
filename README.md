# Comparador RF

Ferramenta para comparar posições de renda fixa de uma carteira com as oportunidades disponíveis no mercado e avaliar trocas (manter × trocar), líquido de impostos.

É um único arquivo HTML que funciona offline. Basta abrir o `index.html` no navegador. Nenhum dado sai do computador: a carteira e as bases ficam guardadas no armazenamento local do próprio navegador.

## Como usar

1. **Importação → Carteira atual**: cole o texto copiado da plataforma de investimentos e clique em "Conferir carteira" e depois em "Aplicar posições".
2. **Importação → Bases de oportunidades**: selecione as planilhas XLSX de Crédito Privado, Emissão Bancária e Títulos Públicos (pode ser uma, duas ou as três, com qualquer nome). A categoria é reconhecida pelo conteúdo e pode ser corrigida. Cada planilha substitui a base anterior da mesma categoria.
3. **Premissas globais**: data-base, CDI, IPCA, Selic, convenção de prazo e reinvestimento.
4. **Resumo da carteira**: melhor alternativa para cada posição. Clique em uma posição para ver o ranking, o gráfico e a conta detalhada.

A pasta `exemplos/` traz três planilhas fictícias com os cabeçalhos da plataforma para testar a importação. A carteira que vem embutida no HTML também é fictícia.

## Método

- **Horizonte**: a comparação é feita no vencimento da posição atual.
- **Manter**: o bruto na curva rende a taxa de compra até o vencimento, com IR pela tabela regressiva desde a data de aplicação (sem data informada, 15%).
- **Trocar**: venda pelo bruto de venda, menos IR e IOF de saída; o líquido é aplicado no destino, com IR regressivo pelo prazo.
- **Título que vence antes**: o líquido é reinvestido a um % do CDI da premissa até a data de comparação.
- **Título que vence depois**: valor na curva na data de comparação, como se resgatado.
- **Juros e amortizações periódicos**: projetados pagamento a pagamento. Premissas: compra pela taxa ao valor de face; cada amortização paga os juros acumulados; sem percentuais informados, parcelas iguais; sem primeira data, datas contadas a partir do vencimento; cada pagamento paga IR pelo prazo e é reinvestido a % do CDI. O fluxo considerado aparece em "Conferir os valores e o IR" e pode ser corrigido pelo botão de fluxo (na oferta ou em "Revisar posição").
- **Prazo**: dias úteis/252 com feriados nacionais (ou dias corridos/365).
- **Ganho a.a.**: vantagem líquida anualizada sobre o Manter, em pontos-base. **Diferença (VP)**: diferença em R$ trazida a valor presente pelo CDI.
- **Precisa de**: nível que zera a diferença. Com o mesmo indexador, a taxa mínima do destino. Com indexadores diferentes, o CDI ou IPCA médio de equilíbrio.
- **Filtros de risco**: só FGC e Tesouro, rating mínimo, prazo máximo além do vencimento atual, mesmo indexador e público qualificado.

## Limitações conhecidas

- CDI e IPCA são constantes por todo o horizonte (não há curva por vértice).
- Não considera custódia, spread de venda futuro nem marcação a mercado do destino.
- A carteira colada não informa a data de aplicação nem o custo para IR de ativos que já amortizaram: informe em "Revisar posição".
- Confirmar disponibilidade e taxa antes de negociar.

Leitor de XLSX: [SheetJS CE](https://sheetjs.com) (embutido no HTML).
