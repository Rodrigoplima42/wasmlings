// Transforma o exercício em .wasm e o roda em outro processo, para que nada nele derrube o wasmlings.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { compilar, desmontar, montar } from "./montador.js";

const VIGIA = join(import.meta.dirname, "vigia.js");
const LIMITE = 5000; // milissegundos
const LIMITE_SAIDA = 50_000; // letras
const MEMORIA = 200; // MB

/**
 * O tempo de processador, em segundos, só serve para o caso de o wasmlings ser morto e deixar para
 * trás um exercício que não termina.
 */
const COM_LIMITES = 'ulimit -c 0; ulimit -t 20; exec "$0" "$@"';

const { NODE_OPTIONS, FORCE_COLOR, ...ambiente } = process.env;
const temporario = mkdtempSync(join(tmpdir(), "wasmlings-"));
const rodando = new Set();

process.on("exit", () => {
  for (const processo of rodando) processo.kill("SIGKILL");
  rmSync(temporario, { recursive: true, force: true });
});

/**
 * Roda a fonte, que é o arquivo do aluno, o original ou a solução do exercício. A situação é uma destas:
 *
 *   passou
 *   nao-montou       o WAT ou o Rust não virou .wasm
 *   nao-entendeu     o JavaScript do aluno não conseguiu nem começar
 *   caiu             um erro derrubou o programa
 *   saida-diferente  terminou, mas não mostrou o esperado
 *   nao-termina      estourou o tempo ou imprimiu sem parar
 *
 * Se há um .wasm, vêm também os bytes dele e as funções que ele tem.
 */
