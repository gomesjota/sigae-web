# SIGAE WEB - Sistema Inteligente de Gerenciamento de Atendimentos de Emergência

- Instituição: Universidade de Vassouras
- Curso: Engenharia de Software
- Disciplina: Estrutura de Dados Avançados
- Alunos: Carlos Eduardo Lima Pessól, Jhonata Costa Ramos, João Pedro Quadros Gomes da Silva, Matheus Pereira de Lima
- Ano: 2026

## 1. Introdução

O SIGAE WEB foi desenvolvido para simular o gerenciamento de atendimentos hospitalares de urgência, organizando o fluxo de pacientes e a distribuição de atendimentos entre os médicos disponíveis.
A proposta do projeto é aplicar os conhecimentos adquiridos na disciplina Estrutura de Dados Avançados em uma situação prática, utilizando estruturas que auxiliem a organização, busca e tratamento das informações.

## 2. Desenvolvimento do sistema

O sistema foi criado com HTML, CSS e JavaScript, sem a utilização de nenhuma framework. O código foi estruturado segundo conceitos de programação orientada a objetos, dividindo a parte de apresentação,
de estrutura de dados, de regras de negócio. O sistema se inicia pelo cadastro do paciente, que entra com seu nome, com seu horário de chegada e seu classificado de risco. Com essas informações,
o paciente é colocado numa lista de espera, em ordem de prioridade. O distribuidor automático de atendimentos é com base na disponibilidade dos médicos e num contingente de consultas concluídas por profissional.

Entre as principais funcionalidades desenvolvidas, estão:

- Cadastro dos pacientes e dos médicos.
- Classificação de risco e reclassificação de risco.
- Gerenciamento da fila de espera.
- Distribuição automática de atendimentos.
- Controle da disponibilidade dos médicos.
- Conclusão, cancelamento e desfazimento de atendimento.
- Consulta ao histórico dos registros.
- Visualização das estruturas de dados.
- Exportação e restauração de arquivos de backup.

## 3. Estruturas de dados utilizadas

Foram utilizadas três estruturas de dados durante o desenvolvimento, implementadas manualmente com JavaScript.

- Tabela Hash: usada para buscar pacientes e médicos através de seu identificador, com tratamento de colisões pelo método de encadeamento.

- Árvore AVL: responsável por organizar os registros cronologicamente de cada paciente, mantendo a árvore balanceada por meio de rotações.

- Min Heap: responsável pela organização da fila de espera de pacientes e pela distribuição de atendimentos dentre os médicos disponíveis. Implementamos dois heaps distintos, com critérios diferentes de prioridade.

Escolhemos estas estruturas com base nas necessidades de cada operação, buscando otimizar a organização e o processamento dos registros.

## 4. Regras de funcionamento

A prioridade dos pacientes é determinada inicialmente pela classificação de risco, em seguida pelo horário de chegada e pelo identificador do paciente.

Os níveis de classificação são:

- Nível 1 - Emergência.
- Nível 2 - Muito urgente.
- Nível 3 - Urgente.
- Nível 4 - Pouco urgente.
- Nível 5 - Não urgente.

Na atribuição de médicos, leva-se em conta a quantidade de consultas encerradas, a ordem da última atribuição de assistência e o código do médico.
Se não houver médico disponível, o paciente fica em fila de espera, evitando alterações indevidas nos dados.

## 5. Armazenamento das informações

Armazenado no localStorage, permite que os dados persistam no navegador mesmo após o encerramento e a atualização da página. Quando o sistema é iniciado novamente,
os registros armazenados são reavaliados eas estruturas de dados são reconstruídas. Foi possível também exportar e restaurar backups no formato JSON.

## 6. Organização do projeto

- index.html - Estrutura da interface.
- style.css - Estilização do sistema.
- estruturas.js - Implementação das estruturas de dados.
- sistema.js - Regras de negócio.
- app.js - Funcionamento e integração da interface.
- testes.js - Implementação dos testes automatizados.
- evidencias.txt - Resultados da execução dos testes.
- README.md - Documentação do projeto.

## 7. Execução e testes

Para usar o sistema, basta baixar os arquivos do repositório e abrir o index.html em um navegador. Pode-se utilizar também a extensão Live Server do Visual Studio Code.
Foram desenvolvidos oito testes automatizados para a verificação do funcionamento das estruturas de dados e das regras de negócio principais.
Para executar os testes é necessário ter instalado o Node.js e utilizar o comando `node testes.js` no terminal, na pasta do projeto.
Os resultados da execução estão em evidencias.txt.

## 8. Conclusão

O desenvolvimento do SIGAE WEB possibilitou a aplicação prática dos conceitos vistos durante a disciplina, mostrando a importância das estruturas de dados na organização e no processamento de informações.
A utilização da tabela Hash, da árvore AVL e dos Min Heaps possibilitaram trabalhar distintas formas de busca, de ordenação e de gerenciamento de prioridades dentro da mesma aplicação.
O projeto tem uma finalidade exclusivamente acadêmica, utilizando dados fictícios e simulando situações hospitalares, sem pretender substituir os sistemas profissionais utilizados em instituições de saúde.
