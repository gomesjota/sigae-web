# SIGAE WEB - Relatório de decisões arquiteturais e análise de complexidade

Universidade de Vassouras - Engenharia de Software

Disciplina: Estrutura de Dados Avançados

## 1. Decisões arquiteturais

O sistema foi desenvolvido em HTML, CSS e JavaScript puro, separando a interface, as regras de negócio e as estruturas de dados. Os registros e contadores são armazenados em JSON no localStorage e os índices são reconstruídos ao iniciar a aplicação. As estruturas compartilham referências aos mesmos objetos, evitando as cópias divergentes. Vetores são utilizados como armazenamento auxiliar e Set é utilizado na validação, não como substituto dos índices implementados.

## 2. Tabela Hash - Busca por identificador

A tabela Hash foi escolhida para encontrar pacientes e médicos por ID. A sua implementação emprega 101 buckets e a função de dispersão id%101. As colisões são resolvidas através do encadeamento em vetores, comparando os identificadores dentro do bucket. Os IDs são únicos dentro de cada categoria.

Uma busca sequencial foi descartada por exigir a consulta de até todos os registros. A AVL também permitiria buscas eficientes, mas a Hash oferece acesso direto ao bucket e não exige rotações.

- Inserção, busca, remoção e atualização: O(1 + n/101) esperado sob distribuição uniforme.
- Pior caso: O(n), quando os registros se concentram no mesmo bucket.
- Espaço: O(n + 101).
- Manutenção: comparação dos IDs e tratamento de colisões. Não há redimensionamento automático, portanto o custo cresce com a quantidade de registros.

## 3. Árvore AVL - Organização cronológica

A AVL mantém os pacientes ordenados pelo horário de chegada e, no empate, pelo menor ID. O balanceamento é mantido por rotações simples ou duplas. Os registros concluídos e cancelados ficam na árvore para consulta histórica.

Uma árvore binária de busca comum foi descartada porque inserções ordenadas podem gerar uma árvore degenerada, com operações O(n). A AVL mantém altura logarítmica.

- Inserção e remoção: O(log n), inclusive no pior caso.
- Busca pela chave: O(log n) como propriedade da AVL; no sistema, a busca por ID é realizada pela Hash.
- Percurso cronológico: O(n).
- Rotação individual: O(1).
- Espaço: O(n).
- Manutenção: atualização das alturas e balanceamento. Alterações em campos que não fazem parte da chave não exigem reorganização; alterar a chave exigiria remoção e reinserção em O(log n).

## 4. Min Heap - Prioridade dos pacientes

O primeiro Min Heap organiza os pacientes aguardando atendimento. A prioridade considera o menor nível de risco, seguido do menor horário de chegada e do menor ID. O paciente prioritário permanece na raiz.

Uma fila FIFO foi descartada porque não respeitaria a gravidade dos atendimentos. Um vetor ordenado também foi considerado, mas suas inserções podem exigir deslocamentos de O(n).

- Inserção e extração da raiz: O(log n).
- Consulta do próximo paciente: O(1).
- Busca por ID dentro do Heap: O(n).
- Remoção arbitrária e reclassificação: O(n) no pior caso, devido à busca linear seguida de ajuste O(log n).
- Exibição da fila ordenada: O(n log n), utilizando uma cópia do Heap.
- Espaço: O(n).
- Manutenção: comparações e trocas para preservar a propriedade do Heap. A reclassificação remove o registro antes de alterar o risco e reinseri-lo.

## 5. Min Heap - Distribuição dos médicos

O segundo Min Heap contém somente médicos disponíveis. A seleção considera o menor número de consultas concluídas, seguido da atribuição mais antiga e do menor ID. Médicos que nunca receberam pacientes possuem ordem de atribuição zero.

Uma busca linear entre todos os médicos foi descartada porque exigiria O(m) a cada seleção. O Heap permite consultar diretamente o profissional prioritário.

- Inserção e extração da raiz: O(log m).
- Consulta do próximo médico: O(1).
- Busca por ID dentro do Heap: O(m).
- Remoção arbitrária e atualização de prioridade: O(m) no pior caso, devido à busca linear seguida de ajuste.
- Espaço: O(m).
- Manutenção: remoção do médico quando inicia um atendimento e reinserção quando volta a ficar disponível. A contagem aumenta somente após a conclusão da consulta.

## 6. Consistência e regras de negócio

A prioridade do paciente é fixada antes de ser atribuído um médico. Se não há médico disponível o paciente fica em espera. Médicos ocupados não recebem pacientes simultaneamente. O desfazer faz com que o paciente retorne para a lista de espera com seu horário de chegada original e o médico fica disponível. Os cancelamentos e desfechos não incrementam o contador de consultas realizadas. A validação verifica identificadores, vínculos, contadores, composição dos heaps, propriedade de prioridade e ordem cronológica. A interface restaura o estado anterior de todas as operações, quando uma operação falha.

## 7. Complexidade geral e limitações

Nas análises precedentes, n representa o numero de pacientes e m o numero de medicos ou o tamanho respectivo da estrutura quando aplicavel.

A seleçäo e extracao de proximo paciente e proximo medico tem custo O(log n + log m) no núcleo da operação. A complexidade total da aplicacao tambem compreende validacao, persistencia e renderizacao.

A validacao global pode chegar a O(n² + m² + n m), no pior caso, devido a buscas, colisoes e validacao de registros. A serializacao dos registros e contadores representa um custo O(n + m). A apresentacao da fila tambem implica custos incrementais porque as posições são recalcada na interface.

O sistema e uma simulação academica local, sem servidor, sem autenticacao e sem controle de concorrência entre usuarios. Os tempos apresentados no panel tecnico são indicativos e não representam garantias de desempenho.

## 8. Testes

Testa chegadas fora de ordem, empates, ausência de médicos disponíveis, distribui atendimentos, termina, cancela, desfaz, reclassifica, reconstrói índices, colisões na hash, ordena na AVL.

Teste com `node testes.js`. Evidências na tela e no arquivo evidencias.txt.

Use dados fictícios exclusivamente. Não tem finalidade de atendimento ou clínica.
