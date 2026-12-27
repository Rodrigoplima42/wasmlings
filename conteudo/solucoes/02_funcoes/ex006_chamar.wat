;; Exercício 6: Uma função chama outra
;;
;; O call chama uma função do mesmo módulo. Os parâmetros saem da pilha, e o
;; resultado volta para ela.
;;
;; Em um triângulo com um canto reto, o lado maior é a raiz quadrada de
;; $a x $a + $b x $b. A função $quadrado já está pronta. Use-a duas vezes,
;; some e tire a raiz com f64.sqrt, que troca o valor de cima da pilha pela
;; raiz dele.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.lado_maior(3, 4));
;;   console.log(modulo.lado_maior(5, 12));
;;
;; Saída esperada:
;;   5
;;   13

(module
  (func $quadrado (param $n f64) (result f64)
    local.get $n
    local.get $n
    f64.mul
  )

  (func (export "lado_maior") (param $a f64) (param $b f64) (result f64)
    local.get $a
    call $quadrado
    local.get $b
    call $quadrado
    f64.add
    f64.sqrt
  )
)
