import { Autor, IAutor } from '../models/Autor';
import { AutorRepository } from '../repositories/AutorRepository';
import {
  validarDataOpcional,
  validarInteiroPositivo,
  validarTextoObrigatorio,
} from '../utils/validators';

export class AutorService {
  private readonly autorRepository: AutorRepository;

  constructor(autorRepository: AutorRepository = new AutorRepository()) {
    this.autorRepository = autorRepository;
  }

  public async cadastrar(dados: IAutor): Promise<Autor> {
    const nome = validarTextoObrigatorio(dados.nome, 'Nome do autor');
    const nacionalidade = dados.nacionalidade?.trim() || null;
    const dataNascimento = dados.dataNascimento
      ? validarDataOpcional(dados.dataNascimento)
      : null;

    const novoAutor = new Autor({ nome, nacionalidade, dataNascimento });
    return this.autorRepository.criar(novoAutor);
  }

  public async listarTodos(): Promise<Autor[]> {
    return this.autorRepository.listarTodos();
  }

  public async buscarPorId(id: number): Promise<Autor> {
    const idValido = validarInteiroPositivo(id, 'ID do autor');
    const autor = await this.autorRepository.buscarPorId(idValido);
    if (!autor) {
      throw new Error(`Autor com ID ${idValido} nao encontrado.`);
    }
    return autor;
  }

  public async atualizar(id: number, dados: Partial<IAutor>): Promise<Autor> {
    const autorAtual = await this.buscarPorId(id);

    const nome = dados.nome?.trim()
      ? validarTextoObrigatorio(dados.nome, 'Nome do autor')
      : autorAtual.nome;

    const nacionalidade =
      dados.nacionalidade !== undefined
        ? dados.nacionalidade?.trim() || null
        : autorAtual.nacionalidade;

    const dataNascimento =
      dados.dataNascimento !== undefined && dados.dataNascimento !== ''
        ? validarDataOpcional(dados.dataNascimento ?? '')
        : autorAtual.dataNascimento;

    const atualizado = await this.autorRepository.atualizar(id, {
      nome,
      nacionalidade,
      dataNascimento,
    });

    if (!atualizado) {
      throw new Error(`Nao foi possivel atualizar o autor com ID ${id}.`);
    }
    return atualizado;
  }

  public async remover(id: number): Promise<void> {
    await this.buscarPorId(id);

    const possuiLivros = await this.autorRepository.possuiLivrosVinculados(id);
    if (possuiLivros) {
      throw new Error(
        'Nao e possivel remover este autor pois existem livros vinculados a ele.'
      );
    }

    const removido = await this.autorRepository.remover(id);
    if (!removido) {
      throw new Error(`Nao foi possivel remover o autor com ID ${id}.`);
    }
  }
}
