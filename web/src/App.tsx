import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Plus,
  RefreshCw,
  Repeat,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BookStoreLogo } from './components/BookStoreLogo';
import {
  api,
  AutorDTO,
  ClienteDTO,
  EmprestimoDTO,
  LivroDTO,
  RelatoriosDTO,
} from './services/api';

type Aba = 'relatorios' | 'autores' | 'livros' | 'clientes' | 'emprestimos';

function formatarData(valor?: string | null): string {
  if (!valor) return '—';
  return valor.slice(0, 10);
}

export const App: React.FC = () => {
  const [aba, setAba] = useState<Aba>('relatorios');
  const [autores, setAutores] = useState<AutorDTO[]>([]);
  const [livros, setLivros] = useState<LivroDTO[]>([]);
  const [clientes, setClientes] = useState<ClienteDTO[]>([]);
  const [emprestimos, setEmprestimos] = useState<EmprestimoDTO[]>([]);
  const [relatorios, setRelatorios] = useState<RelatoriosDTO | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [alerta, setAlerta] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null);
  const [modalAberto, setModalAberto] = useState<Aba | null>(null);

  // Form states
  const [autorForm, setAutorForm] = useState({ nome: '', nacionalidade: '', dataNascimento: '' });
  const [livroForm, setLivroForm] = useState({
    titulo: '',
    isbn: '',
    anoPublicacao: String(new Date().getFullYear()),
    quantidadeTotal: '1',
    autorId: '',
  });
  const [clienteForm, setClienteForm] = useState({ nome: '', email: '', telefone: '' });
  const [emprestimoForm, setEmprestimoForm] = useState({
    livroId: '',
    clienteId: '',
    diasPrazo: '14',
  });

  const mostrarAlerta = (tipo: 'success' | 'error', texto: string) => {
    setAlerta({ tipo, texto });
    setTimeout(() => setAlerta(null), 5000);
  };

  const carregarTudo = async () => {
    setCarregando(true);
    try {
      const [a, l, c, e, r] = await Promise.all([
        api.listarAutores(),
        api.listarLivros(),
        api.listarClientes(),
        api.listarEmprestimos(),
        api.obterRelatorios(),
      ]);
      setAutores(a);
      setLivros(l);
      setClientes(c);
      setEmprestimos(e);
      setRelatorios(r);
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    void carregarTudo();
  }, []);

  const handleCriarAutor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.criarAutor({
        nome: autorForm.nome,
        nacionalidade: autorForm.nacionalidade || null,
        dataNascimento: autorForm.dataNascimento || null,
      });
      setAutorForm({ nome: '', nacionalidade: '', dataNascimento: '' });
      setModalAberto(null);
      mostrarAlerta('success', 'Autor cadastrado com sucesso!');
      await carregarTudo();
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    }
  };

  const handleCriarLivro = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.criarLivro({
        titulo: livroForm.titulo,
        isbn: livroForm.isbn,
        anoPublicacao: Number(livroForm.anoPublicacao),
        quantidadeTotal: Number(livroForm.quantidadeTotal),
        autorId: Number(livroForm.autorId),
      });
      setLivroForm({
        titulo: '',
        isbn: '',
        anoPublicacao: String(new Date().getFullYear()),
        quantidadeTotal: '1',
        autorId: '',
      });
      setModalAberto(null);
      mostrarAlerta('success', 'Livro cadastrado com sucesso!');
      await carregarTudo();
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    }
  };

  const handleCriarCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.criarCliente({
        nome: clienteForm.nome,
        email: clienteForm.email,
        telefone: clienteForm.telefone || null,
      });
      setClienteForm({ nome: '', email: '', telefone: '' });
      setModalAberto(null);
      mostrarAlerta('success', 'Cliente cadastrado com sucesso!');
      await carregarTudo();
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    }
  };

  const handleCriarEmprestimo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.realizarEmprestimo({
        livroId: Number(emprestimoForm.livroId),
        clienteId: Number(emprestimoForm.clienteId),
        diasPrazo: Number(emprestimoForm.diasPrazo || 14),
      });
      setEmprestimoForm({ livroId: '', clienteId: '', diasPrazo: '14' });
      setModalAberto(null);
      mostrarAlerta('success', 'Empréstimo registrado e estoque atualizado!');
      await carregarTudo();
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    }
  };

  const handleDevolver = async (id: number) => {
    try {
      await api.devolverEmprestimo(id);
      mostrarAlerta('success', `Devolução do empréstimo #${id} registrada!`);
      await carregarTudo();
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    }
  };

  const handleRemover = async (tipo: 'autor' | 'livro' | 'cliente', id: number) => {
    try {
      if (tipo === 'autor') await api.removerAutor(id);
      if (tipo === 'livro') await api.removerLivro(id);
      if (tipo === 'cliente') await api.removerCliente(id);
      mostrarAlerta('success', 'Registro removido com sucesso.');
      await carregarTudo();
    } catch (erro) {
      mostrarAlerta('error', (erro as Error).message);
    }
  };

  const totalExemplaresDisponiveis = livros.reduce((acc, l) => acc + l.quantidadeDisponivel, 0);
  const emprestimosAtivosCount = emprestimos.filter((e) => e.status === 'ATIVO').length;

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="top-nav">
        <BookStoreLogo variant="light" size={28} />

        <nav className="nav-pill-group" aria-label="Navegação principal">
          <button
            className={`nav-pill-tab ${aba === 'relatorios' ? 'active' : ''}`}
            onClick={() => setAba('relatorios')}
          >
            <BarChart3 size={15} /> Visão Geral
          </button>
          <button
            className={`nav-pill-tab ${aba === 'autores' ? 'active' : ''}`}
            onClick={() => setAba('autores')}
          >
            <UserCheck size={15} /> Autores
          </button>
          <button
            className={`nav-pill-tab ${aba === 'livros' ? 'active' : ''}`}
            onClick={() => setAba('livros')}
          >
            <BookOpen size={15} /> Livros
          </button>
          <button
            className={`nav-pill-tab ${aba === 'clientes' ? 'active' : ''}`}
            onClick={() => setAba('clientes')}
          >
            <Users size={15} /> Clientes
          </button>
          <button
            className={`nav-pill-tab ${aba === 'emprestimos' ? 'active' : ''}`}
            onClick={() => setAba('emprestimos')}
          >
            <Repeat size={15} /> Empréstimos
          </button>
        </nav>

        <button className="btn-secondary btn-sm" onClick={() => void carregarTudo()} disabled={carregando}>
          <RefreshCw size={14} /> {carregando ? 'Atualizando...' : 'Atualizar'}
        </button>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {alerta && (
          <div className={`alert-banner ${alerta.tipo === 'success' ? 'alert-success' : 'alert-error'}`}>
            <span>{alerta.texto}</span>
            <button
              onClick={() => setAlerta(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <section className="stats-grid">
          <div className="feature-card">
            <div className="stat-label">Livros no Acervo</div>
            <div className="stat-value">{livros.length}</div>
          </div>
          <div className="feature-card">
            <div className="stat-label">Exemplares Disponíveis</div>
            <div className="stat-value">{totalExemplaresDisponiveis}</div>
          </div>
          <div className="feature-card">
            <div className="stat-label">Clientes Cadastrados</div>
            <div className="stat-value">{clientes.length}</div>
          </div>
          <div className="feature-card featured-dark">
            <div className="stat-label">Empréstimos Ativos</div>
            <div className="stat-value">{emprestimosAtivosCount}</div>
          </div>
        </section>

        {/* VISÃO GERAL / RELATÓRIOS */}
        {aba === 'relatorios' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="display-md">Painel & Relatórios</h1>
                <p className="subtitle">Consultas relacionais em tempo real diretamente do PostgreSQL.</p>
              </div>
              <button className="btn-primary" onClick={() => setModalAberto('emprestimos')}>
                <Plus size={16} /> Novo Empréstimo
              </button>
            </div>

            <div className="reports-grid">
              <div className="product-card">
                <h2 className="card-title">Livros Emprestados Atualmente</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Livro</th>
                        <th>Cliente</th>
                        <th>Devolução Prevista</th>
                      </tr>
                    </thead>
                    <tbody>
                      {relatorios?.livrosEmprestados.length ? (
                        relatorios.livrosEmprestados.map((item) => (
                          <tr key={item.emprestimo_id}>
                            <td><strong>{item.titulo}</strong></td>
                            <td>{item.cliente}</td>
                            <td className="mono">{formatarData(item.data_devolucao_prevista)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3}>Nenhum livro emprestado no momento.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="product-card">
                <h2 className="card-title">Livros por Autor</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Autor</th>
                        <th>Títulos</th>
                        <th>Exemplares</th>
                      </tr>
                    </thead>
                    <tbody>
                      {relatorios?.livrosPorAutor.length ? (
                        relatorios.livrosPorAutor.map((item) => (
                          <tr key={item.autor_id}>
                            <td><strong>{item.autor}</strong></td>
                            <td>{item.total_titulos}</td>
                            <td>{item.total_exemplares}</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3}>Nenhum autor cadastrado.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="product-card">
                <h2 className="card-title">Empréstimos por Livro (Top 10)</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Título</th>
                        <th>Total de Empréstimos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {relatorios?.emprestimosPorLivro.length ? (
                        relatorios.emprestimosPorLivro.map((item) => (
                          <tr key={item.livro_id}>
                            <td><strong>{item.titulo}</strong></td>
                            <td><span className="badge-pill">{item.total_emprestimos}</span></td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={2}>Nenhum livro cadastrado.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="product-card">
                <h2 className="card-title">Clientes com Empréstimos Ativos</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Cliente</th>
                        <th>Email</th>
                        <th>Ativos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {relatorios?.clientesAtivos.length ? (
                        relatorios.clientesAtivos.map((item) => (
                          <tr key={item.cliente_id}>
                            <td><strong>{item.cliente}</strong></td>
                            <td>{item.email}</td>
                            <td><span className="badge-pill badge-warning">{item.emprestimos_ativos}</span></td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3}>Nenhum cliente com empréstimo ativo.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* AUTORES */}
        {aba === 'autores' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="display-md">Autores</h1>
                <p className="subtitle">Gerencie os autores cadastrados na livraria.</p>
              </div>
              <button className="btn-primary" onClick={() => setModalAberto('autores')}>
                <Plus size={16} /> Cadastrar Autor
              </button>
            </div>
            <div className="product-card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Nacionalidade</th>
                      <th>Nascimento</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {autores.length ? (
                      autores.map((a) => (
                        <tr key={a.id}>
                          <td className="mono">#{a.id}</td>
                          <td><strong>{a.nome}</strong></td>
                          <td>{a.nacionalidade || '—'}</td>
                          <td className="mono">{formatarData(a.dataNascimento)}</td>
                          <td>
                            <button
                              className="btn-danger-ghost"
                              onClick={() => void handleRemover('autor', a.id)}
                            >
                              <Trash2 size={14} /> Remover
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={5}>Nenhum autor cadastrado ainda.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* LIVROS */}
        {aba === 'livros' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="display-md">Acervo de Livros</h1>
                <p className="subtitle">Controle de títulos, ISBN, autores e exemplares disponíveis.</p>
              </div>
              <button className="btn-primary" onClick={() => setModalAberto('livros')}>
                <Plus size={16} /> Cadastrar Livro
              </button>
            </div>
            <div className="product-card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Título</th>
                      <th>Autor</th>
                      <th>ISBN</th>
                      <th>Ano</th>
                      <th>Disponibilidade</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {livros.length ? (
                      livros.map((l) => (
                        <tr key={l.id}>
                          <td className="mono">#{l.id}</td>
                          <td><strong>{l.titulo}</strong></td>
                          <td>{l.autorNome || `Autor #${l.autorId}`}</td>
                          <td className="mono">{l.isbn}</td>
                          <td>{l.anoPublicacao}</td>
                          <td>
                            <span
                              className={`badge-pill ${
                                l.quantidadeDisponivel > 0 ? 'badge-success' : 'badge-error'
                              }`}
                            >
                              {l.quantidadeDisponivel} / {l.quantidadeTotal}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn-danger-ghost"
                              onClick={() => void handleRemover('livro', l.id)}
                            >
                              <Trash2 size={14} /> Remover
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={7}>Nenhum livro cadastrado ainda.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* CLIENTES */}
        {aba === 'clientes' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="display-md">Clientes</h1>
                <p className="subtitle">Cadastro e histórico de leitores da livraria.</p>
              </div>
              <button className="btn-primary" onClick={() => setModalAberto('clientes')}>
                <Plus size={16} /> Cadastrar Cliente
              </button>
            </div>
            <div className="product-card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Email</th>
                      <th>Telefone</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.length ? (
                      clientes.map((c) => (
                        <tr key={c.id}>
                          <td className="mono">#{c.id}</td>
                          <td><strong>{c.nome}</strong></td>
                          <td>{c.email}</td>
                          <td className="mono">{c.telefone || '—'}</td>
                          <td>
                            <button
                              className="btn-danger-ghost"
                              onClick={() => void handleRemover('cliente', c.id)}
                            >
                              <Trash2 size={14} /> Remover
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={5}>Nenhum cliente cadastrado ainda.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* EMPRÉSTIMOS */}
        {aba === 'emprestimos' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="display-md">Empréstimos & Devoluções</h1>
                <p className="subtitle">Registre saídas e devoluções com atualização automática de estoque.</p>
              </div>
              <button className="btn-primary" onClick={() => setModalAberto('emprestimos')}>
                <Plus size={16} /> Novo Empréstimo
              </button>
            </div>
            <div className="product-card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Livro</th>
                      <th>Cliente</th>
                      <th>Empréstimo</th>
                      <th>Prevista</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emprestimos.length ? (
                      emprestimos.map((e) => (
                        <tr key={e.id}>
                          <td className="mono">#{e.id}</td>
                          <td><strong>{e.livroTitulo || `Livro #${e.livroId}`}</strong></td>
                          <td>{e.clienteNome || `Cliente #${e.clienteId}`}</td>
                          <td className="mono">{formatarData(e.dataEmprestimo)}</td>
                          <td className="mono">{formatarData(e.dataDevolucaoPrevista)}</td>
                          <td>
                            <span
                              className={`badge-pill ${
                                e.status === 'ATIVO' ? 'badge-warning' : 'badge-success'
                              }`}
                            >
                              {e.status}
                            </span>
                          </td>
                          <td>
                            {e.status === 'ATIVO' ? (
                              <button
                                className="btn-primary btn-sm"
                                onClick={() => void handleDevolver(e.id)}
                              >
                                <CheckCircle2 size={14} /> Devolver
                              </button>
                            ) : (
                              <span className="mono">{formatarData(e.dataDevolucaoReal)}</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={7}>Nenhum empréstimo registrado ainda.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Dark Footer (DESIGN.md) */}
      <footer className="dark-footer">
        <div className="footer-inner">
          <BookStoreLogo variant="dark" size={26} />
          <div style={{ fontSize: 13 }}>
            Node.js + TypeScript + React + PostgreSQL (Supabase) — Lucas Werner · T6
          </div>
        </div>
      </footer>

      {/* MODAIS DE CADASTRO */}
      {modalAberto === 'autores' && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="card-title" style={{ marginBottom: 0 }}>Cadastrar Autor</h2>
              <button className="btn-secondary btn-sm" onClick={() => setModalAberto(null)}><X size={15} /></button>
            </div>
            <form onSubmit={(e) => void handleCriarAutor(e)}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Nome do Autor *</label>
                  <input
                    className="text-input"
                    required
                    value={autorForm.nome}
                    onChange={(e) => setAutorForm({ ...autorForm, nome: e.target.value })}
                    placeholder="Ex: Machado de Assis"
                  />
                </div>
                <div className="form-field">
                  <label>Nacionalidade</label>
                  <input
                    className="text-input"
                    value={autorForm.nacionalidade}
                    onChange={(e) => setAutorForm({ ...autorForm, nacionalidade: e.target.value })}
                    placeholder="Ex: Brasileira"
                  />
                </div>
                <div className="form-field">
                  <label>Data de Nascimento</label>
                  <input
                    type="date"
                    className="text-input"
                    value={autorForm.dataNascimento}
                    onChange={(e) => setAutorForm({ ...autorForm, dataNascimento: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalAberto(null)}>Cancelar</button>
                <button type="submit" className="btn-primary">Salvar Autor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalAberto === 'livros' && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="card-title" style={{ marginBottom: 0 }}>Cadastrar Livro</h2>
              <button className="btn-secondary btn-sm" onClick={() => setModalAberto(null)}><X size={15} /></button>
            </div>
            <form onSubmit={(e) => void handleCriarLivro(e)}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Título *</label>
                  <input
                    className="text-input"
                    required
                    value={livroForm.titulo}
                    onChange={(e) => setLivroForm({ ...livroForm, titulo: e.target.value })}
                    placeholder="Ex: Dom Casmurro"
                  />
                </div>
                <div className="form-field">
                  <label>ISBN *</label>
                  <input
                    className="text-input"
                    required
                    value={livroForm.isbn}
                    onChange={(e) => setLivroForm({ ...livroForm, isbn: e.target.value })}
                    placeholder="978-85-..."
                  />
                </div>
                <div className="form-field">
                  <label>Autor *</label>
                  <select
                    className="text-input"
                    required
                    value={livroForm.autorId}
                    onChange={(e) => setLivroForm({ ...livroForm, autorId: e.target.value })}
                  >
                    <option value="">Selecione um autor</option>
                    {autores.map((a) => (
                      <option key={a.id} value={a.id}>{a.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Ano de Publicação *</label>
                  <input
                    type="number"
                    className="text-input"
                    required
                    value={livroForm.anoPublicacao}
                    onChange={(e) => setLivroForm({ ...livroForm, anoPublicacao: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Quantidade Total *</label>
                  <input
                    type="number"
                    min={1}
                    className="text-input"
                    required
                    value={livroForm.quantidadeTotal}
                    onChange={(e) => setLivroForm({ ...livroForm, quantidadeTotal: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalAberto(null)}>Cancelar</button>
                <button type="submit" className="btn-primary">Salvar Livro</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalAberto === 'clientes' && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="card-title" style={{ marginBottom: 0 }}>Cadastrar Cliente</h2>
              <button className="btn-secondary btn-sm" onClick={() => setModalAberto(null)}><X size={15} /></button>
            </div>
            <form onSubmit={(e) => void handleCriarCliente(e)}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Nome Completo *</label>
                  <input
                    className="text-input"
                    required
                    value={clienteForm.nome}
                    onChange={(e) => setClienteForm({ ...clienteForm, nome: e.target.value })}
                    placeholder="Ex: Ana Paula Silva"
                  />
                </div>
                <div className="form-field">
                  <label>Email *</label>
                  <input
                    type="email"
                    className="text-input"
                    required
                    value={clienteForm.email}
                    onChange={(e) => setClienteForm({ ...clienteForm, email: e.target.value })}
                    placeholder="ana@email.com"
                  />
                </div>
                <div className="form-field">
                  <label>Telefone</label>
                  <input
                    className="text-input"
                    value={clienteForm.telefone}
                    onChange={(e) => setClienteForm({ ...clienteForm, telefone: e.target.value })}
                    placeholder="(11) 99999-0000"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalAberto(null)}>Cancelar</button>
                <button type="submit" className="btn-primary">Salvar Cliente</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalAberto === 'emprestimos' && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="card-title" style={{ marginBottom: 0 }}>Realizar Empréstimo</h2>
              <button className="btn-secondary btn-sm" onClick={() => setModalAberto(null)}><X size={15} /></button>
            </div>
            <form onSubmit={(e) => void handleCriarEmprestimo(e)}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Livro *</label>
                  <select
                    className="text-input"
                    required
                    value={emprestimoForm.livroId}
                    onChange={(e) => setEmprestimoForm({ ...emprestimoForm, livroId: e.target.value })}
                  >
                    <option value="">Selecione um livro</option>
                    {livros.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.titulo} ({l.quantidadeDisponivel} disponíveis)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Cliente *</label>
                  <select
                    className="text-input"
                    required
                    value={emprestimoForm.clienteId}
                    onChange={(e) => setEmprestimoForm({ ...emprestimoForm, clienteId: e.target.value })}
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Prazo (dias) *</label>
                  <input
                    type="number"
                    min={1}
                    className="text-input"
                    required
                    value={emprestimoForm.diasPrazo}
                    onChange={(e) => setEmprestimoForm({ ...emprestimoForm, diasPrazo: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalAberto(null)}>Cancelar</button>
                <button type="submit" className="btn-primary">Confirmar Empréstimo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
