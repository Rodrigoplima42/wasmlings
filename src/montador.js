// Do texto aos bytes, com o wat2wasm ou o rustc, e a volta, com o wasm-objdump.

import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const LIMITE = 60_000; // milissegundos: o primeiro uso do rustc depois de ligar o computador é lento

const PARA_WASM = [
  ...["--edition", "2024", "--crate-name", "exercicio", "--crate-type", "cdylib"],
  ...["--target", "wasm32-unknown-unknown", "-O", "-C", "strip=debuginfo"],
  ...["--error-format=short", "--color=never", "-A", "warnings", "-D", "unconditional_recursion"],
];

/** Devolve o código de saída e o que foi impresso. */
function chamar(programa, ...argumentos) {
  return new Promise((resolver, recusar) => {
    const opcoes = { timeout: LIMITE, maxBuffer: 64 * 1024 * 1024 };
    execFile(programa, argumentos, opcoes, (erro, saida, erros) => {
      if (erro && typeof erro.code !== "number") recusar(erro);
      else resolver({ codigo: erro?.code ?? 0, saida, erros });
    });
  });
}

/**
 * Transforma o WAT em .wasm. Devolve o arquivo criado na pasta, ou o erro com a linha.
 * Com os nomes, o .wasm guarda também como o aluno chamou as funções e as variáveis. Eles vão no fim do
 * arquivo e não mudam o endereço de nenhuma instrução.
 */
export async function montar(fonte, pasta, { comNomes = false } = {}) {
  const arquivo = join(pasta, comNomes ? "com_nomes.wasm" : "programa.wasm");
  const opcoes = comNomes ? ["--debug-names"] : [];
  const { codigo, erros } = await chamar("wat2wasm", ...opcoes, fonte, "-o", arquivo);
  return codigo === 0 ? { arquivo } : { erro: erroDoWat(erros, fonte) };
}

/** Só o primeiro erro: os seguintes costumam ser consequência dele. */
function erroDoWat(erros, fonte) {
  const achado = erros.match(/:(\d+):(\d+): error: (.*)/);
  if (!achado) return { nome: "", mensagem: erros.trim() };
  const linhas = readFileSync(fonte, "utf8").split("\n");
  const [, linha, coluna, mensagem] = achado;
  if (/^unexpected token "?EOF/.test(mensagem)) {
    // O fim do arquivo não tem o que mostrar: vale a última linha escrita.
    const ultima = linhas.findLastIndex((texto) => texto.trim());
    return { nome: "", mensagem, linha: ultima + 1, trecho: linhas[ultima] ?? "" };
  }
  const trecho = linhas[linha - 1] ?? "";
  // O wat2wasm conta bytes, e uma letra com acento ocupa dois.
  const antes = Buffer.from(trecho).subarray(0, coluna - 1);
  return { nome: "", mensagem, linha: Number(linha), coluna: antes.toString().length + 1, trecho };
}

/** Transforma o Rust em .wasm, que já sai com os nomes. */
export async function compilar(fonte, pasta) {
  const arquivo = join(pasta, "programa.wasm");
  // Para as mensagens de erro e de pânico falarem só do nome do arquivo, sem as pastas até ele.
  const soONome = `--remap-path-prefix=${dirname(fonte)}=`;
  try {
    const { codigo, erros } = await chamar("rustc", ...PARA_WASM, soONome, fonte, "-o", arquivo);
    return codigo === 0 ? { arquivo } : { erro: erroDoRust(erros, fonte) };
  } catch (erro) {
    if (erro.code !== "ENOENT") throw erro;
    return { erro: { nome: "sem-rust", mensagem: "não encontrei o comando rustc" } };
  }
}

/** Cada erro vem em uma linha: ex021_rust.rs:12:5: error[E0382]: mensagem */
function erroDoRust(erros, fonte) {
  const linhas = erros.split("\n");
  const posicao = linhas.findIndex((linha) => /(^|: )error(\[E\d+\])?: /.test(linha));
  if (posicao < 0) return { nome: "", mensagem: erros.trim() };
  const [, local, nome, mensagem] = linhas[posicao].match(/^(.*?)error(?:\[(E\d+)\])?: (.*)$/);
  const erro = { nome: nome ?? "", mensagem };
  // O fim da mensagem às vezes só repete o começo.
  const corte = mensagem.lastIndexOf(": ");
  if (corte > 0) {
    const [comeco, fim] = [mensagem.slice(0, corte), mensagem.slice(corte + 2)];
    if (comeco.includes(fim) || fim === "not found in this scope") erro.mensagem = comeco;
  }
  // As linhas seguintes, sem um local, continuam a mensagem.
  for (const linha of linhas.slice(posicao + 1)) {
    if (!linha.trim() || linha.includes(`${basename(fonte)}:`) || /^(error|warning|note|help|For more|Some errors)/.test(linha)) break;
    erro.mensagem += `\n    ${linha.trim()}`;
  }
  const [, linha, coluna] = local.includes(basename(fonte)) ? local.match(/:(\d+):(\d+): $/).map(Number) : [];
  if (linha) Object.assign(erro, { linha, coluna, trecho: readFileSync(fonte, "utf8").split("\n")[linha - 1] ?? "" });
  return erro;
}

/** As funções de um .wasm, cada uma com o número, o nome e as instruções: endereço, bytes e texto. */
export async function desmontar(arquivo) {
  const { saida } = await chamar("wasm-objdump", "-d", arquivo);
  const funcoes = [];
  for (const linha of saida.split("\n")) {
    const funcao = linha.match(/^[0-9a-f]+ func\[(\d+)\](?: <(.*)>)?:$/);
    const instrucao = linha.match(/^ ([0-9a-f]+): ((?:[0-9a-f]{2} )+) *\| ?(.*)$/);
    if (funcao) {
      const numero = Number(funcao[1]);
      funcoes.push({ numero, nome: funcao[2] ?? `função ${numero}`, instrucoes: [] });
    }
    if (!instrucao) continue;
    const [, endereco, bytes, texto] = instrucao;
    const { instrucoes } = funcoes.at(-1);
    // Uma instrução comprida continua na linha de baixo, sem texto.
    if (texto.trim()) instrucoes.push({ endereco: parseInt(endereco, 16), bytes: bytes.trim(), texto });
    else if (instrucoes.length > 0) instrucoes.at(-1).bytes += ` ${bytes.trim()}`;
  }
  return funcoes;
}
