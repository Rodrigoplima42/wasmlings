// Tudo o que é impresso na tela.

import { relative } from "node:path";
import { explicar } from "./explicador.js";
import { colorir } from "./realce.js";
import { amarelo, apagado, ciano, negrito, verde, vermelho } from "./terminal.js";

const MAX_LINHAS_SEM_FIM = 8;
const LARGURA_BARRA = 30;
const BYTES_POR_LINHA = 16;
const MAX_INSTRUCOES = 60; // divididas entre as funções

/** O caminho que o arquivo do aluno faz até rodar. */
const CAMINHOS = {
  wat: (bytes) => `texto .wat → .wasm de ${bytes} bytes → rodou no Node`,
  rs: (bytes) => `Rust → .wasm de ${bytes} bytes → rodou no Node`,
  js: (bytes) => `Rust do cabeçalho → .wasm de ${bytes} bytes → usado pelo seu JavaScript`,
};

const TITULOS = {
  "nao-montou": "O código ainda não virou WebAssembly",
  "nao-entendeu": "O JavaScript ainda não entendeu o código",
  caiu: "Um erro derrubou o programa",
  "saida-diferente": "Roda, mas a saída não é a esperada",
  "nao-termina": "O programa não termina",
};

export function cabecalho(curso, exercicio) {
  const [feitos, total] = [curso.totalFeitos, curso.exercicios.length];
  const cheio = Math.floor((feitos * LARGURA_BARRA) / total);
  const barra = verde("█".repeat(cheio)) + apagado("░".repeat(LARGURA_BARRA - cheio));
  console.log(`${negrito("WASMLINGS")}  ${barra}  ${feitos}/${total}\n`);
  console.log(negrito(`Exercício ${exercicio.numero}: ${exercicio.titulo}`));
  console.log(`${ciano(caminho(exercicio.arquivo))}\n`);
}

export function resultado(r) {
  saida(r.saida, r.situacao === "nao-termina" ? MAX_LINHAS_SEM_FIM : Infinity);
  if (r.bytes) console.log(apagado(CAMINHOS[r.linguagem](r.bytes.length)));
  if (r.situacao === "passou") {
    console.log(verde(negrito("✓ Passou!")));
    return;
  }
  console.log(vermelho(negrito(`✗ ${TITULOS[r.situacao]}`)));
  if (r.erro) mostrarErro(r.erro);
  if (r.situacao === "saida-diferente") primeiraDiferenca(r.esperada, r.saida);
}

function mostrarErro({ nome, mensagem, linha, coluna, trecho, funcao, instrucao }) {
  const texto = nome ? `${nome}: ${mensagem}` : mensagem;
  if (!linha) {
    const lugar = funcao ? `\n  na função ${ciano(funcao)}` : "";
    const onde = instrucao ? `${lugar}, na instrução ${ciano(instrucao)}` : lugar;
    console.log(`\n${texto}${onde}\n`);
    return;
  }
  const margem = `${String(linha).padStart(5)} | `;
  console.log(`\n${vermelho(`linha ${linha}: `)}${texto}`);
  console.log(apagado(margem) + trecho.replaceAll("\t", " "));
  if (coluna > 0) console.log(" ".repeat(margem.length + coluna - 1) + vermelho("^"));
  console.log();
}

function saida(texto, maximo) {
  if (!texto.trim()) return;
  console.log(apagado("Saída do programa:"));
  for (const linha of texto.split("\n").slice(0, maximo)) console.log(`  ${linha}`);
  console.log();
}

function primeiraDiferenca(esperada, obtida) {
  const [a, b] = [esperada.split("\n"), obtida ? obtida.split("\n") : []];
  const i = [...a, ...b].findIndex((_, i) => a[i] !== b[i]);
  const mostrar = (linha) => (linha === undefined ? "(nada)" : `"${linha}"`);
  console.log(`  A primeira diferença está na linha ${i + 1} da saída:`);
  console.log(`    esperado: ${mostrar(a[i])}`);
  console.log(`    obtido:   ${mostrar(b[i])}`);
}

/** O botão de dica: explica o erro atual e mostra as primeiras dicas do exercício. */
export function dicas(exercicio, r, quantas) {
  console.log();
  const explicacao = explicar(r);
  if (explicacao) {
    console.log(amarelo(negrito("O que esse erro quer dizer")));
    recuado(explicacao);
  }
  const todas = exercicio.dicas;
  for (const [i, dica] of todas.slice(0, quantas).entries()) {
    console.log(amarelo(negrito(`Dica ${i + 1} de ${todas.length}`)));
    recuado(dica);
  }
}

