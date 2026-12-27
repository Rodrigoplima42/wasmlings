;; Exercício 8: Decidir
;;
;; O if tira um valor da pilha. Se for diferente de zero, roda a primeira
;; parte; se for zero, roda a do else. O end fecha os dois:
;;
;;   if (result i32)
;;     ;; o que deixar um i32 aqui
;;   else
;;     ;; ou aqui
;;   end
;;
;; Para comparar, i32.gt_s responde 1 se o que foi posto antes é maior do
;; que o que foi posto depois, e 0 se não é.
;;
;; Esta função deveria devolver o maior dos dois, mas devolve sempre $a.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.maior(8, 3));
;;   console.log(modulo.maior(2, 9));
;;   console.log(modulo.maior(-5, -7));
;;
;; Saída esperada:
;;   8
;;   9
;;   -5

(module
  (func (export "maior") (param $a i32) (param $b i32) (result i32)
    local.get $a
    local.get $b
    i32.gt_s
    if (result i32)
      local.get $a
    else
      local.get $b
    end
  )
)
