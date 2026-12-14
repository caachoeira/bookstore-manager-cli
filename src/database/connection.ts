import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

function criarConfiguracaoPool(): PoolConfig {
  if (process.env.DATABASE_URL) {
    const usarSsl =
      process.env.DB_SSL !== 'false' &&
      !process.env.DATABASE_URL.includes('localhost') &&
      !process.env.DATABASE_URL.includes('127.0.0.1');

    return {
      connectionString: process.env.DATABASE_URL,
      ssl: usarSsl ? { rejectUnauthorized: false } : false,
    };
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bookstore_db',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

export const pool = new Pool(criarConfiguracaoPool());

export async function testarConexao(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}

export async function encerrarConexao(): Promise<void> {
  await pool.end();
}
