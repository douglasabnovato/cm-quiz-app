# MVP — cm-quiz-app

> Revisto em 12/12/2026 (critério 6 com o run da `main`, PR #49, #46). Revisões anteriores em 11/12/2026 (evidência da `main`, PR #48) e em 18/11/2026 (ciclo de 18/11/2026, PR #43). **Nível: Estudo (N1).** Meta: N1. Testado no Windows com Node 22 e no CI com Node 22. Não houve teste com pessoas nem em aparelho real.

**Resumo:** 10 de 10 aplicáveis atendidos
**Finalizado:** sim, com esta versão na `main`: o nº 22 do Dependabot (`postcss-selector-parser`) fechou em 31/12/2026 (PR #58), e o nº 23 (`js-yaml`), o único aberto nesse dia, sai com o lock da raiz. Fica uma ressalva para o responsável decidir: o jogo completo é testado no **modo local** (sem Ably). O percurso com a chave real do Ably segue com o responsável (#14). A publicação (#16) e o `e2e` obrigatório na `main` (#32) também são dele.

Régua N1: os critérios 5 e 7 são "Não se aplica (N1)" e saem do denominador. Antes deste ciclo: 8 de 10. Os critérios 3 e 8 passam a "Atende" com o modo local (#31): com `QUIZ_TEMPO_REAL=local`, o servidor troca o Ably por uma central em memória com o mesmo contrato (canais, publicação e presença). Assim, o jogo inteiro roda no navegador e no CI, sem conta nem segredo. O caminho com o Ably não muda e não é exercitado pelo CI. O ciclo entrou na `main` em 19/11/2026 (PR #44).

Evidência do CI: [run 44526374791](https://github.com/douglasabnovato/cm-quiz-app/actions/runs/44526374791) da `main` (PR #44, commit e06392a), em 19/11/2026, jobs `raiz`, `realtime-quiz` e `e2e` verdes: `npm test` com 26 de 26 e `# skipped 0`, `npm run test:e2e` com `12 passed`. Antes, run 44413696149 do PR #43 (commit 7b2e12b), em 18/11/2026.

| # | Critério | Como verificar | Situação (18/11/2026; evidência da `main` conferida em 12/12/2026) |
|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende: quem organiza uma gincana cria uma sala e as equipes respondem ao vivo pelo celular (README, primeira frase). |
| 2 | Hipótese a validar | Aposta escrita, com meta | Atende: seção "Hipótese", com meta e "saberemos quando"; ainda sem validação com pessoas. |
| 3 | Fluxo principal completo | Teste de ponta a ponta no navegador (Playwright) no CI | Atende (modo local): `e2e/jogo-local.e2e.js`, no run 44526374791 da `main` (19/11). O host cria a sala e copia o link. Duas equipes entram pelo link e respondem às 4 perguntas, uma delas só pelo teclado. Host e equipes veem "Resposta certa" e "Resposta errada", e o placar final mostra Equipe Azul com 20 e Equipe Verde com 0. Os pedidos saem do navegador para o servidor real (SSE e POST). Ressalva: com o Ably real, o percurso ainda não foi feito (#14, responsável). |
| 4 | Escopo enxuto | Seção "Fora do MVP" | Atende: seção "Fora do MVP". |
| 5 | Medição de uso | Métrica coletada | Não se aplica (N1). |
| 6 | Falhas tratadas | Testes de falha de rede, vazio e espera | Atende: sem chave, aviso com "Tentar de novo" e botão "Criar" desligado com o motivo. A sala que não fica pronta em 20 s avisa e libera o botão. A falha de rede ao conferir a sala da equipe avisa e deixa tentar de novo. Nome vazio pede o nome. Conexão perdida e suspensa avisam. `/auth` responde 503 sem chave e 502 se o Ably falha. Novo em 18/11: a sala cujo host não entra em 60 s encerra e sai do `/health` (#36), com teste `node:test` e no navegador. Comandos em 18/11: `npm test` (26 de 26) e `npm run test:e2e` (12 de 12), local e no run 44413696149, do PR #43. Na `main`: run 44526374791 (19/11/2026, PR #44, `e06392a`), `npm test` 26 de 26 e `e2e` com "12 passed". |
| 7 | Desempenho aceitável | LCP até 2,5 s no celular | Não se aplica (N1). |
| 8 | Acessibilidade básica | axe e teclado no navegador | Atende: `npm run test:e2e` em 18/11 (12 de 12, local; no CI, run 44526374791 da `main`, 19/11). Desde 22/12, o jogo completo roda também com as equipes em 375 × 812 px e toque, com axe e sem rolagem lateral em cada tela (#45, CI do PR #52, run 51122273621). O axe (WCAG 2.1 A e AA e boas práticas) não acha violações, em largura de desktop, nas telas sem a chave e também nas telas do jogo ao vivo (modo local): sala com equipes, pergunta, resposta da equipe certa e da errada, placar e painel do host, e o fim do quiz para o host e as duas equipes. O axe achou, e este ciclo corrigiu: pergunta e resposta sem `h1`, `h5` vazio, títulos fora de ordem, placar branco sobre `bg-success` (3,1:1), link "Encerrar o quiz" azul sobre cinza e "O quiz terminou" branco sobre o verde. Teclado: o fluxo do host (abrir o formulário, escrever o nome, criar) e uma resposta da equipe (Tab até a alternativa, Enter) são feitos só com Tab e Enter, com foco visível. Tab chega a "Tentar de novo" com contorno de 3 px. Sem rolagem lateral em 375 px. O app não tem tema escuro próprio (nenhum `prefers-color-scheme` no CSS), então o axe roda só no tema claro. Não há diálogo, por isso não há teste de Esc. |
| 9 | Segurança e conformidade | `npm audit --omit=dev`, Dependabot, segredos, dados pessoais | Atende, com esta versão na `main`: o nº 22 (`postcss-selector-parser`, de desenvolvimento, em `realtime-quiz`) fechou em 31/12/2026 com a 6.1.6 (PR #58), e o nº 23 (`js-yaml`, de desenvolvimento, na raiz) sai com a 3.15.3. `npm audit --package-lock-only`, 31/12/2026: 0 na raiz e em `realtime-quiz`. Os 8 alertas abertos em 26/12/2026 foram corrigidos nos locks. O nº 20 (`axios`, médio, de produção, em `realtime-quiz`) sai com a 1.23.0, e o `realtime-quiz/dist` foi refeito com ela. Os outros 7 (`cross-spawn` nº 10, 11, 16, 17; `ws` nº 14, 15; `http-cache-semantics` nº 19) saem com o lock. Conferido no lock em 26/12/2026, antes do merge, alerta por alerta. Depois do merge, confirmar com `gh api "repos/douglasabnovato/cm-quiz-app/dependabot/alerts?state=open&per_page=100"`. Antes, Atende: `gh api "repos/douglasabnovato/cm-quiz-app/dependabot/alerts?state=open&per_page=100" --jq length` em 18/11/2026 devolveu 0. `npm audit --omit=dev` em 16/11/2026: 0 vulnerabilidades na raiz e em `realtime-quiz`; o ciclo de 18/11 não mudou dependências. Chave só no servidor (`.env`, fora do Git); token de `/auth` com permissões por canal. O modo local não tem token nem permissões e só liga com `QUIZ_TEMPO_REAL=local`: é para testes, nunca para publicar. Sem a variável, as rotas `/local/*` não existem (teste em `tests/quiz.test.js`). Imagens abertas em 16/11: só logotipos e o cartaz do evento, sem dado pessoal. |
| 10 | Entrega confiável | CI nos PRs e principal protegida | Atende: `gh api repos/douglasabnovato/cm-quiz-app/rulesets/26932511` em 18/11: ruleset `principal-protegida` ativo, com `deletion`, `non_fast_forward`, `pull_request` e checks obrigatórios `raiz` e `realtime-quiz`. O job `e2e` ainda não é obrigatório (#32, responsável). |
| 11 | Testes dos fluxos críticos | Testes no CI, sem `skipped` | Atende: run 44526374791 da `main` (19/11): `npm test` com `# tests 26`, `# pass 26`, `# skipped 0`; `npm run test:e2e` com `12 passed` (projetos `chromium` e `jogo-local`); lint da raiz e do front; build do front comparado com o `dist`. |
| 12 | Documentação honesta | README com comandos conferidos | Atende: README revisto em 18/11, com o modo local e os comandos conferidos contra os dois `package.json` (`start`, `test`, `lint`, `test:e2e`, `build:front`, `build`). Sem link publicado, porque o Render responde 404 (#16). |

## Hipótese

Acreditamos que um host consegue abrir uma sala e receber as equipes **em até 3 passos, sem ajuda** (abrir o formulário, escrever o nome e criar a sala) e mandar o link às equipes.

**Meta:** 3 de 3 pessoas que testarem criam a sala e recebem 2 equipes sem ajuda, em até 2 minutos.

**Saberemos quando:** com a chave do Ably (#14) ou o modo local (#31), um teste no navegador criar a sala, 2 equipes entrarem pelo link e o placar final aparecer, e 3 pessoas repetirem o percurso sem ajuda.

## Fora do MVP

Banco de perguntas por usuário, ranking histórico, contas de usuário e login do host.

## Neste ciclo (18/11/2026)

Modo local sem Ably e teste do jogo completo no navegador, com axe nas telas ao vivo (#31). Correções de títulos e contraste achadas pelo axe. Sala sem host encerra no prazo (#36). Triagem das issues pela regra de 18/11/2026 da engenharia. PR #43, para a `developer/sprint-2026-11-19`; na `main` pelo PR #44 em 19/11/2026.

## Histórico

- 31/12/2026: `postcss-selector-parser` 6.1.6 (PR #58) e `js-yaml` 3.15.3 na raiz. Critério 9: Parcial → Atende. Resumo: 9 → 10 de 10; Finalizado: não → sim, com esta versão na `main`.
- 28/12/2026: alerta nº 22 (`postcss-selector-parser`), aberto depois do lock. Critério 9: Atende → Parcial. Resumo: 10 → 9 de 10; Finalizado: sim → não.
- 26/12/2026, noite: `axios` 1.23.0 no `realtime-quiz`, com o `dist` refeito. Critério 9: Parcial → Atende. **Resumo:** 9 → 10 de 10; **Finalizado:** não → sim, quando chegar à `main`.
- 26/12/2026: o lock desta versão corrige 7 dos 8 alertas abertos; fica o nº 20 (`axios`). Nenhum critério muda.
- 25/12/2026, 21h20: correções compatíveis nos 2 `package-lock.json`, só na branch de trabalho; os alertas só fecham quando isso chegar à `main`. O `axios` (nº 20) ficou de fora, porque muda o `realtime-quiz/dist` e pede um build. Nenhum critério muda.
- 25/12/2026: 8 alertas abertos, 4 de produção, com o nº 19 e o nº 20. Nenhum critério muda.
- 21/12/2026: 6 alertas abertos do Dependabot sem decisão (2 de produção e 4 de desenvolvimento). Critério 9: Atende → Parcial. Resumo: 10 → 9 de 10; Finalizado: sim → não.
- 12/12/2026: o critério 6 cita também o run 44526374791 da `main` (PR #44, 19/11/2026), e a seção Publicação do README cita o cabeçalho `x-render-routing: no-server` (PR #49, #46). Situação e resumo sem mudança.
- 11/12/2026: a evidência dos critérios 3, 8 e 11 passa ao run 44526374791 da `main` (PR #44, 19/11/2026), com os mesmos números do run do PR #43; a #31 e a #36 fecharam em 19/11/2026. Situação e resumo sem mudança.

- 18/11/2026: critérios 3 e 8 de "Parcial" para "Atende" com o modo local (#31). Resumo de 8 para 10 de 10; "Finalizado" passa a sim, com a ressalva do Ably real (#14).
- 16/11/2026, 12h01: critério 9 de "Parcial" para "Atende". Antes, a API de alertas do Dependabot respondia 403 (alertas desligados, engenharia#33). Com os alertas ligados, 0 abertos e audit de produção 0. Resumo de 7 para 8 de 10.


### Estado em 16/11/2026 (ciclo de 16/11/2026)

> Resumo registrado: 8 de 10, "Finalizado: não". Neste ciclo: Teste no navegador com Playwright e axe no CI (#19), telas em português com rótulos e `h1` (#24), botão "Criar" e prazo da sala (#25), falha ao conferir a sala da equipe, Vite 7 (#26) e README novo. Detalhes em [PLANO-DE-ACAO.md](PLANO-DE-ACAO.md), seção "Ciclo de 16/11/2026".

| # | Critério | Como verificar | Situação (16/11/2026) |
|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende: quem organiza uma gincana cria uma sala e as equipes respondem ao vivo pelo celular (README, primeira frase). |
| 2 | Hipótese a validar | Aposta escrita, com meta | Atende: seção "Hipótese", com meta e "saberemos quando"; ainda sem validação com pessoas. |
| 3 | Fluxo principal completo | Teste de ponta a ponta no navegador (Playwright) no CI | Parcial (depende do responsável, #14): o job `e2e` (run 43805272109, 16/11, 10 de 10) percorre no navegador o que existe sem a chave do Ably: tela do host, formulário de criar sala, prazo da sala, telas da equipe. Criar a sala, entrar com equipes, responder e ver o placar exige uma conta e uma chave do Ably, que só o responsável cria; por isso o critério conta como dependente dele. A #31 (modo local sem Ably) é um caminho que um agente pode fazer, mas muda a arquitetura e ficou fora deste ciclo. |
| 4 | Escopo enxuto | Seção "Fora do MVP" | Atende: seção "Fora do MVP". |
| 5 | Medição de uso | Métrica coletada | Não se aplica (N1). |
| 6 | Falhas tratadas | Testes de falha de rede, vazio e espera | Atende: sem chave, aviso com "Tentar de novo" e botão "Criar" desligado com o motivo; sala que não fica pronta em 20 s avisa e libera o botão; falha de rede ao conferir a sala da equipe avisa e deixa tentar de novo; nome vazio pede o nome; conexão perdida e suspensa avisam; `/auth` responde 503 sem chave e 502 se o Ably falha. Comandos em 16/11: `npm test` (17 de 17, CI: `# tests 17`, `# fail 0`) e `npm run test:e2e` (10 de 10, local e no run 43805272109). |
| 7 | Desempenho aceitável | LCP até 2,5 s no celular | Não se aplica (N1). |
| 8 | Acessibilidade básica | axe e teclado no navegador | Parcial: axe e teclado cobrem as telas que abrem sem a chave do Ably; as telas que usam o Ably ficam sem axe até o modo local (#31, próximo ciclo). Nas telas sem a chave: `npm run test:e2e` em 16/11 (10 de 10, local e no run 43805272109) roda o axe (WCAG 2.1 A e AA e boas práticas) sem violações em `/`, no formulário do host, nos avisos de nome vazio e de prazo da sala, na sala inexistente, na sala aberta, no nome da equipe vazio e na falha de rede, em largura de desktop; Tab chega a "Tentar de novo" com contorno de 3 px e Enter consulta o servidor; o fluxo do host (abrir o formulário, escrever o nome, criar) é feito só com Tab e Enter, com foco visível nos botões; sem rolagem lateral em 375 px. O app não tem tema escuro próprio (nenhum `prefers-color-scheme` no CSS), então o axe roda só no tema claro. Não há diálogo, por isso não há teste de Esc. As telas do jogo ao vivo (pergunta e placar) só abrem com a chave (#14, #31). |
| 9 | Segurança e conformidade | `npm audit --omit=dev`, Dependabot, segredos, dados pessoais | Atende: `gh api "repos/douglasabnovato/cm-quiz-app/dependabot/alerts?state=open&per_page=100"` em 16/11/2026 às 11h57 devolveu 0 alertas abertos (os alertas foram ligados pelo responsável nesse dia). `npm audit --omit=dev` em 16/11/2026 às 12h01, depois do `npm ci`: 0 vulnerabilidades na raiz e em `realtime-quiz`. Chave só no servidor (`.env`, fora do Git); token de `/auth` com permissões por canal. Imagens abertas em 16/11: só logotipos e o cartaz do evento, sem dado pessoal. |
| 10 | Entrega confiável | CI nos PRs e principal protegida | Atende: `gh api repos/douglasabnovato/cm-quiz-app/rulesets` em 16/11: ruleset `principal-protegida` ativo, com `deletion`, `non_fast_forward`, `pull_request` e checks obrigatórios `raiz` e `realtime-quiz`. O job `e2e` ainda não é obrigatório (#32). |
| 11 | Testes dos fluxos críticos | Testes no CI, sem `skipped` | Atende: run 43805272109 (16/11): `npm test` com `# tests 17`, `# pass 17`, `# skipped 0`; `npm run test:e2e` com `10 passed`; lint da raiz e do front; build do front comparado com o `dist`. |
| 12 | Documentação honesta | README com comandos conferidos | Atende: README reescrito em 16/11, com comandos conferidos contra os dois `package.json` (`start`, `test`, `lint`, `test:e2e`, `build:front`, `build`); sem link publicado, porque o Render responde 404 (#16). |

### Estado em 09/11/2026 (ciclo de 07/11/2026)

> Revisto em 09/11/2026. Resumo registrado: 9 de 10. Revisto em 16/11: o critério 8 não tinha Playwright nem axe no CI; pela régua, era "Parcial" (8 de 10).

| # | Critério | Situação (09/11/2026) |
|---|---|---|
| 1 | Problema e público claros | Atende |
| 2 | Hipótese a validar | Atende, sem meta numérica |
| 3 | Fluxo principal completo | Parcial: telas percorridas à mão no navegador, sem chave (#14) |
| 4 | Escopo enxuto | Atende |
| 5 | Medição de uso | Não se aplica (N1) |
| 6 | Falhas tratadas | Atende: aviso sem chave e de conexão; 11 testes |
| 7 | Desempenho aceitável | Não se aplica (N1) |
| 8 | Acessibilidade básica | Registrado como Atende: axe-core à mão em `/play`, com `page-has-heading-one` |
| 9 | Segurança e conformidade | Atende: `npm audit --omit=dev` sem alertas; 2 alertas só de dev no Vite 5 |
| 10 | Entrega confiável | Atende desde 10/11, com a `main` protegida (#15) |
| 11 | Testes dos fluxos críticos | Atende: 11 testes no CI |
| 12 | Documentação honesta | Atende |

### Estado em 06/11/2026 (ciclo de 03/11/2026)

> Criado em 02/11/2026. Revisto em 06/11/2026 (ciclo de 03/11). **Nível: Estudo (N1).** Meta: N1. Testado no Windows com Node 24 e no CI com Node 22. Não houve teste com pessoas nem em aparelho real.

#### 1. Critérios: 7 de 10 aplicáveis atendidos

Régua N1: os critérios 5 e 7 são "Não se aplica (N1)" e saem do denominador. Antes deste ciclo, pela mesma régua: 6 de 10 (o critério 10 passava por "Atende" sem a principal protegida).

| # | Critério | Como verificar | Situação (06/11/2026) |
|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende: quem organiza uma gincana cria uma sala e as equipes respondem ao vivo pelo celular. |
| 2 | Hipótese a validar | Existe uma aposta escrita, com meta | Atende: seção 2; ainda sem validação com pessoas. |
| 3 | Fluxo principal completo | Uma pessoa conclui sem ajuda | Parcial: telas no navegador, servindo `dist`; o jogo ao vivo exige chave do Ably e não foi percorrido (#14, responsável). |
| 4 | Escopo enxuto | O que não entra está registrado | Atende: seção 3. |
| 5 | Medição de uso | A métrica principal é coletada | Não se aplica (N1). |
| 6 | Falhas tratadas | Erro, vazio e carregamento têm resposta clara | Atende: sem chave, o servidor sobe só com as telas e o front mostra "jogo ao vivo desligado" com `role="alert"` (conferido no navegador em 06/11). Conexão perdida e suspensa têm aviso; falha do Ably em `/auth` responde 502. Testes em `tests/quiz.test.js` e `tests/conexao.test.mjs`. |
| 7 | Desempenho aceitável | LCP de até 2,5 s no celular | Não se aplica (N1). |
| 8 | Acessibilidade básica | axe e teclado | Atende: axe sem violações em 02/11; foco visível; sem rolagem em 375 px. O aviso novo tem texto escuro sobre branco e foco visível no botão. |
| 9 | Segurança e conformidade | Riscos decididos | Parcial: front em Vite sem alertas críticos ou altos; resta 1 alerta baixo do Vue 2 (#18). Token do Ably sem restrição de canal (#17). |
| 10 | Entrega confiável | CI verde antes de entrar na principal | Parcial: CI verde nos PRs, agora também para `developer/**`; a `main` segue sem proteção (#15). |
| 11 | Testes dos fluxos críticos | Testes automatizados no CI | Atende: 10 testes no CI, mais lint e build do front. |
| 12 | Documentação honesta | O README ensina a rodar | Atende: README corrigido em 06/11 (dizia Vue CLI 4; o front usa Vite) e explica o modo sem chave. |

**Finalizado: não.** Naquele ciclo, faltava o critério 9 (#18, #17), que o código resolvia; a situação de hoje está no resumo do topo. Os critérios 3 (#14) e 10 (#15) dependiam do responsável.

#### 2. Hipótese (proposta)

Praticar Vue e tempo real: criar uma sala de quiz em até 3 passos.

#### 3. Fora do MVP

Banco de perguntas por usuário e ranking histórico.

#### 4. Neste ciclo (06/11/2026)

Modo sem chave do Ably, avisos de estado da conexão, CI nos PRs para `developer/**`, remoção da cópia `quiz-default-questions copy.js` e README honesto. Detalhes em [PLANO-DE-ACAO.md](PLANO-DE-ACAO.md).
