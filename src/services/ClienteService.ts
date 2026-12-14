import { Cliente, ICliente } from '../models/Cliente';
import { ClienteRepository } from '../repositories/ClienteRepository';
import {
  validarEmail,
  validarInteiroPositivo,
  validarTextoObrigatorio,
} from '../utils/validators';

export class ClienteService {
  private readonly clienteRepository: ClienteRepository;

  constructor(clienteRepository: ClienteRepository = new ClienteRepository()) {
    this.clienteRepository = clienteRepository;
  }

  public async cadastrar(dados: ICliente): Promise<Cliente> {
    const nome = validarTextoObrigatorio(dados.nome, 'Nome do cliente');
    const email = validarEmail(dados.email);
    const telefone = dados.telefone?.trim() || null;

    const existente = await this.clienteRepository.buscarPorEmail(email);
    if (existente) {
      throw new Error(`Ja existe um cliente cadastrado com o email "${email}".`);
    }

    const novoCliente = new Cliente({ nome, email, telefone });
    return this.clienteRepository.criar(novoCliente);
  }

  public async listarTodos(): Promise<Cliente[]> {
    return this.clienteRepository.listarTodos();
  }

  public async buscarPorId(id: number): Promise<Cliente> {
    const idValido = validarInteiroPositivo(id, 'ID do cliente');
    const cliente = await this.clienteRepository.buscarPorId(idValido);
    if (!cliente) {
      throw new Error(`Cliente com ID ${idValido} nao encontrado.`);
    }
    return cliente;
  }

  public async atualizar(id: number, dados: Partial<ICliente>): Promise<Cliente> {
    const clienteAtual = await this.buscarPorId(id);

    const nome = dados.nome?.trim()
      ? validarTextoObrigatorio(dados.nome, 'Nome do cliente')
      : clienteAtual.nome;

    const email = dados.email?.trim()
      ? validarEmail(dados.email)
      : clienteAtual.email;

    if (email !== clienteAtual.email) {
      const duplicado = await this.clienteRepository.buscarPorEmail(email);
      if (duplicado && duplicado.id !== id) {
        throw new Error(`Ja existe outro cliente cadastrado com o email "${email}".`);
      }
    }

    const telefone =
      dados.telefone !== undefined
        ? dados.telefone?.trim() || null
        : clienteAtual.telefone;

    const atualizado = await this.clienteRepository.atualizar(id, {
      nome,
      email,
      telefone,
    });

    if (!atualizado) {
      throw new Error(`Nao foi possivel atualizar o cliente com ID ${id}.`);
    }
    return atualizado;
  }

  public async remover(id: number): Promise<void> {
    await this.buscarPorId(id);

    const possuiEmprestimos = await this.clienteRepository.possuiEmprestimos(id);
    if (possuiEmprestimos) {
      throw new Error(
        'Nao e possivel remover este cliente pois existem emprestimos vinculados a ele.'
      );
    }

    const removido = await this.clienteRepository.remover(id);
    if (!removido) {
      throw new Error(`Nao foi possivel remover o cliente com ID ${id}.`);
    }
  }
}
