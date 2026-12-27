// Exercício 35: Avisar que deu errado
//
// Pedir um item que não existe causa um pânico, e no WebAssembly um pânico
// derruba a chamada inteira. O JavaScript recebe só um "unreachable", sem
// saber o que houve.
//
// Um código que não existe é algo comum, não um defeito. Então a função
// deve responder: devolva -1 quando não houver preço. O get da lista
// devolve um Option, que está vazio quando a posição não existe.
//
// O JavaScript que usa este módulo:
//   for (const codigo of [0, 2, 9]) {
//     const preco = modulo.preco(codigo);
//     console.log(codigo, preco < 0 ? "não existe" : preco);
//   }
//
// Saída esperada:
//   0 4.5
//   2 12
//   9 não existe

const PRECOS: [f64; 4] = [4.5, 7.25, 12.0, 3.0];

#[unsafe(no_mangle)]
pub extern "C" fn preco(codigo: usize) -> f64 {
    PRECOS.get(codigo).copied().unwrap_or(-1.0)
}
