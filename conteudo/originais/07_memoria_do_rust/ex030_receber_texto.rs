// Exercício 30: Receber um texto
//
// Para mandar um texto, o JavaScript precisa de um lugar onde escrevê-lo. A
// função reservar separa esse lugar na memória e devolve o endereço.
//
// Depois ele chama vogais com o endereço e o tamanho. Para o Rust enxergar
// os dois como uma lista de bytes, existe:
//
//   unsafe { std::slice::from_raw_parts(inicio, tamanho) }
//
// O JavaScript que usa este módulo:
//   const letras = new TextEncoder().encode("WebAssembly");
//   const inicio = modulo.reservar(letras.length);
//   new Uint8Array(modulo.memory.buffer).set(letras, inicio);
//   console.log(modulo.vogais(inicio, letras.length));
//
// Saída esperada:
//   3

#[unsafe(no_mangle)]
pub extern "C" fn reservar(tamanho: usize) -> *mut u8 {
    let espaco = vec![0; tamanho].into_boxed_slice();
    Box::into_raw(espaco) as *mut u8
}

#[unsafe(no_mangle)]
pub extern "C" fn vogais(inicio: *const u8, tamanho: usize) -> usize {
    // TODO: os bytes estão em inicio, e são tamanho
    let bytes: &[u8] = &[];
    let texto = String::from_utf8_lossy(bytes);
    texto.chars().filter(|letra| "aeiouAEIOU".contains(*letra)).count()
}
