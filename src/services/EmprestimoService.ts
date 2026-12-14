import { Emprestimo } from '../models/Emprestimo';
import { ClienteRepository } from '../repositories/ClienteRepository';
import { EmprestimoRepository } from '../repositories/EmprestimoRepository';
import { LivroRepository } from '../repositories/LivroRepository';
import { validarInteiroPositivo } from '../utils/validators';

export class EmprestimoService {
  private readonly emprestimoRepository: EmprestimoRepository;
  private readonly livroRepository: LivroRepository;
  private readonly clienteRepository: ClienteRepository;

  constructor(
    emprestimoRepository: EmprestimoRepository = new EmprestimoRepository(),
    livroRepository: LivroRepository = new LivroRepository(),
    clienteRepository: ClienteRepository = new ClienteRepository()
  ) {
    this.emprestimoRepository = emprestimoRepository;
    this.livroRepository = livroRepository;
    this.clienteRepository = clienteRepository;
  }

  public async realizarEmprestimo(
    livroId: number,
    clienteId: number,
    diasPrazo: number = 14
  ): Promise<Emprestimo> {
    const livroIdValido = validarInteiroPositivo(livroId, 'ID do livro');
    const clienteIdValido = validarInteiroPositivo(clienteId, 'ID do cliente');
    const prazoValido = validarInteiroPositivo(diasPrazo, 'Prazo em dias');

    const livro = await this.livroRepository.buscarPorId(livroIdValido);
    if (!livro) {
      throw new Error(`Livro com ID ${livroIdValido} nao encontrado.`);
    }

    if (!livro.estaDisponivel()) {
      throw new Error(
        `O livro "${livro.titulo}" nao possui exemplares disponiveis no momento.`
      );
    }

    const cliente = await this.clienteRepository.buscarPorId(clienteIdValido);
    if (!cliente) {
      throw new Error(`Cliente com ID ${clienteIdValido} nao encontrado.`);
    }

    const dataPrevista = new Date();
    dataPrevista.setDate(dataPrevista.getDate() + prazoValido);
    const dataPrevistaFormatada = dataPrevista.toISOString().split('T')[0];

    return this.emprestimoRepository.criarComBaixaEstoque({
      livroId: livroIdValido,
      clienteId: clienteIdValido,
      dataDevolucaoPrevista: dataPrevistaFormatada,
    });
  }

  public async registrarDevolucao(emprestimoId: number): Promise<Emprestimo> {
    const idValido = validarInteiroPositivo(emprestimoId, 'ID do emprestimo');
    const emprestimo = await this.emprestimoRepository.buscarPorId(idValido);

    if (!emprestimo) {
      throw new Error(`Emprestimo com ID ${idValido} nao encontrado.`);
    }

    if (!emprestimo.estaAtivo()) {
      throw new Error(`O emprestimo ID ${idValido} ja foi devolvido anteriormente.`);
    }

    return this.emprestimoRepository.registrarDevolucao(idValido, emprestimo.livroId);
  }

  public async listarTodos(): Promise<Emprestimo[]> {
    return this.emprestimoRepository.listarTodos();
  }

  public async buscarPorId(id: number): Promise<Emprestimo> {
    const idValido = validarInteiroPositivo(id, 'ID do emprestimo');
    const emprestimo = await this.emprestimoRepository.buscarPorId(idValido);
    if (!emprestimo) {
      throw new Error(`Emprestimo com ID ${idValido} nao encontrado.`);
    }
    return emprestimo;
  }
}
