;; Exercício 3: O troco
;;
;; Agora a função inteira é sua. Alguém compra algumas unidades de um
;; produto e paga com uma nota. O troco é:
;;
;;   $pago - $preco * $quantidade
;;
;; Além do i32.add, existem o i32.mul, que multiplica, e o i32.sub, que
;; diminui. No i32.sub a ordem importa: é o que foi posto antes menos o que
;; foi posto depois.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.troco(50, 12, 3));
;;   console.log(modulo.troco(20, 7, 2));
;;   console.log(modulo.troco(10, 5, 2));
;;
;; Saída esperada:
;;   14
;;   6
;;   0

(module
  (func (export "troco")
    (param $pago i32) (param $preco i32) (param $quantidade i32)
    (result i32)
    local.get $pago
    local.get $preco
    local.get $quantidade
    i32.mul
    i32.sub
  )
)