/** O botão de teoria: o que está por trás do exercício, sem entregar a resposta. */
export function teoria(exercicio) {
  comTitulo(`Teoria: ${exercicio.teoria}`);
}

/** O começo de uma parte do curso. Aparece sozinha na primeira vez que o aluno chega lá. */
export function introducao(curso, exercicio) {
  comTitulo(curso.introducao(exercicio));
}

function comTitulo(texto) {
  const [titulo, ...linhas] = texto.split("\n");
  console.log(amarelo(negrito(titulo)));
  for (const linha of linhas) {
    // Os exemplos de código são as linhas recuadas.
    console.log(linha && `  ${linha.startsWith("    ") ? colorir(linha) : linha}`);
  }
}

/**
 * O .wasm por dentro. O de um WAT é pequeno e cabe inteiro. No do Rust, vem muita coisa junto, e só
 * interessam as funções que o JavaScript vê.
 */
export function bytes({ linguagem, bytes, funcoes }) {
  if (!bytes) {
    console.log("O código ainda não virou WebAssembly, então não há bytes para mostrar.");
    return;
  }
  console.log(amarelo(negrito(`O .wasm tem ${bytes.length} bytes`)));
  if (linguagem === "wat") {
    todosOsBytes(bytes);
    instrucoes(funcoes);
    return;
  }
  console.log("\n  A maior parte é do próprio Rust, como o que cuida da memória e dos erros.");
  const compilado = new WebAssembly.Module(bytes);
  const visiveis = new Set(WebAssembly.Module.exports(compilado).map(({ name }) => name));
  instrucoes(funcoes.filter(({ nome }) => visiveis.has(nome)));
}

function todosOsBytes(bytes) {
  const emHexa = [...bytes].map((byte) => byte.toString(16).padStart(2, "0"));
  console.log();
  for (let i = 0; i < emHexa.length; i += BYTES_POR_LINHA) {
    console.log(`    ${emHexa.slice(i, i + BYTES_POR_LINHA).join(" ")}`);
  }
  console.log("\n  Todo .wasm começa com 00 61 73 6d, que é um zero e as letras a, s e m.");
}

function instrucoes(funcoes) {
  const maximo = Math.max(6, Math.floor(MAX_INSTRUCOES / funcoes.length));
  for (const { nome, instrucoes } of funcoes) {
    console.log(`\n  O que cada instrução de ${ciano(nome)} virou:\n`);
    for (const { bytes, texto } of instrucoes.slice(0, maximo)) {
      console.log(`    ${apagado(bytes.padEnd(18))} ${texto}`);
    }
    const resto = instrucoes.length - maximo;
    if (resto > 0) console.log(apagado(`    e mais ${resto}`));
  }
}

function recuado(texto) {
  console.log(texto.replace(/^/gm, "  ") + "\n");
}

export function solucao(exercicio) {
  console.log(apagado(`Compare com uma solução possível: ${caminho(exercicio.solucao)}`));
}

/** Uma linha por tópico, para caber na tela. */
export function mapa(curso, atual) {
  console.log(`${negrito(`Progresso: ${curso.totalFeitos}/${curso.exercicios.length}`)}\n`);
  for (const topico of curso.topicos) {
    const marcas = topico.map((e) => (e === atual ? amarelo("▶") : marca(curso, e))).join("");
    const [primeiro, ultimo] = [topico[0], topico.at(-1)];
    const faixa = `${String(primeiro.numero).padStart(3)} a ${String(ultimo.numero).padEnd(3)}`;
    console.log(`  ${primeiro.topico.padEnd(20)} ${faixa}  ${marcas}`);
  }
  console.log();
}

export function lista(curso) {
  for (const topico of curso.topicos) {
    console.log(negrito(topico[0].topico));
    for (const e of topico) console.log(`  ${marca(curso, e)} ${String(e.numero).padStart(3)}  ${e.titulo}`);
  }
  console.log(`\nFeitos: ${curso.totalFeitos}/${curso.exercicios.length}`);
}

function marca(curso, exercicio) {
  return curso.feito(exercicio) ? verde("✓") : apagado("·");
}

export function fim() {
  console.log(verde(negrito("Você terminou todos os exercícios. Parabéns!")));
}

/** Relativo à pasta atual, se estiver dentro dela. */
export function caminho(arquivo) {
  const relativo = relative(process.cwd(), arquivo);
  return relativo.startsWith("..") ? arquivo : relativo;
}
