import { ClienteService } from '../services/ClienteService';
import {
  exibirAviso,
  exibirCabecalho,
  exibirErro,
  exibirSucesso,
  pausar,
  perguntar,
} from '../utils/terminal';

export class ClienteController {
  private readonly clienteService: ClienteService;

  constructor(clienteService: ClienteService = new ClienteService()) {
    this.clienteService = clienteService;
  }

  public async exibirMenu(): Promise<void> {
    let voltar = false;

    while (!voltar) {
      exibirCabecalho('GERENCIAMENTO DE CLIENTES');
      console.log('1 - Cadastrar cliente');
      console.log('2 - Listar clientes');
      console.log('3 - Consultar cliente por ID');
      console.log('4 - Atualizar cliente');
      console.log('5 - Remover cliente');
      console.log('0 - Voltar ao menu principal');

      const opcao = await perguntar('\nEscolha uma opcao: ');

      switch (opcao) {
        case '1':
          await this.cadastrar();
          break;
        case '2':
          await this.listar();
          break;
        case '3':
          await this.consultarPorId();
          break;
        case '4':
          await this.atualizar();
          break;
        case '5':
          await this.remover();
          break;
        case '0':
          voltar = true;
          break;
        default:
          exibirAviso('Opcao invalida. Tente novamente.');
      }
    }
  }

  private async cadastrar(): Promise<void> {
    try {
      exibirCabecalho('CADASTRAR CLIENTE');
      const nome = await perguntar('Nome do cliente: ');
      const email = await perguntar('Email: ');
      const telefone = await perguntar('Telefone (opcional): ');

      const cliente = await this.clienteService.cadastrar({
        nome,
        email,
        telefone: telefone || null,
      });

      exibirSucesso(`Cliente "${cliente.nome}" cadastrado com ID ${cliente.id}.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async listar(): Promise<void> {
    try {
      exibirCabecalho('LISTA DE CLIENTES');
      const clientes = await this.clienteService.listarTodos();

      if (clientes.length === 0) {
        exibirAviso('Nenhum cliente cadastrado.');
      } else {
        console.table(
          clientes.map((c) => ({
            ID: c.id,
            Nome: c.nome,
            Email: c.email,
            Telefone: c.telefone ?? '-',
          }))
        );
      }
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async consultarPorId(): Promise<void> {
    try {
      exibirCabecalho('CONSULTAR CLIENTE POR ID');
      const id = Number(await perguntar('Informe o ID do cliente: '));
      const cliente = await this.clienteService.buscarPorId(id);

      console.table([
        {
          ID: cliente.id,
          Nome: cliente.nome,
          Email: cliente.email,
          Telefone: cliente.telefone ?? '-',
        },
      ]);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async atualizar(): Promise<void> {
    try {
      exibirCabecalho('ATUALIZAR CLIENTE');
      const id = Number(await perguntar('Informe o ID do cliente a atualizar: '));
      const clienteAtual = await this.clienteService.buscarPorId(id);

      console.log('\nDeixe em branco para manter o valor atual.');
      const nome = await perguntar(`Nome (${clienteAtual.nome}): `);
      const email = await perguntar(`Email (${clienteAtual.email}): `);
      const telefone = await perguntar(`Telefone (${clienteAtual.telefone ?? '-'}): `);

      const atualizado = await this.clienteService.atualizar(id, {
        nome: nome || undefined,
        email: email || undefined,
        telefone: telefone !== '' ? telefone : undefined,
      });

      exibirSucesso(`Cliente ID ${atualizado.id} ("${atualizado.nome}") atualizado com sucesso.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async remover(): Promise<void> {
    try {
      exibirCabecalho('REMOVER CLIENTE');
      const id = Number(await perguntar('Informe o ID do cliente a remover: '));
      await this.clienteService.remover(id);
      exibirSucesso(`Cliente ID ${id} removido com sucesso.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }
}
