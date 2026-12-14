import { pool } from '../database/connection';

export interface ILivroDisponivelRelatorio {
  id: number;
  titulo: string;
  autor: string;
  quantidade_disponivel: number;
  quantidade_total: number;
}

export interface ILivroEmprestadoRelatorio {
  emprestimo_id: number;
  titulo: string;
  cliente: string;
  data_emprestimo: Date;
  data_devolucao_prevista: Date | string;
}

export interface ILivrosPorAutorRelatorio {
  autor_id: number;
  autor: string;
  total_titulos: number;
  total_exemplares: number;
}

export interface IEmprestimosPorLivroRelatorio {
  livro_id: number;
  titulo: string;
  total_emprestimos: number;
}

export interface IClienteEmprestimoAtivoRelatorio {
  cliente_id: number;
  cliente: string;
  email: string;
  emprestimos_ativos: number;
}

export class RelatorioRepository {
  public async livrosDisponiveis(): Promise<ILivroDisponivelRelatorio[]> {
    const sql = `
      SELECT
        l.id,
        l.titulo,
        a.nome AS autor,
        l.quantidade_disponivel,
        l.quantidade_total
      FROM livros l
      INNER JOIN autores a ON a.id = l.autor_id
      WHERE l.quantidade_disponivel > 0
      ORDER BY l.titulo ASC
    `;
    const resultado = await pool.query<ILivroDisponivelRelatorio>(sql);
    return resultado.rows;
  }

  public async livrosEmprestados(): Promise<ILivroEmprestadoRelatorio[]> {
    const sql = `
      SELECT
        e.id AS emprestimo_id,
        l.titulo,
        c.nome AS cliente,
        e.data_emprestimo,
        e.data_devolucao_prevista
      FROM emprestimos e
      INNER JOIN livros l ON l.id = e.livro_id
      INNER JOIN clientes c ON c.id = e.cliente_id
      WHERE e.status = 'ATIVO'
      ORDER BY e.data_devolucao_prevista ASC
    `;
    const resultado = await pool.query<ILivroEmprestadoRelatorio>(sql);
    return resultado.rows;
  }

  public async livrosPorAutor(): Promise<ILivrosPorAutorRelatorio[]> {
    const sql = `
      SELECT
        a.id AS autor_id,
        a.nome AS autor,
        COUNT(l.id)::INT AS total_titulos,
        COALESCE(SUM(l.quantidade_total), 0)::INT AS total_exemplares
      FROM autores a
      LEFT JOIN livros l ON l.autor_id = a.id
      GROUP BY a.id, a.nome
      ORDER BY total_titulos DESC, a.nome ASC
    `;
    const resultado = await pool.query<ILivrosPorAutorRelatorio>(sql);
    return resultado.rows;
  }

  public async quantidadeEmprestimosPorLivro(
    limite: number = 10
  ): Promise<IEmprestimosPorLivroRelatorio[]> {
    const sql = `
      SELECT
        l.id AS livro_id,
        l.titulo,
        COUNT(e.id)::INT AS total_emprestimos
      FROM livros l
      LEFT JOIN emprestimos e ON e.livro_id = l.id
      GROUP BY l.id, l.titulo
      ORDER BY total_emprestimos DESC, l.titulo ASC
      LIMIT $1
    `;
    const resultado = await pool.query<IEmprestimosPorLivroRelatorio>(sql, [limite]);
    return resultado.rows;
  }

  public async clientesComEmprestimosAtivos(): Promise<IClienteEmprestimoAtivoRelatorio[]> {
    const sql = `
      SELECT
        c.id AS cliente_id,
        c.nome AS cliente,
        c.email,
        COUNT(e.id)::INT AS emprestimos_ativos
      FROM clientes c
      INNER JOIN emprestimos e ON e.cliente_id = c.id
      WHERE e.status = 'ATIVO'
      GROUP BY c.id, c.nome, c.email
      ORDER BY emprestimos_ativos DESC, c.nome ASC
    `;
    const resultado = await pool.query<IClienteEmprestimoAtivoRelatorio>(sql);
    return resultado.rows;
  }
}
