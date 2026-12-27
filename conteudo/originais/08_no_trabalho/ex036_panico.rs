// Exercício 36: A mensagem do pânico
//
// Um pânico do Rust sempre tem uma mensagem, mas aqui ela se perde, porque
// o módulo não tem onde mostrá-la. O std::panic::set_hook guarda uma função
// que o Rust chama na hora do pânico, antes de parar. Ela pode mandar o
// texto para o JavaScript.
//
// Dentro do set_hook, a mensagem já está em texto. Chame avisar com o
// endereço e o tamanho dele.
//
// A função ler, do lado do JavaScript, faz o mesmo que você fez no
// exercício 29. O split fica só com a última linha, que é o motivo.
//
// O que o JavaScript entrega ao módulo:
//   {
//     js: {
//       avisar: (inicio, tamanho) => {
//         const linhas = ler(inicio, tamanho).split("\n");
//         console.log("o Rust disse:", linhas.at(-1));
//       },
//     },
//   }
//
// O JavaScript que usa este módulo:
//   modulo.preparar();
//   console.log(modulo.idade(2000));
//   try {
//     modulo.idade(2090);
//   } catch (erro) {
//     console.log("o JavaScript recebeu:", erro.message);
//   }
//
// Saída esperada:
//   26
//   o Rust disse: esse ano ainda não chegou
//   o JavaScript recebeu: unreachable

#[link(wasm_import_module = "js")]
unsafe extern "C" {
    safe fn avisar(inicio: *const u8, tamanho: usize);
}

#[unsafe(no_mangle)]
pub extern "C" fn preparar() {
    std::panic::set_hook(Box::new(|panico| {
        let texto = panico.to_string();
        // TODO: mande o texto para o JavaScript
    }));
}

#[unsafe(no_mangle)]
pub extern "C" fn idade(nascimento: u32) -> u32 {
    2026_u32.checked_sub(nascimento).expect("esse ano ainda não chegou")
}
