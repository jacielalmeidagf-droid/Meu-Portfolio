import { createRoot } from 'react-dom/client';
import Praticas from './Praticas';
import MakeItHappen from './MakeItHappen';
import MyGamesDiary from './MyGamesDiary';

const elemento = document.querySelector<HTMLElement>('#exercicio');

const paginas = {
    typescript: Praticas,
    'make-it-happen': MakeItHappen,
    'my-games-diary': MyGamesDiary,
};

if (elemento) {
    const Exercicio = paginas[elemento.dataset.exercicio as keyof typeof paginas];
    if (Exercicio) createRoot(elemento).render(<Exercicio />);
}
