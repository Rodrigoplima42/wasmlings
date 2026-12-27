// Exercício 29: Ler um texto do Rust
//
// Um texto também não atravessa. O que chega são dois números: o endereço
// em que ele começa e quantos bytes tem. O texto está na memória do módulo,
// que o Rust exporta com o nome memory.
//
// Uma Uint8Array pode mostrar só um pedaço da memória, e o TextDecoder
// transforma os bytes em um texto:
//
//   new Uint8Array(memoria, inicio, tamanho)
//
// O Rust que virou este módulo:
//   static FRASE: &str = "Olá, daqui é o Rust!";
//
//   #[unsafe(no_mangle)]
//   pub extern "C" fn inicio() -> *const u8 {
//       FRASE.as_ptr()
//   }
//
//   #[unsafe(no_mangle)]
//   pub extern "C" fn tamanho() -> usize {
//       FRASE.len()
//   }
//
// Saída esperada:
//   Olá, daqui é o Rust!

const letras = new Uint8Array(modulo.memory.buffer, modulo.inicio(), modulo.tamanho());

console.log(new TextDecoder().decode(letras));
