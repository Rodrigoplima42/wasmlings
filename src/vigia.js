// Carrega um .wasm e roda o JavaScript que o usa, em um processo só dele. Se um erro o derrubar, anota qual foi.
// Uso: node vigia.js <pedido em JSON>
//
// O pedido tem o wasm, o relatorio (onde anotar o erro) e uma destas duas coisas:
//   programa   o texto do JavaScript que usa o módulo, com o apoio e o que é entregue ao módulo
//   arquivo    o arquivo .js do aluno

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { inspect } from "node:util";

const { wasm, relatorio, programa, arquivo } = JSON.parse(process.argv[2]);
const FuncaoAssincrona = (async () => {}).constructor;
let chegouAoFim = false;
Error.stackTraceLimit = 50; // um pânico do Rust passa por muitas funções até chegar aqui

function anotar(nome, mensagem, pilha = "") {
  writeFileSync(relatorio, JSON.stringify({ nome, mensagem, pilha }));
}

function cair(erro) {
  if (erro instanceof Error) anotar(erro.name, erro.message, String(erro.stack));
  else anotar("throw", inspect(erro));
  process.exit(1);
}

// Entrega na hora o que é impresso. Sem isso, um laço sem fim guardaria tudo na memória até ela acabar.
for (const cano of [process.stdout, process.stderr]) cano._handle?.setBlocking?.(true);

// Também recebe o erro de uma promessa que ninguém esperou.
process.on("uncaughtException", cair);
process.on("exit", (codigo) => {
  if (codigo === 0 && !chegouAoFim) anotar("await", "o programa acabou sem chegar à última linha");
});

/** O que o módulo recebe pode usar o próprio módulo, que só fica pronto depois: por isso é uma variável. */
async function rodarPrograma(bytes) {
  const { apoio, importa, uso } = programa;
  const codigo = `let modulo;
${apoio}
${importa ? `var importa = ${importa};` : "var importa;"}
modulo = (await WebAssembly.instantiate(bytes, importa ?? {})).instance.exports;
${uso}`;
  await new FuncaoAssincrona("bytes", codigo)(bytes);
}

/** O arquivo do aluno encontra o módulo já carregado, a não ser que carregá-lo faça parte do exercício. */
async function rodarArquivo(bytes) {
  globalThis.bytes = bytes;
  const compilado = await WebAssembly.compile(bytes);
  if (WebAssembly.Module.imports(compilado).length === 0) {
    globalThis.modulo = (await WebAssembly.instantiate(compilado)).exports;
  }
  await import(pathToFileURL(arquivo).href);
}

const bytes = readFileSync(wasm);
(arquivo ? rodarArquivo(bytes) : rodarPrograma(bytes)).then(() => (chegouAoFim = true), cair);
