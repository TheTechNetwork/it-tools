### Normale Zeichen

Ausdruck | Beschreibung
:--|:--
`.` oder `[^\n\r]` | beliebiges Zeichen *außer* Zeilenumbruch oder Wagenrücklauf
`[A-Za-z]` | Buchstabe
`[a-z]` | Kleinbuchstabe
`[A-Z]` | Großbuchstabe
`\d` oder `[0-9]` | Ziffer
`\D` oder `[^0-9]` | keine Ziffer
`_` | Unterstrich
`\w` oder `[A-Za-z0-9_]` | Buchstabe, Ziffer oder Unterstrich
`\W` oder `[^A-Za-z0-9_]` | Gegenteil von `\w`
`\S` | Gegenteil von `\s`

### Leerraumzeichen

Ausdruck | Beschreibung
:--|:--
` ` | Leerzeichen
`\t` | Tabulator
`\n` | Zeilenumbruch
`\r` | Wagenrücklauf
`\s` | Leerzeichen, Tabulator, Zeilenumbruch oder Wagenrücklauf

### Zeichenklasse

Ausdruck | Beschreibung
:--|:--
`[xyz]` | entweder `x`, `y` oder `z`
`[^xyz]` | weder `x`, `y` noch `z`
`[1-3]` | entweder `1`, `2` oder `3`
`[^1-3]` | weder `1`, `2` noch `3`

- Eine Zeichenklasse ist wie eine `OR`-Verknüpfung der einzelnen Zeichen zwischen den eckigen Klammern.
- Setze `^` direkt nach die öffnende `[`, um die Zeichenklasse zu „negieren“.
- Innerhalb einer Zeichenklasse steht `.` für einen echten Punkt.

### Zeichen, die maskiert werden müssen

#### Außerhalb einer Zeichenklasse

Ausdruck | Beschreibung
:--|:--
`\.` | Punkt
`\^` | Zirkumflex
`\$` | Dollarzeichen
`\|` | senkrechter Strich (Pipe)
`\\` | Backslash
`\/` | Schrägstrich
`\(` | öffnende runde Klammer
`\)` | schließende runde Klammer
`\[` | öffnende eckige Klammer
`\]` | schließende eckige Klammer
`\{` | öffnende geschweifte Klammer
`\}` | schließende geschweifte Klammer

#### Innerhalb einer Zeichenklasse

Ausdruck | Beschreibung
:--|:--
`\\` | Backslash
`\]` | schließende eckige Klammer

- Ein `^` muss nur maskiert werden, wenn es direkt nach der öffnenden `[` der Zeichenklasse steht.
- Ein `-` muss nur maskiert werden, wenn es zwischen zwei Buchstaben oder zwei Ziffern steht.

### Quantoren

Ausdruck | Beschreibung
:--|:--
`{2}` | genau 2
`{2,}` | mindestens 2
`{2,7}` | mindestens 2, aber höchstens 7
`*` | 0 oder mehr
`+` | 1 oder mehr
`?` | genau 0 oder 1

- Der Quantor steht *nach* dem Ausdruck, auf den er sich bezieht.

### Grenzen

Ausdruck | Beschreibung
:--|:--
`^` | Anfang der Zeichenkette
`$` | Ende der Zeichenkette
`\b` | Wortgrenze

- So funktioniert die Wortgrenze:
    - Am Anfang der Zeichenkette, wenn das erste Zeichen ein `\w` ist.
    - Zwischen zwei benachbarten Zeichen der Zeichenkette, wenn das erste ein `\w` und das zweite ein `\W` ist.
    - Am Ende der Zeichenkette, wenn das letzte Zeichen ein `\w` ist.

### Treffer

Ausdruck | Beschreibung
:--|:--
`foo\|bar` | trifft entweder `foo` oder `bar`
`foo(?=bar)` | trifft `foo`, wenn es vor `bar` steht
`foo(?!bar)` | trifft `foo`, wenn es *nicht* vor `bar` steht
`(?<=bar)foo` | trifft `foo`, wenn es nach `bar` steht
`(?<!bar)foo` | trifft `foo`, wenn es *nicht* nach `bar` steht

### Gruppieren und Erfassen

Ausdruck | Beschreibung
:--|:--
`(foo)` | erfassende Gruppe; trifft und erfasst `foo`
`(?:foo)` | nicht erfassende Gruppe; trifft `foo`, *ohne* `foo` zu erfassen
`(foo)bar\1` | `\1` ist eine Rückreferenz auf die 1. erfassende Gruppe; trifft `foobarfoo`

- Erfassende Gruppen sind nur in folgenden Methoden relevant:
    - `string.match(regexp)`
    - `string.matchAll(regexp)`
    - `string.replace(regexp, callback)`
- `\N` ist eine Rückreferenz auf die `Nth` erfassende Gruppe. Erfassende Gruppen werden ab 1 nummeriert.

## Referenzen und Tools

- [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions)
- [RegExplained](https://leaverou.github.io/regexplained/)
