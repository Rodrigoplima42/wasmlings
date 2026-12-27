// Monta uma página com o .wasm do aluno dentro e a abre no navegador.

import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * O .wasm vai escrito dentro da própria página: aberta direto do disco, ela não teria permissão para
 * ler outro arquivo. Devolve onde a página ficou.
 */
export function jogar(exercicio, bytes) {
  const pagina = join(dirname(exercicio.arquivo), "jogar.html");
  const dados = {
    WASM: bytes.toString("base64"),
    TAMANHO: bytes.length,
    JOGO: existsSync(exercicio.jogo) ? readFileSync(exercicio.jogo).toString("base64") : "",
  };
  const modelo = readFileSync(exercicio.pagina, "utf8");
  writeFileSync(pagina, modelo.replace(/\{\{(\w+)\}\}/g, (_, nome) => dados[nome]));
  const navegador = spawn("xdg-open", [pagina], { detached: true, stdio: "ignore" });
  navegador.on("error", () => {}); // sem o xdg-open, a tela ainda diz onde a página está
  navegador.unref();
  return pagina;
}
