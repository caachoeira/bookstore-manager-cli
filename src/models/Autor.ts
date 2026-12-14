export interface IAutor {
  id?: number;
  nome: string;
  nacionalidade?: string | null;
  dataNascimento?: string | null;
  criadoEm?: Date;
}

export class Autor implements IAutor {
  private _id?: number;
  private _nome: string;
  private _nacionalidade: string | null;
  private _dataNascimento: string | null;
  private _criadoEm?: Date;

  constructor(dados: IAutor) {
    this._id = dados.id;
    this._nome = dados.nome;
    this._nacionalidade = dados.nacionalidade ?? null;
    this._dataNascimento = dados.dataNascimento ?? null;
    this._criadoEm = dados.criadoEm;
  }

  public get id(): number | undefined {
    return this._id;
  }

  public get nome(): string {
    return this._nome;
  }

  public set nome(valor: string) {
    this._nome = valor;
  }

  public get nacionalidade(): string | null {
    return this._nacionalidade;
  }

  public set nacionalidade(valor: string | null) {
    this._nacionalidade = valor;
  }

  public get dataNascimento(): string | null {
    return this._dataNascimento;
  }

  public set dataNascimento(valor: string | null) {
    this._dataNascimento = valor;
  }

  public get criadoEm(): Date | undefined {
    return this._criadoEm;
  }

  public toJSON(): IAutor {
    return {
      id: this._id,
      nome: this._nome,
      nacionalidade: this._nacionalidade,
      dataNascimento: this._dataNascimento,
      criadoEm: this._criadoEm,
    };
  }
}
