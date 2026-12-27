// Os exercícios, na ordem do curso, e o progresso do aluno.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";

const COMENTARIOS = { wat: ";;", rs: "//", js: "//" };

/**
 * O original, a solução, as dicas e a teoria ficam em conteudo/ e nunca mudam; o aluno edita a cópia que
 * está em exercicios/.
 */
class Exercicio {
  #fonte;
  #dicas;
  #teoria;
  #apoio;

  constructor(raiz, topico, nomeDoArquivo) {
    const conteudo = (pasta, ...resto) => join(raiz, "conteudo", pasta, ...resto);
    const extensao = extname(nomeDoArquivo);
    this.topico = topico; // 01_primeiros_passos
    this.nome = basename(nomeDoArquivo, extensao); // ex002_pilha
    this.numero = Number(this.nome.slice(2, 5));
    this.linguagem = extensao.slice(1); // wat, rs ou js
    this.arquivo = join(raiz, "exercicios", topico, nomeDoArquivo);
    this.original = conteudo("originais", topico, nomeDoArquivo);
    this.solucao = conteudo("solucoes", topico, nomeDoArquivo);
    /** Só o último exercício de cada projeto tem uma página para jogar, e só o emulador tem um jogo. */
    this.pagina = conteudo("paginas", `${this.nome}.html`);
    this.jogo = conteudo("jogos", `${this.nome}.ch8`);
    this.temPagina = existsSync(this.pagina);
    this.#dicas = conteudo("dicas", topico, `${this.nome}.txt`);
    this.#teoria = conteudo("teoria", topico, `${this.nome}.txt`);
    this.#apoio = conteudo("apoio", `${topico}.js`);
    this.#fonte = readFileSync(this.original, "utf8");
    // A primeira linha é sempre ";; Exercício 2: Título".
    this.titulo = this.#fonte.split("\n", 1)[0].replace(/^.*?:/, "").trim();
  }

  /** Da mais leve para a mais direta. No arquivo, são separadas por uma linha com "~". */
  get dicas() {
    return existsSync(this.#dicas) ? readFileSync(this.#dicas, "utf8").trim().split("\n~\n") : [];
  }

  /** O que está por trás do exercício. A primeira linha é o título. Vazio se não houver. */
  get teoria() {
    return existsSync(this.#teoria) ? readFileSync(this.#teoria, "utf8").trim() : "";
  }

  /**
   * O JavaScript que usa o módulo. Assim como os blocos seguintes, fica nos comentários do cabeçalho, para
   * o aluno também poder ver, e vale o do original, mesmo que o aluno mude o dele.
   */
  get programa() {
    return {
      apoio: existsSync(this.#apoio) ? readFileSync(this.#apoio, "utf8") : "",
      importa: this.#bloco("O que o JavaScript entrega ao módulo", { opcional: true }),
      uso: this.#bloco("O JavaScript que usa este módulo"),
    };
  }

  /** O Rust que vira o módulo, nos exercícios em que o aluno escreve o JavaScript. */
  get rust() {
    return this.#bloco("O Rust que virou este módulo");
  }

  get saidaEsperada() {
    return this.#bloco("Saída esperada");
  }

  #bloco(nome, { opcional = false } = {}) {
    const marca = COMENTARIOS[this.linguagem];
    const achado = this.#fonte.match(new RegExp(`^${marca} ${nome}:\\n((?:${marca}(?:   .*)?\\n)+)`, "m"));
    if (achado) return achado[1].replaceAll(new RegExp(`^${marca}(?: {3})?`, "gm"), "").trimEnd();
    if (opcional) return "";
    throw new Error(`Falta o bloco "${nome}" no cabeçalho de ${this.original}`);
  }

  voltarAoOriginal() {
    mkdirSync(dirname(this.arquivo), { recursive: true });
    writeFileSync(this.arquivo, this.#fonte);
  }

  garantirArquivo() {
    if (!existsSync(this.arquivo)) this.voltarAoOriginal();
  }
}

export class Curso {
  #introducoes;
  #progresso;
  #anotados;

  constructor(raiz) {
    const originais = join(raiz, "conteudo/originais");
    const nomes = (pasta) => readdirSync(pasta).sort();
    this.exercicios = nomes(originais).flatMap((topico) =>
      nomes(join(originais, topico)).map((arquivo) => new Exercicio(raiz, topico, arquivo)),
    );
    this.#introducoes = join(raiz, "conteudo/introducoes");
    this.#progresso = join(raiz, ".progresso");
    const salvo = existsSync(this.#progresso) ? readFileSync(this.#progresso, "utf8") : "";
    // Os exercícios feitos e, com "visto_" na frente, as introduções que já apareceram.
    this.#anotados = new Set(salvo.split(/\s+/).filter(Boolean));
  }

  /** O tópico cuja introdução vale para este exercício: o dele ou o último antes dele que tem uma. */
  #topicoComIntroducao(exercicio) {
    const ate = this.topicos.map(([primeiro]) => primeiro.topico).filter((topico) => topico <= exercicio.topico);
    return ate.findLast((topico) => existsSync(join(this.#introducoes, `${topico}.txt`)));
  }

  /** O que se vai ver nesta parte do curso. A primeira linha é o título. */
  introducao(exercicio) {
    return readFileSync(join(this.#introducoes, `${this.#topicoComIntroducao(exercicio)}.txt`), "utf8").trim();
  }

  /** Diz se é hora de mostrar a introdução, no primeiro exercício de uma parte, e só na primeira vez. */
  estreia(exercicio) {
    const visto = `visto_${exercicio.topico}`;
    const primeiro = this.topicos.some(([e]) => e === exercicio);
    if (!primeiro || this.feito(exercicio) || this.#anotados.has(visto)) return false;
    if (this.#topicoComIntroducao(exercicio) !== exercicio.topico) return false;
    this.#anotados.add(visto);
    this.#salvar();
    return true;
  }

  feito(exercicio) {
    return this.#anotados.has(exercicio.nome);
  }

  get totalFeitos() {
    return this.exercicios.filter((e) => this.feito(e)).length;
  }

  /** Uma lista de exercícios por tópico. */
  get topicos() {
    return Object.values(Object.groupBy(this.exercicios, (e) => e.topico));
  }

  porNumero(numero) {
    return this.exercicios.find((e) => e.numero === numero);
  }

  primeiroPendente() {
    return this.exercicios.find((e) => !this.feito(e));
  }

  /** O próximo depois do atual; se não houver, volta aos que foram pulados. */
  proximoPendente(atual) {
    const depois = this.exercicios.slice(this.exercicios.indexOf(atual) + 1);
    return depois.find((e) => !this.feito(e)) ?? this.primeiroPendente();
  }

  /** Cria em exercicios/ as cópias que ainda não existem, sem tocar nas que o aluno já editou. */
  prepararExercicios() {
    for (const exercicio of this.exercicios) exercicio.garantirArquivo();
  }

  marcarFeito(exercicio) {
    if (this.feito(exercicio)) return;
    this.#anotados.add(exercicio.nome);
    this.#salvar();
  }

  recomecar(exercicio) {
    exercicio.voltarAoOriginal();
    this.#anotados.delete(exercicio.nome);
    this.#salvar();
  }

  recomecarTudo() {
    for (const exercicio of this.exercicios) exercicio.voltarAoOriginal();
    this.#anotados.clear();
    this.#salvar();
  }

  #salvar() {
    const linhas = [...this.#anotados].sort().map((nome) => `${nome}\n`);
    writeFileSync(this.#progresso, linhas.join(""));
  }
}
