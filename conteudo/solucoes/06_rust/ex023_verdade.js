// Exercício 23: O verdadeiro que vira 1
//
// Desta vez o Rust já está pronto, e você escreve o JavaScript. O módulo já
// foi carregado e está em modulo.
//
// A função devolve um bool, mas o WebAssembly não tem esse tipo: o true
// vira 1, e o false vira 0. Faça a função par devolver true ou false de
// verdade.
//
// O Rust que virou este módulo:
//   #[unsafe(no_mangle)]
//   pub extern "C" fn par(numero: i32) -> bool {
//       numero % 2 == 0
//   }
//
// Saída esperada:
//   10 é par? true
//   7 é par? false

function par(numero) {
  return modulo.par(numero) === 1;
}

console.log("10 é par?", par(10));
console.log("7 é par?", par(7));
