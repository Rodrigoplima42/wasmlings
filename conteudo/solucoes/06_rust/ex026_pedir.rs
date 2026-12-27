// Exercício 26: O Rust chama o JavaScript
//
// Agora o outro lado do exercício anterior. Para usar uma função que vem do
// JavaScript, o Rust precisa saber que ela existe. É o import do WAT,
// escrito assim:
//
//   #[link(wasm_import_module = "js")]
//   unsafe extern "C" {
//       safe fn nome(parametro: i32);
//   }
//
// Este módulo usa mostrar, que recebe um i32, mas nunca a declarou.
//
// O que o JavaScript entrega ao módulo:
//   { js: { mostrar: (numero) => console.log(numero) } }
//
// O JavaScript que usa este módulo:
//   modulo.tabuada(7);
//
// Saída esperada:
//   7
//   14
//   21

#[link(wasm_import_module = "js")]
unsafe extern "C" {
    safe fn mostrar(numero: i32);
}

#[unsafe(no_mangle)]
pub extern "C" fn tabuada(numero: i32) {
    for vezes in 1..=3 {
        mostrar(numero * vezes);
    }
}
