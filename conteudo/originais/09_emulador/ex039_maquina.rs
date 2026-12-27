// Exercício 39: Emulador, a máquina
//
// Um computador precisa de um lugar para o programa e de saber qual é a
// próxima instrução. São os dois primeiros campos do Chip8: a memória e o
// pc, que vem de "program counter".
//
// Faltam duas coisas. O pc deve começar em 0x200, que já está na constante
// COMECO. E a função memoria deve devolver o endereço do primeiro byte de
// chip.memoria, para o JavaScript escrever o programa lá: use as_mut_ptr.
//
// O JavaScript que usa este módulo:
//   const chip = modulo.criar();
//   const inicio = modulo.memoria(chip);
//   const memoria = new Uint8Array(modulo.memory.buffer, inicio, 4096);
//   memoria.set([0x60, 0x2a], 0x200);
//   console.log("começa em", modulo.pc(chip));
//   console.log(modulo.byte(chip, 0x200), modulo.byte(chip, 0x201));
//
// Saída esperada:
//   começa em 512
//   96 42

/// Onde os programas começam na memória. Antes disso ficava o próprio CHIP-8.
const COMECO: u16 = 0x200;

pub struct Chip8 {
    memoria: [u8; 4096],
    /// O endereço da próxima instrução.
    pc: u16,
}

#[unsafe(no_mangle)]
pub extern "C" fn criar() -> Box<Chip8> {
    mostrar_panicos();
    Box::new(Chip8 {
        memoria: [0; 4096],
        pc: 0, // TODO: o endereço em que os programas começam
    })
}

/// Onde começa a memória do CHIP-8, para o JavaScript escrever o programa nela.
#[unsafe(no_mangle)]
pub extern "C" fn memoria(chip: &mut Chip8) -> *mut u8 {
    // TODO: o endereço do primeiro byte de chip.memoria
    std::ptr::null_mut()
}

// Para o JavaScript espiar a máquina.

#[unsafe(no_mangle)]
pub extern "C" fn pc(chip: &Chip8) -> u16 {
    chip.pc
}

#[unsafe(no_mangle)]
pub extern "C" fn byte(chip: &Chip8, endereco: usize) -> u8 {
    chip.memoria[endereco]
}

// Para ver a mensagem de um pânico, como no exercício 36.

#[link(wasm_import_module = "js")]
unsafe extern "C" {
    safe fn avisar(inicio: *const u8, tamanho: usize);
}

fn mostrar_panicos() {
    std::panic::set_hook(Box::new(|panico| {
        let texto = panico.to_string();
        avisar(texto.as_ptr(), texto.len());
    }));
}
