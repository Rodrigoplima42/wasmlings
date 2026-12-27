// Exercício 37: Um milhão de uma vez
//
// Cada chamada entre o JavaScript e o WebAssembly custa um pouquinho. Uma
// não se nota, mas um milhão delas pode custar mais do que a própria conta.
// O certo é mandar tudo de uma vez.
//
// O JavaScript põe um milhão de números na memória e chama dobrar uma vez
// só. Para mudar a lista no lugar, o Rust usa from_raw_parts_mut, que já
// está pronto. Só que por enquanto apenas o primeiro número é dobrado.
//
// O JavaScript que usa este módulo:
//   const quantos = 1_000_000;
//   const inicio = modulo.reservar(quantos);
//   const numeros = new Int32Array(modulo.memory.buffer, inicio, quantos);
//   numeros.fill(21);
//   modulo.dobrar(inicio, quantos);
//   console.log(numeros[0], numeros[999_999]);
//   console.log(numeros.every((numero) => numero === 42));
//
// Saída esperada:
//   42 42
//   true

#[unsafe(no_mangle)]
pub extern "C" fn reservar(quantos: usize) -> *mut i32 {
    let espaco = vec![0; quantos].into_boxed_slice();
    Box::into_raw(espaco) as *mut i32
}

#[unsafe(no_mangle)]
pub extern "C" fn dobrar(inicio: *mut i32, quantos: usize) {
    let numeros = unsafe { std::slice::from_raw_parts_mut(inicio, quantos) };
    for numero in numeros {
        *numero *= 2;
    }
}
