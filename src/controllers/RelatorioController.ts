import { RelatorioService } from '../services/RelatorioService';
import {
  exibirAviso,
  exibirCabecalho,
  exibirErro,
  formatarData,
  pausar,
  perguntar,
} from '../utils/terminal';

export class RelatorioController {
  private readonly relatorioService: RelatorioService;

  constructor(relatorioService: RelatorioService = new RelatorioService()) {
    this.relatorioService = relatorioService;
  }

  public async exibirMenu(): Promise<void> {
    let voltar = false;

    while (!voltar) {
      exibirCabecalho('RELATORIOS GERENCIAIS');
      console.log('1 - Livros disponiveis');
      console.log('2 - Livros emprestados atualmente');
      console.log('3 - Livros cadastrados por autor');
      console.log('4 - Quantidade de emprestimos por livro (Top 10)');
      console.log('5 - Clientes com emprestimos ativos');
      console.log('0 - Voltar ao menu principal');

      const opcao = await perguntar('\nEscolha uma opcao: ');

      switch (opcao) {
        case '1':
          await this.livrosDisponiveis();
          break;
        case '2':
          await this.livrosEmprestados();
          break;
        case '3':
          await this.livrosPorAutor();
          break;
        case '4':
          await this.emprestimosPorLivro();
          break;
        case '5':
          await this.clientesComEmprestimosAtivos();
          break;
        case '0':
          voltar = true;
          break;
        default:
          exibirAviso('Opcao invalida. Tente novamente.');
      }
    }
  }

  private async livrosDisponiveis(): Promise<void> {
    try {
      exibirCabecalho('RELATORIO: LIVROS DISPONIVEIS');
      const dados = await this.relatorioService.livrosDisponiveis();
      if (dados.length === 0) {
        exibirAviso('Nenhum livro disponivel no momento.');
      } else {
        console.table(
          dados.map((d) => ({
            ID: d.id,
            Titulo: d.titulo,
            Autor: d.autor,
            Disponiveis: d.quantidade_disponivel,
            Total: d.quantidade_total,
          }))
        );
      }
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async livrosEmprestados(): Promise<void> {
    try {
      exibirCabecalho('RELATORIO: LIVROS EMPRESTADOS');
      const dados = await this.relatorioService.livrosEmprestados();
      if (dados.length === 0) {
        exibirAviso('Nenhum livro emprestado no momento.');
      } else {
        console.table(
          dados.map((d) => ({
            EmprestimoID: d.emprestimo_id,
            Livro: d.titulo,
            Cliente: d.cliente,
            EmprestadoEm: formatarData(d.data_emprestimo),
            DevolucaoPrevista: formatarData(d.data_devolucao_prevista),
          }))
        );
      }
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async livrosPorAutor(): Promise<void> {
    try {
      exibirCabecalho('RELATORIO: LIVROS CADASTRADOS POR AUTOR');
      const dados = await this.relatorioService.livrosPorAutor();
      if (dados.length === 0) {
        exibirAviso('Nenhum autor cadastrado.');
      } else {
        console.table(
          dados.map((d) => ({
            AutorID: d.autor_id,
            Autor: d.autor,
            Titulos: d.total_titulos,
            Exemplares: d.total_exemplares,
          }))
        );
      }
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async emprestimosPorLivro(): Promise<void> {
    try {
      exibirCabecalho('RELATORIO: QUANTIDADE DE EMPRESTIMOS POR LIVRO');
      const dados = await this.relatorioService.quantidadeEmprestimosPorLivro(10);
      if (dados.length === 0) {
        exibirAviso('Nenhum livro cadastrado.');
      } else {
        console.table(
          dados.map((d) => ({
            LivroID: d.livro_id,
            Titulo: d.titulo,
            TotalEmprestimos: d.total_emprestimos,
          }))
        );
      }
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async clientesComEmprestimosAtivos(): Promise<void> {
    try {
      exibirCabecalho('RELATORIO: CLIENTES COM EMPRESTIMOS ATIVOS');
      const dados = await this.relatorioService.clientesComEmprestimosAtivos();
      if (dados.length === 0) {
        exibirAviso('Nenhum cliente com emprestimos ativos.');
      } else {
        console.table(
          dados.map((d) => ({
            ClienteID: d.cliente_id,
            Cliente: d.cliente,
            Email: d.email,
            EmprestimosAtivos: d.emprestimos_ativos,
          }))
        );
      }
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }
}
