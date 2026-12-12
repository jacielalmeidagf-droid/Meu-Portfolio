export interface Livro {
    id: string;
    titulo: string;
    autor: string;
    ano: number;
    paginas?: number;
}

export type NovoLivro = Omit<Livro, 'id'>;
export type ResumoLivro = Pick<Livro, 'titulo' | 'autor'>;

export function ultimo<T>(lista: readonly T[]): T | undefined {
    return lista.at(-1);
}
