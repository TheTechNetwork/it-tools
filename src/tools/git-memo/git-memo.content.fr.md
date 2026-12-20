## Configuration

Définir la configuration globale

```shell
git config --global user.name "[name]"
git config --global user.email "[email]"
```

## Premiers pas

Créer un dépôt git

```shell
git init
```

Cloner un dépôt git existant

```shell
git clone [url]
```

## Commit

Committer toutes les modifications suivies

```shell
git commit -am "[commit message]"
```

Ajouter de nouvelles modifications au dernier commit

```shell
git commit --amend --no-edit
```

## J’ai fait une erreur

Modifier le message du dernier commit

```shell
git commit --amend
```

Annuler le dernier commit en conservant les modifications

```shell
git reset HEAD~1
```

Annuler les `N` derniers commits en conservant les modifications

```shell
git reset HEAD~N
```

Annuler le dernier commit et supprimer les modifications

```shell
git reset HEAD~1 --hard
```

Réinitialiser la branche à l’état distant

```shell
git fetch origin
git reset --hard origin/[branch-name]
```

## Divers

Renommer la branche locale master en main

```shell
git branch -m master main
```
