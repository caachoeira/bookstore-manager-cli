import { pool } from '../database/connection';
import { ILivro, Livro } from '../models/Livro';

interface LivroRow {
  id: number;
  titulo: string;
  isbn: string;
  ano_publicacao: number;
  quantidade_total: number;
  quantidade_disponivel: number;
  autor_id: number;
  autor_nome?: string;
  criado_em: Date;
}

export class LivroRepository {
  private mapRowToLivro(row: LivroRow): Livro {
    return new Livro({
      id: row.id,
      titulo: row.titulo,
      isbn: row.isbn,
      anoPublicacao: row.ano_publicacao,
      quantidadeTotal: row.quantidade_total,
      quantidadeDisponivel: row.quantidade_disponivel,
      autorId: row.autor_id,
      autorNome: row.autor_nome,
      criadoEm: row.criado_em,
    });
  }

  public async criar(livro: ILivro): Promise<Livro> {
    const sql = `
      INSERT INTO livros (titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel, autor_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel, autor_id, criado_em
    `;
    const valores = [
      livro.titulo,
      livro.isbn,
      livro.anoPublicacao,
      livro.quantidadeTotal,
      livro.quantidadeDisponivel,
      livro.autorId,
    ];
    const resultado = await pool.query<LivroRow>(sql, valores);
    return this.mapRowToLivro(resultado.rows[0]);
  }

  public async listarTodos(): Promise<Livro[]> {
    const sql = `
      SELECT
        l.id,
        l.titulo,
        l.isbn,
        l.ano_publicacao,
        l.quantidade_total,
        l.quantidade_disponivel,
        l.autor_id,
        a.nome AS autor_nome,
        l.criado_em
      FROM livros l
      INNER JOIN autores a ON a.id = l.autor_id
      ORDER BY l.id ASC
    `;
    const resultado = await pool.query<LivroRow>(sql);
    return resultado.rows.map((row) => this.mapRowToLivro(row));
  }

  public async buscarPorId(id: number): Promise<Livro | null> {
    const sql = `
      SELECT
        l.id,
        l.titulo,
        l.isbn,
        l.ano_publicacao,
        l.quantidade_total,
        l.quantidade_disponivel,
        l.autor_id,
        a.nome AS autor_nome,
        l.criado_em
      FROM livros l
      INNER JOIN autores a ON a.id = l.autor_id
      WHERE l.id = $1
    `;
    const resultado = await pool.query<LivroRow>(sql, [id]);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToLivro(resultado.rows[0]);
  }

  public async buscarPorIsbn(isbn: string): Promise<Livro | null> {
    const sql = `
      SELECT id, titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel, autor_id, criado_em
      FROM livros
      WHERE isbn = $1
    `;
    const resultado = await pool.query<LivroRow>(sql, [isbn]);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToLivro(resultado.rows[0]);
  }

  public async atualizar(id: number, livro: ILivro): Promise<Livro | null> {
    const sql = `
      UPDATE livros
      SET titulo = $1,
          isbn = $2,
          ano_publicacao = $3,
          quantidade_total = $4,
          quantidade_disponivel = $5,
          autor_id = $6
      WHERE id = $7
      RETURNING id, titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel, autor_id, criado_em
    `;
    const valores = [
      livro.titulo,
      livro.isbn,
      livro.anoPublicacao,
      livro.quantidadeTotal,
      livro.quantidadeDisponivel,
      livro.autorId,
      id,
    ];
    const resultado = await pool.query<LivroRow>(sql, valores);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToLivro(resultado.rows[0]);
  }

  public async atualizarDisponibilidade(id: number, delta: number): Promise<void> {
    const sql = `
      UPDATE livros
      SET quantidade_disponivel = quantidade_disponivel + $1
      WHERE id = $2
    `;
    await pool.query(sql, [delta, id]);
  }

  public async remover(id: number): Promise<boolean> {
    const sql = 'DELETE FROM livros WHERE id = $1';
    const resultado = await pool.query(sql, [id]);
    return (resultado.rowCount ?? 0) > 0;
  }

  public async possuiEmprestimos(id: number): Promise<boolean> {
    const sql = 'SELECT 1 FROM emprestimos WHERE livro_id = $1 LIMIT 1';
    const resultado = await pool.query(sql, [id]);
    return resultado.rows.length > 0;
  }
}
