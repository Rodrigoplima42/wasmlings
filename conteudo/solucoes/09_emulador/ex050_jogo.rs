// Exercício 50: Emulador, ligar tudo
//
// A máquina está completa. Falta só o ritmo: o navegador vai chamar a
// função quadro 60 vezes por segundo, antes de cada desenho.
//
// Em cada quadro, a máquina dá PASSOS_POR_QUADRO passos, com a função
// passo, e depois um tique, com chip.tique().
//
// Quando passar, aperte j. Há um jogo de quebrar tijolos esperando, e quem
// vai rodá-lo é o processador que você construiu.
//
// O programa do teste conta quantas vezes o laço dele roda.
//
// O JavaScript que usa este módulo:
//   const chip = ligar(0x600a, 0xf015, 0xf107, 0x7201, 0x1204);
//   modulo.quadro(chip);
//   console.log("voltas", modulo.v(chip, 2), "relógio", modulo.v(chip, 1));
//   modulo.quadro(chip);
//   modulo.quadro(chip);
//   console.log("voltas", modulo.v(chip, 2), "relógio", modulo.v(chip, 1));
//
// Saída esperada:
//   voltas 3 relógio 10
//   voltas 11 relógio 8

/// Onde os programas começam na memória. Antes disso ficava o próprio CHIP-8.
const COMECO: u16 = 0x200;
const LARGURA: usize = 64;
const ALTURA: usize = 32;

/// O desenho dos algarismos de 0 a F, com 5 bytes cada um. Fica no começo da memória.
const FONTE: [u8; 80] = [
    0xF0, 0x90, 0x90, 0x90, 0xF0, 0x20, 0x60, 0x20, 0x20, 0x70, // 0 1
    0xF0, 0x10, 0xF0, 0x80, 0xF0, 0xF0, 0x10, 0xF0, 0x10, 0xF0, // 2 3
    0x90, 0x90, 0xF0, 0x10, 0x10, 0xF0, 0x80, 0xF0, 0x10, 0xF0, // 4 5
    0xF0, 0x80, 0xF0, 0x90, 0xF0, 0xF0, 0x10, 0x20, 0x40, 0x40, // 6 7
    0xF0, 0x90, 0xF0, 0x90, 0xF0, 0xF0, 0x90, 0xF0, 0x10, 0xF0, // 8 9
    0xF0, 0x90, 0xF0, 0x90, 0x90, 0xE0, 0x90, 0xE0, 0x90, 0xE0, // A B
    0xF0, 0x80, 0x80, 0x80, 0xF0, 0xE0, 0x90, 0x90, 0x90, 0xE0, // C D
    0xF0, 0x80, 0xF0, 0x80, 0xF0, 0xF0, 0x80, 0xF0, 0x80, 0x80, // E F
];

/// Quantas instruções a máquina faz a cada quadro. São 60 quadros por segundo.
const PASSOS_POR_QUADRO: usize = 12;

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
    /// Um byte para cada ponto: 1 é aceso, 0 é apagado.
    tela: [u8; LARGURA * ALTURA],
    /// Quais das 16 teclas estão apertadas.
    teclas: [bool; 16],
    /// Os dois diminuem 1 a cada tique, até zero.
    relogio: u8,
    som: u8,
    /// O último número sorteado, de onde sai o próximo.
    sorte: u32,
}

