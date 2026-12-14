import { pool } from '../database/connection';
import { Cliente, ICliente } from '../models/Cliente';

interface ClienteRow {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  criado_em: Date;
}

export class ClienteRepository {
  private mapRowToCliente(row: ClienteRow): Cliente {
    return new Cliente({
      id: row.id,
      nome: row.nome,
      email: row.email,
      telefone: row.telefone,
      criadoEm: row.criado_em,
    });
  }

  public async criar(cliente: ICliente): Promise<Cliente> {
    const sql = `
      INSERT INTO clientes (nome, email, telefone)
      VALUES ($1, $2, $3)
      RETURNING id, nome, email, telefone, criado_em
    `;
    const valores = [cliente.nome, cliente.email, cliente.telefone ?? null];
    const resultado = await pool.query<ClienteRow>(sql, valores);
    return this.mapRowToCliente(resultado.rows[0]);
  }

  public async listarTodos(): Promise<Cliente[]> {
    const sql = `
      SELECT id, nome, email, telefone, criado_em
      FROM clientes
      ORDER BY id ASC
    `;
    const resultado = await pool.query<ClienteRow>(sql);
    return resultado.rows.map((row) => this.mapRowToCliente(row));
  }

  public async buscarPorId(id: number): Promise<Cliente | null> {
    const sql = `
      SELECT id, nome, email, telefone, criado_em
      FROM clientes
      WHERE id = $1
    `;
    const resultado = await pool.query<ClienteRow>(sql, [id]);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToCliente(resultado.rows[0]);
  }

  public async buscarPorEmail(email: string): Promise<Cliente | null> {
    const sql = `
      SELECT id, nome, email, telefone, criado_em
      FROM clientes
      WHERE LOWER(email) = LOWER($1)
    `;
    const resultado = await pool.query<ClienteRow>(sql, [email]);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToCliente(resultado.rows[0]);
  }

  public async atualizar(id: number, cliente: ICliente): Promise<Cliente | null> {
    const sql = `
      UPDATE clientes
      SET nome = $1, email = $2, telefone = $3
      WHERE id = $4
      RETURNING id, nome, email, telefone, criado_em
    `;
    const valores = [cliente.nome, cliente.email, cliente.telefone ?? null, id];
    const resultado = await pool.query<ClienteRow>(sql, valores);
    if (resultado.rows.length === 0) return null;
    return this.mapRowToCliente(resultado.rows[0]);
  }

  public async remover(id: number): Promise<boolean> {
    const sql = 'DELETE FROM clientes WHERE id = $1';
    const resultado = await pool.query(sql, [id]);
    return (resultado.rowCount ?? 0) > 0;
  }

  public async possuiEmprestimos(id: number): Promise<boolean> {
    const sql = 'SELECT 1 FROM emprestimos WHERE cliente_id = $1 LIMIT 1';
    const resultado = await pool.query(sql, [id]);
    return resultado.rows.length > 0;
  }
}
