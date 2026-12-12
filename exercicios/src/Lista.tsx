import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Jogo, Lista } from './diario';

export function normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export function filtrarJogos(jogos: Jogo[], consulta: string): Jogo[] {
    const termo = normalizar(consulta);
    return jogos.filter(jogo => normalizar(`${jogo.name} ${jogo.genre ?? ''}`).includes(termo));
}

export function FormularioLista({ lista, ocupado, salvar }: {
    lista?: Lista;
    ocupado: boolean;
    salvar: (nome: string) => void;
}) {
    const [nome, alterarNome] = useState(lista?.name ?? '');
    const [erro, alterarErro] = useState('');

    function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (nome.trim()) {
            alterarErro('');
            salvar(nome.trim());
        } else {
            alterarErro('Informe o nome da lista.');
        }
    }

    return <form className="campos painel" onSubmit={enviar}>
        <h2>{lista ? 'Renomear lista' : 'Nova lista'}</h2>
        <label>Nome da lista<input value={nome} onChange={evento => alterarNome(evento.target.value)} maxLength={150} required /></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button type="submit" className="principal" disabled={ocupado}>{lista ? 'Salvar nome' : 'Criar lista'}</button>
    </form>;
}

export function SelecionarJogo({ jogos, ocupado, erro, fechar, vincular }: {
    jogos: Jogo[];
    ocupado: boolean;
    erro: string;
    fechar: () => void;
    vincular: (id: string) => void;
}) {
    const modal = useRef<HTMLDialogElement>(null);
    const [consulta, alterarConsulta] = useState('');
    const [selecionado, selecionar] = useState('');
    const visiveis = filtrarJogos(jogos, consulta);
    const selecionadoVisivel = visiveis.some(jogo => jogo.id === selecionado);

    useEffect(() => {
        const janela = modal.current;
        janela?.showModal();
        return () => janela?.close();
    }, []);

    return <dialog ref={modal} className="painel" aria-labelledby="titulo-vinculo"
        onCancel={evento => { evento.preventDefault(); if (!ocupado) fechar(); }}>
        <h2 id="titulo-vinculo">Adicionar jogo à lista</h2>
        <form className="campos" onSubmit={evento => {
            evento.preventDefault();
            if (selecionadoVisivel) vincular(selecionado);
        }}>
            <label>Buscar por nome ou gênero<input type="search" value={consulta} onChange={evento => alterarConsulta(evento.target.value)} autoFocus /></label>
            {erro && <p className="erro" role="alert">{erro}</p>}
            {visiveis.length === 0 && <p className="vazio">Nenhum jogo disponível para esta busca.</p>}
            {visiveis.map(jogo => <label className="linha" key={jogo.id}>
                <input type="radio" name="jogo" checked={jogo.id === selecionado} onChange={() => selecionar(jogo.id)} />
                {jogo.name}
            </label>)}
            <div className="acoes">
                <button type="submit" className="principal" disabled={ocupado || !selecionadoVisivel}>Vincular jogo</button>
                <button type="button" disabled={ocupado} onClick={fechar}>Fechar</button>
            </div>
        </form>
    </dialog>;
}
