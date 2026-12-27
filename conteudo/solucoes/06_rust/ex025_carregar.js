// Exercício 25: Carregar o módulo você mesmo
//
// Até aqui o wasmlings carregou o módulo por você. Agora é a sua vez: os
// bytes do .wasm estão em bytes, e o WebAssembly.instantiate faz o resto.
//
// Este módulo pede uma função chamada avisar, no grupo js. Entregue-a: ela
// recebe um número e mostra "faltam" e o número.
//
// O Rust que virou este módulo:
//   #[link(wasm_import_module = "js")]
//   unsafe extern "C" {
//       safe fn avisar(quantos: i32);
//   }
//
//   #[unsafe(no_mangle)]
//   pub extern "C" fn contagem(inicio: i32) {
//       for quantos in (1..=inicio).rev() {
//           avisar(quantos);
//       }
//   }
//
// Saída esperada:
//   faltam 3
//   faltam 2
//   faltam 1

const importa = {
  js: {
    avisar: (quantos) => console.log("faltam", quantos),
  },
};

const { instance } = await WebAssembly.instantiate(bytes, importa);
instance.exports.contagem(3);
