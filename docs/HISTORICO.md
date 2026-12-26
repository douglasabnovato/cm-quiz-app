# Histórico do README

Trechos que saíram do README em 25/12/2026, sem mudança no texto. O estado atual está no README e no [MVP.md](MVP.md).

## Estado e próximos passos (revisto em 11/12/2026)

**Critérios do MVP:** 9 de 10 aplicáveis atendidos, **finalizado: não** ([docs/MVP.md](MVP.md)). Em 21/12/2026, o critério 9 voltou a Parcial. O lock desta versão corrige 7 dos 8 alertas abertos do Dependabot; fica o nº 20 (`axios`, médio, de produção). O jogo completo (sala, equipes, respostas e placar) é testado no navegador e no CI no **modo local**, sem Ably. O percurso com a chave real do Ably segue com o responsável (#14). O ciclo de 18/11/2026 entrou na `main` em 19/11/2026 ([PR #44](https://github.com/douglasabnovato/cm-quiz-app/pull/44), commit `e06392a`, [run 44526374791](https://github.com/douglasabnovato/cm-quiz-app/actions/runs/44526374791) verde).

**O que foi feito**
- 18/11/2026, [PR #43](https://github.com/douglasabnovato/cm-quiz-app/pull/43), na `main` desde 19/11 ([PR #44](https://github.com/douglasabnovato/cm-quiz-app/pull/44)):
  - modo local do tempo real (`QUIZ_TEMPO_REAL=local`), sem conta nem chave (#31);
  - teste no navegador do jogo completo, com axe nas telas ao vivo e uma resposta só pelo teclado;
  - títulos e contraste corrigidos na pergunta, na resposta, no placar e no fim do quiz;
  - a sala cujo host não entra em 60 s encerra e sai do `/health` (#36).
- 16/11/2026, [PR #30](https://github.com/douglasabnovato/cm-quiz-app/pull/30), na `main` desde 16/11:
  - teste no navegador com Playwright e axe no CI (job `e2e`): telas do host e da equipe, teclado, falhas e celular;
  - telas em português, com `lang="pt-BR"`, rótulos nos campos e um `h1` por tela;
  - sem tempo real, o botão "Criar meu Quiz" explica o motivo; a sala que não fica pronta em 20 s avisa e libera o botão;
  - falha ao conferir a sala da equipe vira aviso com "Conferir a sala de novo";
  - Vite 7 no front: `npm audit` sem alertas, também nas dependências de desenvolvimento.
- 09/11/2026, [PR #22](https://github.com/douglasabnovato/cm-quiz-app/pull/22): front em Vue 3 e token do Ably com permissões por canal.
- 06/11/2026, [PR #20](https://github.com/douglasabnovato/cm-quiz-app/pull/20): o servidor sobe sem a chave do Ably e avisa na tela.

**O que queremos fazer**
- [#45](https://github.com/douglasabnovato/cm-quiz-app/issues/45) Conferir o jogo na largura de celular com o axe.
- [#35](https://github.com/douglasabnovato/cm-quiz-app/issues/35) Atualizar o servidor para Express 5 e Ably 2, com o teste do jogo completo como prova.
- [#14](https://github.com/douglasabnovato/cm-quiz-app/issues/14) Chave do Ably para demonstrar o jogo com o serviço real (responsável).
- [#16](https://github.com/douglasabnovato/cm-quiz-app/issues/16) e [#32](https://github.com/douglasabnovato/cm-quiz-app/issues/32): publicar no Render e exigir o `e2e` na `main` (responsável).

**Onde está a documentação**
- [docs/MVP.md](MVP.md): critérios, evidências e hipótese.
- [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md): plano de cada ciclo, com pesquisa e fontes.
- [docs/ARQUITETURA.md](ARQUITETURA.md): C4, contratos, canais e permissões do token.
- [docs/DEPLOY.md](DEPLOY.md): publicação no Render, passo a passo.
- [docs/ORIGINAL.md](ORIGINAL.md) e [TUTORIAL.md](../TUTORIAL.md): documentação do projeto original, em inglês.
