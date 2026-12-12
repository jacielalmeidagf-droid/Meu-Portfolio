import { createRoot } from 'react-dom/client';
import Praticas from './Praticas';
import MakeItHappen from './MakeItHappen';

const elemento = document.querySelector<HTMLElement>('#exercicio');

const paginas = {
    typescript: Praticas,
    'make-it-happen': MakeItHappen,
};

if (elemento) {
    const Exercicio = paginas[elemento.dataset.exercicio as keyof typeof paginas];
    if (Exercicio) createRoot(elemento).render(<Exercicio />);
}
