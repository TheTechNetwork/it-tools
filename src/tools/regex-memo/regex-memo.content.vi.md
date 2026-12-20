### Ký tự thông thường

Biểu thức | Mô tả
:--|:--
`.` hoặc `[^\n\r]` | bất kỳ ký tự nào *ngoại trừ* xuống dòng hoặc về đầu dòng
`[A-Za-z]` | chữ cái
`[a-z]` | chữ cái thường
`[A-Z]` | chữ cái hoa
`\d` hoặc `[0-9]` | chữ số
`\D` hoặc `[^0-9]` | không phải chữ số
`_` | dấu gạch dưới
`\w` hoặc `[A-Za-z0-9_]` | chữ cái, chữ số hoặc dấu gạch dưới
`\W` hoặc `[^A-Za-z0-9_]` | ngược lại của `\w`
`\S` | ngược lại của `\s`

### Ký tự khoảng trắng

Biểu thức | Mô tả
:--|:--
` ` | dấu cách
`\t` | tab
`\n` | xuống dòng
`\r` | về đầu dòng (carriage return)
`\s` | dấu cách, tab, xuống dòng hoặc về đầu dòng

### Tập ký tự

Biểu thức | Mô tả
:--|:--
`[xyz]` | `x`, `y` hoặc `z`
`[^xyz]` | không phải `x`, `y` hay `z`
`[1-3]` | `1`, `2` hoặc `3`
`[^1-3]` | không phải `1`, `2` hay `3`

- Hãy xem một tập ký tự như phép `OR` trên từng ký tự nằm giữa cặp ngoặc vuông.
- Đặt `^` ngay sau dấu `[` mở để “phủ định” tập ký tự.
- Bên trong một tập ký tự, `.` là dấu chấm theo đúng nghĩa đen.

### Ký tự cần escape

#### Bên ngoài tập ký tự

Biểu thức | Mô tả
:--|:--
`\.` | dấu chấm
`\^` | dấu mũ
`\$` | ký hiệu đô la
`\|` | dấu gạch đứng
`\\` | dấu gạch chéo ngược
`\/` | dấu gạch chéo
`\(` | ngoặc tròn mở
`\)` | ngoặc tròn đóng
`\[` | ngoặc vuông mở
`\]` | ngoặc vuông đóng
`\{` | ngoặc nhọn mở
`\}` | ngoặc nhọn đóng

#### Bên trong tập ký tự

Biểu thức | Mô tả
:--|:--
`\\` | dấu gạch chéo ngược
`\]` | ngoặc vuông đóng

- Chỉ cần escape `^` khi nó đứng ngay sau dấu `[` mở của tập ký tự.
- Chỉ cần escape `-` khi nó đứng giữa hai chữ cái hoặc hai chữ số.

### Lượng từ

Biểu thức | Mô tả
:--|:--
`{2}` | đúng 2
`{2,}` | ít nhất 2
`{2,7}` | ít nhất 2 nhưng không quá 7
`*` | 0 hoặc nhiều hơn
`+` | 1 hoặc nhiều hơn
`?` | đúng 0 hoặc 1

- Lượng từ đặt *sau* biểu thức cần định lượng.

### Ranh giới

Biểu thức | Mô tả
:--|:--
`^` | đầu chuỗi
`$` | cuối chuỗi
`\b` | ranh giới từ

- Cách ranh giới từ được xác định:
    - Ở đầu chuỗi nếu ký tự đầu tiên là `\w`.
    - Giữa hai ký tự liền kề trong chuỗi, nếu ký tự thứ nhất là `\w` và ký tự thứ hai là `\W`.
    - Ở cuối chuỗi nếu ký tự cuối cùng là `\w`.

### Khớp

Biểu thức | Mô tả
:--|:--
`foo\|bar` | khớp `foo` hoặc `bar`
`foo(?=bar)` | khớp `foo` nếu nó đứng trước `bar`
`foo(?!bar)` | khớp `foo` nếu nó *không* đứng trước `bar`
`(?<=bar)foo` | khớp `foo` nếu nó đứng sau `bar`
`(?<!bar)foo` | khớp `foo` nếu nó *không* đứng sau `bar`

### Nhóm và bắt giữ

Biểu thức | Mô tả
:--|:--
`(foo)` | nhóm bắt giữ; khớp và bắt giữ `foo`
`(?:foo)` | nhóm không bắt giữ; khớp `foo` nhưng *không* bắt giữ `foo`
`(foo)bar\1` | `\1` là tham chiếu ngược tới nhóm bắt giữ thứ 1; khớp `foobarfoo`

- Nhóm bắt giữ chỉ có ý nghĩa trong các phương thức sau:
    - `string.match(regexp)`
    - `string.matchAll(regexp)`
    - `string.replace(regexp, callback)`
- `\N` là tham chiếu ngược tới nhóm bắt giữ thứ `Nth`. Các nhóm bắt giữ được đánh số bắt đầu từ 1.

## Tài liệu tham khảo và công cụ

- [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions)
- [RegExplained](https://leaverou.github.io/regexplained/)
