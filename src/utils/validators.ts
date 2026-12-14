export function validarTextoObrigatorio(valor: string, nomeCampo: string): string {
  const limpo = valor.trim();
  if (!limpo) {
    throw new Error(`O campo "${nomeCampo}" e obrigatorio.`);
  }
  return limpo;
}

export function validarInteiroPositivo(valor: string | number, nomeCampo: string): number {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new Error(`O campo "${nomeCampo}" deve ser um numero inteiro positivo.`);
  }
  return numero;
}

export function validarInteiroNaoNegativo(valor: string | number, nomeCampo: string): number {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isInteger(numero) || numero < 0) {
    throw new Error(`O campo "${nomeCampo}" deve ser um numero inteiro maior ou igual a zero.`);
  }
  return numero;
}

export function validarEmail(email: string): string {
  const limpo = validarTextoObrigatorio(email, 'Email').toLowerCase();
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(limpo)) {
    throw new Error('Formato de email invalido.');
  }
  return limpo;
}

export function validarDataOpcional(valor: string): string | null {
  const limpo = valor.trim();
  if (!limpo) return null;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(limpo)) {
    throw new Error('Data invalida. Utilize o formato AAAA-MM-DD (ex: 1980-05-20).');
  }
  const data = new Date(`${limpo}T00:00:00Z`);
  if (Number.isNaN(data.getTime())) {
    throw new Error('Data informada nao existe no calendario.');
  }
  return limpo;
}

export function validarAnoPublicacao(valor: string | number): number {
  const ano = validarInteiroPositivo(valor, 'Ano de publicacao');
  const anoAtual = new Date().getFullYear();
  if (ano < 1000 || ano > anoAtual + 1) {
    throw new Error(`O ano de publicacao deve estar entre 1000 e ${anoAtual + 1}.`);
  }
  return ano;
}
