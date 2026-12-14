import { AutorService } from '../services/AutorService';
import {
  exibirAviso,
  exibirCabecalho,
  exibirErro,
  exibirSucesso,
  formatarData,
  pausar,
  perguntar,
} from '../utils/terminal';

export class AutorController {
  private readonly autorService: AutorService;

  constructor(autorService: AutorService = new AutorService()) {
    this.autorService = autorService;
  }

  public async exibirMenu(): Promise<void> {
    let voltar = false;

    while (!voltar) {
      exibirCabecalho('GERENCIAMENTO DE AUTORES');
      console.log('1 - Cadastrar autor');
      console.log('2 - Listar autores');
      console.log('3 - Consultar autor por ID');
      console.log('4 - Atualizar autor');
      console.log('5 - Remover autor');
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
      exibirCabecalho('CADASTRAR AUTOR');
      const nome = await perguntar('Nome do autor: ');
      const nacionalidade = await perguntar('Nacionalidade (opcional): ');
      const dataNascimento = await perguntar('Data de nascimento AAAA-MM-DD (opcional): ');

      const autor = await this.autorService.cadastrar({
        nome,
        nacionalidade: nacionalidade || null,
        dataNascimento: dataNascimento || null,
      });

      exibirSucesso(`Autor "${autor.nome}" cadastrado com ID ${autor.id}.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async listar(): Promise<void> {
    try {
      exibirCabecalho('LISTA DE AUTORES');
      const autores = await this.autorService.listarTodos();

      if (autores.length === 0) {
        exibirAviso('Nenhum autor cadastrado.');
      } else {
        console.table(
          autores.map((a) => ({
            ID: a.id,
            Nome: a.nome,
            Nacionalidade: a.nacionalidade ?? '-',
            Nascimento: formatarData(a.dataNascimento),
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
      exibirCabecalho('CONSULTAR AUTOR POR ID');
      const id = Number(await perguntar('Informe o ID do autor: '));
      const autor = await this.autorService.buscarPorId(id);

      console.table([
        {
          ID: autor.id,
          Nome: autor.nome,
          Nacionalidade: autor.nacionalidade ?? '-',
          Nascimento: formatarData(autor.dataNascimento),
        },
      ]);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async atualizar(): Promise<void> {
    try {
      exibirCabecalho('ATUALIZAR AUTOR');
      const id = Number(await perguntar('Informe o ID do autor a atualizar: '));
      const autorAtual = await this.autorService.buscarPorId(id);

      console.log(`\nDeixe em branco para manter o valor atual.`);
      const nome = await perguntar(`Nome (${autorAtual.nome}): `);
      const nacionalidade = await perguntar(
        `Nacionalidade (${autorAtual.nacionalidade ?? '-'}): `
      );
      const dataNascimento = await perguntar(
        `Data de nascimento AAAA-MM-DD (${formatarData(autorAtual.dataNascimento)}): `
      );

      const atualizado = await this.autorService.atualizar(id, {
        nome: nome || undefined,
        nacionalidade: nacionalidade !== '' ? nacionalidade : undefined,
        dataNascimento: dataNascimento !== '' ? dataNascimento : undefined,
      });

      exibirSucesso(`Autor ID ${atualizado.id} ("${atualizado.nome}") atualizado com sucesso.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async remover(): Promise<void> {
    try {
      exibirCabecalho('REMOVER AUTOR');
      const id = Number(await perguntar('Informe o ID do autor a remover: '));
      await this.autorService.remover(id);
      exibirSucesso(`Autor ID ${id} removido com sucesso.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }
}
