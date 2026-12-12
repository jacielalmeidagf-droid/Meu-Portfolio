import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { diario, EntradaAusenteError, statusJogo, usandoApi } from './diario';
import type { Jogo, Lista, StatusJogo } from './diario';
import { CartaoJogo, FormularioJogo } from './Jogo';
import { filtrarJogos, FormularioLista, SelecionarJogo } from './Lista';

type Rota =
    | { pagina: 'biblioteca' | 'listas' | 'perfil' }
    | { pagina: 'lista' | 'jogo'; id: string }
    | { pagina: 'ausente' };

type Dados = { jogos: Jogo[]; listas: Lista[]; lista?: Lista; jogo?: Jogo; vinculados: Jogo[] };

function rotaAtual(): Rota {
    const caminho = location.hash.replace(/^#/, '');
    if (!caminho || caminho === '/' || caminho === '/games') return { pagina: 'biblioteca' };
    if (caminho === '/lists') return { pagina: 'listas' };
    if (caminho === '/profile') return { pagina: 'perfil' };
    const detalhe = caminho.match(/^\/(games|lists)\/([a-z0-9-]{1,128})$/i);
    if (detalhe) return { pagina: detalhe[1] === 'lists' ? 'lista' : 'jogo', id: detalhe[2] };
    return { pagina: 'ausente' };
}

async function carregar(rota: Rota): Promise<Dados> {
    if (rota.pagina === 'ausente') throw new EntradaAusenteError('Página inexistente.');
    const [jogos, listas] = await Promise.all([diario.jogos(), diario.listas()]);
    if (rota.pagina === 'lista') {
        const [lista, vinculados] = await Promise.all([diario.lista(rota.id), diario.jogosDaLista(rota.id)]);
        return { jogos, listas, lista, vinculados };
    }
    if (rota.pagina === 'jogo') return { jogos, listas, jogo: await diario.jogo(rota.id), vinculados: [] };
    return { jogos, listas, vinculados: [] };
}

function Perfil({ jogos, listas }: { jogos: Jogo[]; listas: Lista[] }) {
    const chaveNome = 'trilhas.my-games-diary.perfil';
    const [nome, alterarNome] = useState(() => {
        try { return localStorage.getItem(chaveNome) ?? ''; } catch { return ''; }
    });
    const [mensagem, alterarMensagem] = useState('');

    function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        try {
            localStorage.setItem(chaveNome, nome.trim());
            alterarNome(nome.trim());
            alterarMensagem('Nome do perfil salvo neste navegador.');
        } catch {
            alterarMensagem('O navegador não conseguiu salvar o perfil.');
        }
    }

    return <section className="painel">
        <h2>Perfil</h2>
        <p>{jogos.length} jogos · {jogos.filter(jogo => jogo.status === 'completed').length} concluídos · {listas.length} listas</p>
        <form className="campos" onSubmit={salvar}>
            <label>Apelido no diário<input value={nome} onChange={evento => alterarNome(evento.target.value)} maxLength={60} /></label>
            <button type="submit">Salvar perfil</button>
        </form>
        <p role="status">{mensagem}</p>
    </section>;
}

