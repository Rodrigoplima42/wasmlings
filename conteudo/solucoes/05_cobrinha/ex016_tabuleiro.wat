;; Exercício 16: Cobrinha, o tabuleiro
;;
;; O tabuleiro tem linhas e colunas, mas a memória é uma fila só. A solução
;; é pôr uma linha depois da outra. Com 10 colunas, a linha 0 vai do
;; endereço 0 ao 9, a linha 1 vai do 10 ao 19, e assim por diante.
;;
;; A função $casa recebe a coluna $x e a linha $y, e devolve o endereço. A
;; conta é $y vezes a largura, mais $x.
;;
;; A largura e a altura vêm do JavaScript como globais. A função mostrar
;; desenha o tabuleiro: o é uma casa ocupada e . é uma vazia.
;;
;; O que o JavaScript entrega ao módulo:
;;   { js: { largura: 10, altura: 5 } }
;;
;; O JavaScript que usa este módulo:
;;   console.log(modulo.casa(3, 0), modulo.casa(0, 1), modulo.casa(3, 2));
;;   modulo.marcar(0, 0, 1);
;;   modulo.marcar(9, 0, 1);
;;   modulo.marcar(3, 2, 1);
;;   modulo.marcar(4, 2, 1);
;;   mostrar();
;;
;; Saída esperada:
;;   3 10 23
;;   o........o
;;   ..........
;;   ...oo.....
;;   ..........
;;   ..........

(module
  (import "js" "largura" (global $largura i32))
  (import "js" "altura" (global $altura i32))

  ;; O tabuleiro: um byte para cada casa, uma linha depois da outra.
  (memory (export "memoria") 1)

  ;; O endereço da casa que fica na coluna $x da linha $y.
  (func $casa (export "casa") (param $x i32) (param $y i32) (result i32)
    local.get $y
    global.get $largura
    i32.mul
    local.get $x
    i32.add
  )

  (func $marcar (export "marcar") (param $x i32) (param $y i32) (param $valor i32)
    local.get $x
    local.get $y
    call $casa
    local.get $valor
    i32.store8
  )

)