export async function avaliar(exercicio, fonte = exercicio.arquivo) {
  const { linguagem } = exercicio;
  const pasta = mkdtempSync(join(temporario, "x"));
  try {
    const { arquivo, erro, funcoes } = await criarWasm(exercicio, fonte, pasta);
    if (erro) return { situacao: "nao-montou", linguagem, saida: "", erro };
    const resultado = await executar(exercicio, fonte, arquivo, funcoes, pasta);
    return { linguagem, bytes: readFileSync(arquivo), funcoes, ...resultado };
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
}

async function criarWasm(exercicio, fonte, pasta) {
  const { linguagem } = exercicio;
  if (linguagem === "wat") {
    const montado = await montar(fonte, pasta);
    if (montado.erro) return montado;
    const { arquivo } = await montar(fonte, pasta, { comNomes: true });
    return { ...montado, funcoes: await desmontar(arquivo) };
  }
  if (linguagem === "js") {
    // O Rust deste exercício está no cabeçalho, e o aluno escreve o JavaScript.
    fonte = join(pasta, "modulo.rs");
    writeFileSync(fonte, exercicio.rust);
  }
  const compilado = await compilar(fonte, pasta);
  if (compilado.erro) return compilado;
  return { ...compilado, funcoes: await desmontar(compilado.arquivo) };
}

async function executar(exercicio, fonte, wasm, funcoes, pasta) {
  const relatorio = join(pasta, "erro.json");
  const pedido = { wasm, relatorio };
  if (exercicio.linguagem === "js") pedido.arquivo = fonte;
  else pedido.programa = exercicio.programa;
  const { saida: tudo, interrompido } = await rodar([VIGIA, JSON.stringify(pedido)], pasta);
  const saida = normalizar(tudo);

  if (interrompido) return { situacao: "nao-termina", saida };
  if (existsSync(relatorio)) {
    const relato = JSON.parse(readFileSync(relatorio, "utf8"));
    const erro = { nome: relato.nome, mensagem: relato.mensagem };
    if (exercicio.linguagem === "js") Object.assign(erro, localizar(relato, fonte));
    Object.assign(erro, ondeCaiu(relato.pilha, funcoes, exercicio.linguagem));
    return { situacao: erro.aoLer ? "nao-entendeu" : "caiu", saida, erro };
  }
  const semMemoria = tudo.search(/\n*<--- Last few GCs|\n*FATAL ERROR: .*out of memory/);
  if (semMemoria >= 0) {
    const erro = { nome: "", mensagem: "JavaScript heap out of memory" };
    return { situacao: "caiu", saida: normalizar(tudo.slice(0, semMemoria)), erro };
  }
  const esperada = normalizar(exercicio.saidaEsperada);
  return saida === esperada ? { situacao: "passou", saida } : { situacao: "saida-diferente", saida, esperada };
}

/**
 * O WebAssembly só diz o número da função e o endereço da instrução que falhou. No WAT, interessa a mais
 * de dentro. No Rust, essa é do próprio Rust, e interessa a que o JavaScript chamou.
 */
function ondeCaiu(pilha, funcoes, linguagem) {
  const passos = [...pilha.matchAll(/wasm-function\[(\d+)\]:0x([0-9a-f]+)/g)];
  if (passos.length === 0) return {};
  const [, numero, endereco] = linguagem === "wat" ? passos[0] : passos.at(-1);
  const funcao = funcoes.find((f) => f.numero === Number(numero));
  if (!funcao || linguagem !== "wat") return { funcao: funcao?.nome };
  const instrucao = funcao.instrucoes.find((i) => i.endereco === parseInt(endereco, 16));
  return { funcao: funcao.nome, instrucao: instrucao?.texto.trim() };
}

/** Descobre em que ponto do arquivo do aluno o erro aconteceu. A linha fica de fora se não for em nenhum. */
function localizar({ nome, pilha }, fonte) {
  const endereco = pathToFileURL(fonte).href;
  const erro = { aoLer: false };
  if (pilha.includes(`${endereco}:`)) {
    const [linha, coluna] = pilha.split(`${endereco}:`)[1].split(/[:)\n]/, 2);
    Object.assign(erro, { linha: Number(linha), coluna: Number(coluna) || undefined });
  } else if (nome === "SyntaxError") {
    // Um erro de escrita não diz a linha a quem importou o arquivo, mas o --check diz.
    const conferencia = spawnSync(process.execPath, ["--check", fonte], { encoding: "utf8", env: ambiente });
    const [local, , marca] = conferencia.stderr.split("\n");
    const linha = Number(local?.match(/:(\d+)$/)?.[1]);
    if (linha) Object.assign(erro, { aoLer: true, linha, coluna: marca.indexOf("^") + 1 });
  }
  if (erro.linha) erro.trecho = readFileSync(fonte, "utf8").split("\n")[erro.linha - 1] ?? "";
  return erro;
}

function rodar(argumentos, pasta) {
  return new Promise((resolver, recusar) => {
    const node = [process.execPath, "--no-warnings", `--max-old-space-size=${MEMORIA}`, ...argumentos];
    const processo = spawn("sh", ["-c", COM_LIMITES, ...node], {
      cwd: pasta,
      env: ambiente,
      stdio: ["ignore", "pipe", "pipe"],
    });
    rodando.add(processo);
    let saida = "";
    let interrompido = false;
    const interromper = () => {
      interrompido = true;
      processo.kill("SIGKILL");
    };
    const relogio = setTimeout(interromper, LIMITE);

    for (const cano of [processo.stdout, processo.stderr]) {
      cano.setEncoding("utf8").on("data", (pedaco) => {
        if (saida.length <= LIMITE_SAIDA) saida += pedaco;
        else if (!interrompido) interromper();
      });
    }
    processo.on("error", recusar);
    processo.on("close", () => {
      clearTimeout(relogio);
      rodando.delete(processo);
      resolver({ saida, interrompido });
    });
  });
}

/** Ignora espaços no fim das linhas e linhas em branco no fim do texto. */
function normalizar(texto) {
  return texto.replace(/[^\S\n]+$/gm, "").trimEnd();
}
