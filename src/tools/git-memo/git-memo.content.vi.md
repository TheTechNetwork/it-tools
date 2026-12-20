## Cấu hình

Thiết lập cấu hình toàn cục

```shell
git config --global user.name "[name]"
git config --global user.email "[email]"
```

## Bắt đầu

Tạo một repository git

```shell
git init
```

Clone một repository git có sẵn

```shell
git clone [url]
```

## Commit

Commit tất cả thay đổi đang được theo dõi

```shell
git commit -am "[commit message]"
```

Thêm các thay đổi mới vào commit gần nhất

```shell
git commit --amend --no-edit
```

## Tôi đã mắc lỗi

Sửa message của commit gần nhất

```shell
git commit --amend
```

Hoàn tác commit gần nhất và giữ lại thay đổi

```shell
git reset HEAD~1
```

Hoàn tác `N` commit gần nhất và giữ lại thay đổi

```shell
git reset HEAD~N
```

Hoàn tác commit gần nhất và loại bỏ thay đổi

```shell
git reset HEAD~1 --hard
```

Đặt lại branch về trạng thái trên remote

```shell
git fetch origin
git reset --hard origin/[branch-name]
```

## Khác

Đổi tên branch master cục bộ thành main

```shell
git branch -m master main
```
