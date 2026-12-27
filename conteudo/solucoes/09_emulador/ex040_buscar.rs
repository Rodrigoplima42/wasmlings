// Exercício 40: Emulador, buscar
//
// Cada instrução ocupa 2 bytes seguidos na memória. O primeiro é a parte da
// esquerda: 0x60 e depois 0x2A formam 0x602A.
//
// Complete buscar: junte os dois bytes com u16::from_be_bytes, some 2 ao pc
// para ele já apontar para a próxima instrução e devolva a que foi lida.
//
// A função ligar, do JavaScript, cria a máquina e põe o programa na memória
// dela. A função hexa só escreve o número em hexadecimal.
//
// O JavaScript que usa este módulo:
//   const chip = ligar(0x602a, 0xa123);
//   console.log(hexa(modulo.proxima(chip)));
//   console.log(hexa(modulo.proxima(chip)));
//   console.log("pc em", modulo.pc(chip));
//
// Saída esperada:
//   602A
//   A123
//   pc em 516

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
        pc: COMECO,
    })
}

/// Onde começa a memória do CHIP-8, para o JavaScript escrever o programa nela.
#[unsafe(no_mangle)]
pub extern "C" fn memoria(chip: &mut Chip8) -> *mut u8 {
    chip.memoria.as_mut_ptr()
}

impl Chip8 {
    /// Lê a instrução que está em pc, de 2 bytes, e deixa pc na seguinte.
    fn buscar(&mut self) -> u16 {
        let posicao = usize::from(self.pc);
        let instrucao = u16::from_be_bytes([self.memoria[posicao], self.memoria[posicao + 1]]);
        self.pc += 2;
        instrucao
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn proxima(chip: &mut Chip8) -> u16 {
    chip.buscar()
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
