;; Exercício 4: Números com vírgula
;;
;; O i32 só guarda números inteiros. Para números com vírgula existe o f64,
;; e as instruções dele também começam com f64: f64.const, f64.add, f64.mul.
;; No WAT, a vírgula é escrita com ponto.
;;
;; Esta função passa de graus Celsius para Fahrenheit: multiplica por 1,8 e
;; soma 32. Os números já estão certos, mas duas instruções são do tipo
;; errado.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.fahrenheit(25));
;;   console.log(modulo.fahrenheit(-40));
;;   console.log(modulo.fahrenheit(37.5));
;;
;; Saída esperada:
;;   77
;;   -40
;;   99.5

(module
  (func (export "fahrenheit") (param $celsius f64) (result f64)
    local.get $celsius
    f64.const 1.8
    i32.mul
    f64.const 32
    i32.add
  )
)