export default function MyGamesDiary() {
    const [rota, alterarRota] = useState(rotaAtual);
    const [versao, atualizar] = useState(0);
    const [dados, alterarDados] = useState<Dados | null>(null);
    const [falha, alterarFalha] = useState<Error | null>(null);
    const [erro, alterarErro] = useState('');
    const [aviso, alterarAviso] = useState('');
    const [ocupado, alterarOcupado] = useState(false);
    const [busca, alterarBusca] = useState('');
    const [filtro, alterarFiltro] = useState<StatusJogo | ''>('');
    const [seletor, alterarSeletor] = useState(false);
    const gravando = useRef(false);

    useEffect(() => {
        function mudou() {
            alterarRota(rotaAtual());
            alterarDados(null);
            alterarFalha(null);
            alterarErro('');
            alterarSeletor(false);
        }
        window.addEventListener('hashchange', mudou);
        return () => window.removeEventListener('hashchange', mudou);
    }, []);

    useEffect(() => {
        let ativo = true;
        alterarDados(null);
        alterarFalha(null);
        carregar(rota).then(registros => {
            if (ativo) alterarDados(registros);
        }).catch((falha: unknown) => {
            if (ativo) alterarFalha(falha instanceof Error ? falha : new Error('Erro inesperado.'));
        });
        return () => { ativo = false; };
    }, [rota, versao]);

    async function executar<T>(operacao: () => Promise<T>, mensagem: string, depois?: (resultado: T) => void) {
        if (gravando.current) return;
        gravando.current = true;
        alterarOcupado(true);
        alterarErro('');
        alterarAviso('');
        try {
            const resultado = await operacao();
            alterarAviso(mensagem);
            alterarDados(null);
            depois?.(resultado);
            atualizar(anterior => anterior + 1);
        } catch (falha) {
            alterarErro(falha instanceof Error ? falha.message : 'Não foi possível salvar.');
        } finally {
            gravando.current = false;
            alterarOcupado(false);
        }
    }

    let conteudo;
    if (falha instanceof EntradaAusenteError) {
        conteudo = <p role="alert">{falha.message} <a href="#/games">Voltar à biblioteca</a></p>;
    } else if (falha) {
        conteudo = <div className="painel">
            <p className="erro" role="alert">Não foi possível carregar o diário. {falha.message}</p>
            <button type="button" onClick={() => atualizar(valor => valor + 1)}>Tentar novamente</button>
        </div>;
    } else if (!dados) {
        conteudo = <p role="status">Carregando diário…</p>;
    } else if (dados.jogo) {
        const jogo = dados.jogo;
        conteudo = <div className="colunas">
            <FormularioJogo key={jogo.id} jogo={jogo} ocupado={ocupado}
                salvar={entrada => executar(() => diario.salvarJogo(entrada, jogo.id), 'Jogo atualizado.')} />
            <section aria-label="Detalhes do jogo" className="painel">
                <CartaoJogo key={jogo.imageUrl} jogo={jogo} />
                {jogo.notes && <p>{jogo.notes}</p>}
                <button type="button" disabled={ocupado} onClick={() => {
                    if (window.confirm(`Excluir ${jogo.name} da biblioteca?`)) {
                        executar(() => diario.excluirJogo(jogo.id), 'Jogo excluído.', () => { location.hash = '/games'; });
                    }
                }}>Excluir jogo</button>
            </section>
        </div>;
    } else if (dados.lista) {
        const lista = dados.lista;
        const ids = new Set(dados.vinculados.map(jogo => jogo.id));
        conteudo = <div className="colunas">
            <FormularioLista lista={lista} ocupado={ocupado}
                salvar={nome => executar(() => diario.salvarLista(nome, lista.id), 'Lista renomeada.')} />
            <section className="painel">
                <h2>{lista.name}</h2>
                <div className="barra">
                    <button type="button" disabled={ocupado} onClick={() => alterarSeletor(true)}>Adicionar jogo à lista</button>
                    <button type="button" disabled={ocupado} onClick={() => {
                        if (window.confirm(`Excluir a lista "${lista.name}"? Os jogos ficarão na biblioteca.`)) {
                            executar(() => diario.excluirLista(lista.id), 'Lista excluída.', () => { location.hash = '/lists'; });
                        }
                    }}>Excluir lista</button>
                </div>
                {dados.vinculados.length ? <div className="grade">{dados.vinculados.map(jogo =>
                    <CartaoJogo jogo={jogo} key={jogo.id} remover={ocupado ? undefined
                        : () => executar(() => diario.desvincular(lista.id, jogo.id), 'Vínculo removido.')} />)}</div>
                    : <p className="vazio">Esta lista está vazia. Adicione um jogo da biblioteca para começar.</p>}
                {seletor && <SelecionarJogo jogos={dados.jogos.filter(jogo => !ids.has(jogo.id))} ocupado={ocupado} erro={erro}
                    fechar={() => alterarSeletor(false)}
                    vincular={jogo => executar(() => diario.vincular(lista.id, jogo), 'Jogo adicionado à lista.', () => alterarSeletor(false))} />}
            </section>
        </div>;
    } else if (rota.pagina === 'listas') {
        conteudo = <div className="colunas">
            <FormularioLista ocupado={ocupado}
                salvar={nome => executar(() => diario.salvarLista(nome), 'Lista criada.', nova => { location.hash = `/lists/${nova.id}`; })} />
            <section className="painel">
                <h2>Listas personalizadas</h2>
                {dados.listas.length ? <div className="grade">{dados.listas.map(lista =>
                    <article className="item" key={lista.id}><h3><a href={`#/lists/${lista.id}`}>{lista.name}</a></h3></article>)}</div>
                    : <p className="vazio">Você ainda não criou listas.</p>}
            </section>
        </div>;
    } else if (rota.pagina === 'perfil') {
        conteudo = <Perfil jogos={dados.jogos} listas={dados.listas} />;
    } else {
        const visiveis = filtrarJogos(dados.jogos, busca).filter(jogo => !filtro || jogo.status === filtro);
        conteudo = <div className="colunas">
            <FormularioJogo ocupado={ocupado}
                salvar={entrada => executar(() => diario.salvarJogo(entrada), 'Jogo cadastrado.', novo => { location.hash = `/games/${novo.id}`; })} />
            <section className="painel">
                <h2>Biblioteca</h2>
                <div className="barra">
                    <label>Buscar por título ou gênero<input type="search" value={busca} onChange={evento => alterarBusca(evento.target.value)} /></label>
                    <label>Filtrar por status<select value={filtro} onChange={evento => alterarFiltro(evento.target.value as StatusJogo | '')}>
                        <option value="">Todos</option>
                        {Object.entries(statusJogo).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                    </select></label>
                </div>
                {visiveis.length ? <div className="grade">{visiveis.map(jogo => <CartaoJogo jogo={jogo} key={jogo.id} />)}</div>
                    : <p className="vazio">{dados.jogos.length ? 'Nenhum jogo corresponde aos filtros.' : 'A biblioteca está vazia. Cadastre um jogo para começar.'}</p>}
            </section>
        </div>;
    }

    return <>
        <nav className="barra" aria-label="Navegação do diário">
            <a href="#/games" aria-current={['biblioteca', 'jogo'].includes(rota.pagina) ? 'page' : undefined}>Biblioteca</a>
            <a href="#/lists" aria-current={['listas', 'lista'].includes(rota.pagina) ? 'page' : undefined}>Listas</a>
            <a href="#/profile" aria-current={rota.pagina === 'perfil' ? 'page' : undefined}>Perfil</a>
        </nav>
        <p className="nota">{usandoApi ? 'API local da aula' : 'Demonstração com dados salvos neste navegador'}</p>
        {erro && !seletor && <p className="erro" role="alert">{erro}</p>}
        {aviso && <p role="status">{aviso}</p>}
        {conteudo}
    </>;
}
