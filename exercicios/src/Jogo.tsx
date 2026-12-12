import { useState } from 'react';
import type { FormEvent } from 'react';
import { statusJogo, urlCapa } from './diario';
import type { EntradaJogo, Jogo, StatusJogo } from './diario';

type JogoProps = {
    jogo?: Jogo;
    ocupado: boolean;
    salvar: (entrada: EntradaJogo) => void;
};

export function FormularioJogo({ jogo, ocupado, salvar }: JogoProps) {
    const [status, alterarStatus] = useState<StatusJogo>(jogo?.status ?? 'playing');
    const [erro, alterarErro] = useState('');
    const fixo = status === 'wishlist' || status === 'completed';
    const progresso = status === 'completed' ? 100 : 0;

    function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const texto = (campo: string) => String(dados.get(campo) ?? '').trim();
        const name = texto('name');
        const imageUrl = texto('imageUrl');
        const nota = texto('rating');
        const percentagem = fixo ? progresso : Number(dados.get('progress'));
        if (!name || imageUrl && !/^https?:\/\//i.test(imageUrl) || !Number.isInteger(percentagem)) {
            alterarErro('Informe um título, um progresso inteiro e, se houver capa, um link HTTP ou HTTPS.');
            return;
        }
        alterarErro('');
        salvar({
            name,
            platform: texto('platform') || 'PC',
            genre: texto('genre') || null,
            status: percentagem === 100 ? 'completed' : status,
            progress: percentagem,
            rating: nota ? Number(nota) : null,
            notes: texto('notes') || null,
            imageUrl: imageUrl || null,
        });
    }

    return <form onSubmit={enviar} className="painel">
        <h2>{jogo ? 'Editar jogo' : 'Novo jogo'}</h2>
        <fieldset className="campos campos-sem-borda" disabled={ocupado}>
            <label>Título<input name="name" defaultValue={jogo?.name} maxLength={150} required /></label>
            <div className="campos-duplos">
                <label>Plataforma<input name="platform" defaultValue={jogo?.platform ?? 'PC'} maxLength={80} /></label>
                <label>Gênero<input name="genre" defaultValue={jogo?.genre ?? ''} maxLength={80} /></label>
            </div>
            <div className="campos-duplos">
                <label>Status<select name="status" value={status} onChange={e => alterarStatus(e.target.value as StatusJogo)}>
                    {Object.entries(statusJogo).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                </select></label>
                {fixo ? <label>Progresso (%)<input type="number" value={progresso} disabled /></label>
                    : <label>Progresso (%)<input name="progress" type="number" min="0" max="100"
                        defaultValue={jogo?.progress === 100 ? 0 : jogo?.progress ?? 0} required /></label>}
            </div>
            <label>Nota<select name="rating" defaultValue={jogo?.rating ?? ''}>
                <option value="">Sem nota</option>
                {[1, 2, 3, 4, 5].map(nota => <option key={nota} value={nota}>{nota} de 5</option>)}
            </select></label>
            <label>Link da capa<input name="imageUrl" type="url" defaultValue={urlCapa(jogo?.imageUrl ?? null) ?? ''} /></label>
            <label>Resenha ou anotações<textarea name="notes" defaultValue={jogo?.notes ?? ''} maxLength={1500} rows={3} /></label>
            {erro && <p className="erro" role="alert">{erro}</p>}
            <button type="submit" className="principal">{jogo ? 'Salvar alterações' : 'Adicionar jogo'}</button>
        </fieldset>
    </form>;
}

export function CartaoJogo({ jogo, remover }: { jogo: Jogo; remover?: () => void }) {
    const capa = urlCapa(jogo.imageUrl);
    const [capaComErro, alterarErro] = useState(false);
    return <article className="item">
        <div className="capa" aria-hidden="true">{capa && !capaComErro
            ? <img src={capa} alt="" referrerPolicy="no-referrer" onError={() => alterarErro(true)} />
            : jogo.name.slice(0, 2).toUpperCase()}</div>
        <h3><a href={`#/games/${jogo.id}`}>{jogo.name}</a></h3>
        <p className="nota">{[jogo.genre, jogo.platform, statusJogo[jogo.status]].filter(Boolean).join(' · ')}</p>
        <progress aria-label={`Progresso de ${jogo.name}`} value={jogo.progress} max={100} />
        <p>{jogo.progress}%{jogo.rating !== null ? ` · Nota ${jogo.rating}/5` : ''}</p>
        {remover && <button type="button" aria-label={`Desvincular ${jogo.name}`} onClick={remover}>Desvincular</button>}
    </article>;
}