#[unsafe(no_mangle)]
pub extern "C" fn criar() -> Box<Chip8> {
    mostrar_panicos();
    let mut memoria = [0; 4096];
    memoria[..FONTE.len()].copy_from_slice(&FONTE);
    Box::new(Chip8 {
        memoria,
        pc: COMECO,
        v: [0; 16],
        i: 0,
        pilha: Vec::new(),
        tela: [0; LARGURA * ALTURA],
        teclas: [false; 16],
        relogio: 0,
        som: 0,
        sorte: 1,
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn soltar(_chip: Box<Chip8>) {}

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
            (0x0, _, 0xE0) => self.tela.fill(0),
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
            (0xC, ..) => self.v[x] = self.sortear() & nn,
            (0xD, ..) => self.desenhar(x, y, usize::from(n)),
            (0xE, _, 0x9E) => self.pular_se(self.teclas[usize::from(self.v[x])]),
            (0xE, _, 0xA1) => self.pular_se(!self.teclas[usize::from(self.v[x])]),
            (0xF, _, 0x07) => self.v[x] = self.relogio,
            (0xF, _, 0x0A) => match self.teclas.iter().position(|&apertada| apertada) {
                Some(tecla) => self.v[x] = tecla as u8,
                None => self.pc -= 2, // nenhuma ainda: faz esta mesma instrução de novo
            },
            (0xF, _, 0x15) => self.relogio = self.v[x],
            (0xF, _, 0x18) => self.som = self.v[x],
            (0xF, _, 0x1E) => self.i += u16::from(self.v[x]),
            (0xF, _, 0x29) => self.i = u16::from(self.v[x]) * 5,
            (0xF, _, 0x33) => {
                let i = usize::from(self.i);
                self.memoria[i] = self.v[x] / 100;
                self.memoria[i + 1] = self.v[x] / 10 % 10;
                self.memoria[i + 2] = self.v[x] % 10;
            }
            (0xF, _, 0x55) => {
                // guarda de V0 a VX na memória, a partir de I
                let i = usize::from(self.i);
                self.memoria[i..=i + x].copy_from_slice(&self.v[..=x]);
            }
            (0xF, _, 0x65) => {
                // o contrário: lê da memória para V0 a VX
                let i = usize::from(self.i);
                self.v[..=x].copy_from_slice(&self.memoria[i..=i + x]);
            }
            _ => panic!("não conheço a instrução {instrucao:04X}"),
        }
    }

    /// Se for verdade, passa por cima da próxima instrução.
    fn pular_se(&mut self, verdade: bool) {
        if verdade {
            self.pc += 2;
        }
    }

    /// Desenha a figura que está em I, com 8 pontos de largura, na coluna VX e na linha VY.
    fn desenhar(&mut self, x: usize, y: usize, altura: usize) {
        let coluna = usize::from(self.v[x]) % LARGURA;
        let linha = usize::from(self.v[y]) % ALTURA;
        self.v[0xF] = 0;
        for dy in 0..altura {
            let byte = self.memoria[usize::from(self.i) + dy];
            for dx in 0..8 {
                let aceso = byte >> (7 - dx) & 1 == 1;
                let cabe = coluna + dx < LARGURA && linha + dy < ALTURA;
                if aceso && cabe {
                    let ponto = (linha + dy) * LARGURA + coluna + dx;
                    if self.tela[ponto] == 1 {
                        self.v[0xF] = 1;
                    }
                    self.tela[ponto] ^= 1;
                }
            }
        }
    }

    /// Embaralha os bits do último número para chegar ao próximo.
    fn sortear(&mut self) -> u8 {
        self.sorte ^= self.sorte << 13;
        self.sorte ^= self.sorte >> 17;
        self.sorte ^= self.sorte << 5;
        (self.sorte >> 16) as u8
    }

    /// Acontece 60 vezes por segundo.
    fn tique(&mut self) {
        self.relogio = self.relogio.saturating_sub(1);
        self.som = self.som.saturating_sub(1);
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn passo(chip: &mut Chip8) {
    let instrucao = chip.buscar();
    chip.executar(instrucao);
}

/// O que acontece a cada 1/60 de segundo.
#[unsafe(no_mangle)]
pub extern "C" fn quadro(chip: &mut Chip8) {
    for _ in 0..PASSOS_POR_QUADRO {
        passo(chip);
    }
    chip.tique();
}

#[unsafe(no_mangle)]
pub extern "C" fn tela(chip: &Chip8) -> *const u8 {
    chip.tela.as_ptr()
}

#[unsafe(no_mangle)]
pub extern "C" fn tecla(chip: &mut Chip8, numero: usize, apertada: bool) {
    chip.teclas[numero] = apertada;
}

#[unsafe(no_mangle)]
pub extern "C" fn tocando(chip: &Chip8) -> bool {
    chip.som > 0
}

/// Sem isto, os números sorteados seriam sempre os mesmos.
#[unsafe(no_mangle)]
pub extern "C" fn semear(chip: &mut Chip8, semente: u32) {
    chip.sorte = semente.max(1);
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
