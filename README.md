# Comparador RF

Ferramenta para comparar posições de renda fixa de uma carteira com as oportunidades disponíveis no mercado e avaliar trocas (manter × trocar), líquido de impostos.

É um único arquivo HTML que funciona offline. Basta abrir o `index.html` no navegador. Nenhum dado sai do computador: a carteira e as bases ficam guardadas no armazenamento local do próprio navegador.

> **Novo:** [Plataforma de Renda Fixa](https://romatalon.github.io/comparador-rf/plataforma/) (pasta `plataforma/`): um título novo contra toda a carteira do cliente, com projeções ANBIMA, Focus ou próprias.

## Como usar

1. **Importação → Carteira atual**: cole o texto copiado da plataforma de investimentos e clique em "Conferir carteira" e depois em "Aplicar posições".
2. **Importação → Bases de oportunidades**: selecione as planilhas XLSX de Crédito Privado, Emissão Bancária e Títulos Públicos (pode ser uma, duas ou as três, com qualquer nome). A categoria é reconhecida pelo conteúdo e pode ser corrigida. Cada planilha substitui a base anterior da mesma categoria.
3. **Premissas globais**: data-base, CDI, IPCA, Selic, convenção de prazo e reinvestimento.
4. **Resumo da carteira**: melhor alternativa para cada posição. Clique em uma posição para ver o ranking, o gráfico e a conta detalhada.
5. **Tabelas**: clique no nome da coluna para ordenar (de novo inverte, uma terceira vez volta ao padrão) e use a linha logo abaixo para filtrar por vencimento, taxa, ganho, ROA, rating, risco ou isenção.
6. **Simulador COE / título**: simula COEs e compara a saída antecipada com a troca por títulos da base, ou cadastra um título genérico como posição da carteira.

A pasta `exemplos/` traz três planilhas fictícias com os cabeçalhos da plataforma para testar a importação (38 títulos: crédito privado com e sem cupom, isentos e tributados, emissão bancária e Tesouro). O HTML já abre com essa base e com três carteiras fictícias de exemplo (variada, isentos com e sem cupom, tributados e Tesouro); "Recriar carteiras de exemplo" no menu Cliente as recria.

**Origens** é uma tela própria: liga, desliga ou apaga cada planilha salva. **Importação** só traz carteira e planilhas novas. A data-base começa sempre no dia de hoje.

## Método

- **Horizonte**: a comparação é feita no vencimento da posição atual.
- **Manter**: o bruto na curva rende a taxa de compra até o vencimento, com IR pela tabela regressiva desde a data de aplicação (sem data informada, 15%).
- **Trocar**: venda pelo bruto de venda, menos IR e IOF de saída; o líquido é aplicado no destino, com IR regressivo pelo prazo.
- **Título que vence antes**: o líquido é reinvestido a um % do CDI da premissa até a data de comparação.
- **Título que vence depois**: valor na curva na data de comparação, como se resgatado.
- **Juros e amortizações periódicos**: projetados pagamento a pagamento. Premissas: compra pela taxa ao valor de face; cada amortização paga os juros acumulados; sem percentuais informados, parcelas iguais; sem primeira data, datas contadas a partir do vencimento; cada pagamento paga IR pelo prazo e é reinvestido a % do CDI. O fluxo considerado aparece em "Conferir os valores e o IR" e pode ser corrigido pelo botão de fluxo (na oferta ou em "Revisar posição").
- **CDI e IPCA ao longo do tempo**: fixos ou por período (degraus "até a data X, taxa Y%"; a última linha vale daí em diante). Valem para pós-fixados, IPCA+, reinvestimentos, valor presente e o equilíbrio ("CDI médio ≥ X%" desloca a curva inteira). % do CDI usa a fórmula diária de 252 dias.
- **Prazo**: dias úteis/252 com feriados nacionais (ou dias corridos/365).
- **Ganho a.a.**: vantagem líquida anualizada sobre o Manter, em pontos-base. **Diferença (VP)**: diferença em R$ trazida a valor presente pelo CDI.
- **Precisa de**: nível que zera a diferença. Com o mesmo indexador, a taxa mínima do destino. Com indexadores diferentes, o CDI ou IPCA médio de equilíbrio.
- **Filtros de risco**: só FGC e Tesouro, rating mínimo, prazo máximo além do vencimento atual, mesmo indexador e público qualificado.

## Comparação e exportação

- A comparação pode terminar no vencimento da posição atual (padrão) ou no primeiro vencimento entre posição e alternativa.
- "De onde vem o resultado" separa o rendimento líquido entre o título (juros e principal) e o reinvestimento a % do CDI.
- Exportar a troca em foco ou o resumo de todas em imagem (PNG, via html2canvas, MIT) ou PDF (impressão do navegador), sem ROA.

## CDI pelo Copom

Nas premissas globais, o modo padrão do CDI segue as reuniões do Copom que mudaram a Selic meta desde 2018 (fonte: Banco Central), com CDI = Selic − 0,10 p.p. (ajustável). Dá para incluir reuniões futuras como projeção; a última taxa vale daí em diante.

## Simulador de COE

A tela segue 5 passos: DIE (opcional), tipo de COE, contrato, cenário e cotação de saída. O DIE pode ser aberto em PDF (pdf.js da Mozilla, licença Apache 2.0, embutido para funcionar offline) ou colado como texto; a leitura é por palavras-chave e mostra o trecho de onde saiu cada dado, para conferir antes de aplicar. Exemplos fictícios em `exemplos/exemplo-DIE-*.pdf`.


Valor no vencimento = máx(aplicado × fator da remuneração base + ajuste da estrutura ; aplicado × capital garantido), no espírito do [Caderno de Fórmulas de COE da B3](https://www.b3.com.br/data/files/F9/E5/19/50/D84599100A29E189AC094EA8/CADERNO%20DE%20FORMULAS%20-%20COE.pdf).

- **Estruturas**: participação na alta ou na baixa (strike, teto, limitador, barreira knock-out com rebate), bidirecional, taxa fixa ou alta ilimitada (recebe o maior entre a taxa fixa, ao ano ou no período, e a participação na alta), digital (cupom fixo) e autocall (observações periódicas, gatilho, cupom com memória, barreira de proteção com capital em risco).
- **Estruturas prontas**: alta com teto, alta com knock-out, bidirecional (como o [Bolsa Americana Bidirecional](https://portal-rs.xpi.com.br/arquivos/DIE_XP_BOLSA_AMERICANA_BIDIRECIONAL_20210729.pdf)), taxa fixa ou alta ilimitada, digital, taxa fixa + participação, IPCA+ protegido + participação e autocall.
- **Cenários**: tabela de −50% a +80% do ativo com bruto, retorno, taxa ao ano, equivalente em % do CDI, IR e líquido, além do gráfico de retorno por cenário contra o CDI e contra a melhor troca.
- **Saída antecipada**: defina o preço de recompra pelo valor bruto de venda da plataforma (com a posição atual opcional, para mostrar o deságio implícito), por deságio sobre a posição atual, ou por % do aplicado. O piso teórico (e o spread do emissor) só aparece quando não há posição atual informada. O simulador mostra o piso teórico (valor garantido no vencimento trazido a valor presente a CDI + spread do emissor), calcula a venda com IR regressivo e compara com a compra de cada título da base até o vencimento do COE. Para cada alternativa, mostra em que faixa de variação do ativo o COE ainda ganharia.
- **Comparador completo**: o botão "Comparar no comparador completo" coloca o COE na carteira como um pré equivalente que chega exatamente ao pagamento do cenário escolhido, e usa a mesma tela dos outros títulos (filtros, ordenação, taxas de equilíbrio, títulos personalizados com fluxo).
- **Renda fixa (crédito)**: taxa de proteção pré, % do CDI, CDI+ ou IPCA+, bullet ou com cupons; capital em risco, com simulação de evento de crédito (data e % de recuperação). No bullet os juros acumulam na cota até o vencimento; com cupons, são pagos e a cota volta ao nominal.
- **Taxa fixa ou alta**: só pede a taxa (no período ou ao ano) e se paga o maior dos dois ou a soma; capital protegido, sem teto.
- **Premissas**: barreira observada no vencimento, ou "durante a vida" marcada no cenário; no autocall, a trajetória do ativo é suposta linear até a variação final. Proteção de capital só no vencimento; COE sem FGC.

## Limitações conhecidas

- A curva de CDI/IPCA é informada à mão (não há leitura automática da curva de DI futuro).
- O simulador de COE não precifica as opções: o valor de recompra antecipada precisa vir da plataforma (o piso teórico é só uma referência mínima).
- Não considera custódia, spread de venda futuro nem marcação a mercado do destino.
- A carteira colada não informa a data de aplicação nem o custo para IR de ativos que já amortizaram: informe em "Revisar posição".
- Confirmar disponibilidade e taxa antes de negociar.

Leitor de XLSX: [SheetJS CE](https://sheetjs.com) (embutido no HTML).
