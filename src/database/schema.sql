-- BookStore Manager CLI - Script de criacao do banco de dados PostgreSQL
-- Entidades: autores, livros, clientes, emprestimos

CREATE TABLE IF NOT EXISTS autores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  nacionalidade VARCHAR(100),
  data_nascimento DATE,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS livros (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  isbn VARCHAR(20) NOT NULL UNIQUE,
  ano_publicacao INTEGER CHECK (ano_publicacao >= 1000 AND ano_publicacao <= 2100),
  quantidade_total INTEGER NOT NULL DEFAULT 1 CHECK (quantidade_total >= 0),
  quantidade_disponivel INTEGER NOT NULL DEFAULT 1 CHECK (quantidade_disponivel >= 0 AND quantidade_disponivel <= quantidade_total),
  autor_id INTEGER NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_livros_autor FOREIGN KEY (autor_id) REFERENCES autores(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS clientes (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  telefone VARCHAR(30),
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS emprestimos (
  id SERIAL PRIMARY KEY,
  livro_id INTEGER NOT NULL,
  cliente_id INTEGER NOT NULL,
  data_emprestimo TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_devolucao_prevista DATE NOT NULL,
  data_devolucao_real TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'DEVOLVIDO')),
  CONSTRAINT fk_emprestimos_livro FOREIGN KEY (livro_id) REFERENCES livros(id) ON DELETE RESTRICT,
  CONSTRAINT fk_emprestimos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_livros_autor_id ON livros(autor_id);
CREATE INDEX IF NOT EXISTS idx_emprestimos_livro_id ON emprestimos(livro_id);
CREATE INDEX IF NOT EXISTS idx_emprestimos_cliente_id ON emprestimos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_emprestimos_status ON emprestimos(status);
