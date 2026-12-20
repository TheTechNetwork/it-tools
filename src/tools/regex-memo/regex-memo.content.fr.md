### Caractères normaux

Expression | Description
:--|:--
`.` ou `[^\n\r]` | n’importe quel caractère *sauf* un saut de ligne ou un retour chariot
`[A-Za-z]` | lettre
`[a-z]` | lettre minuscule
`[A-Z]` | lettre majuscule
`\d` ou `[0-9]` | chiffre
`\D` ou `[^0-9]` | tout sauf un chiffre
`_` | tiret bas
`\w` ou `[A-Za-z0-9_]` | lettre, chiffre ou tiret bas
`\W` ou `[^A-Za-z0-9_]` | inverse de `\w`
`\S` | inverse de `\s`

### Caractères d’espacement

Expression | Description
:--|:--
` ` | espace
`\t` | tabulation
`\n` | saut de ligne
`\r` | retour chariot
`\s` | espace, tabulation, saut de ligne ou retour chariot

### Ensemble de caractères

Expression | Description
:--|:--
`[xyz]` | `x`, `y` ou `z`
`[^xyz]` | ni `x`, ni `y`, ni `z`
`[1-3]` | `1`, `2` ou `3`
`[^1-3]` | ni `1`, ni `2`, ni `3`

- Un ensemble de caractères revient à une opération `OR` sur les caractères placés entre les crochets.
- Placez `^` juste après le `[` ouvrant pour « inverser » l’ensemble de caractères.
- Dans un ensemble de caractères, `.` désigne un point littéral.

### Caractères à échapper

#### En dehors d’un ensemble de caractères

Expression | Description
:--|:--
`\.` | point
`\^` | accent circonflexe
`\$` | signe dollar
`\|` | barre verticale
`\\` | barre oblique inverse
`\/` | barre oblique
`\(` | parenthèse ouvrante
`\)` | parenthèse fermante
`\[` | crochet ouvrant
`\]` | crochet fermant
`\{` | accolade ouvrante
`\}` | accolade fermante

#### À l’intérieur d’un ensemble de caractères

Expression | Description
:--|:--
`\\` | barre oblique inverse
`\]` | crochet fermant

- Un `^` ne doit être échappé que s’il se trouve juste après le `[` ouvrant de l’ensemble de caractères.
- Un `-` ne doit être échappé que s’il se trouve entre deux lettres ou deux chiffres.

### Quantificateurs

Expression | Description
:--|:--
`{2}` | exactement 2
`{2,}` | au moins 2
`{2,7}` | au moins 2 mais pas plus de 7
`*` | 0 ou plus
`+` | 1 ou plus
`?` | exactement 0 ou 1

- Le quantificateur se place *après* l’expression à quantifier.

### Limites

Expression | Description
:--|:--
`^` | début de la chaîne
`$` | fin de la chaîne
`\b` | limite de mot

- Où se trouve une limite de mot :
    - Au début de la chaîne si le premier caractère est un `\w`.
    - Entre deux caractères adjacents de la chaîne, si le premier est un `\w` et le second un `\W`.
    - À la fin de la chaîne si le dernier caractère est un `\w`.

### Correspondance

Expression | Description
:--|:--
`foo\|bar` | correspond à `foo` ou à `bar`
`foo(?=bar)` | correspond à `foo` s’il est suivi de `bar`
`foo(?!bar)` | correspond à `foo` s’il n’est *pas* suivi de `bar`
`(?<=bar)foo` | correspond à `foo` s’il est précédé de `bar`
`(?<!bar)foo` | correspond à `foo` s’il n’est *pas* précédé de `bar`

### Groupes et captures

Expression | Description
:--|:--
`(foo)` | groupe capturant ; correspond à `foo` et le capture
`(?:foo)` | groupe non capturant ; correspond à `foo` *sans* le capturer
`(foo)bar\1` | `\1` est une référence arrière au 1er groupe capturant ; correspond à `foobarfoo`

- Les groupes capturants ne servent qu’avec les méthodes suivantes :
    - `string.match(regexp)`
    - `string.matchAll(regexp)`
    - `string.replace(regexp, callback)`
- `\N` est une référence arrière au `Nth` groupe capturant. Les groupes capturants sont numérotés à partir de 1.

## Références et outils

- [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions)
- [RegExplained](https://leaverou.github.io/regexplained/)
