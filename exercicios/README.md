# Exercícios e projetos do Programa Trilhas

Estas implementações de estudo acompanham o portfólio. Abra [Projetos](../projetos.html) para encontrar as demonstrações.

| Exercício ou projeto | O que foi implementado |
| --- | --- |
| [Casa Virtual](casa-virtual/index.html) | Miniaventura com páginas e links feitos só em HTML. Começa na rua e termina no segundo quarto. |
| [Organizando Cubos](organizando-cubos/index.html) | Oito arranjos com Flexbox. A estrutura dos quatro cubos é a mesma em cada quadro. O HTML de partida foi montado a partir da descrição do exercício. |
| [Calculadora](calculadora/index.html) | Teclado em HTML e CSS e operações em JavaScript, com tratamento da divisão por zero. |
| [Exercícios de TypeScript](typescript/index.html) | Tipo Pessoa e uma frase baseada na idade, tipos derivados de Livro e função genérica, saque simulado e área de um círculo. Uma conta faz uso do estado mutável. Para calcular apenas uma área, uma função é suficiente. |
| [MakeItHappen](make-it-happen/index.html) | Lista de tarefas com React, TypeScript, validação de formulário, filtros e persistência em `localStorage`. |
| [MyGamesDiary](my-games-diary/index.html) | Diário de jogos com progresso, avaliações, anotações, listas personalizadas e um perfil local. |
| [Sistema de Gamers](https://github.com/jacielalmeidagf-droid/Atividade-Final-O-Patch-de-Atualiza-o) | Exercícios de busca linear e atualização de pontuação. |
| [Formulário com Validação](https://github.com/jacielalmeidagf-droid/desafio-formulario) | Cadastro responsivo com validação de quatro campos no navegador. |

## Como abrir e editar

Abra a página de cada exercício no navegador. As demonstrações em React e TypeScript usam o arquivo `app.js` gerado a partir de `src/`.

Para editar o código em React e TypeScript, instale as dependências e gere o arquivo atualizado na pasta `exercicios`:

```sh
npm ci
npm run build
```

## Práticas de integração do MyGamesDiary

A demonstração pública começa com exemplos fictícios e salva as alterações no navegador. Para testar as requisições com a [API da aula](https://github.com/vih0/my-games-diary-api), execute a API local e sirva o portfólio a partir da raiz do repositório com `python -m http.server 5173 --bind 127.0.0.1`. Configure `CORS_ORIGIN=http://127.0.0.1:5173` na API e abra `http://127.0.0.1:5173/exercicios/my-games-diary/?api=aula`.

- **HTTP e CORS.** Ao abrir a biblioteca em modo API, procure `GET http://127.0.0.1:3000/api/games` na aba Network. O status esperado é 200 e o corpo é um array JSON dos jogos. `POST /api/games` leva os dados do jogo em um corpo JSON e retorna 201. Duas portas diferentes formam origens diferentes. Um proxy de desenvolvimento pode encaminhar a requisição ao backend com o navegador usando a mesma origem. Este projeto usa o CORS configurado na própria API.
- **Catálogo público e dados pessoais.** Capa e gênero descrevem o título no catálogo. Progresso, nota e UUID da entrada pertencem ao registro pessoal. Se o catálogo cair, a biblioteca ainda pode exibir os jogos e registros salvos e avisar que as sugestões estão indisponíveis. Esta demonstração permite cadastrar jogos manualmente.
- **Listas.** Remover um jogo de uma lista apaga apenas aquele vínculo. Excluir uma lista apaga os vínculos dela, mas preserva os jogos e as outras listas. Uma nota atualizada na biblioteca deve aparecer em todas as listas que contêm o jogo.

### Materiais do curso

[Casa virtual](https://plataforma.maisrobotic.com.br/study/course/17/39/phase/185) · [Organizando Cubos](https://plataforma.maisrobotic.com.br/study/course/17/49/phase/233) · [Calculadora](https://plataforma.maisrobotic.com.br/study/course/17/59/phase/296) · [TypeScript](https://plataforma.maisrobotic.com.br/app/course/43) · [MakeItHappen](https://plataforma.maisrobotic.com.br/study/course/50/119/phase/818) · [MyGamesDiary](https://plataforma.maisrobotic.com.br/study/course/50/123/phase/837)
