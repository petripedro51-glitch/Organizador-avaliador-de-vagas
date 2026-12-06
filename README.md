# Organizador de Vagas Avaliadas

Aplicação web *local-first* para organizar vagas avaliadas, acompanhar aderência ao perfil e contabilizar de forma incremental os requisitos mais cobrados nas oportunidades analisadas.

## Funcionalidades

- **Importação via JSON:** permite colar o JSON estruturado gerado pelo agente analista de carreira para registrar novas vagas.
- **Persistência local (`localStorage`):** salva o histórico de vagas e a contagem de requisitos no navegador sem exigir banco de dados externo.
- **Contagem incremental de requisitos:** atualiza a frequência de cada tecnologia ou competência diretamente ao importar uma nova vaga, permitindo identificar os itens mais recorrentes (moda) e alimentar o ranking.
- **Tabela com filtros:** busca por cargo ou empresa e filtro por veredito (`VALE MUITO IR`, `POSSO IR COM AJUSTES` e `NÃO DEVO IR`).
- **Visualização com Chart.js:** gráficos para acompanhar distribuição por nível/tipo de vaga, vereditos e requisitos em destaque.

## Estrutura do Projeto

- `index.html`: estrutura semântica da aplicação, navegação, filtros, tabela, estatísticas e área de importação JSON.
- `style.css`: layout responsivo, contraste de cores e estilização dos componentes.
- `script.js`: leitura/validação do JSON, persistência em `localStorage`, contagem incremental, filtros e renderização dos gráficos.

## Como Executar Localmente

1. Clone ou baixe o repositório para a sua máquina:
   ```bash
   git clone [https://github.com/petripedro51-glitch/Organizador-avaliador-de-vagas.git](https://github.com/petripedro51-glitch/Organizador-avaliador-de-vagas.git)
