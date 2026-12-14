import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

const rl = readline.createInterface({ input, output });

export async function perguntar(texto: string): Promise<string> {
  const resposta = await rl.question(texto);
  return resposta.trim();
}

export async function pausar(): Promise<void> {
  await rl.question('\nPressione ENTER para continuar...');
}

export function fecharTerminal(): void {
  rl.close();
}

export function exibirCabecalho(titulo: string): void {
  const linha = '='.repeat(55);
  console.log(`\n${linha}`);
  console.log(`  ${titulo}`);
  console.log(`${linha}`);
}

export function exibirSucesso(mensagem: string): void {
  console.log(`\n[OK] ${mensagem}`);
}

export function exibirErro(mensagem: string): void {
  console.error(`\n[ERRO] ${mensagem}`);
}

export function exibirAviso(mensagem: string): void {
  console.log(`\n[AVISO] ${mensagem}`);
}

export function formatarData(data: Date | string | null | undefined): string {
  if (!data) return '-';
  const d = data instanceof Date ? data : new Date(data);
  if (Number.isNaN(d.getTime())) return String(data);
  return d.toISOString().split('T')[0];
}
