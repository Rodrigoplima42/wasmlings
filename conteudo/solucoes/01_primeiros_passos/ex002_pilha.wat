;; Exercício 2: A pilha
;;
;; O WebAssembly faz contas com uma pilha, como uma pilha de pratos: o que
;; chega vai para cima, e o que sai também sai de cima.
;;
;; O local.get põe um valor na pilha. O i32.add tira dois, soma e põe o
;; resultado no lugar deles.
;;
;; Esta função deveria somar $a e $b, mas só um dos dois foi para a pilha.
;; Ponha o que falta.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.soma(2, 3));
;;   console.log(modulo.soma(40, -8));
;;
;; Saída esperada:
;;   5
;;   32

(module
  (func (export "soma") (param $a i32) (param $b i32) (result i32)
    local.get $a
    local.get $b
    i32.add
  )
)
