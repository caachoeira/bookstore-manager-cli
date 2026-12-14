import http, { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';
import { testarConexao } from '../database/connection';
import { AutorService } from '../services/AutorService';
import { ClienteService } from '../services/ClienteService';
import { EmprestimoService } from '../services/EmprestimoService';
import { LivroService } from '../services/LivroService';
import { RelatorioService } from '../services/RelatorioService';

const autorService = new AutorService();
const livroService = new LivroService();
const clienteService = new ClienteService();
const emprestimoService = new EmprestimoService();
const relatorioService = new RelatorioService();

const PORT = Number(process.env.API_PORT) || 3333;
const WEB_DIST_DIR = path.resolve(__dirname, '../../web/dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

function enviarJson(res: ServerResponse, status: number, dados: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(dados));
}

async function lerCorpoJson<T = Record<string, unknown>>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({} as T);
      try {
        resolve(JSON.parse(body) as T);
      } catch {
        reject(new Error('JSON invalido no corpo da requisicao.'));
      }
    });
    req.on('error', reject);
  });
}

function servirArquivoEstatico(urlPath: string, res: ServerResponse): boolean {
  if (!fs.existsSync(WEB_DIST_DIR)) return false;

  const limpo = urlPath === '/' ? '/index.html' : urlPath.split('?')[0];
  let filePath = path.join(WEB_DIST_DIR, limpo);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(WEB_DIST_DIR, 'index.html');
  }

  if (!fs.existsSync(filePath)) return false;

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

