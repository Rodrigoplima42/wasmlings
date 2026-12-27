// Exercício 34: A memória que mudou de lugar
//
// Quando o Rust precisa de mais espaço, a memória do módulo cresce. Para
// crescer, ela pode ir parar em outro lugar do computador, e as Uint8Array
// criadas antes deixam de valer.
//
// Aqui, o programa guarda uma em memoria e a usa depois de a memória ter
// crescido. Crie outra, a partir de modulo.memory.buffer, antes de ler.
//
// O Rust que virou este módulo:
//   #[unsafe(no_mangle)]
//   pub extern "C" fn reservar(tamanho: usize) -> *mut u8 {
//       let espaco = vec![0; tamanho].into_boxed_slice();
//       Box::into_raw(espaco) as *mut u8
//   }
//
// Saída esperada:
//   10 20 30

const inicio = modulo.reservar(3);
let memoria = new Uint8Array(modulo.memory.buffer);
memoria.set([10, 20, 30], inicio);

modulo.reservar(50_000_000); // não cabe: a memória cresce

memoria = new Uint8Array(modulo.memory.buffer);
console.log(memoria.slice(inicio, inicio + 3).join(" "));
