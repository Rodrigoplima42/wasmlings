// Escolhe a explicação, em português, para o que deu errado.

import { JAVASCRIPT } from "./explicacoes/javascript.js";
import { RUST } from "./explicacoes/rust.js";
import { WAT } from "./explicacoes/wat.js";

const NAO_TERMINA = `\
O programa não parou sozinho e precisei encerrá-lo. Procure um laço que nunca chega ao fim.`;

const PANICO = `\
O Rust entrou em pânico: chegou a uma situação sem saída, como uma posição que não existe em
uma lista ou um unwrap em um valor vazio. No WebAssembly isso vira a instrução unreachable, e
a mensagem se perde no caminho.`;

const PANICO_COM_MENSAGEM = `\
O Rust entrou em pânico, e a mensagem está na saída do programa, depois de "o Rust disse". Ela
diz a linha e o motivo.`;

const FALTA_NO_MANGLE = `\
O JavaScript procurou no módulo uma função com esse nome e não achou. No Rust, ela precisa de
#[unsafe(no_mangle)] na linha de cima e de pub extern "C" antes do fn.`;

const JANELA_VELHA = `\
A memória do módulo cresceu e mudou de lugar, e esta lista ainda olha para o lugar antigo. Crie
outra a partir de modulo.memory.buffer, logo antes de usar.`;

const SEM_RUST = `\
Desta parte em diante, o wasmlings usa o Rust. Instale-o por https://rustup.rs e abra o
wasmlings de novo.`;

const SEM_ALVO = `\
O seu Rust ainda não sabe criar WebAssembly. Ensine com este comando:
rustup target add wasm32-unknown-unknown`;

/** Nada, se o exercício não parou por um erro ou se é um erro que não está na lista. */
export function explicar({ situacao, linguagem, saida, erro }) {
  if (situacao === "nao-termina") return NAO_TERMINA;
  if (!erro) return undefined;
  if (situacao === "nao-montou" && linguagem === "rs") return explicarRust(erro);
  const texto = erro.nome ? `${erro.nome}: ${erro.mensagem}` : erro.mensagem;
  if (linguagem === "rs" && /^TypeError: modulo\.\w+ is not a function/.test(texto)) return FALTA_NO_MANGLE;
  if (linguagem !== "wat" && texto === "RuntimeError: unreachable") {
    return saida.includes("o Rust disse:") ? PANICO_COM_MENSAGEM : PANICO;
  }
  if (/detached/.test(texto)) return JANELA_VELHA;
  return procurar(WAT, texto) ?? procurar(JAVASCRIPT, texto);
}

function explicarRust({ nome, mensagem }) {
  if (nome === "sem-rust") return SEM_RUST;
  if (nome === "E0463") return SEM_ALVO;
  return RUST.find(([codigo, trecho]) => (!codigo || codigo === nome) && mensagem.includes(trecho))?.[2];
}

function procurar(lista, texto) {
  for (const [padrao, explicacao] of lista) {
    const achado = texto.match(padrao);
    if (achado) return typeof explicacao === "function" ? explicacao(achado) : explicacao;
  }
  return undefined;
}
