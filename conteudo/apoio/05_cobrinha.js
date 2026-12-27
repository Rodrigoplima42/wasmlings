// Desenha o tabuleiro em texto: O é a cabeça, o é o corpo, * é a comida e . é uma casa vazia.
function mostrar() {
  const { largura, altura } = importa.js;
  const casas = new Uint8Array(modulo.memoria.buffer, 0, largura * altura);
  const cabeca = modulo.x ? modulo.y.value * largura + modulo.x.value : -1;
  const letras = [...casas].map((valor, p) => {
    if (p === cabeca) return "O";
    if (valor > 0) return "o";
    return p === modulo.comida?.value ? "*" : ".";
  });
  for (let y = 0; y < altura; y++) console.log(letras.slice(y * largura, (y + 1) * largura).join(""));
  console.log();
}

// Um sorteio combinado: entrega estes números, nesta ordem.
function sorteio(...numeros) {
  return () => numeros.shift() ?? 0;
}
