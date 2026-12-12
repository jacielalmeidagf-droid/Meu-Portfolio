import { useState } from 'react';
import type { FormEvent } from 'react';
import { apresentar, Circulo, ContaBancaria, SaldoInsuficienteError } from './modelos-pratica';
import { ultimo } from './tipos/livro';
import type { Livro, NovoLivro, ResumoLivro } from './tipos/livro';

const inicial: NovoLivro = { titulo: 'O Pequeno Príncipe', autor: 'Antoine de Saint-Exupéry', ano: 1943 };
const estante: Livro[] = [
    { ...inicial, id: '1' },
    { id: '2', titulo: 'Dom Casmurro', autor: 'Machado de Assis', ano: 1899, paginas: 256 },
];
const resumos: ResumoLivro[] = estante.map(({ titulo, autor }) => ({ titulo, autor }));
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Praticas() {
    const [frase, alterarFrase] = useState('');
    const [ultimoLivro, alterarLivro] = useState('');
    const [conta] = useState(() => new ContaBancaria(100));
    const [saldo, alterarSaldo] = useState(conta.saldoAtual);
    const [mensagem, alterarMensagem] = useState('');
    const [raio, alterarRaio] = useState('2');

    function mostrarFrase(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const nome = String(dados.get('nome')).trim();
        const sobrenome = String(dados.get('sobrenome')).trim();
        const idade = Number(dados.get('idade'));
        alterarFrase(nome && sobrenome
            ? apresentar({ nome, sobrenome, idade })
            : 'Preencha o nome e o sobrenome.');
    }

    function sacar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        try {
            const valor = Number(new FormData(evento.currentTarget).get('valor'));
            conta.sacar(valor);
            alterarSaldo(conta.saldoAtual);
            alterarMensagem('Saque simulado.');
        } catch (erro) {
            alterarMensagem(erro instanceof SaldoInsuficienteError
                ? 'Saldo insuficiente.'
                : 'Informe um valor positivo.');
        }
    }

    const area = new Circulo(Number(raio)).area();
    return <div className="grade">
        <section className="painel">
            <h2>Pessoa e ano de nascimento</h2>
            <form className="campos" onSubmit={mostrarFrase}>
                <label>Nome<input name="nome" defaultValue="Ana" required /></label>
                <label>Sobrenome<input name="sobrenome" defaultValue="Lima" required /></label>
                <label>Idade<input name="idade" type="number" min="0" max="130" defaultValue="25" required /></label>
                <button type="submit">Mostrar frase</button>
            </form>
            <p role="status">{frase}</p>
        </section>

        <section className="painel">
            <h2>Tipos derivados e generics</h2>
            <p className="nota">Livro, NovoLivro e ResumoLivro</p>
            <ul>{resumos.map(livro => <li key={livro.titulo}>{livro.titulo} · {livro.autor}</li>)}</ul>
            <button type="button" onClick={() => alterarLivro(ultimo(resumos)?.titulo ?? 'Estante vazia')}>Encontrar último livro</button>
            <p role="status">{ultimoLivro}</p>
        </section>

        <section className="painel">
            <h2>Conta e forma geométrica</h2>
            <p>Saldo simulado <strong>{moeda.format(saldo)}</strong></p>
            <form className="campos" onSubmit={sacar}>
                <label>Valor do saque<input name="valor" type="number" min=".01" step=".01" defaultValue="20" required /></label>
                <button type="submit">Simular saque</button>
            </form>
            <p role="status">{mensagem}</p>
            <label>Raio do círculo<input type="number" min="0" step="any" value={raio} onChange={evento => alterarRaio(evento.target.value)} /></label>
            <p>Área {Number(raio) >= 0 && raio !== '' ? area.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '—'}</p>
        </section>
    </div>;
}
