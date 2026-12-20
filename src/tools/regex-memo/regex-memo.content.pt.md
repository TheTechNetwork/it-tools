### Caracteres normais

Expressão | Descrição
:--|:--
`.` ou `[^\n\r]` | qualquer caractere *exceto* quebra de linha ou retorno de carro
`[A-Za-z]` | letra
`[a-z]` | letra minúscula
`[A-Z]` | letra maiúscula
`\d` ou `[0-9]` | dígito
`\D` ou `[^0-9]` | não dígito
`_` | sublinhado
`\w` ou `[A-Za-z0-9_]` | letra, dígito ou sublinhado
`\W` ou `[^A-Za-z0-9_]` | inverso de `\w`
`\S` | inverso de `\s`

### Caracteres de espaço em branco

Expressão | Descrição
:--|:--
` ` | espaço
`\t` | tabulação
`\n` | quebra de linha
`\r` | retorno de carro
`\s` | espaço, tabulação, quebra de linha ou retorno de carro

### Conjunto de caracteres

Expressão | Descrição
:--|:--
`[xyz]` | `x`, `y` ou `z`
`[^xyz]` | nem `x`, nem `y`, nem `z`
`[1-3]` | `1`, `2` ou `3`
`[^1-3]` | nem `1`, nem `2`, nem `3`

- Pense em um conjunto de caracteres como uma operação `OR` sobre os caracteres individuais entre os colchetes.
- Use `^` logo após o `[` de abertura para “negar” o conjunto de caracteres.
- Dentro de um conjunto de caracteres, `.` significa um ponto literal.

### Caracteres que precisam de escape

#### Fora de um conjunto de caracteres

Expressão | Descrição
:--|:--
`\.` | ponto
`\^` | acento circunflexo
`\$` | cifrão
`\|` | barra vertical
`\\` | barra invertida
`\/` | barra
`\(` | parêntese de abertura
`\)` | parêntese de fechamento
`\[` | colchete de abertura
`\]` | colchete de fechamento
`\{` | chave de abertura
`\}` | chave de fechamento

#### Dentro de um conjunto de caracteres

Expressão | Descrição
:--|:--
`\\` | barra invertida
`\]` | colchete de fechamento

- Um `^` só precisa de escape se aparecer logo após o `[` de abertura do conjunto de caracteres.
- Um `-` só precisa de escape se aparecer entre duas letras ou dois dígitos.

### Quantificadores

Expressão | Descrição
:--|:--
`{2}` | exatamente 2
`{2,}` | pelo menos 2
`{2,7}` | pelo menos 2, mas não mais que 7
`*` | 0 ou mais
`+` | 1 ou mais
`?` | exatamente 0 ou 1

- O quantificador vem *depois* da expressão a ser quantificada.

### Limites

Expressão | Descrição
:--|:--
`^` | início da string
`$` | fim da string
`\b` | limite de palavra

- Como funciona o limite de palavra:
    - No início da string, se o primeiro caractere for `\w`.
    - Entre dois caracteres adjacentes da string, se o primeiro for `\w` e o segundo for `\W`.
    - No fim da string, se o último caractere for `\w`.

### Correspondência

Expressão | Descrição
:--|:--
`foo\|bar` | corresponde a `foo` ou a `bar`
`foo(?=bar)` | corresponde a `foo` se vier antes de `bar`
`foo(?!bar)` | corresponde a `foo` se *não* vier antes de `bar`
`(?<=bar)foo` | corresponde a `foo` se vier depois de `bar`
`(?<!bar)foo` | corresponde a `foo` se *não* vier depois de `bar`

### Agrupamento e captura

Expressão | Descrição
:--|:--
`(foo)` | grupo de captura; corresponde a `foo` e o captura
`(?:foo)` | grupo sem captura; corresponde a `foo` *sem* capturá-lo
`(foo)bar\1` | `\1` é uma referência retroativa ao 1º grupo de captura; corresponde a `foobarfoo`

- Grupos de captura só são relevantes nos seguintes métodos:
    - `string.match(regexp)`
    - `string.matchAll(regexp)`
    - `string.replace(regexp, callback)`
- `\N` é uma referência retroativa ao `Nth` grupo de captura. Os grupos de captura são numerados a partir de 1.

## Referências e ferramentas

- [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions)
- [RegExplained](https://leaverou.github.io/regexplained/)
