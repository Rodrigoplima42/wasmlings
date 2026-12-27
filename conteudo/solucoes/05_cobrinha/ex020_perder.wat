;; Exercício 20: Cobrinha, o fim
;;
;; Agora andar devolve 1 se a cobra continua viva e 0 se ela bateu. Faltam
;; as duas batidas:
;;
;; 1. Na parede: $x não pode passar da largura, nem $y da altura. O i32.ge_u
;;    compara sem sinal, e assim -1 vira um número enorme. Uma comparação só
;;    já pega os dois lados.
;; 2. No corpo: a casa $nova não pode ter cobra.
;;
;; Para sair da função no meio, ponha o 0 na pilha e use return.
;;
;; Quando passar, aperte j para jogar no navegador.
;;
;; O que o JavaScript entrega ao módulo:
;;   { js: { largura: 10, altura: 5, sortear: sorteio(0, 26, 27, 0) } }
;;
;; O JavaScript que usa este módulo:
;;   const andar = (vezes) => {
;;     for (let i = 0; i < vezes; i++) console.log(modulo.andar());
;;   };
;;   modulo.comecar();
;;   andar(5);
;;   console.log("agora no corpo");
;;   modulo.comecar();
;;   andar(2);
;;   modulo.virar(0, 1);
;;   andar(1);
;;   modulo.virar(-1, 0);
;;   andar(1);
;;   modulo.virar(0, -1);
;;   andar(1);
;;
;; Saída esperada:
;;   1
;;   1
;;   1
;;   1
;;   0
;;   agora no corpo
;;   1
;;   1
;;   1
;;   1
;;   0

(module
  (import "js" "largura" (global $largura i32))
  (import "js" "altura" (global $altura i32))
  (import "js" "sortear" (func $sortear (param i32) (result i32)))

  ;; O tabuleiro: um byte para cada casa, uma linha depois da outra.
  (memory (export "memoria") 1)

  ;; Onde está a cabeça, para que lado ela vai e quantas casas a cobra ocupa.
  (global $x (export "x") (mut i32) (i32.const 0))
  (global $y (export "y") (mut i32) (i32.const 0))
  (global $dx (mut i32) (i32.const 0))
  (global $dy (mut i32) (i32.const 0))
  (global $tamanho (export "tamanho") (mut i32) (i32.const 0))

  ;; O endereço da casa em que está a comida.
  (global $comida (export "comida") (mut i32) (i32.const 0))

  ;; O endereço da casa que fica na coluna $x da linha $y.
  (func $casa (export "casa") (param $x i32) (param $y i32) (result i32)
    local.get $y
    global.get $largura
    i32.mul
    local.get $x
    i32.add
  )

  (func $marcar (export "marcar") (param $x i32) (param $y i32) (param $valor i32)
    local.get $x
    local.get $y
    call $casa
    local.get $valor
    i32.store8
  )

  ;; Começa com três casas no meio do tabuleiro, indo para a direita.
  (func (export "comecar")
    (local $meio i32)

    ;; apaga o tabuleiro: escreve zero em todas as casas, a partir do endereço 0
    i32.const 0
    i32.const 0
    global.get $largura
    global.get $altura
    i32.mul
    memory.fill

    i32.const 3
    global.set $tamanho
    i32.const 1
    global.set $dx
    i32.const 0
    global.set $dy
    global.get $altura
    i32.const 2
    i32.div_u
    global.set $y
    global.get $largura
    i32.const 2
    i32.div_u
    global.set $x

    global.get $x
    global.get $y
    call $casa
    local.set $meio
    (i32.store8 (local.get $meio) (i32.const 3))
    (i32.store8 (i32.sub (local.get $meio) (i32.const 1)) (i32.const 2))
    (i32.store8 (i32.sub (local.get $meio) (i32.const 2)) (i32.const 1))
    call $nova_comida
  )

  ;; Muda a direção, a não ser que seja para trás.
  (func (export "virar") (param $dx i32) (param $dy i32)
    ;; na direção contrária, as duas somas dão zero
    local.get $dx
    global.get $dx
    i32.add
    local.get $dy
    global.get $dy
    i32.add
    i32.or
    if
      local.get $dx
      global.set $dx
      local.get $dy
      global.set $dy
    end
  )

  ;; Tira 1 de cada casa ocupada. A que chega a zero deixa de ser cobra.
  (func $envelhecer
    (local $p i32)
    loop $volta
      local.get $p
      i32.load8_u
      if
        local.get $p
        local.get $p
        i32.load8_u
        i32.const 1
        i32.sub
        i32.store8
      end

      ;; próxima casa
      local.get $p
      i32.const 1
      i32.add
      local.tee $p
      global.get $largura
      global.get $altura
      i32.mul
      i32.lt_u
      br_if $volta
    end
  )

  ;; Sorteia casas até achar uma vazia, e põe a comida nela.
  (func $nova_comida
    ;; a cobra ocupa tudo? então não há onde pôr
    global.get $tamanho
    global.get $largura
    global.get $altura
    i32.mul
    i32.ge_u
    if
      return
    end

    loop $volta
      global.get $largura
      global.get $altura
      i32.mul
      call $sortear
      global.set $comida

      global.get $comida
      i32.load8_u
      br_if $volta
    end
  )

  ;; Um passo do jogo. Devolve 1 se a cobra continua viva e 0 se bateu.
  (func (export "andar") (result i32)
    (local $nova i32)

    global.get $x
    global.get $dx
    i32.add
    global.set $x
    global.get $y
    global.get $dy
    i32.add
    global.set $y

    ;; saiu do tabuleiro? sem sinal, -1 vira um número enorme e também conta
    global.get $x
    global.get $largura
    i32.ge_u
    global.get $y
    global.get $altura
    i32.ge_u
    i32.or
    if
      i32.const 0
      return
    end

    global.get $x
    global.get $y
    call $casa
    local.set $nova

    ;; comeu? então cresce, e o rabo não anda desta vez
    local.get $nova
    global.get $comida
    i32.eq
    if
      global.get $tamanho
      i32.const 1
      i32.add
      global.set $tamanho
    else
      call $envelhecer
    end

    ;; bateu no próprio corpo?
    local.get $nova
    i32.load8_u
    if
      i32.const 0
      return
    end

    ;; a cabeça é a casa que vai durar mais
    global.get $x
    global.get $y
    global.get $tamanho
    call $marcar

    ;; a comida acabou? sorteia outra, com a cabeça já no lugar dela
    local.get $nova
    global.get $comida
    i32.eq
    if
      call $nova_comida
    end

    i32.const 1
  )
)
