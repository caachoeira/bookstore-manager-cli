import { encerrarConexao, testarConexao } from './database/connection';
import { MenuPrincipal } from './menus/MenuPrincipal';
import { exibirErro, exibirSucesso, fecharTerminal } from './utils/terminal';

async function main(): Promise<void> {
  try {
    console.log('Iniciando BookStore Manager CLI...');
    await testarConexao();
    exibirSucesso('Conexao com o PostgreSQL estabelecida com sucesso!');

    const menuPrincipal = new MenuPrincipal();
    await menuPrincipal.iniciar();
  } catch (erro) {
    exibirErro(
      `Falha ao iniciar a aplicacao: ${(erro as Error).message}\n` +
        'Verifique as configuracoes do arquivo .env e se o banco PostgreSQL esta acessivel.'
    );
    process.exitCode = 1;
  } finally {
    fecharTerminal();
    await encerrarConexao();
  }
}

void main();
