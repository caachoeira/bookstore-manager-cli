export type StatusEmprestimo = 'ATIVO' | 'DEVOLVIDO';

export interface IEmprestimo {
  id?: number;
  livroId: number;
  clienteId: number;
  dataEmprestimo?: Date;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: Date | null;
  status?: StatusEmprestimo;
  livroTitulo?: string;
  clienteNome?: string;
}

export class Emprestimo implements IEmprestimo {
  private _id?: number;
  private _livroId: number;
  private _clienteId: number;
  private _dataEmprestimo?: Date;
  private _dataDevolucaoPrevista: string;
  private _dataDevolucaoReal: Date | null;
  private _status: StatusEmprestimo;
  private _livroTitulo?: string;
  private _clienteNome?: string;

  constructor(dados: IEmprestimo) {
    this._id = dados.id;
    this._livroId = dados.livroId;
    this._clienteId = dados.clienteId;
    this._dataEmprestimo = dados.dataEmprestimo;
    this._dataDevolucaoPrevista = dados.dataDevolucaoPrevista;
    this._dataDevolucaoReal = dados.dataDevolucaoReal ?? null;
    this._status = dados.status ?? 'ATIVO';
    this._livroTitulo = dados.livroTitulo;
    this._clienteNome = dados.clienteNome;
  }

  public get id(): number | undefined {
    return this._id;
  }

  public get livroId(): number {
    return this._livroId;
  }

  public get clienteId(): number {
    return this._clienteId;
  }

  public get dataEmprestimo(): Date | undefined {
    return this._dataEmprestimo;
  }

  public get dataDevolucaoPrevista(): string {
    return this._dataDevolucaoPrevista;
  }

  public get dataDevolucaoReal(): Date | null {
    return this._dataDevolucaoReal;
  }

  public get status(): StatusEmprestimo {
    return this._status;
  }

  public get livroTitulo(): string | undefined {
    return this._livroTitulo;
  }

  public get clienteNome(): string | undefined {
    return this._clienteNome;
  }

  public estaAtivo(): boolean {
    return this._status === 'ATIVO';
  }
}
