### Vanlige tegn

Uttrykk | Beskrivelse
:--|:--
`.` eller `[^\n\r]` | hvilket som helst tegn *unntatt* linjeskift eller vognretur
`[A-Za-z]` | bokstav
`[a-z]` | liten bokstav
`[A-Z]` | stor bokstav
`\d` eller `[0-9]` | siffer
`\D` eller `[^0-9]` | ikke-siffer
`_` | understrek
`\w` eller `[A-Za-z0-9_]` | bokstav, siffer eller understrek
`\W` eller `[^A-Za-z0-9_]` | det motsatte av `\w`
`\S` | det motsatte av `\s`

### Mellomromstegn

Uttrykk | Beskrivelse
:--|:--
` ` | mellomrom
`\t` | tabulator
`\n` | linjeskift
`\r` | vognretur
`\s` | mellomrom, tabulator, linjeskift eller vognretur

### Tegnsett

Uttrykk | Beskrivelse
:--|:--
`[xyz]` | enten `x`, `y` eller `z`
`[^xyz]` | verken `x`, `y` eller `z`
`[1-3]` | enten `1`, `2` eller `3`
`[^1-3]` | verken `1`, `2` eller `3`

- Tenk på et tegnsett som en `OR`-operasjon på enkelttegnene mellom hakeparentesene.
- Bruk `^` rett etter den åpnende `[` for å «negere» tegnsettet.
- Inne i et tegnsett betyr `.` et vanlig punktum.

### Tegn som må escapes

#### Utenfor et tegnsett

Uttrykk | Beskrivelse
:--|:--
`\.` | punktum
`\^` | cirkumfleks
`\$` | dollartegn
`\|` | loddrett strek (pipe)
`\\` | omvendt skråstrek
`\/` | skråstrek
`\(` | venstre parentes
`\)` | høyre parentes
`\[` | venstre hakeparentes
`\]` | høyre hakeparentes
`\{` | venstre krøllparentes
`\}` | høyre krøllparentes

#### Inne i et tegnsett

Uttrykk | Beskrivelse
:--|:--
`\\` | omvendt skråstrek
`\]` | høyre hakeparentes

- En `^` må bare escapes hvis den står rett etter den åpnende `[` i tegnsettet.
- En `-` må bare escapes hvis den står mellom to bokstaver eller to sifre.

### Kvantifikatorer

Uttrykk | Beskrivelse
:--|:--
`{2}` | nøyaktig 2
`{2,}` | minst 2
`{2,7}` | minst 2, men ikke flere enn 7
`*` | 0 eller flere
`+` | 1 eller flere
`?` | nøyaktig 0 eller 1

- Kvantifikatoren står *etter* uttrykket den gjelder.

### Grenser

Uttrykk | Beskrivelse
:--|:--
`^` | starten av strengen
`$` | slutten av strengen
`\b` | ordgrense

- Slik fungerer ordgrenser:
    - I starten av strengen, hvis det første tegnet er `\w`.
    - Mellom to tilstøtende tegn i strengen, hvis det første tegnet er `\w` og det andre er `\W`.
    - I slutten av strengen, hvis det siste tegnet er `\w`.

### Treff

Uttrykk | Beskrivelse
:--|:--
`foo\|bar` | treffer enten `foo` eller `bar`
`foo(?=bar)` | treffer `foo` hvis det står foran `bar`
`foo(?!bar)` | treffer `foo` hvis det *ikke* står foran `bar`
`(?<=bar)foo` | treffer `foo` hvis det står etter `bar`
`(?<!bar)foo` | treffer `foo` hvis det *ikke* står etter `bar`

### Gruppering og fangst

Uttrykk | Beskrivelse
:--|:--
`(foo)` | fangende gruppe; treffer og fanger `foo`
`(?:foo)` | ikke-fangende gruppe; treffer `foo` *uten* å fange `foo`
`(foo)bar\1` | `\1` er en tilbakereferanse til den 1. fangende gruppen; treffer `foobarfoo`

- Fangende grupper er bare relevante i disse metodene:
    - `string.match(regexp)`
    - `string.matchAll(regexp)`
    - `string.replace(regexp, callback)`
- `\N` er en tilbakereferanse til den `Nth` fangende gruppen. Fangende grupper nummereres fra 1.

## Referanser og verktøy

- [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions)
- [RegExplained](https://leaverou.github.io/regexplained/)
