;; Exercício 14: Lembrar entre as chamadas
;;
;; Uma variável criada com local some quando a função acaba. Uma global é do
;; módulo inteiro e continua lá na próxima chamada. Ela é lida com
;; global.get e mudada com global.set.
;;
;; Cada chamada deveria entregar a próxima senha da fila, mas a conta nunca
;; é guardada de volta em $senha. Guarde-a.
;;
;; Depois disso vai aparecer outro erro: uma global só pode mudar se o tipo
;; dela for (mut i32), e não i32.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.proxima());
;;   console.log(modulo.proxima());
;;   console.log(modulo.proxima());
;;
;; Saída esperada:
;;   101
;;   102
;;   103

(module
  (global $senha (mut i32) (i32.const 100))

  (func (export "proxima") (result i32)
    global.get $senha
    i32.const 1
    i32.add
    global.set $senha
    global.get $senha
  )
)
