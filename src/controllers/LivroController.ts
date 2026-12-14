import { LivroService } from '../services/LivroService';
import {
  exibirAviso,
  exibirCabecalho,
  exibirErro,
  exibirSucesso,
  pausar,
  perguntar,
} from '../utils/terminal';

export class LivroController {
  private readonly livroService: LivroService;

  constructor(livroService: LivroService = new LivroService()) {
    this.livroService = livroService;
  }

  public async exibirMenu(): Promise<void> {
    let voltar = false;

    while (!voltar) {
      exibirCabecalho('GERENCIAMENTO DE LIVROS');
      console.log('1 - Cadastrar livro');
      console.log('2 - Listar livros');
      console.log('3 - Consultar livro por ID');
      console.log('4 - Atualizar livro');
      console.log('5 - Remover livro');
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
      exibirCabecalho('CADASTRAR LIVRO');
      const titulo = await perguntar('Titulo do livro: ');
      const isbn = await perguntar('ISBN: ');
      const anoPublicacao = Number(await perguntar('Ano de publicacao: '));
      const quantidadeTotal = Number(await perguntar('Quantidade de exemplares: '));
      const autorId = Number(await perguntar('ID do autor: '));

      const livro = await this.livroService.cadastrar({
        titulo,
        isbn,
        anoPublicacao,
        quantidadeTotal,
        autorId,
      });

      exibirSucesso(`Livro "${livro.titulo}" cadastrado com ID ${livro.id}.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async listar(): Promise<void> {
    try {
      exibirCabecalho('LISTA DE LIVROS');
      const livros = await this.livroService.listarTodos();

      if (livros.length === 0) {
        exibirAviso('Nenhum livro cadastrado.');
      } else {
        console.table(
          livros.map((l) => ({
            ID: l.id,
            Titulo: l.titulo,
            ISBN: l.isbn,
            Ano: l.anoPublicacao,
            Autor: l.autorNome ?? `ID ${l.autorId}`,
            Total: l.quantidadeTotal,
            Disponiveis: l.quantidadeDisponivel,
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
      exibirCabecalho('CONSULTAR LIVRO POR ID');
      const id = Number(await perguntar('Informe o ID do livro: '));
      const livro = await this.livroService.buscarPorId(id);

      console.table([
        {
          ID: livro.id,
          Titulo: livro.titulo,
          ISBN: livro.isbn,
          Ano: livro.anoPublicacao,
          Autor: livro.autorNome ?? `ID ${livro.autorId}`,
          Total: livro.quantidadeTotal,
          Disponiveis: livro.quantidadeDisponivel,
        },
      ]);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async atualizar(): Promise<void> {
    try {
      exibirCabecalho('ATUALIZAR LIVRO');
      const id = Number(await perguntar('Informe o ID do livro a atualizar: '));
      const livroAtual = await this.livroService.buscarPorId(id);

      console.log('\nDeixe em branco para manter o valor atual.');
      const titulo = await perguntar(`Titulo (${livroAtual.titulo}): `);
      const isbn = await perguntar(`ISBN (${livroAtual.isbn}): `);
      const anoInput = await perguntar(`Ano (${livroAtual.anoPublicacao}): `);
      const qtdInput = await perguntar(`Quantidade total (${livroAtual.quantidadeTotal}): `);
      const autorInput = await perguntar(`ID do autor (${livroAtual.autorId}): `);

      const atualizado = await this.livroService.atualizar(id, {
        titulo: titulo || undefined,
        isbn: isbn || undefined,
        anoPublicacao: anoInput ? Number(anoInput) : undefined,
        quantidadeTotal: qtdInput ? Number(qtdInput) : undefined,
        autorId: autorInput ? Number(autorInput) : undefined,
      });

      exibirSucesso(`Livro ID ${atualizado.id} ("${atualizado.titulo}") atualizado com sucesso.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }

  private async remover(): Promise<void> {
    try {
      exibirCabecalho('REMOVER LIVRO');
      const id = Number(await perguntar('Informe o ID do livro a remover: '));
      await this.livroService.remover(id);
      exibirSucesso(`Livro ID ${id} removido com sucesso.`);
    } catch (erro) {
      exibirErro((erro as Error).message);
    }
    await pausar();
  }
}
