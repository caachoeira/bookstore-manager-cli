import { pool } from '../database/connection';
import { Autor, IAutor } from '../models/Autor';

interface AutorRow {
  id: number;
  nome: string;
  nacionalidade: string | null;
  data_nascimento: Date | string | null;
  criado_em: Date;
}

export class AutorRepository {
  private mapRowToAutor(row: AutorRow): Autor {
    const dataNascimento =
      row.data_nascimento instanceof Date
        ? row.data_nascimento.toISOString().split('T')[0]
        : row.data_nascimento;

    return new Autor({
      id: row.id,
      nome: row.nome,
      nacionalidade: row.nacionalidade,
      dataNascimento,
      criadoEm: row.criado_em,
    });
  }

  public async criar(autor: IAutor): Promise<Autor> {
    const sql = `
      INSERT INTO autores (nome, nacionalidade, data_nascimento)
      VALUES ($1, $2, $3)
      RETURNING id, nome, nacionalidade, data_nascimento, criado_em
    `;
    const valores = [autor.nome, autor.nacionalidade ?? null, autor.dataNascimento ?? null];
    const resultado = await pool.query<AutorRow>(sql, valores);
    return this.mapRowToAutor(resultado.rows[0]);
  }

  public async listarTodos(): Promise<Autor[]> {
    const sql = `
      SELECT id, nome, nacionalidade, data_nascimento, criado_em
      FROM autores
      ORDER BY id ASC
    `;
    const resultado = await pool.query<AutorRow>(sql);
    return resultado.rows.map((row) => this.mapRowToAutor(row));
  }

  public async buscarPorId(id: number): Promise<Autor | null> {
    const sql = `
      SELECT id, nome, nacionalidade, data_nascimento, criado_em
      FROM autores
      WHERE id = $1
    `;
    const resultado = await pool.query<AutorRow>(sql, [id]);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToAutor(resultado.rows[0]);
  }

  public async atualizar(id: number, autor: IAutor): Promise<Autor | null> {
    const sql = `
      UPDATE autores
      SET nome = $1, nacionalidade = $2, data_nascimento = $3
      WHERE id = $4
      RETURNING id, nome, nacionalidade, data_nascimento, criado_em
    `;
    const valores = [autor.nome, autor.nacionalidade ?? null, autor.dataNascimento ?? null, id];
    const resultado = await pool.query<AutorRow>(sql, valores);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToAutor(resultado.rows[0]);
  }

  public async remover(id: number): Promise<boolean> {
    const sql = 'DELETE FROM autores WHERE id = $1';
    const resultado = await pool.query(sql, [id]);
    return (resultado.rowCount ?? 0) > 0;
  }

  public async possuiLivrosVinculados(id: number): Promise<boolean> {
    const sql = 'SELECT 1 FROM livros WHERE autor_id = $1 LIMIT 1';
    const resultado = await pool.query(sql, [id]);
    return resultado.rows.length > 0;
  }
}
