/*
 * Jogo completo no navegador, no modo local (QUIZ_TEMPO_REAL=local, sem Ably e sem segredo) (#31):
 * o host cria a sala, duas equipes entram pelo link, respondem às 4 perguntas e todos veem o placar final.
 * O axe roda nas telas do jogo ao vivo (sala com equipes, pergunta, resposta, placar e fim), com as equipes em largura de desktop e de celular (#45).
 * Também confere que a sala sem host encerra no prazo e sai do /health (#36).
 */
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const perguntas = require('../quiz-default-questions');

/* GIF transparente de 1 px no lugar das imagens externas das perguntas: o teste não depende de rede de terceiros. */
const GIF_VAZIO = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

async function semViolacoes(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}

/* axe sem violações e página da largura da tela. Compara com clientWidth: no celular, innerWidth cresce junto com o conteúdo. */
async function telaCerta(page) {
  await semViolacoes(page);
  const [conteudo, tela] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(conteudo).toBeLessThanOrEqual(tela);
}

/* Aperta Tab até o elemento ganhar o foco (no máximo 15 vezes). */
async function tabAte(page, alvo) {
  for (let i = 0; i < 15; i += 1) {
    if (await alvo.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(alvo).toBeFocused();
}

/* O foco precisa aparecer: contorno ou sombra (o Bootstrap usa box-shadow nos botões). */
async function semFocoInvisivel(alvo) {
  const estilo = await alvo.evaluate((el) => {
    const c = getComputedStyle(el);
    return { contorno: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, sombra: c.boxShadow !== 'none' };
  });
  expect(estilo.contorno || estilo.sombra).toBe(true);
}

/* As equipes usam o dedo no projeto de celular e o mouse no de computador. */
async function acionar(alvo) {
  const comToque = Boolean(test.info().project.use.hasTouch);
  /* Guarda como o navegador recebeu o clique: sem isto, trocar tap por click passaria despercebido. */
  await alvo.evaluate(() => {
    window.ponteiro = '';
    document.addEventListener('click', (e) => { window.ponteiro = e.pointerType; }, { capture: true, once: true });
  });
  await (comToque ? alvo.tap() : alvo.click());
  expect(await alvo.page().evaluate(() => window.ponteiro)).toBe(comToque ? 'touch' : 'mouse');
}

/* O host sempre em tela de computador: abaixo dessa largura o app não oferece criar a sala. As equipes usam a tela do projeto. */
const TELA_DO_HOST = { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, permissions: ['clipboard-read', 'clipboard-write'] };

async function novaPagina(browser, opcoes = {}) {
  const contexto = await browser.newContext(opcoes);
  await contexto.route('https://media.giphy.com/**', (route) => route.fulfill({ contentType: 'image/gif', body: GIF_VAZIO }));
  return contexto.newPage();
}

test('host cria a sala, duas equipes respondem e todos veem o placar final', async ({ browser, baseURL }) => {
  test.setTimeout(120_000);
  const host = await novaPagina(browser, TELA_DO_HOST);
  await host.goto(baseURL);
  await host.getByRole('button', { name: 'Configurar o Quiz Mundo CM' }).click();
  await host.getByLabel('Nome do host').fill('Professora');
  await host.getByRole('button', { name: 'Criar meu Quiz' }).click();
  await expect(host.getByRole('heading', { name: 'Sua sala está pronta' })).toBeVisible();

  await host.getByRole('button', { name: /Copiar o link de convite/ }).click();
  const link = await host.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/play\?quizCode=room-[a-z0-9]+$/);

  const equipes = [];
  for (const nome of ['Equipe Azul', 'Equipe Verde']) {
    const pagina = await novaPagina(browser);
    await pagina.goto(link);
    await pagina.getByLabel('Nome da equipe').fill(nome);
    await acionar(pagina.getByRole('button', { name: 'Entrar' }));
    await expect(pagina.getByText('Esperando o host')).toBeVisible();
    await expect(host.getByText(nome)).toBeVisible();
    equipes.push(pagina);
  }
  const [azul, verde] = equipes;
  /* Todas aparecem para o host e para as outras equipes, e quem sai antes da largada some da lista. */
  await expect(azul.getByText('Equipe Verde')).toBeVisible();
  const desistente = await novaPagina(browser);
  await desistente.goto(link);
  await desistente.getByLabel('Nome da equipe').fill('Equipe Rosa');
  await acionar(desistente.getByRole('button', { name: 'Entrar' }));
  await expect(host.getByText('Equipe Rosa')).toBeVisible();
  await desistente.close();
  await expect(host.getByText('Equipe Rosa')).toHaveCount(0);
  await expect(host.getByText('Equipe Verde')).toBeVisible();
  /* Abriu o link a tempo, mas só aperta "Entrar" depois da largada. */
  const atrasada = await novaPagina(browser);
  await atrasada.goto(link);
  await atrasada.getByLabel('Nome da equipe').fill('Equipe Atrasada');
  await expect(azul.getByText('Professora')).toBeVisible();
  await telaCerta(host);
  await telaCerta(azul);

  await host.getByRole('button', { name: 'Começar o quiz' }).click();

  for (const [indice, pergunta] of perguntas.entries()) {
    const certa = pergunta.choices[pergunta.correct];
    const errada = pergunta.choices[(pergunta.correct + 1) % pergunta.choices.length];
    await expect(azul.getByRole('heading', { name: pergunta.question })).toBeVisible({ timeout: 15_000 });
    await expect(host.getByText(`Pergunta ${indice + 1}`)).toBeVisible();
    if (indice === 0) {
      await telaCerta(azul);
      await acionar(atrasada.getByRole('button', { name: 'Entrar' }));
      await expect(atrasada.getByRole('heading', { name: 'Sala indisponível' })).toBeVisible();
    }

    const botaoCerto = azul.getByRole('button', { name: certa, exact: true });
    if (indice === 1) {
      /* Só teclado: Tab até a alternativa, com foco visível, e Enter responde. */
      await tabAte(azul, botaoCerto);
      await semFocoInvisivel(botaoCerto);
      await azul.keyboard.press('Enter');
    } else {
      await acionar(botaoCerto);
    }
    await expect(azul.getByText('Resposta enviada')).toBeVisible();
    if (indice === 0) await telaCerta(azul);
    await acionar(verde.getByRole('button', { name: errada, exact: true }));

    await expect(azul.getByText('Resposta certa')).toBeVisible();
    await expect(verde.getByText('Resposta errada')).toBeVisible();
    if (indice < perguntas.length - 1) {
      await expect(host.getByRole('button', { name: 'Próxima pergunta' })).toBeVisible();
      if (indice === 0) {
        await telaCerta(host);
        await telaCerta(azul);
        await telaCerta(verde);
      }
      await host.getByRole('button', { name: 'Próxima pergunta' }).click();
    }
  }

  /* A resposta da última pergunta aparece na tela projetada antes do placar final. */
  const ultima = perguntas[perguntas.length - 1];
  await expect(host.getByRole('heading', { name: ultima.choices[ultima.correct], exact: true })).toBeVisible();
  await host.getByRole('button', { name: 'Ver o placar final' }).click();
  await expect(host.getByRole('heading', { name: /Parabéns às equipes vencedoras/ })).toBeVisible();
  for (const pagina of [host, azul, verde]) {
    const placar = pagina.locator('.placar', { has: pagina.getByRole('heading', { name: 'Placar final' }) });
    await expect(placar.locator('li').first()).toContainText('Equipe Azul');
    await expect(placar.locator('li').first()).toContainText(String(5 * perguntas.length));
    await expect(placar.locator('li').nth(1)).toContainText('Equipe Verde');
  }
  await expect(azul.getByText('O quiz terminou')).toBeVisible();
  await telaCerta(host);
  await telaCerta(azul);
  await telaCerta(verde);
});

test('host encerra antes do fim: as equipes veem o placar', async ({ browser, baseURL }) => {
  const host = await novaPagina(browser, TELA_DO_HOST);
  /* Parâmetro na página do host: o link de convite não pode carregar isso. */
  await host.goto(`${baseURL}/?origem=teste`);
  await host.getByRole('button', { name: 'Configurar o Quiz Mundo CM' }).click();
  await host.getByLabel('Nome do host').fill('Professora');
  await host.getByRole('button', { name: 'Criar meu Quiz' }).click();
  const link = await host.getByLabel('Link de convite').inputValue();
  expect(link).toMatch(/^http:\/\/localhost:\d+\/play\?quizCode=room-[a-z0-9]+$/);
  const equipe = await novaPagina(browser);
  await equipe.goto(link);
  await equipe.getByLabel('Nome da equipe').fill('Equipe Azul');
  await equipe.getByRole('button', { name: 'Entrar' }).click();
  await expect(host.getByText('Equipe Azul')).toBeVisible();
  await host.getByRole('button', { name: 'Começar o quiz' }).click();
  const certa = equipe.getByRole('button', { name: perguntas[0].choices[perguntas[0].correct], exact: true });
  await expect(certa).toBeVisible({ timeout: 15_000 });
  await certa.click();
  await host.getByRole('button', { name: 'Encerrar o quiz e mostrar o placar' }).click();
  await expect(equipe.getByRole('heading', { name: 'Este quiz terminou.' })).toBeVisible();
  await expect(equipe.locator('.placar li').first()).toContainText('Equipe Azul');
  await telaCerta(equipe);
});

test('sala cujo host não entra no prazo encerra e sai do /health', async ({ request, baseURL }) => {
  /* Simula a tela do host que desistiu: entra na presença global pedindo a sala, mas nunca entra nela. */
  const sala = `room-sem-host-${Date.now()}`;
  const salaFechada = async () => (await (await request.get(`/checkRoomStatus?quizCode=${sala}`)).json()).isRoomClosed;
  const salasAntes = (await (await request.get('/health')).json()).rooms;
  const resposta = await fetch(`${baseURL}/local/eventos`);
  const leitor = resposta.body.getReader();
  try {
    const { value } = await leitor.read();
    const { conexaoId } = JSON.parse(new TextDecoder().decode(value).replace(/^data: /, ''));
    await request.post('/local/acao', {
      data: { conexao: conexaoId, acao: { op: 'entrar', canal: 'main-quiz-thread', dados: { nickname: 'Host que desistiu', roomCode: sala } } },
    });
    await expect.poll(salaFechada).toBe(false);
    /* Prazo do host no teste: 3 s (QUIZ_PRAZO_DO_HOST_MS no playwright.config.js). */
    await expect.poll(salaFechada, { timeout: 15_000 }).toBe(true);
    await expect.poll(async () => (await (await request.get('/health')).json()).rooms).toBeLessThanOrEqual(salasAntes);
  } finally {
    await leitor.cancel();
  }
});
/* fim de jogo-local.e2e.js */
