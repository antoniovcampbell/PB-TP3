# PB-TP3

Projeto de **catalogo de produtos com um microserviço de avaliações**, estruturado como um build **multi-módulo Maven**.

## Arquitetura (Microserviços)

```text
PB-TP3 (pom pai / agregador)
├── shared       # Contratos (DTOs) compartilhados entre os serviços
├── catalogo     # Serviço de catálogo de produtos (existente, porta 8080)
├── avaliacoes   # NOVO microserviço de avaliações de produtos (porta 8081)
└── frontend     # SPA React (Vite), consumindo os dois serviços
```

### Módulos

| Módulo       | Porta | Responsabilidade                                                              |
|--------------|-------|-------------------------------------------------------------------------------|
| `shared`     | -     | DTOs `ProdutoDTO` e `AvaliacaoDTO` — contrato entre os serviços              |
| `catalogo`   | 8080  | CRUD de produtos e categorias, histórico (Hibernate Envers)                   |
| `avaliacoes` | 8081  | Novas avaliações (nota 1–5, comentário) por produto                           |
| `frontend`   | 5173  | Interface React que integra ambos os serviços                                 |

### Comunicação entre serviços (Spring Cloud)

- O módulo `avaliacoes` consome o `catalogo` via **Spring Cloud OpenFeign**
  (`ProdutoClient`), validando a existência do produto antes de criar uma avaliação.
- A URL do serviço provedor é **externalizada** em configuração
  (`catalogo.service.url` em `avaliacoes/.../application.properties`), ilustrando
  configuração distribuída.
- Os DTOs trocados residem no módulo `shared`, mantendo o acoplamento fraco entre
  os serviços (somente o contrato, não a implementação).

### Endpoints do microserviço de avaliações (`/avaliacoes`, porta 8081)

| Método | Caminho                          | Descrição                                    |
|--------|----------------------------------|----------------------------------------------|
| GET    | `/avaliacoes`                    | Lista (filtros: `produtoId`, `nota`)         |
| GET    | `/avaliacoes/{id}`               | Busca por id                                 |
| GET    | `/avaliacoes/produtos/{produtoId}` | Avaliações de um produto                   |
| GET    | `/avaliacoes/produtos/{produtoId}/media` | Média e total de avaliações   |
| POST   | `/avaliacoes`                    | Cria avaliação (valida produto no catálogo)  |
| PUT    | `/avaliacoes/{id}`               | Atualiza avaliação                           |
| DELETE | `/avaliacoes/{id}`               | Remove avaliação                             |

## Como executar

Pré-requisitos: JDK 21, Maven 3.9+ (`mvnw` incluso), Node.js.

1. Suba os serviços backend (em janelas/terminais separados):

```bash
# catálogo (porta 8080)
./mvnw -pl catalogo spring-boot:run

# avaliações (porta 8081) — depende do catálogo estar no ar
./mvnw -pl avaliacoes spring-boot:run
```

2. Suba o front-end:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Testes

```bash
./mvnw clean test
```

- `catalogo`: repositórios e serviços de produto/categoria/histórico (39 testes).
- `avaliacoes`: repositório, serviço (com cliente Feign mockado) e controller
  (`@WebMvcTest`, 25 testes).

## Stack

- Spring Boot 4.0.6, Spring Cloud 2025.1.x (OpenFeign), Java 21
- Spring Data JPA + H2, Hibernate Envers (auditoria no catálogo)
- React 19 + Vite 8 (front-end)