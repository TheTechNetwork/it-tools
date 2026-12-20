## Konfigurasjon

Angi global konfigurasjon

```shell
git config --global user.name "[name]"
git config --global user.email "[email]"
```

## Kom i gang

Opprett et git-repo

```shell
git init
```

Klon et eksisterende git-repo

```shell
git clone [url]
```

## Commit

Commit alle sporede endringer

```shell
git commit -am "[commit message]"
```

Legg til nye endringer i siste commit

```shell
git commit --amend --no-edit
```

## Jeg har gjort en feil

Endre meldingen til siste commit

```shell
git commit --amend
```

Angre siste commit og behold endringene

```shell
git reset HEAD~1
```

Angre de `N` siste commitene og behold endringene

```shell
git reset HEAD~N
```

Angre siste commit og forkast endringene

```shell
git reset HEAD~1 --hard
```

Tilbakestill branchen til tilstanden på remote

```shell
git fetch origin
git reset --hard origin/[branch-name]
```

## Diverse

Endre navn på den lokale master-branchen til main

```shell
git branch -m master main
```
