// Exercício 38: Uma foto em preto e branco
//
// Em uma foto, cada ponto são 4 bytes: vermelho, verde, azul e
// transparência. Para tirar a cor, os três primeiros recebem o mesmo valor,
// que é o brilho do ponto. O olho enxerga mais o verde, então ele pesa
// mais:
//
//   (vermelho * 299 + verde * 587 + azul * 114) / 1000
//
// O laço já passa de ponto em ponto. Calcule o brilho e guarde-o nas três
// cores, sem mexer na transparência. A conta passa de 255, então converta
// cada cor com u32::from antes, e volte com as u8 no fim.
//
// O JavaScript que usa este módulo:
//   const foto = [255, 0, 0, 255, 0, 255, 0, 255, 10, 20, 200, 128];
//   const inicio = modulo.reservar(foto.length);
//   const nova = new Uint8Array(modulo.memory.buffer, inicio, foto.length);
//   nova.set(foto);
//   modulo.cinza(inicio, foto.length);
//   for (let i = 0; i < foto.length; i += 4) {
//     console.log(nova.slice(i, i + 4).join(" "));
//   }
//
// Saída esperada:
//   76 76 76 255
//   149 149 149 255
//   37 37 37 128

#[unsafe(no_mangle)]
pub extern "C" fn reservar(tamanho: usize) -> *mut u8 {
    let espaco = vec![0; tamanho].into_boxed_slice();
    Box::into_raw(espaco) as *mut u8
}

#[unsafe(no_mangle)]
pub extern "C" fn cinza(inicio: *mut u8, tamanho: usize) {
    let bytes = unsafe { std::slice::from_raw_parts_mut(inicio, tamanho) };
    for ponto in bytes.chunks_exact_mut(4) {
        let [vermelho, verde, azul] = [ponto[0], ponto[1], ponto[2]].map(u32::from);
        let brilho = ((vermelho * 299 + verde * 587 + azul * 114) / 1000) as u8;
        ponto[0] = brilho;
        ponto[1] = brilho;
        ponto[2] = brilho;
    }
}
