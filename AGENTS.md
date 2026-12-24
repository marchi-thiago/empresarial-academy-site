# Empresarial Academy — site institucional

> Vale para o Claude e o Antigravity. Leia ANTES de editar qualquer arquivo.

Regras gerais da EA: `D:\Empresarial Academy\Projeto IA\AGENTS.md`. Situação e pendências: `D:\Empresarial Academy\Memoria IA\04 - Projetos\Site e EA HUB.md`.

## ⚠️ REGRA CRÍTICA: nunca trabalhar aqui sem checar sessões concorrentes

Este repositório (`D:\Empresarial Academy\Projeto IA\empresarial-academy-site`; prévia local em
`D:\dev_c\empresarial-academy-site`) já teve **múltiplos incidentes reais**,
na mesma sessão de trabalho, de duas sessões de Claude Code (ou mais) editando esta pasta ao
mesmo tempo. Escalaram em gravidade: sobrescrever o deploy de produção → apagar uma seção de
um painel → **apagar arquivos inteiros e desregistrar uma coleção inteira do `payload.config.ts`**,
desligando uma feature sem intenção aparente. Detalhes completos em `PROJECT_STATUS.md`,
seções "Sessão 2026-08-17" e "Sessão 2026-08-17 (b)".

**Antes de editar qualquer arquivo neste repositório, em qualquer sessão:**

1. Rodar `git status --short` e `git log --oneline -5`. Se houver mudanças não commitadas que
   você não fez, ou commits recentes que não reconhece, **outra sessão pode estar ativa agora**.
2. Se for uma tarefa de código de qualquer tamanho (não uma checagem rápida de 1 arquivo),
   **trabalhar num git worktree separado**, não direto nesta pasta:
   - Claude Code: usar a ferramenta `EnterWorktree` (ou pedir ao usuário "trabalhe num worktree").
   - Terminal: `git worktree add ../empresarial-academy-site-<nome-da-tarefa> -b feature/<nome>`.
3. **Nunca commitar nem fazer deploy sem rodar `git status --short` imediatamente antes** —
   se aparecer algo inesperado (arquivo apagado que você não apagou, coleção sumida de um
   arquivo de config), **parar e restaurar com `git checkout HEAD -- <arquivo>` antes de
   continuar** — nunca commitar por cima de uma mudança que você não entende a origem.
4. Depois de publicar, abra https://empresarialacademy.com e confirme a sua mudança: outra sessão
   pode ter publicado no meio.

## Deploy

Desde 22/10/2026 a produção roda em servidor próprio, não na Vercel. O branch
real é `main`, sempre por Pull Request, e o merge é do Thiago. **O merge não publica nada.** Para
publicar, no PC (Git Bash):

```
cd "/d/Empresarial Academy/Projeto IA" && Agentes/infra/deploy-vm.sh site
```

Migração de banco entra antes: `Agentes/INFRA-PRODUCAO.md`, na mesma pasta. A Vercel não
atende mais o domínio: não use `vercel --prod`. O branch `master` parou em 28/08/2026: não use.

## Este repositório é público

Qualquer pessoa lê o que entra aqui. Não escreva endereço de servidor, nome ou contato de cliente e
de lead, nem plano comercial. Isso fica no cofre ou no `Projeto IA`.

## Continuidade

A situação de hoje fica na nota do projeto, no cofre (caminho no topo): leia no começo e atualize no
fim. `PROJECT_STATUS.md` é o histórico técnico e é grande: procure a palavra, não leia inteiro, e
acrescente uma entrada quando a tarefa não for trivial.
