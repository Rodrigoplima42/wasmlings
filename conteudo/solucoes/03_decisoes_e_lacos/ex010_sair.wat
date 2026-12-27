;; Exercício 10: Sair do laço
;;
;; Pular para um loop volta ao começo dele. Pular para um block faz o
;; contrário: sai dele, para depois do end. Com um loop dentro de um block,
;; dá para fazer as duas coisas.
;;
;; Pegue um número. Se for par, divida por 2; se for ímpar, multiplique por
;; 3 e some 1. Repita, e um dia ele chega a 1. Esta função conta quantos
;; passos leva.
;;
;; O br_if $fim precisa de uma condição: sair quando $n for igual a 1.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.passos(1));
;;   console.log(modulo.passos(6));
;;   console.log(modulo.passos(27));
;;
;; Saída esperada:
;;   0
;;   8
;;   111

(module
  (func (export "passos") (param $n i32) (result i32)
    (local $total i32)
    block $fim
      loop $volta
        local.get $n
        i32.const 1
        i32.eq
        br_if $fim

        ;; o resto da divisão por 2 é 1 nos ímpares e 0 nos pares
        local.get $n
        i32.const 2
        i32.rem_u
        if
          local.get $n
          i32.const 3
          i32.mul
          i32.const 1
          i32.add
          local.set $n
        else
          local.get $n
          i32.const 2
          i32.div_u
          local.set $n
        end

        local.get $total
        i32.const 1
        i32.add
        local.set $total
        br $volta
      end
    end
    local.get $total
  )
)
