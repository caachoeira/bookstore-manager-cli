export interface ICliente {
  id?: number;
  nome: string;
  email: string;
  telefone?: string | null;
  criadoEm?: Date;
}

export class Cliente implements ICliente {
  private _id?: number;
  private _nome: string;
  private _email: string;
  private _telefone: string | null;
  private _criadoEm?: Date;

  constructor(dados: ICliente) {
    this._id = dados.id;
    this._nome = dados.nome;
    this._email = dados.email;
    this._telefone = dados.telefone ?? null;
    this._criadoEm = dados.criadoEm;
  }

  public get id(): number | undefined {
    return this._id;
  }

  public get nome(): string {
    return this._nome;
  }

  public get email(): string {
    return this._email;
  }

  public get telefone(): string | null {
    return this._telefone;
  }

  public get criadoEm(): Date | undefined {
    return this._criadoEm;
  }

  public toJSON(): ICliente {
    return {
      id: this._id,
      nome: this._nome,
      email: this._email,
      telefone: this._telefone,
      criadoEm: this._criadoEm,
    };
  }
}
