import {
  IClienteEmprestimoAtivoRelatorio,
  IEmprestimosPorLivroRelatorio,
  ILivroDisponivelRelatorio,
  ILivroEmprestadoRelatorio,
  ILivrosPorAutorRelatorio,
  RelatorioRepository,
} from '../repositories/RelatorioRepository';

export class RelatorioService {
  private readonly relatorioRepository: RelatorioRepository;

  constructor(relatorioRepository: RelatorioRepository = new RelatorioRepository()) {
    this.relatorioRepository = relatorioRepository;
  }

  public async livrosDisponiveis(): Promise<ILivroDisponivelRelatorio[]> {
    return this.relatorioRepository.livrosDisponiveis();
  }

  public async livrosEmprestados(): Promise<ILivroEmprestadoRelatorio[]> {
    return this.relatorioRepository.livrosEmprestados();
  }

  public async livrosPorAutor(): Promise<ILivrosPorAutorRelatorio[]> {
    return this.relatorioRepository.livrosPorAutor();
  }

  public async quantidadeEmprestimosPorLivro(
    limite: number = 10
  ): Promise<IEmprestimosPorLivroRelatorio[]> {
    return this.relatorioRepository.quantidadeEmprestimosPorLivro(limite);
  }

  public async clientesComEmprestimosAtivos(): Promise<IClienteEmprestimoAtivoRelatorio[]> {
    return this.relatorioRepository.clientesComEmprestimosAtivos();
  }
}
