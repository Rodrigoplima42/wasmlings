;; Exercício 9: Repetir
;;
;; O loop marca um lugar para onde voltar. Sozinho, ele não repete nada:
;; quem volta é o br_if, que tira um valor da pilha e só pula de volta se
;; ele for diferente de zero.
;;
;; Esta função soma $n + ... + 2 + 1. A cada volta, ela soma $n e diminui 1
;; dele. Falta voltar para $volta enquanto $n não for zero.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.soma_ate(4));
;;   console.log(modulo.soma_ate(100));
;;
;; Saída esperada:
;;   10
;;   5050

(module
  (func (export "soma_ate") (param $n i32) (result i32)
    (local $soma i32)
    loop $volta
      ;; soma = soma + n
      local.get $soma
      local.get $n
      i32.add
      local.set $soma

      ;; n = n - 1
      local.get $n
      i32.const 1
      i32.sub
      local.set $n

      ;; TODO: volte para $volta se $n não for zero
    end
    local.get $soma
  )
)
