## Configuración

Establecer la configuración global

```shell
git config --global user.name "[name]"
git config --global user.email "[email]"
```

## Primeros pasos

Crear un repositorio git

```shell
git init
```

Clonar un repositorio git existente

```shell
git clone [url]
```

## Commit

Hacer commit de todos los cambios rastreados

```shell
git commit -am "[commit message]"
```

Añadir nuevas modificaciones al último commit

```shell
git commit --amend --no-edit
```

## Me he equivocado

Cambiar el mensaje del último commit

```shell
git commit --amend
```

Deshacer el último commit y conservar los cambios

```shell
git reset HEAD~1
```

Deshacer los `N` últimos commits y conservar los cambios

```shell
git reset HEAD~N
```

Deshacer el último commit y descartar los cambios

```shell
git reset HEAD~1 --hard
```

Restablecer la rama al estado remoto

```shell
git fetch origin
git reset --hard origin/[branch-name]
```

## Varios

Renombrar la rama local master a main

```shell
git branch -m master main
```
