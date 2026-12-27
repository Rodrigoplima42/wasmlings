;; Exercício 15: Mudar um texto
;;
;; O a é 97 e o A é 65. O b é 98 e o B é 66. A diferença é sempre 32, então
;; tirar 32 de uma letra minúscula a torna maiúscula.
;;
;; Esta função percorre o texto que o JavaScript pôs na memória. O if já
;; separa as letras de a a z. Dentro dele, leia o byte de $endereco, tire 32
;; e escreva de volta no mesmo lugar com i32.store8.
;;
;; O JavaScript que usa este módulo:
;;   const texto = new TextEncoder().encode("Ola, wasm 2!");
;;   const memoria = new Uint8Array(modulo.memoria.buffer);
;;   memoria.set(texto);
;;   modulo.gritar(0, texto.length);
;;   console.log(new TextDecoder().decode(memoria.slice(0, texto.length)));
;;
;; Saída esperada:
;;   OLA, WASM 2!

(module
  (memory (export "memoria") 1)

  (func $minuscula (param $letra i32) (result i32)
    ;; de 97 a 122
    local.get $letra
    i32.const 97
    i32.ge_u
    local.get $letra
    i32.const 122
    i32.le_u
    i32.and
  )

  (func (export "gritar") (param $endereco i32) (param $quantos i32)
    (local $fim i32)
    local.get $endereco
    local.get $quantos
    i32.add
    local.set $fim

    block $acabou
      loop $volta
        local.get $endereco
        local.get $fim
        i32.ge_u
        br_if $acabou

        local.get $endereco
        i32.load8_u
        call $minuscula
        if
          local.get $endereco
          local.get $endereco
          i32.load8_u
          i32.const 32
          i32.sub
          i32.store8
        end

        local.get $endereco
        i32.const 1
        i32.add
        local.set $endereco
        br $volta
      end
    end
  )
)
