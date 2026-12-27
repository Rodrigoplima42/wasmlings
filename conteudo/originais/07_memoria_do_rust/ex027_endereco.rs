// Exercício 27: Um endereço no lugar do objeto
//
// Um struct do Rust não atravessa para o JavaScript, mas o endereço dele,
// que é só um número, atravessa. A função criar guarda um Contador na
// memória e entrega o endereço, dentro de um Box. O JavaScript guarda esse
// número e o devolve em cada chamada.
//
// Do lado de cá, um &mut Contador recebe o endereço e já dá acesso ao que
// está lá. Faça a função somar aumentar o valor do contador.
//
// O JavaScript que usa este módulo:
//   const gols = modulo.criar();
//   const faltas = modulo.criar();
//   modulo.somar(gols, 2);
//   modulo.somar(gols, 1);
//   modulo.somar(faltas, 5);
//   console.log(modulo.valor(gols), modulo.valor(faltas));
//   console.log(typeof gols);
//
// Saída esperada:
//   3 5
//   number

pub struct Contador {
    valor: i32,
}

#[unsafe(no_mangle)]
pub extern "C" fn criar() -> Box<Contador> {
    Box::new(Contador { valor: 0 })
}

#[unsafe(no_mangle)]
pub extern "C" fn somar(contador: &mut Contador, quanto: i32) {
    // TODO: aumente o valor do contador
}

#[unsafe(no_mangle)]
pub extern "C" fn valor(contador: &Contador) -> i32 {
    contador.valor
}
