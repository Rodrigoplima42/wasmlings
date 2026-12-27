// O que cada erro do WebAssembly quer dizer, ao montar o texto ou ao rodar.

const quantos = (lista) => (lista ? lista.split(", ").length : 0);
const valores = (n) => (n === 1 ? "1 valor" : `${n} valores`);

/** A instrução precisava de uma coisa, e a pilha tinha outra. */
function pilhaErrada([, instrucao, precisa, havia]) {
  const [n, m] = [quantos(precisa), quantos(havia)];
  if (m < n) {
    return `O ${instrucao} tira ${valores(n)} da pilha, e ali só havia ${m === 0 ? "a pilha vazia" : m}. Confira o que foi
posto na pilha antes dele.`.replace("só havia a pilha vazia", "a pilha estava vazia");
  }
  return `O ${instrucao} precisa de ${precisa.replaceAll(", ", " e ")} na pilha, mas o que havia lá era
${havia.replaceAll(", ", " e ")}. Os tipos não se misturam: ou a instrução é de outro tipo, ou o valor é.`;
}

/**
 * O começo do erro e a explicação, que pode depender do que foi achado. Vale a primeira linha que
 * combinar, então as mais específicas vêm antes.
 */
export const WAT = [
  // A escrita: o texto não virou .wasm.
  [
    /^unexpected token "?EOF/,
    `O arquivo acabou antes da hora: um parêntese foi aberto e nunca foi fechado. Cada (module e
cada (func precisa do seu ) no fim.`,
  ],
  [/^unexpected token "?\)"?, expected EOF/, "Há um ) sobrando: o módulo já tinha sido fechado antes deste ponto."],
  [/^unexpected token "?\)"?, expected end/, "Um if, um loop ou um block foi aberto e ficou sem o end que o fecha."],
  [
    /expected a numeric literal/,
    "Aqui vai um número, logo depois da instrução e na mesma linha: i32.const 7",
  ],
  [
    /^invalid literal/,
    `Este número não serve para este tipo. O i32 só guarda números inteiros, de -2147483648 a
2147483647. Para números com vírgula existe o f64, escrito com ponto: f64.const 2.5`,
  ],
  [/^newline in string/, "Um texto foi aberto com aspas e a linha acabou sem fechá-las."],
  [
    /expected a quoted string/,
    'Aqui vai um texto entre aspas, como o nome em (export "soma").',
  ],
  [
    /^type mismatch in implicit return, expected \[(.+)\] but got \[\]/,
    `O result promete que a função devolve um valor, mas ela chegou ao fim com a pilha vazia. O
que sobra na pilha no fim da função é o que ela devolve.`,
  ],
  [
    /^type mismatch in implicit return, expected \[(.+)\] but got \[(.+)\]/,
    ([, prometido, havia]) => `A função promete devolver ${prometido.replaceAll(", ", " e ")}, mas o que ficou na pilha foi
${havia.replaceAll(", ", " e ")}.`,
  ],
  [
    /^type mismatch at end of function/,
    `A função chegou ao fim com valores a mais na pilha. No fim, só pode sobrar o que o result
promete, e nada se não houver result. Pode faltar uma instrução que use o que sobrou.`,
  ],
  [
    /^type mismatch (?:in|at end of) `if (true|false)` branch, expected \[(.*)\]/,
    ([, lado, precisa]) => `${lado === "true" ? "A primeira parte do if" : "A parte do else"} não deixa na pilha o que deveria. ${
      precisa
        ? `Com um result ao lado do if, os dois\nlados precisam deixar um valor: ${precisa}`
        : "Sem um result ao lado do if,\nnenhum dos dois lados pode deixar um valor."
    }`,
  ],
  [
    /^type mismatch in (if|br_if), expected \[i32\] but got \[\]/,
    ([, instrucao]) => `O ${instrucao} decide olhando um valor da pilha, e ela está vazia. Ponha antes a resposta de uma
comparação ou um número.`,
  ],
  [/^type mismatch in (\S+), expected \[(.*)\] but got \[(.*)\]/, pilhaErrada],
  [
    /^undefined local variable "(.+)"/,
    ([, nome]) => `Não existe parâmetro nem variável com o nome ${nome} nesta função. Confira se ele está
escrito igualzinho a como aparece no param.`,
  ],
  [
    /^undefined function variable "(.+)"/,
    ([, nome]) => `Não existe função com o nome ${nome} neste módulo. O call usa o nome com $, e não o que está
entre aspas no export.`,
  ],
  [/^undefined label variable "(.+)"/, ([, nome]) => `Não existe nenhum block ou loop chamado ${nome} em volta deste ponto.`],
  [/^undefined \w+ variable "(.+)"/, ([, nome]) => `Nada neste módulo se chama ${nome}. Confira se o nome está escrito igual.`],
  [
    /^can't global.set on immutable global/,
    `Esta global não pode mudar. Se a ideia é que mude, crie-a com o tipo (mut i32) no lugar de
i32.`,
  ],
  [/^imports must occur before/, "Todo import vem no começo do módulo, antes das funções, da memória e das globais."],
  [
    /^memory variable out of range/,
    "Esta instrução usa a memória, mas o módulo não tem nenhuma. Peça uma com (memory 1).",
  ],
  [/^duplicate export/, "Dois export usam o mesmo nome. Cada um precisa ser diferente."],
  [/^redefinition of/, "Este nome já foi usado. Escolha outro para um dos dois."],
  [
    /^unexpected char/,
    `Há um símbolo que o WAT não usa. Ele não tem vírgulas nem chaves, e um comentário precisa
de ;; no começo, e não de um ; só.`,
  ],
  [/^unexpected token "?\/\//, "No WAT, um comentário começa com ;; e não com as duas barras do JavaScript."],
  [
    /expected a numeric index or a name/,
    "Aqui vai o nome de um parâmetro ou de uma variável, que sempre começa com $, como em local.get $a",
  ],
  [
    /expected i32, i64, f32, f64/,
    `Aqui vai um tipo. São quatro para números: i32 e i64 para inteiros, f32 e f64 para números com
vírgula. Depois do nome de um parâmetro vem o tipo dele: (param $a i32)`,
  ],
  [
    /^unexpected token "?(\$[^",]*)/,
    ([, nome]) => `Um nome sozinho não faz nada. Para pôr o valor dele na pilha, escreva local.get ${nome}`,
  ],
  [/^unexpected token "?end/, "Há um end sobrando: todos os blocos já tinham sido fechados antes deste ponto."],
  [/^unexpected token "?else/, "Este else não tem um if antes dele, ou o if já foi fechado com end."],
  [
    /^unexpected token "?(param|result|export|local)\b/,
    `Esta parte está fora de lugar. A ordem é sempre a mesma: primeiro o export, depois os param,
depois o result e só então as instruções.`,
  ],
  [
    /expected a module field/,
    "Tudo fica dentro de (module ... ), e dentro dele vêm as funções, cada uma em (func ... ).",
  ],
  [
    /^unexpected token "?([^\s",]+)"?, expected (\)|end|an instr)/,
    ([, escrito]) => `O WAT não conhece a instrução ${escrito}. Quase toda instrução começa com o tipo, em letras
minúsculas: i32.add, i32.sub, f64.mul`,
  ],
  [/^unexpected token/, "Há algo neste ponto que o WAT não esperava. Costuma ser um parêntese fora de lugar."],

  // As quedas: o .wasm começou a rodar e parou no meio.
  [/^RuntimeError: (divide|remainder) by zero/, "O programa dividiu um número inteiro por zero, e o WebAssembly para na hora."],
  [
    /^RuntimeError: divide result unrepresentable/,
    "O resultado da divisão não cabe no tipo. Só acontece com o menor número de todos dividido por -1.",
  ],
  [
    /^RuntimeError: memory access out of bounds/,
    "O programa tentou usar um endereço além do fim da memória. Confira a conta que chega ao endereço.",
  ],
  [/^RuntimeError: unreachable/, "O programa chegou a um unreachable, que marca um lugar aonde nunca deveria chegar."],
  [/^RangeError: Maximum call stack/, "Uma função chamou a si mesma sem parar, até acabar o espaço."],
  [/^RuntimeError: /, "O WebAssembly encontrou algo que não pode fazer e parou o programa."],

  // A conversa com o JavaScript.
  [
    /^TypeError: modulo\.(\w+) is not a function/,
    ([, nome]) => `O JavaScript procurou no módulo uma função chamada ${nome} e não achou. O nome que ele vê é o
que está entre aspas no export: (export "${nome}")`,
  ],
  [
    /^TypeError: Cannot (convert|mix).*BigInt/,
    "Para o JavaScript, um i64 é um BigInt, escrito com n no fim: 5n. Aqui era para ser i32.",
  ],
  [
    /^(TypeError|LinkError): .*[Ii]mport/,
    "O módulo pede algo do JavaScript com import, mas o JavaScript não entregou nada com esse nome.",
  ],
  [/^CompileError: /, "O .wasm foi criado, mas o Node não o aceitou."],
  [/out of memory/, "A memória acabou. Costuma ser um laço sem fim que pede memória."],
];
