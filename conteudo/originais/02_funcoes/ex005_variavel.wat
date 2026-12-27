;; Exercício 5: Guardar para depois
;;
;; Um valor que sai da pilha some. Para usá-lo duas vezes, guarde-o em uma
;; variável: o local.set tira o valor de cima da pilha e guarda, e o
;; local.get põe uma cópia dele de volta, quantas vezes você quiser.
;;
;; Esta função soma $a e $b e multiplica o resultado por ele mesmo. A soma
;; já é feita, mas nunca é guardada na variável $soma.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.quadrado_da_soma(2, 3));
;;   console.log(modulo.quadrado_da_soma(10, -4));
;;
;; Saída esperada:
;;   25
;;   36

(module
  (func (export "quadrado_da_soma") (param $a i32) (param $b i32) (result i32)
    (local $soma i32)
    local.get $a
    local.get $b
    i32.add
    ;; TODO: guarde o que está na pilha
    local.get $soma
    local.get $soma
    i32.mul
  )
)
