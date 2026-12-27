// Exercício 44: Emulador, decidir e repetir
//
// Não há if nem laço no CHIP-8. Há um salto e quatro instruções que pulam a
// próxima se algo for verdade:
//
//   1NNN  vai para o endereço NNN
//   3XNN  pula a próxima se VX for igual a NN
//   4XNN  pula a próxima se VX for diferente de NN
//   5XY0  pula a próxima se VX for igual a VY
//   9XY0  pula a próxima se VX for diferente de VY
//
// Para as quatro últimas, use self.pular_se, que já está pronta. Ela recebe
// a comparação.
//
// O primeiro programa conta até 5 com um laço. O segundo usa as outras.
//
// O JavaScript que usa este módulo:
//   const laco = ligar(0x6000, 0x7001, 0x3005, 0x1202, 0x6109);
//   passos(laco, 16);
//   console.log(modulo.v(laco, 0), modulo.v(laco, 1));
//
//   const pulos = ligar(0x6005, 0x6105, 0x5010, 0x62ff, 0x4006, 0x62ff,
//     0x9010, 0x6301);
//   passos(pulos, 6);
//   console.log(modulo.v(pulos, 2), modulo.v(pulos, 3));
//
// Saída esperada:
//   5 9
//   0 1

/// Onde os programas começam na memória. Antes disso ficava o próprio CHIP-8.
const COMECO: u16 = 0x200;

pub struct Chip8 {
    memoria: [u8; 4096],
    /// O endereço da próxima instrução.
    pc: u16,
    /// Os 16 registradores, de V0 a VF.
    v: [u8; 16],
    /// O registrador I, que guarda um endereço.
    i: u16,
}

#[unsafe(no_mangle)]
pub extern "C" fn criar() -> Box<Chip8> {
    mostrar_panicos();
    Box::new(Chip8 {
        memoria: [0; 4096],
        pc: COMECO,
        v: [0; 16],
        i: 0,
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

    /// Faz o que a instrução manda.
    fn executar(&mut self, instrucao: u16) {
        // As partes, da esquerda para a direita. Em 0x6A2F: 6, A, 2 e F.
        let tipo = instrucao >> 12;
        let x = usize::from(instrucao >> 8 & 0xF);
        let y = usize::from(instrucao >> 4 & 0xF);
        let n = instrucao & 0xF;
        let nn = (instrucao & 0xFF) as u8;
        let nnn = instrucao & 0xFFF;

        match (tipo, n, nn) {
            // TODO: 1NNN: vai para nnn
            // TODO: 3XNN: pula a próxima se VX for igual a nn
            // TODO: 4XNN: pula a próxima se VX for diferente de nn
            // TODO: 5XY0: pula a próxima se VX for igual a VY
            // TODO: 9XY0: pula a próxima se VX for diferente de VY
            (0x6, ..) => self.v[x] = nn,
            (0x7, ..) => self.v[x] = self.v[x].wrapping_add(nn),
            (0x8, 0x0, _) => self.v[x] = self.v[y],
            (0x8, 0x1, _) => self.v[x] |= self.v[y],
            (0x8, 0x2, _) => self.v[x] &= self.v[y],
            (0x8, 0x3, _) => self.v[x] ^= self.v[y],
            (0x8, 0x4, _) => {
                let (soma, passou) = self.v[x].overflowing_add(self.v[y]);
                self.v[x] = soma;
                self.v[0xF] = u8::from(passou);
            }
            (0x8, 0x5, _) => {
                let (resto, faltou) = self.v[x].overflowing_sub(self.v[y]);
                self.v[x] = resto;
                self.v[0xF] = u8::from(!faltou);
            }
            (0x8, 0x7, _) => {
                let (resto, faltou) = self.v[y].overflowing_sub(self.v[x]);
                self.v[x] = resto;
                self.v[0xF] = u8::from(!faltou);
            }
            (0x8, 0x6, _) => {
                // metade de VX, e o bit que saiu pela direita vai para VF
                let saiu = self.v[x] & 1;
                self.v[x] >>= 1;
                self.v[0xF] = saiu;
            }
            (0x8, 0xE, _) => {
                // o dobro de VX, e o bit que saiu pela esquerda vai para VF
                let saiu = self.v[x] >> 7;
                self.v[x] <<= 1;
                self.v[0xF] = saiu;
            }
            (0xA, ..) => self.i = nnn,
            (0xB, ..) => self.pc = nnn + u16::from(self.v[0]),
            _ => panic!("não conheço a instrução {instrucao:04X}"),
        }
    }

    /// Se for verdade, passa por cima da próxima instrução.
    fn pular_se(&mut self, verdade: bool) {
        if verdade {
            self.pc += 2;
        }
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn passo(chip: &mut Chip8) {
    let instrucao = chip.buscar();
    chip.executar(instrucao);
}

// Para o JavaScript espiar a máquina.

#[unsafe(no_mangle)]
pub extern "C" fn pc(chip: &Chip8) -> u16 {
    chip.pc
}

#[unsafe(no_mangle)]
pub extern "C" fn v(chip: &Chip8, numero: usize) -> u8 {
    chip.v[numero]
}

#[unsafe(no_mangle)]
pub extern "C" fn i(chip: &Chip8) -> u16 {
    chip.i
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
