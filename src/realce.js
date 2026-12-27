// Colore os exemplos de código da teoria, como um editor faria. Vale para o WAT, o Rust e o JavaScript.

import { amarelo, ciano, magenta, verde } from "./terminal.js";

const COMENTARIO = /(?:;;|\/\/).*/;
const TEXTO = /"(?:\\.|[^"\\])*"/;
const ATRIBUTO = /#\[.*?\](?=$|\s)/;
const NOME = /\$[\w.]+/;
// No WAT, contam a primeira palavra depois do parêntese e as instruções, como i32.add.
const DO_WAT =
  /(?<=\()(?:module|func|export|import|param|result|local|global|memory|data|table|elem|type|mut|then|else)\b|(?<![.\w])(?:[if](?:32|64)|local|global|memory)\.\w+|\b(?:br|br_if|call|drop|end|block)\b/;
const DE_LINGUAGEM =
  /(?<![.\w])(?:as|async|await|catch|const|else|extern|false|fn|for|function|if|impl|in|let|loop|match|mut|new|pub|return|static|struct|true|try|unsafe|use|while)(?![.\w(]*[.])\b/;
const TIPO = /\b(?:[iuf](?:8|16|32|64)|usize|bool|str|[A-Z]\w*)\b/;
const NUMERO = /(?<![\w.])-?(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)\w*/;

// A ordem importa: dentro de um comentário ou de um texto, nada mais é colorido.
const CORES = [
  [COMENTARIO, verde],
  [TEXTO, amarelo],
  [ATRIBUTO, ciano],
  [NOME, ciano],
  [DO_WAT, magenta],
  [DE_LINGUAGEM, magenta],
  [TIPO, ciano],
  [NUMERO, amarelo],
];
const PARTE = new RegExp(CORES.map(([padrao]) => `(${padrao.source})`).join("|"), "g");

export function colorir(codigo) {
  return codigo.replace(PARTE, (parte, ...grupos) => {
    const [, cor] = CORES[grupos.findIndex((grupo) => grupo !== undefined)];
    return cor(parte);
  });
}
