// Exercício 45: Emulador, chamar e voltar
//
// Uma função é um pedaço de programa que pode ser chamado de vários lugares
// e que, no fim, volta para onde estava. Para voltar, é preciso ter anotado
// o lugar:
//
//   2NNN  põe o pc no topo da pilha e vai para NNN
//   00EE  tira o endereço do topo da pilha e volta para ele
//
// O campo pilha é um Vec. O push põe no topo, e o pop tira. Como a pilha
// pode estar vazia, o pop devolve um Option: use expect com uma mensagem.
//
// O programa chama duas vezes uma função que soma 7 a V0.
//
// O JavaScript que usa este módulo:
//   const chip = ligar(0x2208, 0x2208, 0x6101, 0x1206, 0x7007, 0x00ee);
//   passos(chip, 7);
//   console.log(modulo.v(chip, 0), modulo.v(chip, 1));
//   console.log(hexa(modulo.pc(chip)));
//
// Saída esperada:
//   14 1
//   0206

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
    /// Para onde voltar de cada chamada.
    pilha: Vec<u16>,
}

#[unsafe(no_mangle)]
pub extern "C" fn criar() -> Box<Chip8> {
    mostrar_panicos();
    Box::new(Chip8 {
        memoria: [0; 4096],
        pc: COMECO,
        v: [0; 16],
        i: 0,
        pilha: Vec::new(),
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
            (0x0, _, 0xEE) => self.pc = self.pilha.pop().expect("voltou sem ter sido chamado"),
            (0x1, ..) => self.pc = nnn,
            (0x2, ..) => {
                self.pilha.push(self.pc);
                self.pc = nnn;
            }
            (0x3, ..) => self.pular_se(self.v[x] == nn),
            (0x4, ..) => self.pular_se(self.v[x] != nn),
            (0x5, 0x0, _) => self.pular_se(self.v[x] == self.v[y]),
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
            (0x9, 0x0, _) => self.pular_se(self.v[x] != self.v[y]),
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
