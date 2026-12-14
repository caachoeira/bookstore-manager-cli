export interface ILivro {
  id?: number;
  titulo: string;
  isbn: string;
  anoPublicacao: number;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
  autorId: number;
  autorNome?: string;
  criadoEm?: Date;
}

export class Livro implements ILivro {
  private _id?: number;
  private _titulo: string;
  private _isbn: string;
  private _anoPublicacao: number;
  private _quantidadeTotal: number;
  private _quantidadeDisponivel: number;
  private _autorId: number;
  private _autorNome?: string;
  private _criadoEm?: Date;

  constructor(dados: ILivro) {
    this._id = dados.id;
    this._titulo = dados.titulo;
    this._isbn = dados.isbn;
    this._anoPublicacao = dados.anoPublicacao;
    this._quantidadeTotal = dados.quantidadeTotal;
    this._quantidadeDisponivel = dados.quantidadeDisponivel;
    this._autorId = dados.autorId;
    this._autorNome = dados.autorNome;
    this._criadoEm = dados.criadoEm;
  }

  public get id(): number | undefined {
    return this._id;
  }

  public get titulo(): string {
    return this._titulo;
  }

  public get isbn(): string {
    return this._isbn;
  }

  public get anoPublicacao(): number {
    return this._anoPublicacao;
  }

  public get quantidadeTotal(): number {
    return this._quantidadeTotal;
  }

  public get quantidadeDisponivel(): number {
    return this._quantidadeDisponivel;
  }

  public get autorId(): number {
    return this._autorId;
  }

  public get autorNome(): string | undefined {
    return this._autorNome;
  }

  public get criadoEm(): Date | undefined {
    return this._criadoEm;
  }

  public estaDisponivel(): boolean {
    return this._quantidadeDisponivel > 0;
  }

  public toJSON(): ILivro {
    return {
      id: this._id,
      titulo: this._titulo,
      isbn: this._isbn,
      anoPublicacao: this._anoPublicacao,
      quantidadeTotal: this._quantidadeTotal,
      quantidadeDisponivel: this._quantidadeDisponivel,
      autorId: this._autorId,
      autorNome: this._autorNome,
      criadoEm: this._criadoEm,
    };
  }
}
