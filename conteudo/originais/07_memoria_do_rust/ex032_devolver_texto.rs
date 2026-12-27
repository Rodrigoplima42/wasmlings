// Exercício 32: Devolver um texto novo
//
// Um texto criado na hora é um String. A função saudar entrega o endereço
// dele, dentro de um Box, como no exercício 27. Mas esse é o endereço do
// String, e não o das letras.
//
// Para o JavaScript achar as letras, complete as duas funções: inicio, com
// as_ptr, e tamanho, com len.
//
// O JavaScript que usa este módulo:
//   const texto = modulo.saudar(7);
//   const inicio = modulo.inicio(texto);
//   const tamanho = modulo.tamanho(texto);
//   const letras = new Uint8Array(modulo.memory.buffer, inicio, tamanho);
//   console.log(new TextDecoder().decode(letras));
//   modulo.soltar(texto);
//
// Saída esperada:
//   Você é a visita número 7!

#[unsafe(no_mangle)]
pub extern "C" fn saudar(numero: u32) -> Box<String> {
    Box::new(format!("Você é a visita número {numero}!"))
}

#[unsafe(no_mangle)]
pub extern "C" fn inicio(texto: &String) -> *const u8 {
    // TODO: o endereço da primeira letra
    std::ptr::null()
}

#[unsafe(no_mangle)]
pub extern "C" fn tamanho(texto: &String) -> usize {
    // TODO: quantos bytes o texto tem
    0
}

#[unsafe(no_mangle)]
pub extern "C" fn soltar(_texto: Box<String>) {}
