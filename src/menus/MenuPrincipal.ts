import { AutorController } from '../controllers/AutorController';
import { ClienteController } from '../controllers/ClienteController';
import { EmprestimoController } from '../controllers/EmprestimoController';
import { LivroController } from '../controllers/LivroController';
import { RelatorioController } from '../controllers/RelatorioController';
import { exibirAviso, exibirCabecalho, perguntar } from '../utils/terminal';

export class MenuPrincipal {
  private readonly autorController: AutorController;
  private readonly livroController: LivroController;
  private readonly clienteController: ClienteController;
  private readonly emprestimoController: EmprestimoController;
  private readonly relatorioController: RelatorioController;

  constructor() {
    this.autorController = new AutorController();
    this.livroController = new LivroController();
    this.clienteController = new ClienteController();
    this.emprestimoController = new EmprestimoController();
    this.relatorioController = new RelatorioController();
  }

  public async iniciar(): Promise<void> {
    let executando = true;

    while (executando) {
      exibirCabecalho('BOOKSTORE MANAGER CLI - MENU PRINCIPAL');
      console.log('1 - Autores');
      console.log('2 - Livros');
      console.log('3 - Clientes');
      console.log('4 - Emprestimos');
      console.log('5 - Relatorios');
      console.log('0 - Encerrar aplicacao');

      const opcao = await perguntar('\nEscolha uma opcao: ');

      switch (opcao) {
        case '1':
          await this.autorController.exibirMenu();
          break;
        case '2':
          await this.livroController.exibirMenu();
          break;
        case '3':
          await this.clienteController.exibirMenu();
          break;
        case '4':
          await this.emprestimoController.exibirMenu();
          break;
        case '5':
          await this.relatorioController.exibirMenu();
          break;
        case '0':
          console.log('\nEncerrando BookStore Manager CLI. Ate logo!');
          executando = false;
          break;
        default:
          exibirAviso('Opcao invalida. Escolha um numero de 0 a 5.');
      }
    }
  }
}
