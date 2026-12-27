// Exercício 41: Emulador, entender
//
// Agora a máquina tem os registradores, V0 a VF, e o registrador I. A
// função executar já sabe fazer três instruções:
//
//   6XNN  guarda NN em VX
//   8XY0  copia VY para VX
//   ANNN  guarda NNN em I
//
// Só que ela não consegue separar as partes. O x e o n estão prontos: o >>
// empurra os bits para a direita, e o & 0xF fica só com o último algarismo.
// Faça o mesmo para y, nn e nnn. Com 0x6A2F, eles são 2, 2F e A2F.
//
// A função passos, do JavaScript, faz a máquina executar algumas
// instruções.
//
// O JavaScript que usa este módulo:
//   const chip = ligar(0x602a, 0x6307, 0x8130, 0xa2f0);
//   passos(chip, 4);
//   console.log(modulo.v(chip, 0), modulo.v(chip, 3), modulo.v(chip, 1));
//   console.log(hexa(modulo.i(chip)));
//
// Saída esperada:
//   42 7 7
//   02F0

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
        let y = 0; // TODO: o terceiro algarismo, 2
        let n = instrucao & 0xF;
        let nn = 0; // TODO: os dois últimos, 2F
        let nnn = 0; // TODO: os três últimos, A2F

        match (tipo, n, nn) {
            (0x6, ..) => self.v[x] = nn,
            (0x8, 0x0, _) => self.v[x] = self.v[y],
            (0xA, ..) => self.i = nnn,
            _ => panic!("não conheço a instrução {instrucao:04X}"),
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
