# BookStore Manager CLI

Aplicação de linha de comando (CLI) desenvolvida em **Node.js**, **TypeScript** e **PostgreSQL** para o gerenciamento completo de uma livraria — incluindo controle de autores, livros, clientes, empréstimos, devoluções e relatórios gerenciais.

---

## Objetivo

Substituir controles manuais por um sistema back-end persistente, estruturado em camadas, aplicando conceitos de Programação Orientada a Objetos, tipagem estática, programação assíncrona (`async/await`), consultas SQL relacionais e boas práticas de Clean Code e SOLID.

---

## Tecnologias Utilizadas

- **Node.js** (v18+)
- **TypeScript** (v5.7+)
- **PostgreSQL** (nuvem ou local)
- **pg** (`node-postgres`) — driver nativo para execução de consultas SQL
- **dotenv** — carregamento seguro de variáveis de ambiente
- **tsx** — execução direta de TypeScript em desenvolvimento
- **Git & GitHub** — versionamento seguindo fluxo GitFlow e commits semânticos

---

## Requisitos para Execução

- Node.js 18 ou superior
- npm 9 ou superior
- Uma instância do **PostgreSQL** (local ou em nuvem, como Neon, Supabase ou Railway)

---

## Instalação

1. Clone o repositório:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd Projeto_final
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Crie o arquivo `.env` a partir do modelo `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Preencha o arquivo `.env` com as credenciais do seu PostgreSQL:
   - **Banco em nuvem (Neon, Supabase, Railway):**
     ```env
     DATABASE_URL=postgresql://usuario:senha@host:5432/bookstore_db?sslmode=require
     ```
   - **Banco local:**
     ```env
     DB_HOST=localhost
     DB_PORT=5432
     DB_USER=postgres
     DB_PASSWORD=sua_senha
     DB_NAME=bookstore_db
     DB_SSL=false
     ```

---

## Configuração do Banco de Dados

Execute o script SQL localizado em `src/database/schema.sql` no seu banco PostgreSQL (via editor SQL do Neon/Supabase, pgAdmin ou `psql`):

```bash
psql "$DATABASE_URL" -f src/database/schema.sql
```

O script cria as tabelas normalizadas com chaves primárias (PK), chaves estrangeiras (FK), restrições de integridade (`UNIQUE`, `CHECK`) e índices:
- `autores`
- `livros` (FK `autor_id` -> `autores.id`)
- `clientes`
- `emprestimos` (FK `livro_id` -> `livros.id`, FK `cliente_id` -> `clientes.id`)

---

## Execução

- **Modo desenvolvimento:**
  ```bash
  npm run dev
  ```

- **Compilar TypeScript para JavaScript (`dist/`):**
  ```bash
  npm run build
  ```

- **Executar versão compilada:**
  ```bash
  npm start
  ```

- **Verificar tipagem sem gerar arquivos:**
  ```bash
  npm run typecheck
  ```

---

## Arquitetura do Projeto

A aplicação adota **arquitetura em camadas**, promovendo separação de responsabilidades e baixo acoplamento:

```
Main -> Menus -> Controllers -> Services -> Repositories -> Database (PostgreSQL)
```

- **Main (`src/main.ts`)**: inicializa a aplicação, testa a conexão com o PostgreSQL, inicia o menu principal e garante o encerramento limpo dos recursos.
- **Menus (`src/menus/`)**: centraliza o menu principal e a navegação entre os módulos.
- **Controllers (`src/controllers/`)**: interagem com o usuário no terminal, coletam entradas, formatam saídas e tratam exceções sem interromper a execução.
- **Services (`src/services/`)**: concentram as regras de negócio e validações (existência de registros, duplicidade de ISBN/email, disponibilidade de exemplares, impedimento de exclusão com vínculos).
- **Repositories (`src/repositories/`)**: executam consultas SQL nativas parametrizadas via `pg`, incluindo transações (`BEGIN`/`COMMIT`/`ROLLBACK`) para empréstimos e devoluções.
- **Models (`src/models/`)**: definem interfaces e classes TypeScript com modificadores de acesso, construtores, getters e métodos de domínio.
- **Database (`src/database/`)**: configura o pool de conexões PostgreSQL e armazena o script `schema.sql`.
- **Utils (`src/utils/`)**: utilitários de leitura/formatação de terminal e validadores reutilizáveis.

---

## Estrutura de Pastas

```text
Projeto_final/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── README.md
└── src/
    ├── main.ts
    ├── database/
    │   ├── connection.ts
    │   └── schema.sql
    ├── models/
    │   ├── Autor.ts
    │   ├── Cliente.ts
    │   ├── Emprestimo.ts
    │   └── Livro.ts
    ├── repositories/
    │   ├── AutorRepository.ts
    │   ├── ClienteRepository.ts
    │   ├── EmprestimoRepository.ts
    │   ├── LivroRepository.ts
    │   └── RelatorioRepository.ts
    ├── services/
    │   ├── AutorService.ts
    │   ├── ClienteService.ts
    │   ├── EmprestimoService.ts
    │   ├── LivroService.ts
    │   └── RelatorioService.ts
    ├── controllers/
    │   ├── AutorController.ts
    │   ├── ClienteController.ts
    │   ├── EmprestimoController.ts
    │   ├── LivroController.ts
    │   └── RelatorioController.ts
    ├── menus/
    │   └── MenuPrincipal.ts
    └── utils/
        ├── terminal.ts
        └── validators.ts
```

---

## Funcionalidades Implementadas

- **Autores**: cadastrar, listar, consultar por ID, atualizar e remover (bloqueia remoção se houver livros vinculados).
- **Livros**: cadastrar (vinculado a autor existente e ISBN único), listar com nome do autor, consultar por ID, atualizar e remover.
- **Clientes**: cadastrar (com validação e unicidade de email), listar, consultar por ID, atualizar e remover.
- **Empréstimos**: realizar empréstimo (valida livro, cliente e estoque disponível com baixa atômica em transação), registrar devolução (atualiza status, data real e repõe estoque) e consultar empréstimos.
- **Relatórios SQL**:
  1. Livros disponíveis (`INNER JOIN`, `ORDER BY`)
  2. Livros emprestados atualmente (`INNER JOIN`, `WHERE`, `ORDER BY`)
  3. Livros cadastrados por autor (`LEFT JOIN`, `GROUP BY`, `COUNT`, `SUM`)
  4. Quantidade de empréstimos por livro — Top 10 (`LEFT JOIN`, `GROUP BY`, `COUNT`, `ORDER BY`, `LIMIT`)
  5. Clientes com empréstimos ativos (`INNER JOIN`, `GROUP BY`, `COUNT`)

---

## Exemplos de Utilização

Ao executar `npm run dev`, o menu principal é exibido no terminal:

```text
=======================================================
  BOOKSTORE MANAGER CLI - MENU PRINCIPAL
=======================================================
1 - Autores
2 - Livros
3 - Clientes
4 - Emprestimos
5 - Relatorios
0 - Encerrar aplicacao

Escolha uma opcao:
```

**Fluxo básico recomendado:**
1. Acesse `1 - Autores` e cadastre um autor (ex: *Machado de Assis*).
2. Acesse `2 - Livros` e cadastre um livro vinculando ao ID do autor criado.
3. Acesse `3 - Clientes` e cadastre um cliente com email válido.
4. Acesse `4 - Emprestimos` para registrar um empréstimo e depois registrar a devolução.
5. Acesse `5 - Relatorios` para visualizar os relatórios gerenciais em tabela.

---

## Integrante

- **Lucas Werner** — Turma 6 (Desenvolvedor Back-End Node)
