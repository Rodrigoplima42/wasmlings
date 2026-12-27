// Exercício 24: O número que não cabe
//
// O fatorial de 13 é 13 x 12 x 11 x ... x 1, que dá 6227020800. Um u32 só
// vai até uns 4 bilhões, então o resultado dá a volta e sai errado, sem
// aviso.
//
// Um u64 vai muito além. Troque o tipo do resultado. Do outro lado, ele
// chega como um BigInt, que o JavaScript mostra com um n no fim.
//
// O JavaScript que usa este módulo:
//   console.log(modulo.fatorial(5));
//   console.log(modulo.fatorial(13));
//
// Saída esperada:
//   120n
//   6227020800n

#[unsafe(no_mangle)]
pub extern "C" fn fatorial(n: u32) -> u64 {
    let mut resultado: u64 = 1;
    for fator in 1..=n {
        resultado *= u64::from(fator);
    }
    resultado
}
