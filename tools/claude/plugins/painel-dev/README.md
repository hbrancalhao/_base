# painel-dev

Faixa de alertas acima do prompt. Fica vazia enquanto não há nada a avisar.

| Alerta | Quando | Botão |
| --- | --- | --- |
| `✖ N arquivos em conflito` | há arquivos não mesclados | — |
| `↓ N commits atrás de origin/x` | o upstream tem commits que o HEAD não tem (desde o último fetch) | preenche `! git pull --ff-only` |
| `◔ contexto em N%` | contexto ≥ 85% | preenche `/compact` |
| `◕ limite <janela> em N%` | janela do plano mais cheia ≥ 90% | — |

`ocultar` esconde o conjunto atual até algum alerta mudar. Os botões só preenchem o prompt: nada é enviado.

## O que ele não faz

- Não abre painel, não pede tamanho e não mexe no renderizador do terminal.
- Não usa timer nem rede: lê só o git local (`diff`, `rev-list`, `rev-parse`, 2 s de timeout cada), uma leitura por vez, no início da sessão e ao fim de cada turno.
- Para de ler quando a sessão fecha, então não segura a saída.

## Instalar / remover

```sh
claude plugin marketplace add /Users/halissonbrancalhao/Development/_base/tools/claude/plugins/painel-dev
claude plugin install painel-dev@halisson-plugins --scope user

claude plugin uninstall painel-dev@halisson-plugins --scope user
claude plugin marketplace remove halisson-plugins
```

## Verificação

```sh
claude plugin validate .
claude plugin test .
```
