### Caracteres normales

Expresión | Descripción
:--|:--
`.` o `[^\n\r]` | cualquier carácter *excepto* un salto de línea o un retorno de carro
`[A-Za-z]` | letra
`[a-z]` | letra minúscula
`[A-Z]` | letra mayúscula
`\d` o `[0-9]` | dígito
`\D` o `[^0-9]` | cualquier cosa que no sea un dígito
`_` | guion bajo
`\w` o `[A-Za-z0-9_]` | letra, dígito o guion bajo
`\W` o `[^A-Za-z0-9_]` | inverso de `\w`
`\S` | inverso de `\s`

### Caracteres de espacio en blanco

Expresión | Descripción
:--|:--
` ` | espacio
`\t` | tabulación
`\n` | salto de línea
`\r` | retorno de carro
`\s` | espacio, tabulación, salto de línea o retorno de carro

### Conjunto de caracteres

Expresión | Descripción
:--|:--
`[xyz]` | `x`, `y` o `z`
`[^xyz]` | ni `x`, ni `y`, ni `z`
`[1-3]` | `1`, `2` o `3`
`[^1-3]` | ni `1`, ni `2`, ni `3`

- Piensa en un conjunto de caracteres como una operación `OR` sobre los caracteres individuales que hay entre los corchetes.
- Usa `^` justo después del `[` de apertura para «negar» el conjunto de caracteres.
- Dentro de un conjunto de caracteres, `.` significa un punto literal.

### Caracteres que hay que escapar

#### Fuera de un conjunto de caracteres

Expresión | Descripción
:--|:--
`\.` | punto
`\^` | acento circunflejo
`\$` | signo de dólar
`\|` | barra vertical
`\\` | barra invertida
`\/` | barra diagonal
`\(` | paréntesis de apertura
`\)` | paréntesis de cierre
`\[` | corchete de apertura
`\]` | corchete de cierre
`\{` | llave de apertura
`\}` | llave de cierre

#### Dentro de un conjunto de caracteres

Expresión | Descripción
:--|:--
`\\` | barra invertida
`\]` | corchete de cierre

- Un `^` solo hay que escaparlo si aparece justo después del `[` de apertura del conjunto de caracteres.
- Un `-` solo hay que escaparlo si aparece entre dos letras o dos dígitos.

### Cuantificadores

Expresión | Descripción
:--|:--
`{2}` | exactamente 2
`{2,}` | al menos 2
`{2,7}` | al menos 2 pero no más de 7
`*` | 0 o más
`+` | 1 o más
`?` | exactamente 0 o 1

- El cuantificador va *después* de la expresión que cuantifica.

### Límites

Expresión | Descripción
:--|:--
`^` | inicio de la cadena
`$` | fin de la cadena
`\b` | límite de palabra

- Cómo funciona el límite de palabra:
    - Al inicio de la cadena, si el primer carácter es `\w`.
    - Entre dos caracteres adyacentes de la cadena, si el primero es `\w` y el segundo es `\W`.
    - Al final de la cadena, si el último carácter es `\w`.

### Coincidencias

Expresión | Descripción
:--|:--
`foo\|bar` | coincide con `foo` o con `bar`
`foo(?=bar)` | coincide con `foo` si va antes de `bar`
`foo(?!bar)` | coincide con `foo` si *no* va antes de `bar`
`(?<=bar)foo` | coincide con `foo` si va después de `bar`
`(?<!bar)foo` | coincide con `foo` si *no* va después de `bar`

### Agrupación y captura

Expresión | Descripción
:--|:--
`(foo)` | grupo de captura; coincide con `foo` y lo captura
`(?:foo)` | grupo sin captura; coincide con `foo` *sin* capturarlo
`(foo)bar\1` | `\1` es una referencia inversa al 1.er grupo de captura; coincide con `foobarfoo`

- Los grupos de captura solo son relevantes en los siguientes métodos:
    - `string.match(regexp)`
    - `string.matchAll(regexp)`
    - `string.replace(regexp, callback)`
- `\N` es una referencia inversa al `Nth` grupo de captura. Los grupos de captura se numeran empezando por 1.

## Referencias y herramientas

- [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions)
- [RegExplained](https://leaverou.github.io/regexplained/)
