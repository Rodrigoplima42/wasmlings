;; Exercício 1: O primeiro módulo
;;
;; Bem-vindo! Este arquivo é um programa WebAssembly escrito em texto. A
;; cada vez que você salva, ele vira um .wasm de verdade, e o JavaScript
;; aqui embaixo usa o que tem dentro.
;;
;; O módulo já funciona: ele entrega ao JavaScript uma função chamada
;; "resposta", que devolve um número. Só que o número está errado. Troque
;; por 42, salve o arquivo e veja o resultado na hora.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.resposta());
;;
;; Saída esperada:
;;   42

(module
  (func (export "resposta") (result i32)
    i32.const 41
  )
)
