
# Testes de Performance — API eCommerce

Trabalho de conclusão da disciplina de **Automação de Testes de Performance**, da pós-graduação em Teste de Software Moderno (PGATS).

Neste trabalho, utilizei o [Grafana k6](https://grafana.com/docs/k6/latest/) para aplicar os principais conceitos de testes de performance em uma API de eCommerce.

Os testes contemplam conectividade, autenticação, cadastro de usuários, consulta e busca de produtos e consulta de pedidos. Também desenvolvi cenários utilizando dois modelos de execução de carga: modelo fechado, baseado em usuários virtuais (VUs), e modelo aberto, baseado na taxa de chegada das iterações.

## 1. Tecnologias utilizadas

- **Grafana k6:** execução dos testes de performance.
- **JavaScript:** linguagem utilizada nos scripts.
- **Node.js e npm:** execução e instalação das dependências da API.
- **API eCommerce:** aplicação utilizada como alvo dos testes.
- **Git e GitHub:** controle de versão e disponibilização do projeto.

## 2. Estrutura do projeto

```text
trabalho-final-automacao-performance/
│
├── fixtures/
│   └── dados-busca.json
│
├── helpers/
│   └── requests/
│       ├── login.js
│       ├── orders.js
│       ├── products.js
│       ├── register.js
│       └── search.js
│
├── tests/
│   ├── authentication.js
│   ├── connectivity.js
│   ├── orders-open.js
│   ├── products-open.js
│   ├── products.js
│   ├── register.js
│   └── search-products-open.js
│
├── evidencias/
│   └── relatorio-evidencias-bonus.pdf
│
├── relatorio-orders-open.html
├── relatorio-products-closed.html
├── relatorio-products-open.html
├── relatorio-search-products-open.html
│
├── .gitignore
└── README.md
```

**Observações:**

- `fixtures/`: contém os dados externos utilizados nos testes.
- `helpers/`: reúne funções reutilizáveis para as requisições.
- `tests/`: contém os scripts de teste de performance.
- `relatorio-*.html`: dashboards gerados pelas execuções do k6.
- `evidencias/`: contém o PDF com as evidências dos dois cenários bônus.
- `.gitignore`: define os arquivos e diretórios que não devem ser versionados.
- `.env`: arquivo local que armazena as variáveis de ambiente e não deve ser enviado ao Git.
- `ecommerce_performance_lab_api/`: API fornecida pelo professor, mantida localmente e excluída do repositório.

## 3. Configuração do ambiente

### Pré-requisitos

Para executar os testes, é necessário ter instalado:

- Node.js
- npm
- Grafana k6
- Git

### Instalação da API

Utilizei a API eCommerce disponibilizada pelo professor.

A pasta `ecommerce_performance_lab_api` não está incluída no repositório. Obtenha a API disponibilizada pelo professor e coloque-a na raiz do projeto antes de continuar.

Com o terminal aberto na raiz do projeto, entre na pasta da API e instale as dependências:

```bash
cd ecommerce_performance_lab_api
npm install
```

Depois, inicie a aplicação:

```bash
npm start
```

A API ficará disponível em:

```text
http://localhost:3000
```

O terminal da API deve permanecer aberto durante a execução dos testes.

A documentação dos endpoints também pode ser consultada pelo Swagger:

```text
http://localhost:3000/api-docs
```

### Variáveis de ambiente

Utilizei variáveis de ambiente para manter as configurações da API e as credenciais fora dos scripts.

Na raiz do projeto, crie um arquivo `.env` com as seguintes informações:

```env
BASE_URL=http://localhost:3000
USER_EMAIL=seu_usuario@exemplo.com
USER_PASSWORD=sua_senha
```

Substitua os valores de e-mail e senha pelas credenciais válidas da API.

O arquivo `.env` está incluído no `.gitignore` e não deve ser enviado ao GitHub.

O k6 não carrega automaticamente arquivos `.env`. Por isso, antes de executar os testes, é necessário carregar as variáveis no terminal Git Bash:

```bash
export $(grep -v '^#' .env | xargs)
```

Para conferir se a variável principal foi carregada:

```bash
echo $BASE_URL
```

O resultado esperado é:

```text
http://localhost:3000
```

**Importante:** sempre que abrir um novo terminal, execute novamente o comando de carregamento das variáveis.

## 4. Como executar os testes

Antes de executar os testes, é necessário iniciar a API do professor e carregar as variáveis de ambiente.

### 4.1. Iniciar a API

Em um terminal, entre na pasta da API e inicie o servidor:

```bash
cd ecommerce_performance_lab_api
npm start
```

Mantenha esse terminal aberto durante as execuções.

### 4.2. Carregar as variáveis de ambiente

Abra outro terminal na raiz do projeto e execute:

```bash
export $(grep -v '^#' .env | xargs)
```

O arquivo `.env` contém a URL da API e as credenciais utilizadas pelos testes. Esse arquivo não é versionado no Git.

### 4.3. Executar os testes

Execute os comandos a partir da raiz do projeto.

**Teste de conectividade:**

```bash
k6 run tests/connectivity.js
```

**Teste de autenticação:**

```bash
k6 run tests/authentication.js
```

**Teste de cadastro de usuário:**

```bash
k6 run tests/register.js
```

**Consulta de produtos — modelo fechado:**

```bash
k6 run tests/products.js
```

**Consulta de produtos — modelo aberto:**

```bash
k6 run tests/products-open.js
```

**Busca de produtos — cenário de bônus por latência:**

```bash
k6 run tests/search-products-open.js
```

**Consulta de pedidos — cenário de bônus por taxa de erros:**

```bash
k6 run tests/orders-open.js
```

### 4.4. Gerar dashboards HTML

Para gerar um dashboard durante a execução, utilize as variáveis de ambiente do k6.

Exemplo:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=1s K6_WEB_DASHBOARD_EXPORT=relatorio-orders-open.html k6 run tests/orders-open.js
```

O nome do arquivo pode ser alterado para gerar relatórios de outros testes.

## 5. Requisitos implementados

A seguir, apresento os conceitos solicitados pelo professor e onde cada um está aplicado no projeto.

### 5.1. Ramp-up e Ramp-down

**Arquivo:** `tests/products.js`

**Trecho:** configuração de `options.stages`.

Utilizei `stages` para controlar a evolução da carga durante a execução.

```javascript
stages: [
    { duration: '10s', target: 5 }, // Ramp-up
    { duration: '10s', target: 5 }, // Mantém a carga
    { duration: '10s', target: 0 }, // Ramp-down
],
```

A execução começa aumentando gradualmente a quantidade de usuários virtuais até chegar a 5. Depois, mantém essa quantidade por 10 segundos e, por fim, reduz a carga até zero.

### 5.2. Think Time

**Arquivo:** `tests/products.js`

**Trecho:** chamada de `sleep(1)` ao final da função `default`.

Utilizei `sleep(1)` para simular o tempo de espera entre uma consulta e outra.

```javascript
sleep(1);
```

Isso evita que cada usuário virtual execute requisições continuamente, sem nenhum intervalo entre elas.

### 5.3. Checks

**Arquivos:**

- `tests/connectivity.js`: validação do status HTTP 200.
- `tests/authentication.js`: validação do login e do acesso autenticado.
- `tests/register.js`: validação do cadastro com status HTTP 201.
- `tests/products.js`: validação da consulta de produtos.
- `tests/products-open.js`: validação da consulta de produtos no modelo aberto.
- `tests/search-products-open.js`: validação da busca de produtos.
- `tests/orders-open.js`: validação da consulta de pedidos.

Utilizei `check()` para validar se as respostas recebidas atendem às condições esperadas.

Por exemplo, as consultas devem retornar HTTP 200, enquanto o cadastro de um novo usuário deve retornar HTTP 201.

### 5.4. Thresholds

**Arquivos:**

- `tests/products.js`
- `tests/products-open.js`
- `tests/search-products-open.js`
- `tests/orders-open.js`

Defini thresholds para verificar automaticamente se os resultados dos testes atendem aos SLOs estabelecidos para o projeto.

Os critérios utilizados são:

- Tempo médio de resposta inferior a 400 milissegundos.
- Taxa de requisições com falha inferior a 1%.

```javascript
thresholds: {
    http_req_duration: ['avg<400'],
    http_req_failed: ['rate<0.01'],
},
```

O primeiro threshold verifica se o tempo médio das requisições permanece abaixo de 400 ms. O segundo verifica se a proporção de requisições com falha permanece abaixo de 1%.

Nos cenários adicionais de carga, os thresholds também permitem identificar quando um endpoint ultrapassa os limites estabelecidos.

### 5.5. Geração dinâmica de dados únicos

**Arquivo:** `tests/register.js`

**Trecho:** geração do nome e do e-mail dentro da função `default`.

Gerei os dados de cadastro dinamicamente utilizando informações do VU, da iteração e o horário atual.

```javascript
const nome = `usuario_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`;
const email = `${nome}@teste.com`;
```

Dessa forma, cada tentativa de cadastro utiliza um nome e um e-mail diferentes, reduzindo a possibilidade de conflitos com registros existentes.

### 5.6. Reaproveitamento de dados de outra requisição

**Arquivos:**

- `tests/authentication.js`
- `tests/orders-open.js`

Nos dois testes, utilizo o token retornado pelo endpoint de login para realizar consultas que exigem autenticação.

O token é extraído da resposta do login:

```javascript
const token = response.json('token');
```

Depois, é enviado no cabeçalho Authorization da próxima requisição:

```javascript
Authorization: `Bearer ${data.token}`,
```

No teste `authentication.js`, o token é utilizado para consultar o endpoint `/auth/me`. Já em `orders-open.js`, ele é utilizado para consultar `/orders`.

Dessa forma, os testes demonstram o reaproveitamento de dados obtidos em uma requisição anterior.

### 5.7. Variáveis de ambiente

**Arquivos:**

- `.env`
- `tests/connectivity.js`
- `tests/authentication.js`
- `tests/products.js`
- `tests/products-open.js`
- `tests/register.js`
- `tests/search-products-open.js`
- `tests/orders-open.js`

Utilizei variáveis de ambiente para manter as configurações da API e as credenciais fora dos scripts.

A variável `BASE_URL` define a URL da API. Já `USER_EMAIL` e `USER_PASSWORD` são utilizadas nos testes que precisam realizar login.

O arquivo `.env` contém essas configurações:

```env
BASE_URL=http://localhost:3000
USER_EMAIL=seu_usuario@exemplo.com
USER_PASSWORD=sua_senha
```

O arquivo `.env` está incluído no `.gitignore` e não deve ser enviado ao GitHub.

Como o k6 não carrega automaticamente arquivos `.env`, utilizo o seguinte comando no Git Bash antes de executar os testes:

```bash
export $(grep -v '^#' .env | xargs)
```

Sempre que abrir um novo terminal, é necessário carregar novamente as variáveis de ambiente.

### 5.8. Leitura de massa externa com SharedArray

**Arquivos:**

- `fixtures/dados-busca.json`
- `tests/products.js`
- `tests/products-open.js`

Armazenei os termos utilizados nas consultas de produtos em um arquivo JSON externo.

Utilizei `SharedArray` para carregar essa massa de dados uma única vez e compartilhá-la entre os usuários virtuais.

As consultas utilizam diferentes termos, páginas e limites de resultados, permitindo variar os parâmetros durante os testes.

### 5.9. Setup

**Arquivos:**

- `tests/authentication.js`
- `tests/orders-open.js`

Utilizei a função `setup()` para executar o login antes do início das iterações dos usuários virtuais.

Nos dois testes, a função realiza a autenticação, obtém o token retornado pela API e disponibiliza esse dado para as iterações seguintes.

No arquivo `authentication.js`, o token é utilizado para consultar o endpoint `/auth/me`. Já em `orders-open.js`, ele é utilizado para consultar `/orders`.

Dessa forma, o login é realizado na etapa de preparação do teste, e o token é reaproveitado durante as iterações.

### 5.10. Métricas customizadas

**Arquivos:**

- `tests/products.js`
- `tests/products-open.js`
- `tests/search-products-open.js`
- `tests/orders-open.js`

Criei métricas personalizadas utilizando `Trend` para acompanhar especificamente o tempo de resposta das consultas.

Exemplo:

```javascript
const tempoConsultaProdutos = new Trend('tempo_consulta_produtos');
```

O tempo de resposta de cada consulta é registrado por meio de:

```javascript
tempoConsultaProdutos.add(response.timings.duration);
```

Além das métricas padrão do k6, as métricas personalizadas permitem acompanhar o comportamento específico de cada operação:

- `tempo_consulta_produtos`
- `tempo_busca_produtos`
- `tempo_consulta_pedidos`

### 5.11. Modelo fechado de carga (VUs)

**Arquivo:** `tests/products.js`

**Trecho:** configuração de `options.stages`.

Utilizei o modelo fechado para controlar a quantidade de usuários virtuais durante o teste.

Nesse cenário, a quantidade de usuários é definida pelo teste, e cada usuário executa suas iterações respeitando o tempo de espera configurado com `sleep(1)`.

### 5.12. Modelo aberto de carga (throughput)

**Arquivos:**

- `tests/products-open.js`
- `tests/search-products-open.js`
- `tests/orders-open.js`

Utilizei o executor `constant-arrival-rate` para controlar a taxa de chegada das iterações.

Exemplo da configuração utilizada em `products-open.js`:

```javascript
executor: 'constant-arrival-rate',
rate: 2,
timeUnit: '1s',
duration: '30s',
preAllocatedVUs: 5,
maxVUs: 10,
```

Nesse cenário, configurei uma taxa de chegada de 2 iterações por segundo durante 30 segundos.

Nos outros dois cenários abertos, utilizei taxas de chegada maiores para avaliar o comportamento dos endpoints de busca de produtos e consulta de pedidos.

Diferentemente do modelo fechado, o controle principal não é a quantidade de usuários virtuais, mas a taxa de chegada das iterações.

### 5.13. Modularização

**Pasta:** `helpers/requests/`

Separei as requisições HTTP em funções reutilizáveis, evitando repetir a mesma implementação nos diferentes scripts de teste.

Os módulos implementados são:

| Arquivo | Responsabilidade |
|---|---|
| `login.js` | Realizar login na API. |
| `orders.js` | Consultar os pedidos utilizando o token de autenticação. |
| `products.js` | Consultar a lista de produtos. |
| `register.js` | Cadastrar um novo usuário. |
| `search.js` | Buscar produtos utilizando os parâmetros informados. |

Os scripts de teste importam essas funções e reutilizam as chamadas HTTP correspondentes. Por exemplo:

- `tests/products.js` e `tests/products-open.js` utilizam `listarProdutos()`.
- `tests/orders-open.js` utiliza `listarPedidos()`.
- `tests/search-products-open.js` utiliza `buscarProdutos()`.
- Os testes de autenticação e pedidos utilizam `realizarLogin()` para obter o token de autenticação.

Essa organização centraliza as requisições HTTP, facilita a manutenção e permite reutilizar os módulos em diferentes cenários de teste.

## 6. SLOs e critérios de sucesso

Os testes de performance utilizam os seguintes objetivos de nível de serviço (SLOs), conforme os critérios definidos pelo professor:

| Métrica | SLO esperado |
|---|---|
| Tempo médio de resposta (`http_req_duration`) | Inferior a 400 ms |
| Taxa de erros HTTP (`http_req_failed`) | Inferior a 1% |

### 6.1. Configuração dos thresholds

Os thresholds são utilizados pelo k6 para avaliar automaticamente se os resultados das execuções atendem aos SLOs definidos.

```javascript
thresholds: {
    http_req_duration: ['avg<400'],
    http_req_failed: ['rate<0.01'],
},
```

- `http_req_duration`: verifica se o tempo médio das requisições permanece abaixo de 400 ms.
- `http_req_failed`: verifica se a taxa de requisições com falha permanece abaixo de 1%.

### 6.2. Critérios de avaliação

Nos testes de fluxo normal, espera-se que os dois thresholds sejam aprovados.

Nos testes de bônus, são utilizados perfis de degradação de performance e de erros disponibilizados pela API do professor. Nesses cenários, a reprovação de um threshold pode ser intencional e representa a identificação de um comportamento acima do limite estabelecido.

A reprovação nesses cenários não significa necessariamente falha na implementação do teste, mas evidencia que o endpoint ultrapassou o SLO definido.

## 7. Resultados dos testes

Nesta seção apresento os resultados dos testes de fluxo normal e das execuções mais recentes dos cenários bônus de degradação de latência e aumento da taxa de erros. Outras execuções podem apresentar pequenas variações.

### 7.1. Testes de fluxo normal

Os testes abaixo foram executados sem a ativação de perfis de degradação da API.

| Teste | Modelo de carga | Checks executados | Tempo médio | P95 | Taxa de falhas |
|---|---|---:|---:|---:|---:|
| Consulta de produtos | Fechado | 101 | 62,64 ms | — | 0% |
| Consulta de produtos | Aberto | 60 | 59,91 ms | 65,93 ms | 0% |

**Resultado:** os dois testes atenderam aos SLOs definidos. O tempo médio permaneceu abaixo de 400 ms e não foram registradas requisições com falha. No modelo fechado, foram aprovados 101 checks; no modelo aberto, foram aprovados 60 checks.

### 7.2. Cenário de bônus — degradação de latência

**Endpoint:** `GET /search/products`

**Perfil utilizado:** `abrupt-latency`

Esse cenário foi configurado para gerar uma degradação significativa no tempo de resposta da busca de produtos, permitindo verificar o comportamento do endpoint sob maior latência.

| Métrica | Resultado |
|---|---:|
| Duração configurada | 20 segundos |
| Taxa de chegada configurada | 70 iterações/s |
| Requisições HTTP executadas | 1.401 |
| Iterações concluídas | 1.401 |
| Checks aprovados | 1.401 de 1.401 (100%) |
| Tempo médio de resposta (`http_req_duration`) | 1.919,89 ms |
| P95 de `http_req_duration` | 2.012,98 ms |
| Taxa de falhas HTTP (`http_req_failed`) | 0% |

**Avaliação dos SLOs:**

- Latência média: reprovado, pois ultrapassou 400 ms.
- Taxa de erros: aprovado, pois permaneceu em 0%.

Na execução, foram contabilizadas 1.401 requisições HTTP, todas correspondentes às consultas de busca, sem requisição de login ou função `setup()` nesse script. Foram concluídas 1.401 iterações, com 1.401 checks aprovados (100%). O tempo médio de `http_req_duration` foi de 1.919,89 ms e o P95 foi de 2.012,98 ms. O threshold `http_req_duration: avg<400` foi reprovado, enquanto `http_req_failed: rate<0.01` foi aprovado. O resultado evidencia degradação de latência acima do limite estabelecido.

### 7.3. Cenário de bônus — aumento da taxa de erros

**Endpoint:** `GET /orders`

**Perfil utilizado:** `gradual-errors`

Esse cenário utiliza autenticação. A função `setup()` realiza o login antes do início das iterações, e o token retornado é reutilizado nas consultas ao endpoint de pedidos.

As respostas HTTP 503 são introduzidas intencionalmente pelo perfil `gradual-errors` da API para simular falhas temporárias sob carga.

| Métrica | Resultado |
|---|---:|
| Duração configurada | 20 segundos |
| Taxa de chegada configurada | 40 iterações/s |
| Iterações concluídas | 800 |
| Requisições HTTP executadas | 801 |
| Consultas a `/orders` aprovadas | 669 de 800 |
| Consultas a `/orders` reprovadas | 131 de 800 |
| Taxa global de falhas HTTP (`http_req_failed`) | 16,35% |
| Tempo médio de resposta (`http_req_duration`) | 50,62 ms |
| P95 de `http_req_duration` | 54,48 ms |

**Avaliação dos SLOs:**

- Latência média: aprovado, pois permaneceu abaixo de 400 ms.
- Taxa de erros: reprovado, pois ultrapassou o limite de 1%.

Na execução, foram contabilizadas 801 requisições HTTP: 800 consultas ao endpoint `/orders` e uma requisição de login realizada no `setup()`. Das consultas, 669 foram aprovadas e 131 reprovadas com respostas 503 intencionalmente introduzidas pelo perfil `gradual-errors`. A taxa global de falhas HTTP foi de 16,35%. O tempo médio de `http_req_duration` foi de 50,62 ms e o P95 foi de 54,48 ms. O threshold de taxa de falhas foi reprovado, enquanto o threshold de latência foi aprovado.

### 7.4. Comparação geral com os SLOs

| Cenário | Latência média abaixo de 400 ms | Taxa de erros abaixo de 1% |
|---|---|---|
| Produtos — modelo fechado | Aprovado | Aprovado |
| Produtos — modelo aberto | Aprovado | Aprovado |
| Busca de produtos — `abrupt-latency` | Reprovado | Aprovado |
| Pedidos — `gradual-errors` | Aprovado | Reprovado |

Os testes de fluxo normal atenderam aos dois SLOs. Já os cenários adicionais demonstraram, separadamente, um endpoint com latência média acima do limite e outro com taxa de erros superior a 1%. Os valores apresentados para os cenários bônus correspondem à execução documentada nas capturas incluídas no PDF de evidências.

## 8. Dashboards HTML

O k6 permite gerar dashboards HTML com os dados de uma execução. Esses arquivos facilitam a visualização dos resultados e complementam as métricas apresentadas no terminal.

### 8.1. Dashboards gerados

Os seguintes relatórios foram gerados durante a execução dos testes:

| Arquivo | Cenário |
|---|---|
| `relatorio-products-closed.html` | Consulta de produtos — modelo fechado |
| `relatorio-products-open.html` | Consulta de produtos — modelo aberto |
| `relatorio-orders-open.html` | Consulta de pedidos — cenário de aumento da taxa de erros |
| `relatorio-search-products-open.html` | Busca de produtos — cenário de degradação de latência |

### 8.2. Como gerar um dashboard

Para gerar um dashboard, utilizo as variáveis de ambiente do k6 na execução do teste.

Exemplo:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_PERIOD=1s K6_WEB_DASHBOARD_EXPORT=relatorio-orders-open.html k6 run tests/orders-open.js
```

O arquivo HTML é exportado no diretório raiz do projeto. Para visualizar, basta abrir o arquivo no navegador.

Os dashboards complementam os resultados do terminal e servem como evidência visual das execuções.

O documento `evidencias/relatorio-evidencias-bonus.pdf` reúne as capturas reais das execuções dos dois cenários bônus, os endpoints, as requests, trechos dos scripts e a análise das métricas observadas.

## 9. Considerações finais

Neste trabalho, apliquei os principais conceitos de automação de testes de performance utilizando o k6 para avaliar o comportamento de uma API eCommerce.

Implementei cenários de conectividade, autenticação, cadastro, consulta e busca de produtos e consulta de pedidos, utilizando diferentes estratégias de geração e controle de carga.

Também organizei os testes em módulos reutilizáveis, utilizei massa de dados externa e configurei métricas e thresholds para acompanhar os resultados.

Com as execuções realizadas, foi possível observar o comportamento da API nos modelos fechado e aberto, verificar o atendimento aos SLOs nos cenários de fluxo normal e identificar situações de degradação de latência e aumento da taxa de erros nos cenários adicionais.
