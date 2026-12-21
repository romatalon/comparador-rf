# Auditoria dos cálculos

Recalcula de forma independente (Python) os cenários simulados pelo motor do app.

1. `node testes/harness.js` roda o `simulateAsset` do app em 80 combinações (com/sem cupom, isento/tributado, vencimentos iguais/distintos, data de comparação) e grava `app.json`.
2. `python3 testes/ref.py` recalcula cada caso e mostra as diferenças (marca `<<` se passar de R$ 0,01).
3. `h2.js` + `ref2.py` fazem o mesmo para cupom contratual diferente da taxa (ágio/deságio).

Os caminhos dentro dos scripts apontam para /tmp/w e /tmp/audit; ajuste conforme o ambiente. Todos os dados são fictícios.

## Motor atual (Mesa e Plataforma)

`node testes/motor-atual.js && python3 testes/motor-atual.py` compara o app com um recálculo independente em Python: carteiras fictícias × uma amostra das planilhas embutidas, em dias úteis/252, com CDI e IPCA por período, cupons, amortizações, IR e IOF, nas três datas de comparação. O esperado é "divergentes 0".

## Início na liquidação (Plataforma)

`node testes/liquidacao.js && python3 testes/liquidacao.py` refaz a carteira de exemplo contra três ofertas com liquidação futura. O título atual rende a taxa dele sobre o valor de venda até a liquidação, e o líquido entra no título novo. O esperado é diferença zero.