async function rotearApi(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = req.method || 'GET';
  const url = (req.url || '/').split('?')[0];

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (!url.startsWith('/api')) {
    const servido = servirArquivoEstatico(url, res);
    if (!servido) {
      enviarJson(res, 404, { erro: 'Interface web ainda nao compilada. Execute npm run web:build.' });
    }
    return;
  }

  try {
    // Health
    if (url === '/api/health' && method === 'GET') {
      await testarConexao();
      return enviarJson(res, 200, { status: 'ok', database: 'connected' });
    }

    // AUTORES
    if (url === '/api/autores' && method === 'GET') {
      const lista = await autorService.listarTodos();
      return enviarJson(res, 200, lista.map((a) => a.toJSON()));
    }
    if (url === '/api/autores' && method === 'POST') {
      const body = await lerCorpoJson<{ nome: string; nacionalidade?: string | null; dataNascimento?: string | null }>(req);
      const criado = await autorService.cadastrar(body);
      return enviarJson(res, 201, criado.toJSON());
    }
    const matchAutor = url.match(/^\/api\/autores\/(\d+)$/);
    if (matchAutor) {
      const id = Number(matchAutor[1]);
      if (method === 'GET') {
        const autor = await autorService.buscarPorId(id);
        return enviarJson(res, 200, autor.toJSON());
      }
      if (method === 'PUT') {
        const body = await lerCorpoJson(req);
        const atualizado = await autorService.atualizar(id, body);
        return enviarJson(res, 200, atualizado.toJSON());
      }
      if (method === 'DELETE') {
        await autorService.remover(id);
        return enviarJson(res, 200, { mensagem: 'Autor removido com sucesso.' });
      }
    }

    // LIVROS
    if (url === '/api/livros' && method === 'GET') {
      const lista = await livroService.listarTodos();
      return enviarJson(res, 200, lista.map((l) => l.toJSON()));
    }
    if (url === '/api/livros' && method === 'POST') {
      const body = await lerCorpoJson<{
        titulo: string;
        isbn: string;
        anoPublicacao: number;
        quantidadeTotal: number;
        autorId: number;
      }>(req);
      const criado = await livroService.cadastrar(body);
      return enviarJson(res, 201, criado.toJSON());
    }
    const matchLivro = url.match(/^\/api\/livros\/(\d+)$/);
    if (matchLivro) {
      const id = Number(matchLivro[1]);
      if (method === 'GET') {
        const livro = await livroService.buscarPorId(id);
        return enviarJson(res, 200, livro.toJSON());
      }
      if (method === 'PUT') {
        const body = await lerCorpoJson(req);
        const atualizado = await livroService.atualizar(id, body);
        return enviarJson(res, 200, atualizado.toJSON());
      }
      if (method === 'DELETE') {
        await livroService.remover(id);
        return enviarJson(res, 200, { mensagem: 'Livro removido com sucesso.' });
      }
    }

    // CLIENTES
    if (url === '/api/clientes' && method === 'GET') {
      const lista = await clienteService.listarTodos();
      return enviarJson(res, 200, lista.map((c) => c.toJSON()));
    }
    if (url === '/api/clientes' && method === 'POST') {
      const body = await lerCorpoJson<{ nome: string; email: string; telefone?: string | null }>(req);
      const criado = await clienteService.cadastrar(body);
      return enviarJson(res, 201, criado.toJSON());
    }
    const matchCliente = url.match(/^\/api\/clientes\/(\d+)$/);
    if (matchCliente) {
      const id = Number(matchCliente[1]);
      if (method === 'GET') {
        const cliente = await clienteService.buscarPorId(id);
        return enviarJson(res, 200, cliente.toJSON());
      }
      if (method === 'PUT') {
        const body = await lerCorpoJson(req);
        const atualizado = await clienteService.atualizar(id, body);
        return enviarJson(res, 200, atualizado.toJSON());
      }
      if (method === 'DELETE') {
        await clienteService.remover(id);
        return enviarJson(res, 200, { mensagem: 'Cliente removido com sucesso.' });
      }
    }

    // EMPRESTIMOS
    if (url === '/api/emprestimos' && method === 'GET') {
      const lista = await emprestimoService.listarTodos();
      return enviarJson(
        res,
        200,
        lista.map((e) => ({
          id: e.id,
          livroId: e.livroId,
          clienteId: e.clienteId,
          dataEmprestimo: e.dataEmprestimo,
          dataDevolucaoPrevista: e.dataDevolucaoPrevista,
          dataDevolucaoReal: e.dataDevolucaoReal,
          status: e.status,
          livroTitulo: e.livroTitulo,
          clienteNome: e.clienteNome,
        }))
      );
    }
    if (url === '/api/emprestimos' && method === 'POST') {
      const body = await lerCorpoJson<{ livroId: number; clienteId: number; diasPrazo?: number }>(req);
      const criado = await emprestimoService.realizarEmprestimo(
        body.livroId,
        body.clienteId,
        body.diasPrazo ?? 14
      );
      return enviarJson(res, 201, {
        id: criado.id,
        livroId: criado.livroId,
        clienteId: criado.clienteId,
        dataEmprestimo: criado.dataEmprestimo,
        dataDevolucaoPrevista: criado.dataDevolucaoPrevista,
        status: criado.status,
      });
    }
    const matchDevolucao = url.match(/^\/api\/emprestimos\/(\d+)\/devolver$/);
    if (matchDevolucao && (method === 'PATCH' || method === 'POST')) {
      const id = Number(matchDevolucao[1]);
      const devolvido = await emprestimoService.registrarDevolucao(id);
      return enviarJson(res, 200, {
        id: devolvido.id,
        status: devolvido.status,
        dataDevolucaoReal: devolvido.dataDevolucaoReal,
      });
    }

    // RELATORIOS
    if (url === '/api/relatorios' && method === 'GET') {
      const [
        livrosDisponiveis,
        livrosEmprestados,
        livrosPorAutor,
        emprestimosPorLivro,
        clientesAtivos,
      ] = await Promise.all([
        relatorioService.livrosDisponiveis(),
        relatorioService.livrosEmprestados(),
        relatorioService.livrosPorAutor(),
        relatorioService.quantidadeEmprestimosPorLivro(10),
        relatorioService.clientesComEmprestimosAtivos(),
      ]);

      return enviarJson(res, 200, {
        livrosDisponiveis,
        livrosEmprestados,
        livrosPorAutor,
        emprestimosPorLivro,
        clientesAtivos,
      });
    }

    return enviarJson(res, 404, { erro: 'Rota nao encontrada.' });
  } catch (erro) {
    return enviarJson(res, 400, { erro: (erro as Error).message });
  }
}

async function iniciarServidor(): Promise<void> {
  await testarConexao();
  const server = http.createServer((req, res) => {
    void rotearApi(req, res);
  });

  server.listen(PORT, () => {
    console.log(`BookStore Manager API + Web rodando em http://localhost:${PORT}`);
  });
}

void iniciarServidor();
