// Exercício 22: Os tipos dos dois lados
//
// O JavaScript tem um tipo só para números. O Rust tem vários, e é o tipo
// do parâmetro que decide o que chega. Em um i32 não cabe a parte depois da
// vírgula: ela é jogada fora sem nenhum aviso.
//
// A média de 7 e 8 deveria ser 7.5. Faça a função receber, calcular e
// devolver números com vírgula, do tipo f64.
//
// O JavaScript que usa este módulo:
//   console.log(modulo.media(7, 8));
//   console.log(modulo.media(9.5, 10));
//
// Saída esperada:
//   7.5
//   9.75

#[unsafe(no_mangle)]
pub extern "C" fn media(a: f64, b: f64) -> f64 {
    (a + b) / 2.0
}
