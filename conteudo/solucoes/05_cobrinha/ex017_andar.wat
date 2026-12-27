;; Exercício 17: Cobrinha, andar
;;
;; A cabeça está na coluna $x da linha $y. A direção fica em $dx e $dy: para
;; a direita é 1 e 0, para a esquerda é -1 e 0, para baixo é 0 e 1, para
;; cima é 0 e -1. Andar é só somar a direção à posição.
;;
;; As funções comecar e virar já estão prontas. Em andar, faltam as duas
;; somas. O fim dela, que marca a nova casa da cabeça, também está pronto.
;;
;; No desenho, O é a cabeça. Por enquanto a cobra deixa um rastro: o rabo é
;; assunto do próximo exercício.
;;
;; O que o JavaScript entrega ao módulo:
;;   { js: { largura: 10, altura: 5 } }
;;
;; O JavaScript que usa este módulo:
;;   modulo.comecar();
;;   mostrar();
;;   modulo.andar();
;;   modulo.andar();
;;   modulo.virar(0, 1);
;;   modulo.andar();
;;   mostrar();
;;
;; Saída esperada:
;;   ..........
;;   ..........
;;   ...ooO....
;;   ..........
;;   ..........
;;
;;   ..........
;;   ..........
;;   ...ooooo..
;;   .......O..
;;   ..........

(module
  (import "js" "largura" (global $largura i32))
  (import "js" "altura" (global $altura i32))

  ;; O tabuleiro: um byte para cada casa, uma linha depois da outra.
  (memory (export "memoria") 1)

  ;; Onde está a cabeça, para que lado ela vai e quantas casas a cobra ocupa.
  (global $x (export "x") (mut i32) (i32.const 0))
  (global $y (export "y") (mut i32) (i32.const 0))
  (global $dx (mut i32) (i32.const 0))
  (global $dy (mut i32) (i32.const 0))
  (global $tamanho (export "tamanho") (mut i32) (i32.const 0))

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

  ;; Um passo do jogo.
  (func (export "andar")
    global.get $x
    global.get $dx
    i32.add
    global.set $x
    global.get $y
    global.get $dy
    i32.add
    global.set $y

    ;; a cabeça é a casa que vai durar mais
    global.get $x
    global.get $y
    global.get $tamanho
    call $marcar
  )
)
