// Exercício 31: Letras e bytes
//
// Esta função manda um texto para o Rust e recebe quantas letras ele tem.
// Com "mar" funciona, mas com "ação" ela erra.
//
// O motivo: ela usa texto.length, que conta letras. O que vai para a
// memória são bytes, e uma letra com acento ocupa dois. Falta um pedaço do
// texto.
//
// O Rust que virou este módulo:
//   #[unsafe(no_mangle)]
//   pub extern "C" fn reservar(tamanho: usize) -> *mut u8 {
//       let espaco = vec![0; tamanho].into_boxed_slice();
//       Box::into_raw(espaco) as *mut u8
//   }
//
//   #[unsafe(no_mangle)]
//   pub extern "C" fn contar(inicio: *const u8, tamanho: usize) -> usize {
//       let bytes = unsafe { std::slice::from_raw_parts(inicio, tamanho) };
//       String::from_utf8_lossy(bytes).chars().count()
//   }
//
// Saída esperada:
//   mar tem 3
//   ação tem 4
//   pão com café tem 12

function contar(texto) {
  const letras = new TextEncoder().encode(texto);
  const inicio = modulo.reservar(letras.length);
  new Uint8Array(modulo.memory.buffer).set(letras, inicio);
  return modulo.contar(inicio, letras.length);
}

for (const texto of ["mar", "ação", "pão com café"]) {
  console.log(texto, "tem", contar(texto));
}
