// Exercício 21: O Rust vira WebAssembly
//
// Esta é a mesma soma do exercício 2, agora em Rust. O extern "C" diz para
// passar os números do jeito mais simples, sem nada próprio do Rust.
//
// Só que o JavaScript não encontra a função. Ao compilar, o Rust troca o
// nome das funções por um código e esconde as que ninguém usa. Para manter
// o nome e deixá-la visível, ponha na linha de cima dela:
//
//   #[unsafe(no_mangle)]
//
// O JavaScript que usa este módulo:
//   console.log(modulo.soma(2, 3));
//   console.log(modulo.soma(40, -8));
//
// Saída esperada:
//   5
//   32

#[unsafe(no_mangle)]
pub extern "C" fn soma(a: i32, b: i32) -> i32 {
    a + b
}
