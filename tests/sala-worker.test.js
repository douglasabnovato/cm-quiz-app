/*
 * sala-worker.test.js · a worker da sala de verdade, ligada à central local (sem Ably): pedido repetido de sala,
 * entrada atrasada, queda e volta de equipe e de host, clique repetido em "Próxima pergunta" e placar no fim.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHub } = require('../lib/tempo-real-local');
const { createRoomRegistry } = require('../lib/room-registry');
const { clientIdDaSessao, generateNewQuizRoom } = require('../server');
const perguntas = require('../quiz-default-questions');

process.env.QUIZ_VOLTA_DO_HOST_MS = '1500';
const SALA = 'room-teste';
const pausa = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Espera a condição virar verdade. */
async function ate(condicao, oQue, limite = 12000) {
  const fim = Date.now() + limite;
  while (!condicao()) {
    if (Date.now() > fim) assert.fail(`não aconteceu a tempo: ${oQue}`);
    await pausa(25);
  }
}

/* Uma pessoa conectada à central, que guarda o que a sala publica. */
function pessoa(hub, clientId) {
  const vistos = [];
  let conexaoId;
  const p = {
    vistos,
    de: (nome) => vistos.filter((e) => e.nome === nome).map((e) => e.dados),
    abrir() {
      conexaoId = hub.conectar({ clientId, entregar: (e) => e.tipo === 'mensagem' && vistos.push(e) }).conexaoId;
      hub.executar(conexaoId, { op: 'anexar', canal: `${SALA}:primary` });
      return p;
    },
    entrar(dados) {
      hub.executar(conexaoId, { op: 'entrar', canal: `${SALA}:primary`, dados });
      return p;
    },
    cair: () => hub.desconectar(conexaoId),
    mandar: (canal, nome, dados) => hub.executar(conexaoId, { op: 'publicar', canal: `${SALA}:${canal}`, nome, dados }),
    responder: (indice, resposta) => p.mandar(`player-ch-${clientId}`, 'player-answer', { questionIndex: indice, playerAnswerIndex: resposta }),
  };
  return p;
}

test('jogo com queda, volta, entrada atrasada e clique repetido', { timeout: 60000 }, async () => {
  const hub = createHub();
  const registry = createRoomRegistry();
  const host = pessoa(hub, 'host').abrir();
  generateNewQuizRoom(registry, 'Professora', SALA, 'host', hub);
  await ate(() => host.de('thread-ready').length === 1, 'sala pronta');
  host.entrar({ nickname: 'Professora', isHost: true });

  /* Quem tem o link pede a mesma sala como se fosse host: nada muda. */
  generateNewQuizRoom(registry, 'Intruso', SALA, 'intruso', hub);

  const azul = pessoa(hub, 'azul').abrir().entrar({ nickname: 'Azul' });
  const verde = pessoa(hub, 'verde').abrir().entrar({ nickname: 'Verde' });
  const sai = pessoa(hub, 'sai').abrir().entrar({ nickname: 'Desistente' });
  await ate(() => registry.stats().players === 3, 'três equipes na sala');
  sai.cair();
  await ate(() => host.de('player-left').some((d) => d.clientId === 'sai'), 'saída antes da largada');
  assert.equal(host.de('thread-ready').length, 1);

  host.mandar('host', 'start-quiz', { start: true });
  await ate(() => azul.de('new-question').length === 1, 'primeira pergunta');

  const atrasada = pessoa(hub, 'atrasada').abrir().entrar({ nickname: 'Atrasada' });
  await ate(() => atrasada.de('entry-refused').some((d) => d.clientId === 'atrasada'), 'aviso à equipe atrasada');

  azul.responder(0, perguntas[0].correct);
  await ate(() => host.de('live-stats-update').some((d) => d.numAnswered === 1), 'resposta da Azul contada');
  azul.cair();
  verde.responder(0, (perguntas[0].correct + 1) % 4);
  await ate(() => host.de('full-leaderboard').length === 1, 'placar da primeira pergunta');
  assert.deepEqual(host.de('full-leaderboard')[0].leaderboard, [{ nickname: 'Azul', score: 5 }, { nickname: 'Verde', score: 0 }]);

  azul.abrir().entrar({ nickname: 'Azul' });
  await pausa(100);
  host.mandar('host', 'next-question', { prevQIndex: 0 });
  host.mandar('host', 'next-question', { prevQIndex: 0 });
  await ate(() => azul.de('new-question').length === 2, 'segunda pergunta');
  await pausa(300);
  assert.equal(host.de('new-question').length, 2);
  assert.equal(host.de('new-question')[1].numPlaying, 2);

  /* O host cai e volta no prazo: o jogo segue. */
  host.cair();
  await ate(() => azul.de('host-away').length === 1, 'aviso de host fora');
  host.abrir().entrar({ nickname: 'Professora', isHost: true });
  await ate(() => azul.de('host-back').length === 1, 'aviso de host de volta');
  azul.responder(1, perguntas[1].correct);
  verde.responder(1, perguntas[1].correct);
  await ate(() => host.de('full-leaderboard').length === 2, 'placar da segunda pergunta');

  /* O host cai e não volta: a sala termina, e as equipes recebem o placar. */
  host.cair();
  await ate(() => azul.de('quiz-ending').length === 1, 'fim por falta de host');
  assert.deepEqual(azul.de('quiz-ending')[0].leaderboard, [{ nickname: 'Azul', score: 10 }, { nickname: 'Verde', score: 5 }]);
  await ate(() => registry.stats().rooms === 0, 'sala fora do registro');
});

test('a mesma página recebe sempre o mesmo clientId, e o segredo não aparece nele', () => {
  const sessao = '0b9f2c1e-1111-4222-8333-444455556666';
  assert.equal(clientIdDaSessao(sessao), clientIdDaSessao(sessao));
  assert.match(clientIdDaSessao(sessao), /^id-[0-9a-f-]{36}$/);
  assert.ok(!clientIdDaSessao(sessao).includes('0b9f2c1e'));
  assert.notEqual(clientIdDaSessao(sessao), clientIdDaSessao(`${sessao}x`));
  assert.notEqual(clientIdDaSessao(undefined), clientIdDaSessao(undefined));
  assert.notEqual(clientIdDaSessao('curto'), clientIdDaSessao('curto'));
});
test('volta antes de a queda ser notada: a conexão antiga, ao cair, não tira a equipe da presença', () => {
  const hub = createHub();
  const antiga = hub.conectar({ clientId: 'azul', entregar: () => {} }).conexaoId;
  hub.executar(antiga, { op: 'entrar', canal: 'x:primary', dados: { nickname: 'Azul' } });
  const nova = hub.conectar({ clientId: 'azul', entregar: () => {} }).conexaoId;
  hub.executar(nova, { op: 'entrar', canal: 'x:primary', dados: { nickname: 'Azul' } });
  hub.desconectar(antiga);
  assert.deepEqual(hub.executar(nova, { op: 'membros', canal: 'x:primary' }), [{ clientId: 'azul', data: { nickname: 'Azul' } }]);
  hub.desconectar(nova);
  const outra = hub.conectar({ entregar: () => {} }).conexaoId;
  assert.deepEqual(hub.executar(outra, { op: 'membros', canal: 'x:primary' }), []);
});
/* fim de sala-worker.test.js */
