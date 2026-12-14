import { EmprestimoService } from '../services/EmprestimoService';
import {
  exibirAviso,
  exibirCabecalho,
  exibirErro,
  exibirSucesso,
  formatarData,
  pausar,
  perguntar,
} from '../utils/terminal';

export class EmprestimoController {
  private readonly emprestimoService: EmprestimoService;

  constructor(emprestimoService: EmprestimoService = new EmprestimoService()) {
    this.emprestimoService = emprestimoService;
  }

  public async exibirMenu(): Promise<void> {
    let voltar = false;

    while (!voltar) {
      exibirCabecalho('GERENCIAMENTO DE EMPRESTIMOS');
      console.log('1 - Realizar emprestimo');
      console.log('2 - Registrar devolucao');
      console.log('3 - Listar emprestimos');
      console.log('4 - Consultar emprestimo por ID');
      console.log('0 - Voltar ao menu principal');

      const opcao = await perguntar('\nEscolha uma opcao: ');

      switch (opcao) {
        case '1':
          await this.realizarEmprestimo();
          break;
        case '2':
          await this.registrarDevolucao();
          break;
        case '3':
          await this.listar();
          break;
        case '4':
          await this.consultarPorId();
          break;
        case '0':
          voltar = true;
          break;
        default:
          exibirAviso('Opcao invalida. Tente novamente.');
      }
    }
  }

  private async realizarEmprestimo(): Promise<void> {
    try {
      exibirCabecalho('REALIZAR EMPRESTIMO');
      const livroId = Number(await perguntar('Informe o ID do livro: '));
      const clienteId = Number(await perguntar('Informe o ID do cliente: '));
      const prazoInput = await perguntar('Prazo em dias (padrao 14): ');
      const diasPrazo = prazoInput ? Number(prazoInput) : 14;

      const emprestimo = await this.emprestimoService.realizarEmprestimo(
        livroId,
        clienteId,
        diasPrazo
      );

      exibirSucesso(
        `Emprestimo ID ${emprestimo.id} registrado! Devolucao prevista: ${emprestimo.dataDevolucaoPrevista}.`
      );
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async registrarDevolucao(): Promise<void> {
    try {
      exibirCabecalho('REGISTRAR DEVOLUCAO');
      const id = Number(await perguntar('Informe o ID do emprestimo: '));
      const devolvido = await this.emprestimoService.registrarDevolucao(id);

      exibirSucesso(
        `Devolucao do emprestimo ID ${devolvido.id} registrada com sucesso! Estoque atualizado.`
      );
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async listar(): Promise<void> {
    try {
      exibirCabecalho('LISTA DE EMPRESTIMOS');
      const emprestimos = await this.emprestimoService.listarTodos();

      if (emprestimos.length === 0) {
        exibirAviso('Nenhum emprestimo registrado.');
      } else {
        console.table(
          emprestimos.map((e) => ({
            ID: e.id,
            Livro: e.livroTitulo ?? `ID ${e.livroId}`,
            Cliente: e.clienteNome ?? `ID ${e.clienteId}`,
            Emprestimo: formatarData(e.dataEmprestimo),
            Prevista: formatarData(e.dataDevolucaoPrevista),
            Devolucao: formatarData(e.dataDevolucaoReal),
            Status: e.status,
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
      exibirCabecalho('CONSULTAR EMPRESTIMO POR ID');
      const id = Number(await perguntar('Informe o ID do emprestimo: '));
      const e = await this.emprestimoService.buscarPorId(id);

      console.table([
        {
          ID: e.id,
          Livro: e.livroTitulo ?? `ID ${e.livroId}`,
          Cliente: e.clienteNome ?? `ID ${e.clienteId}`,
          Emprestimo: formatarData(e.dataEmprestimo),
          Prevista: formatarData(e.dataDevolucaoPrevista),
          Devolucao: formatarData(e.dataDevolucaoReal),
          Status: e.status,
        },
      ]);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }
}
