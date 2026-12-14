import { ILivro, Livro } from '../models/Livro';
import { AutorRepository } from '../repositories/AutorRepository';
import { LivroRepository } from '../repositories/LivroRepository';
import {
  validarAnoPublicacao,
  validarInteiroNaoNegativo,
  validarInteiroPositivo,
  validarTextoObrigatorio,
} from '../utils/validators';

export interface ICriarLivroDTO {
  titulo: string;
  isbn: string;
  anoPublicacao: number;
  quantidadeTotal: number;
  autorId: number;
}

export class LivroService {
  private readonly livroRepository: LivroRepository;
  private readonly autorRepository: AutorRepository;

  constructor(
    livroRepository: LivroRepository = new LivroRepository(),
    autorRepository: AutorRepository = new AutorRepository()
  ) {
    this.livroRepository = livroRepository;
    this.autorRepository = autorRepository;
  }

  public async cadastrar(dados: ICriarLivroDTO): Promise<Livro> {
    const titulo = validarTextoObrigatorio(dados.titulo, 'Titulo');
    const isbn = validarTextoObrigatorio(dados.isbn, 'ISBN');
    const anoPublicacao = validarAnoPublicacao(dados.anoPublicacao);
    const quantidadeTotal = validarInteiroPositivo(dados.quantidadeTotal, 'Quantidade total');
    const autorId = validarInteiroPositivo(dados.autorId, 'ID do autor');

    const autor = await this.autorRepository.buscarPorId(autorId);
    if (!autor) {
      throw new Error(`Autor com ID ${autorId} nao encontrado. Cadastre o autor antes do livro.`);
    }

    const livroExistente = await this.livroRepository.buscarPorIsbn(isbn);
    if (livroExistente) {
      throw new Error(`Ja existe um livro cadastrado com o ISBN "${isbn}".`);
    }

    const novoLivro = new Livro({
      titulo,
      isbn,
      anoPublicacao,
      quantidadeTotal,
      quantidadeDisponivel: quantidadeTotal,
      autorId,
    });

    return this.livroRepository.criar(novoLivro);
  }

  public async listarTodos(): Promise<Livro[]> {
    return this.livroRepository.listarTodos();
  }

  public async buscarPorId(id: number): Promise<Livro> {
    const idValido = validarInteiroPositivo(id, 'ID do livro');
    const livro = await this.livroRepository.buscarPorId(idValido);
    if (!livro) {
      throw new Error(`Livro com ID ${idValido} nao encontrado.`);
    }
    return livro;
  }

  public async atualizar(id: number, dados: Partial<ILivro>): Promise<Livro> {
    const livroAtual = await this.buscarPorId(id);

    const titulo = dados.titulo?.trim()
      ? validarTextoObrigatorio(dados.titulo, 'Titulo')
      : livroAtual.titulo;

    const isbn = dados.isbn?.trim()
      ? validarTextoObrigatorio(dados.isbn, 'ISBN')
      : livroAtual.isbn;

    if (isbn !== livroAtual.isbn) {
      const duplicado = await this.livroRepository.buscarPorIsbn(isbn);
      if (duplicado && duplicado.id !== id) {
        throw new Error(`Ja existe outro livro cadastrado com o ISBN "${isbn}".`);
      }
    }

    const anoPublicacao =
      dados.anoPublicacao !== undefined
        ? validarAnoPublicacao(dados.anoPublicacao)
        : livroAtual.anoPublicacao;

    const autorId =
      dados.autorId !== undefined
        ? validarInteiroPositivo(dados.autorId, 'ID do autor')
        : livroAtual.autorId;

    if (autorId !== livroAtual.autorId) {
      const autor = await this.autorRepository.buscarPorId(autorId);
      if (!autor) {
        throw new Error(`Autor com ID ${autorId} nao encontrado.`);
      }
    }

    const emprestados = livroAtual.quantidadeTotal - livroAtual.quantidadeDisponivel;
    const quantidadeTotal =
      dados.quantidadeTotal !== undefined
        ? validarInteiroNaoNegativo(dados.quantidadeTotal, 'Quantidade total')
        : livroAtual.quantidadeTotal;

    if (quantidadeTotal < emprestados) {
      throw new Error(
        `A quantidade total (${quantidadeTotal}) nao pode ser menor que a quantidade atualmente emprestada (${emprestados}).`
      );
    }

    const quantidadeDisponivel = quantidadeTotal - emprestados;

    const atualizado = await this.livroRepository.atualizar(id, {
      titulo,
      isbn,
      anoPublicacao,
      quantidadeTotal,
      quantidadeDisponivel,
      autorId,
    });

    if (!atualizado) {
      throw new Error(`Nao foi possivel atualizar o livro com ID ${id}.`);
    }

    return atualizado;
  }

  public async remover(id: number): Promise<void> {
    await this.buscarPorId(id);

    const possuiEmprestimos = await this.livroRepository.possuiEmprestimos(id);
    if (possuiEmprestimos) {
      throw new Error(
        'Nao e possivel remover este livro pois existem emprestimos vinculados a ele.'
      );
    }

    const removido = await this.livroRepository.remover(id);
    if (!removido) {
      throw new Error(`Nao foi possivel remover o livro com ID ${id}.`);
    }
  }
}
