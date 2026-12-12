export type Pessoa = {
    nome: string;
    sobrenome: string;
    idade: number;
};

export function apresentar(pessoa: Pessoa, anoAtual = new Date().getFullYear()): string {
    return `Olá ${pessoa.nome} ${pessoa.sobrenome}, você nasceu em ${anoAtual - pessoa.idade}!`;
}

export class SaldoInsuficienteError extends Error {
    constructor() {
        super('O valor excede o saldo disponível.');
        this.name = 'SaldoInsuficienteError';
    }
}

export class ContaBancaria {
    private saldoEmCentavos: number;

    constructor(saldoInicial: number) {
        this.saldoEmCentavos = Math.round(saldoInicial * 100);
    }

    get saldoAtual(): number {
        return this.saldoEmCentavos / 100;
    }

    sacar(valor: number): void {
        if (!Number.isFinite(valor) || valor <= 0) throw new RangeError('Informe um valor positivo.');
        const centavos = Math.round(valor * 100);
        if (centavos > this.saldoEmCentavos) throw new SaldoInsuficienteError();
        this.saldoEmCentavos -= centavos;
    }
}

abstract class Forma {
    abstract area(): number;
}

export class Circulo extends Forma {
    constructor(readonly raio: number) {
        super();
    }

    area(): number {
        return Math.PI * this.raio ** 2;
    }
}
