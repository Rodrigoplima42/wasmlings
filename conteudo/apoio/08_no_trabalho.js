// O texto que está na memória do módulo, como no exercício 29.
function ler(inicio, tamanho) {
  return new TextDecoder().decode(new Uint8Array(modulo.memory.buffer, inicio, tamanho));
}
