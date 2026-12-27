;; Exercício 12: Somar uma lista
;;
;; Não existe lista no WebAssembly. O que existe são números um depois do
;; outro na memória, o endereço do primeiro e quantos são.
;;
;; O JavaScript escreve os números na memória do módulo, que foi exportada,
;; e chama a soma. A função soma sempre o primeiro número. Falta fazer
;; $endereco andar até o próximo, que está 4 bytes adiante.
;;
;; O JavaScript que usa este módulo:
;;   const numeros = new Int32Array(modulo.memoria.buffer);
;;   numeros.set([5, 10, 20, 40]);
;;   console.log(modulo.somar(0, 4));
;;   console.log(modulo.somar(0, 2));
;;   console.log(modulo.somar(0, 0));
;;
;; Saída esperada:
;;   75
;;   15
;;   0

(module
  (memory (export "memoria") 1)

  (func (export "somar") (param $endereco i32) (param $quantos i32) (result i32)
    (local $soma i32)
    block $fim
      loop $volta
        local.get $quantos
        i32.eqz
        br_if $fim

        ;; soma = soma + o número que está em $endereco
        local.get $soma
        local.get $endereco
        i32.load
        i32.add
        local.set $soma

        local.get $endereco
        i32.const 4
        i32.add
        local.set $endereco

        local.get $quantos
        i32.const 1
        i32.sub
        local.set $quantos
        br $volta
      end
    end
    local.get $soma
  )
)
