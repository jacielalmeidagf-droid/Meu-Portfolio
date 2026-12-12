const visor = document.querySelector('#visor');
const expressao = document.querySelector('#expressao');
const simbolos = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const operacoes = {
    '+': (primeiro, segundo) => primeiro + segundo,
    '-': (primeiro, segundo) => primeiro - segundo,
    '*': (primeiro, segundo) => primeiro * segundo,
    '/': (primeiro, segundo) => primeiro / segundo,
};

let entrada = '0';
let acumulado = null;
let operador = null;
let substituiEntrada = false;
let erro = '';

function limpar() {
    entrada = '0';
    acumulado = null;
    operador = null;
    substituiEntrada = false;
    erro = '';
}

function calcular() {
    const segundo = Number(entrada);
    const resultado = operacoes[operador](acumulado, segundo);
    if (!Number.isFinite(resultado)) {
        erro = operador === '/' && segundo === 0 ? 'Divisão por zero' : 'Resultado fora do limite';
        acumulado = null;
        operador = null;
        return false;
    }
    entrada = String(Number(resultado.toPrecision(12)));
    return true;
}

function inserir(tecla) {
    if (tecla === 'clear') return limpar();
    if (erro) limpar();

    if (/^\d$/.test(tecla) || tecla === '.') {
        if (substituiEntrada) {
            entrada = '0';
            substituiEntrada = false;
        }
        if (tecla === '.') {
            if (!entrada.includes('.')) entrada += '.';
        } else if (entrada.length < 15) {
            entrada = entrada === '0' ? tecla : entrada + tecla;
        }
        return;
    }

    if (tecla === 'back') {
        if (!substituiEntrada) entrada = entrada.slice(0, -1).replace(/^[-]$/, '') || '0';
        return;
    }

    if (tecla === '=') {
        if (operador && !substituiEntrada && calcular()) {
            acumulado = null;
            operador = null;
            substituiEntrada = true;
        }
        return;
    }

    if (operador && !substituiEntrada && !calcular()) return;
    acumulado = Number(entrada);
    operador = tecla;
    substituiEntrada = true;
}

function acionar(tecla) {
    inserir(tecla);
    visor.textContent = erro || entrada.replace('.', ',');
    expressao.textContent = operador ? `${String(acumulado).replace('.', ',')} ${simbolos[operador]}` : '';
}

document.querySelector('.teclas').addEventListener('click', event => {
    const tecla = event.target.closest('button')?.dataset.tecla;
    if (tecla) acionar(tecla);
});

document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return;
    const atalhos = { Enter: '=', Escape: 'clear', Backspace: 'back', ',': '.' };
    const tecla = atalhos[event.key] ?? event.key;
    if (/^[0-9+*./=-]$/.test(tecla) || tecla === 'back' || tecla === 'clear') {
        event.preventDefault();
        acionar(tecla);
    }
});
