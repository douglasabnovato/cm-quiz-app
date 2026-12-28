/* sala.js · regras puras da tela de criar sala (testadas com node:test em tests/sala.test.mjs). */

/* Tempo máximo para o servidor avisar que a sala está pronta (evento thread-ready). */
export const PRAZO_DA_SALA_MS = 20000;

export const TEXTO_SEM_TEMPO_REAL = 'Para criar a sala, o jogo ao vivo precisa estar ligado.';
export const TEXTO_SEM_NOME = 'Escreva o nome do host para criar a sala.';
export const TEXTO_CONFERINDO = 'Conferindo se o jogo ao vivo está ligado…';
export const TEXTO_SALA_NAO_FICOU_PRONTA =
  `A sala não ficou pronta em ${PRAZO_DA_SALA_MS / 1000} segundos. Confira a conexão e tente de novo.`;

/* Nome do host ou da equipe: não pode ser vazio nem só espaços. */
export function nomeValido(nome) {
  return typeof nome === 'string' && nome.trim().length > 0;
}

/*
 * Estado do botão "Criar meu Quiz": desligado sem tempo real e enquanto a sala nasce.
 * tempoRealDesligado null quer dizer que o /health ainda não respondeu.
 */
export function estadoDoBotaoCriar({ tempoRealDesligado = false, criando = false } = {}) {
  if (tempoRealDesligado === null) {
    return { desabilitado: true, texto: 'Criar meu Quiz', explicacao: TEXTO_CONFERINDO };
  }
  if (tempoRealDesligado) {
    return { desabilitado: true, texto: 'Criar meu Quiz', explicacao: TEXTO_SEM_TEMPO_REAL };
  }
  if (criando) {
    return { desabilitado: true, texto: 'Criando a sala…', explicacao: null };
  }
  return { desabilitado: false, texto: 'Criar meu Quiz', explicacao: null };
}
/* Limite do nome, igual ao do servidor (lib/quiz-engine.js corta em 30). */
export const MAXIMO_DO_NOME = 30;

export const TEXTO_SALA_ENCERROU =
  'A sala encerrou porque a conexão do host caiu. Crie outra sala e mande o link novo às equipes.';

/* Segredo desta abertura da página: com ele, o servidor devolve o mesmo clientId ao reconectar.
   getRandomValues funciona também em http na rede da escola, onde randomUUID não existe. */
export function novaSessao(cripto = globalThis.crypto) {
  return [...cripto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* Link das equipes a partir do endereço do site, sem os parâmetros da página do host. */
export function linkDeConvite(origem, sala) {
  return `${origem}/play?quizCode=${encodeURIComponent(sala)}`;
}

/* Lista de equipes sem repetir quem chega pela presença (com `clientId`) e pelo evento `new-player` (o servidor manda `id`). */
export function incluirEquipe(lista, equipe) {
  const clientId = equipe.clientId ?? equipe.id;
  if (equipe.isHost || lista.some((e) => e.clientId === clientId)) return lista;
  return [...lista, { ...equipe, clientId }];
}

export function retirarEquipe(lista, clientId) {
  return lista.filter((e) => e.clientId !== clientId);
}
/* fim de sala.js */
