export interface AutorDTO {
  id: number;
  nome: string;
  nacionalidade?: string | null;
  dataNascimento?: string | null;
}

export interface LivroDTO {
  id: number;
  titulo: string;
  isbn: string;
  anoPublicacao: number;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
  autorId: number;
  autorNome?: string;
}

export interface ClienteDTO {
  id: number;
  nome: string;
  email: string;
  telefone?: string | null;
}

export interface EmprestimoDTO {
  id: number;
  livroId: number;
  clienteId: number;
  dataEmprestimo?: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string | null;
  status: 'ATIVO' | 'DEVOLVIDO';
  livroTitulo?: string;
  clienteNome?: string;
}

export interface RelatoriosDTO {
  livrosDisponiveis: Array<{
    id: number;
    titulo: string;
    autor: string;
    quantidade_disponivel: number;
    quantidade_total: number;
  }>;
  livrosEmprestados: Array<{
    emprestimo_id: number;
    titulo: string;
    cliente: string;
    data_emprestimo: string;
    data_devolucao_prevista: string;
  }>;
  livrosPorAutor: Array<{
    autor_id: number;
    autor: string;
    total_titulos: number;
    total_exemplares: number;
  }>;
  emprestimosPorLivro: Array<{
    livro_id: number;
    titulo: string;
    total_emprestimos: number;
  }>;
  clientesAtivos: Array<{
    cliente_id: number;
    cliente: string;
    email: string;
    emprestimos_ativos: number;
  }>;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.erro || 'Erro ao comunicar com o servidor.');
  }
  return data as T;
}

export const api = {
  // Autores
  listarAutores: () => request<AutorDTO[]>('/api/autores'),
  criarAutor: (body: Omit<AutorDTO, 'id'>) =>
    request<AutorDTO>('/api/autores', { method: 'POST', body: JSON.stringify(body) }),
  removerAutor: (id: number) =>
    request<{ mensagem: string }>(`/api/autores/${id}`, { method: 'DELETE' }),

  // Livros
  listarLivros: () => request<LivroDTO[]>('/api/livros'),
  criarLivro: (body: {
    titulo: string;
    isbn: string;
    anoPublicacao: number;
    quantidadeTotal: number;
    autorId: number;
  }) => request<LivroDTO>('/api/livros', { method: 'POST', body: JSON.stringify(body) }),
  removerLivro: (id: number) =>
    request<{ mensagem: string }>(`/api/livros/${id}`, { method: 'DELETE' }),

  // Clientes
  listarClientes: () => request<ClienteDTO[]>('/api/clientes'),
  criarCliente: (body: Omit<ClienteDTO, 'id'>) =>
    request<ClienteDTO>('/api/clientes', { method: 'POST', body: JSON.stringify(body) }),
  removerCliente: (id: number) =>
    request<{ mensagem: string }>(`/api/clientes/${id}`, { method: 'DELETE' }),

  // Emprestimos
  listarEmprestimos: () => request<EmprestimoDTO[]>('/api/emprestimos'),
  realizarEmprestimo: (body: { livroId: number; clienteId: number; diasPrazo?: number }) =>
    request<EmprestimoDTO>('/api/emprestimos', { method: 'POST', body: JSON.stringify(body) }),
  devolverEmprestimo: (id: number) =>
    request<EmprestimoDTO>(`/api/emprestimos/${id}/devolver`, { method: 'PATCH' }),

  // Relatorios
  obterRelatorios: () => request<RelatoriosDTO>('/api/relatorios'),
};
