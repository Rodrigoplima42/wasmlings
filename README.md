<p align="center">
  <img src="logo.svg" alt="wasmlings" width="560">
</p>

50 exercícios para aprender WebAssembly, em português, para quem nunca viu.
Você conserta um arquivo, salva e vê o resultado na hora.

> [!IMPORTANT]
> - **Tudo aqui foi gerado por IA:** o código, os exercícios, as soluções, as
>   dicas, a teoria, o jogo do emulador, a logo e este texto, com o Claude Code,
>   da Anthropic. Pode haver erros.
> - **Só funciona em Linux.**
> - **Inspirado no [rustlings](https://github.com/rust-lang/rustlings)**, os
>   exercícios de Rust que deram origem à ideia. Este projeto não é oficial nem
>   tem ligação com ele.

O curso começa pelo WAT, que é o WebAssembly escrito em texto, para ver como
ele é por dentro. Depois passa para o Rust, que é como se costuma fazer no
trabalho. No caminho há dois projetos que rodam no navegador: o jogo da cobrinha
e um emulador de CHIP-8, com um jogo de quebrar tijolos dentro.

| Exercícios | Assunto |
|---|---|
| 1 a 3 | O primeiro módulo e a pilha |
| 4 a 7 | Tipos, variáveis, funções e o que vem do JavaScript |
| 8 a 10 | Decidir, repetir e sair |
| 11 a 15 | Memória, listas, textos e globais |
| 16 a 20 | **Projeto: a cobrinha**, em WAT |
| 21 a 26 | O Rust vira WebAssembly, e os dois lados conversam |
| 27 a 34 | Objetos, textos e listas entre o Rust e o JavaScript |
| 35 a 38 | Erros, pânico, velocidade e um filtro de foto |
| 39 a 50 | **Projeto: o emulador**, em Rust |

**Para ler ou imprimir:** a teoria deste curso também está em uma [apostila em PDF](https://github.com/Rodrigoplima42/buglings-curse/blob/main/pdf/apostila-webassembly.pdf), com desenhos. A numeração é a mesma dos exercícios.

## O que instalar

- Node.js 22 ou mais novo
- wabt, que transforma o WAT em `.wasm`: `sudo dnf install wabt` no Fedora ou
  `sudo apt install wabt` no Debian e no Ubuntu
- a partir do exercício 21, o [Rust](https://rustup.rs) 1.85 ou mais novo, com
  `rustup target add wasm32-unknown-unknown`

## Como usar

```sh
git clone https://github.com/Rodrigoplima42/wasmlings.git
cd wasmlings
./wasmlings
```

Na primeira vez, ele abre contando o que é WebAssembly. Depois, abra no editor
o arquivo que aparece na tela, dentro de `exercicios/`, e salve: a tela se
atualiza sozinha.

| Tecla | O que faz |
|---|---|
| `d` | mostra uma dica e explica o erro |
| `e` | explica a teoria do exercício |
| `b` | mostra o `.wasm` por dentro |
| `j` | nos exercícios 20 e 50, abre no navegador o jogo que você montou |
| `n` / `p` | vai para o próximo / pula |
| `l` | mostra a lista e vai para o exercício que você escolher |
| `r` / `t` | recomeça o exercício / o curso todo |
| `i` | mostra de novo a introdução desta parte |
| `s` | sai |

`./wasmlings ajuda` mostra os comandos que não precisam da tela.

## Como mexer no conteúdo

- `conteudo/originais`, `solucoes`, `dicas` e `teoria`: um arquivo por exercício.
- `conteudo/introducoes`: a tela que abre uma parte do curso, com o nome da pasta.
- `conteudo/apoio`: o JavaScript que uma parte do curso usa para mostrar as coisas.
- `conteudo/paginas` e `conteudo/jogos`: o que a tecla `j` abre.
- `src/explicacoes`: a explicação de cada erro.

No cabeçalho de cada exercício, estes blocos valem de verdade:

- `O JavaScript que usa este módulo`: o programa que roda, com o módulo no nome
  `modulo`.
- `O que o JavaScript entrega ao módulo`: os imports, se houver.
- `O Rust que virou este módulo`: só nos exercícios em que se escreve o
  JavaScript.
- `Saída esperada`: o que o programa precisa mostrar.

Depois de mudar algo, rode `./wasmlings validar`, ou `./wasmlings validar 12 13`
para conferir só alguns.

`logo.svg` e `icone.svg` são a logo, com e sem o nome.

## Licença

[MIT](LICENSE). Você pode usar, modificar e distribuir à vontade, mantendo o aviso
da licença. O projeto é entregue como está, sem nenhuma garantia, e o autor não
se responsabiliza por problemas causados pelo uso.
