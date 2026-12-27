// Para quem mexe no conteúdo: confere se todo original falha, toda solução passa e nada está faltando.

import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { avaliar } from "./executor.js";
import { explicar } from "./explicador.js";

const MINIMO_DICAS = 2;
const LARGURA = 76; // com o recuo da tela, cabe em 80 colunas

export async function validar(exercicios) {
  const fila = exercicios.values();
  const problemas = [];
  const trabalhar = async () => {
    for (const exercicio of fila) {
      for (const problema of await conferir(exercicio)) problemas.push(`✗ ${exercicio.nome}: ${problema}`);
    }
  };
  await Promise.all(Array.from({ length: availableParallelism() }, trabalhar));

  for (const problema of problemas.sort()) console.log(problema);
  console.log(`${exercicios.length} exercícios conferidos, ${problemas.length} problema(s).`);
  return problemas.length === 0;
}

async function conferir(exercicio) {
  const problemas = [];
  const original = await avaliar(exercicio, exercicio.original);
  if (original.situacao === "passou") problemas.push("o original já passa sem o aluno fazer nada");
  if (original.erro && !explicar(original)) problemas.push(`falta explicar: ${resumir(original)}`);
  if (original.situacao === "nao-montou" && !original.erro.linha)
    problemas.push(`o erro não aponta uma linha: ${resumir(original)}`);
  const solucao = await avaliar(exercicio, exercicio.solucao);
  if (solucao.situacao !== "passou") problemas.push(`a solução não passa: ${resumir(solucao)}`);
  if (exercicio.dicas.length < MINIMO_DICAS) problemas.push(`tem menos de ${MINIMO_DICAS} dicas`);
  if (!exercicio.teoria) problemas.push("falta a teoria");

  const textos = { "a teoria": exercicio.teoria, "uma dica": exercicio.dicas.join("\n") };
  textos["o cabeçalho"] = readFileSync(exercicio.original, "utf8").split("\n\n")[0];
  for (const [onde, texto] of Object.entries(textos)) {
    const comprida = texto.split("\n").find((linha) => linha.length > LARGURA);
    if (comprida) problemas.push(`${onde} tem uma linha com mais de ${LARGURA} letras: ${comprida.trim()}`);
  }
  return problemas;
}

/** Em uma linha só, o motivo de o exercício não ter passado. */
function resumir({ situacao, erro, saida }) {
  if (erro) return `linha ${erro.linha}: ${erro.nome}: ${erro.mensagem}`;
  return `${situacao}: ${saida.replaceAll("\n", " ")}`;
}
