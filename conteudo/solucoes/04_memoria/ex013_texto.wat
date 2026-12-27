;; Exercício 13: Um texto são bytes
;;
;; Um texto é uma fila de bytes, e cada letra comum ocupa um só. O data
;; escreve um texto na memória assim que o módulo é carregado, a partir do
;; endereço dado.
;;
;; Esta função conta quantas vezes uma letra aparece em "banana e batata".
;; Ela não encontra nenhuma, porque o i32.load lê 4 bytes de uma
;; vez, e não uma letra. A instrução que lê um byte só é a i32.load8_u.
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.contar("a".charCodeAt(0)));
;;   console.log(modulo.contar("b".charCodeAt(0)));
;;   console.log(modulo.contar("z".charCodeAt(0)));
;;
;; Saída esperada:
;;   6
;;   2
;;   0

(module
  (memory 1)
  (data (i32.const 0) "banana e batata")

  (func (export "contar") (param $letra i32) (result i32)
    (local $endereco i32)
    (local $total i32)
    loop $volta
      ;; a letra deste endereço é a procurada?
      local.get $endereco
      i32.load8_u
      local.get $letra
      i32.eq
      if
        local.get $total
        i32.const 1
        i32.add
        local.set $total
      end

      local.get $endereco
      i32.const 1
      i32.add
      local.tee $endereco
      i32.const 15
      i32.lt_s
      br_if $volta
    end
    local.get $total
  )
)
