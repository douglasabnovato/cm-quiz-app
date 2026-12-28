/* sala.test.mjs · regras da tela de criar sala */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createScoreboard } from '../lib/quiz-engine.js';
import {
  estadoDoBotaoCriar,
  incluirEquipe,
  linkDeConvite,
  nomeValido,
  novaSessao,
  retirarEquipe,
  PRAZO_DA_SALA_MS,
  TEXTO_CONFERINDO,
  TEXTO_SALA_NAO_FICOU_PRONTA,
  TEXTO_SEM_TEMPO_REAL,
} from '../realtime-quiz/src/sala.js';

test('sem tempo real, o botão fica desligado e explica o porquê', () => {
  const estado = estadoDoBotaoCriar({ tempoRealDesligado: true });
  assert.equal(estado.desabilitado, true);
  assert.equal(estado.explicacao, TEXTO_SEM_TEMPO_REAL);
  /* vale também enquanto criava: o motivo mais forte aparece */
  assert.equal(estadoDoBotaoCriar({ tempoRealDesligado: true, criando: true }).explicacao, TEXTO_SEM_TEMPO_REAL);
});

test('criando a sala, o botão fica desligado e mostra o andamento', () => {
  const estado = estadoDoBotaoCriar({ criando: true });
  assert.equal(estado.desabilitado, true);
  assert.match(estado.texto, /Criando a sala/);
  assert.equal(estado.explicacao, null);
});

test('com tempo real e parado, o botão fica ligado', () => {
  assert.deepEqual(estadoDoBotaoCriar(), { desabilitado: false, texto: 'Criar meu Quiz', explicacao: null });
});

test('enquanto o /health não responde, o botão espera desligado', () => {
  assert.deepEqual(estadoDoBotaoCriar({ tempoRealDesligado: null }), {
    desabilitado: true,
    texto: 'Criar meu Quiz',
    explicacao: TEXTO_CONFERINDO,
  });
});

test('nome: vazio, só espaços ou ausente não vale', () => {
  assert.equal(nomeValido(''), false);
  assert.equal(nomeValido('   '), false);
  assert.equal(nomeValido(null), false);
  assert.equal(nomeValido(undefined), false);
  assert.equal(nomeValido('Equipe Azul'), true);
});

test('o aviso de prazo usa o mesmo número do prazo', () => {
  assert.ok(TEXTO_SALA_NAO_FICOU_PRONTA.includes(`${PRAZO_DA_SALA_MS / 1000} segundos`));
});

test('link de convite sai do endereço do site, sem os parâmetros da página do host', () => {
  assert.equal(linkDeConvite(new URL('https://quiz.exemplo/?utm=x#topo').origin, 'room-1'), 'https://quiz.exemplo/play?quizCode=room-1');
});

test('lista de equipes: não repete, ignora o host e retira quem saiu', () => {
  const azul = { clientId: 'a', nickname: 'Azul' };
  const lista = incluirEquipe(incluirEquipe(incluirEquipe([], azul), azul), { clientId: 'h', nickname: 'Prof', isHost: true });
  assert.deepEqual(lista, [azul]);
  assert.deepEqual(retirarEquipe(lista, 'a'), []);
});

test('lista de equipes com o que o servidor manda: aparecem todas, sem repetir quem veio pela presença', () => {
  const placar = createScoreboard();
  const doServidor = (id, nickname) => structuredClone(placar.addPlayer(id, { nickname }));
  let lista = incluirEquipe([], { clientId: 'a', nickname: 'Azul' });
  for (const equipe of [doServidor('a', 'Azul'), doServidor('b', 'Verde'), doServidor('c', 'Rosa')]) lista = incluirEquipe(lista, equipe);
  assert.deepEqual(lista.map((e) => e.nickname), ['Azul', 'Verde', 'Rosa']);
  assert.deepEqual(retirarEquipe(lista, 'b').map((e) => e.nickname), ['Azul', 'Rosa']);
});

test('sessão da página: 32 caracteres, diferente a cada abertura', () => {
  assert.match(novaSessao(), /^[0-9a-f]{32}$/);
  assert.notEqual(novaSessao(), novaSessao());
});
/* fim de sala.test.mjs */
