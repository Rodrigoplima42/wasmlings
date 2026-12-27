// O que o módulo recebe: por onde contar um pânico.
var importa = {
  js: {
    avisar: (inicio, tamanho) => {
      const letras = new Uint8Array(modulo.memory.buffer, inicio, tamanho);
      console.log(`o Rust disse: ${new TextDecoder().decode(letras)}`);
    },
  },
};

// Cria a máquina e põe o programa na memória dela. Cada instrução são dois bytes.
function ligar(...instrucoes) {
  const chip = modulo.criar();
  const memoria = new Uint8Array(modulo.memory.buffer, modulo.memoria(chip), 4096);
  memoria.set(instrucoes.flatMap((instrucao) => [instrucao >> 8, instrucao & 0xff]), 0x200);
  return chip;
}

function passos(chip, quantos) {
  for (let i = 0; i < quantos; i++) modulo.passo(chip);
}

// Um número como ele aparece nas instruções, em hexadecimal.
function hexa(numero) {
  return numero.toString(16).toUpperCase().padStart(4, "0");
}

// Desenha em texto o canto de cima da tela, à esquerda.
function mostrar(chip, colunas, linhas) {
  const tela = new Uint8Array(modulo.memory.buffer, modulo.tela(chip), 64 * 32);
  for (let linha = 0; linha < linhas; linha++) {
    const pontos = [...tela.slice(linha * 64, linha * 64 + colunas)];
    console.log(pontos.map((ponto) => (ponto ? "#" : ".")).join(""));
  }
}
