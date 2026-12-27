;; Exercício 11: Guardar e ler
;;
;; A memória é uma fila enorme de bytes, e cada um tem um endereço: 0, 1, 2
;; e assim por diante. O i32.store tira da pilha um endereço e um valor, e
;; guarda. O i32.load tira um endereço e devolve o que há nele.
;;
;; Um i32 ocupa 4 bytes. Então o primeiro fica no endereço 0, o segundo no
;; 4, o terceiro no 8. Aqui, todos estão sendo guardados um em cima do
;; outro. Conserte a conta de $endereco.
;;
;; O JavaScript que usa este módulo:
;;   modulo.guardar(0, 1000);
;;   modulo.guardar(1, 2000);
;;   modulo.guardar(2, 3000);
;;   console.log(modulo.ler(0), modulo.ler(1), modulo.ler(2));
;;
;; Saída esperada:
;;   1000 2000 3000

(module
  (memory 1)

  (func $endereco (param $posicao i32) (result i32)
    local.get $posicao
    i32.const 4
    i32.mul
  )

  (func (export "guardar") (param $posicao i32) (param $valor i32)
    local.get $posicao
    call $endereco
    local.get $valor
    i32.store
  )

  (func (export "ler") (param $posicao i32) (result i32)
    local.get $posicao
    call $endereco
    i32.load
  )
)
