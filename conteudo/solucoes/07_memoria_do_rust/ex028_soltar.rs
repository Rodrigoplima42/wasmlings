// Exercício 28: Quem libera a memória
//
// No Rust, um valor é apagado quando o dono dele sai de cena. Mas aqui o
// dono é o JavaScript, que só tem um número e não apaga nada. Se ninguém
// avisar, a memória enche.
//
// A função soltar deveria apagar a foto, mas recebe só um empréstimo, com
// &. Quem recebe um Box vira o dono, e o valor é apagado no fim da função.
//
// O JavaScript que usa este módulo:
//   for (let i = 0; i < 100; i++) {
//     const foto = modulo.abrir();
//     modulo.soltar(foto);
//   }
//   const megas = modulo.memory.buffer.byteLength / 1_000_000;
//   console.log(megas < 10 ? "sobrou memória" : "vazou memória");
//
// Saída esperada:
//   sobrou memória

pub struct Foto {
    _pontos: Vec<u8>,
}

#[unsafe(no_mangle)]
pub extern "C" fn abrir() -> Box<Foto> {
    Box::new(Foto { _pontos: vec![0; 1_000_000] })
}

#[unsafe(no_mangle)]
pub extern "C" fn soltar(_foto: Box<Foto>) {}
