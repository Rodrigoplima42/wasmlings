// Exercício 33: Receber uma lista
//
// Uma lista de números vai do mesmo jeito que um texto: endereço e
// quantidade. O JavaScript escreve com uma Float64Array, e o Rust lê como
// uma lista de f64.
//
// A lista já chega certa em numeros, mas a função devolve sempre o
// primeiro. Faça-a devolver o maior de todos.
//
// O JavaScript que usa este módulo:
//   const maior = (lista) => {
//     const inicio = modulo.reservar(lista.length);
//     new Float64Array(modulo.memory.buffer, inicio).set(lista);
//     return modulo.maior(inicio, lista.length);
//   };
//   console.log(maior([3.5, 12.25, -1, 7]));
//   console.log(maior([-8, -2.5, -30]));
//
// Saída esperada:
//   12.25
//   -2.5

#[unsafe(no_mangle)]
pub extern "C" fn reservar(quantos: usize) -> *mut f64 {
    let espaco = vec![0.0; quantos].into_boxed_slice();
    Box::into_raw(espaco) as *mut f64
}

#[unsafe(no_mangle)]
pub extern "C" fn maior(inicio: *const f64, quantos: usize) -> f64 {
    let numeros = unsafe { std::slice::from_raw_parts(inicio, quantos) };
    let mut maior = numeros[0];
    for &numero in numeros {
        if numero > maior {
            maior = numero;
        }
    }
    maior
}
