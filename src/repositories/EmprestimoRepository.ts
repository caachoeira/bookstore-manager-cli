import { pool } from '../database/connection';
import { Emprestimo, IEmprestimo, StatusEmprestimo } from '../models/Emprestimo';

interface EmprestimoRow {
  id: number;
  livro_id: number;
  cliente_id: number;
  data_emprestimo: Date;
  data_devolucao_prevista: Date | string;
  data_devolucao_real: Date | null;
  status: StatusEmprestimo;
  livro_titulo?: string;
  cliente_nome?: string;
}

export class EmprestimoRepository {
  private mapRowToEmprestimo(row: EmprestimoRow): Emprestimo {
    const dataPrevista =
      row.data_devolucao_prevista instanceof Date
        ? row.data_devolucao_prevista.toISOString().split('T')[0]
        : row.data_devolucao_prevista;

    return new Emprestimo({
      id: row.id,
      livroId: row.livro_id,
      clienteId: row.cliente_id,
      dataEmprestimo: row.data_emprestimo,
      dataDevolucaoPrevista: dataPrevista,
      dataDevolucaoReal: row.data_devolucao_real,
      status: row.status,
      livroTitulo: row.livro_titulo,
      clienteNome: row.cliente_nome,
    });
  }

  public async criarComBaixaEstoque(emprestimo: IEmprestimo): Promise<Emprestimo> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const updateSql = `
        UPDATE livros
        SET quantidade_disponivel = quantidade_disponivel - 1
        WHERE id = $1 AND quantidade_disponivel > 0
      `;
      const updateResult = await client.query(updateSql, [emprestimo.livroId]);
      if ((updateResult.rowCount ?? 0) === 0) {
        throw new Error('Livro sem exemplares disponiveis para emprestimo.');
      }

      const insertSql = `
        INSERT INTO emprestimos (livro_id, cliente_id, data_devolucao_prevista, status)
        VALUES ($1, $2, $3, 'ATIVO')
        RETURNING id, livro_id, cliente_id, data_emprestimo, data_devolucao_prevista, data_devolucao_real, status
      `;
      const insertResult = await client.query<EmprestimoRow>(insertSql, [
        emprestimo.livroId,
        emprestimo.clienteId,
        emprestimo.dataDevolucaoPrevista,
      ]);

      await client.query('COMMIT');
      return this.mapRowToEmprestimo(insertResult.rows[0]);
    } catch (erro) {
      await client.query('ROLLBACK');
      throw erro;
    } finally {
      client.release();
    }
  }

  public async registrarDevolucao(id: number, livroId: number): Promise<Emprestimo> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const updateEmprestimoSql = `
        UPDATE emprestimos
        SET status = 'DEVOLVIDO', data_devolucao_real = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'ATIVO'
        RETURNING id, livro_id, cliente_id, data_emprestimo, data_devolucao_prevista, data_devolucao_real, status
      `;
      const resultado = await client.query<EmprestimoRow>(updateEmprestimoSql, [id]);
      if (resultado.rows.length === 0) {
        throw new Error(`Emprestimo ID ${id} nao encontrado ou ja devolvido.`);
      }

      const updateLivroSql = `
        UPDATE livros
        SET quantidade_disponivel = quantidade_disponivel + 1
        WHERE id = $1 AND quantidade_disponivel < quantidade_total
      `;
      await client.query(updateLivroSql, [livroId]);

      await client.query('COMMIT');
      return this.mapRowToEmprestimo(resultado.rows[0]);
    } catch (erro) {
      await client.query('ROLLBACK');
      throw erro;
    } finally {
      client.release();
    }
  }

  public async listarTodos(): Promise<Emprestimo[]> {
    const sql = `
      SELECT
        e.id,
        e.livro_id,
        e.cliente_id,
        e.data_emprestimo,
        e.data_devolucao_prevista,
        e.data_devolucao_real,
        e.status,
        l.titulo AS livro_titulo,
        c.nome AS cliente_nome
      FROM emprestimos e
      INNER JOIN livros l ON l.id = e.livro_id
      INNER JOIN clientes c ON c.id = e.cliente_id
      ORDER BY e.data_emprestimo DESC
    `;
    const resultado = await pool.query<EmprestimoRow>(sql);
    return resultado.rows.map((row) => this.mapRowToEmprestimo(row));
  }

  public async buscarPorId(id: number): Promise<Emprestimo | null> {
    const sql = `
      SELECT
        e.id,
        e.livro_id,
        e.cliente_id,
        e.data_emprestimo,
        e.data_devolucao_prevista,
        e.data_devolucao_real,
        e.status,
        l.titulo AS livro_titulo,
        c.nome AS cliente_nome
      FROM emprestimos e
      INNER JOIN livros l ON l.id = e.livro_id
      INNER JOIN clientes c ON c.id = e.cliente_id
      WHERE e.id = $1
    `;
    const resultado = await pool.query<EmprestimoRow>(sql, [id]);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToEmprestimo(resultado.rows[0]);
  }
}
