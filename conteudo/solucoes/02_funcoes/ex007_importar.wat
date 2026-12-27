;; Exercício 7: Pedir ao JavaScript
;;
;; Sozinho, um módulo não mostra nada na tela, não lê a hora e não abre
;; arquivo. Ele só pode chamar o que o JavaScript entregar, e pede com:
;;
;;   (import "js" "nome" (func $nome (param i32)))
;;
;; O "js" é o grupo e o "nome" é o que se quer dele. O $nome é como a função
;; vai se chamar aqui dentro.
;;
;; Este módulo usa $mostrar, mas esqueceu de pedir por ela. Ponha o import
;; no lugar do TODO.
;;
;; O que o JavaScript entrega ao módulo:
;;   { js: { mostrar: (numero) => console.log("chegou", numero) } }
;;
;; O JavaScript que usa este módulo:
;;   modulo.contar();
;;
;; Saída esperada:
;;   chegou 3
;;   chegou 2
;;   chegou 1

(module
  (import "js" "mostrar" (func $mostrar (param i32)))

  (func (export "contar")
    i32.const 3
    call $mostrar
    i32.const 2
    call $mostrar
    i32.const 1
    call $mostrar
  )
)
