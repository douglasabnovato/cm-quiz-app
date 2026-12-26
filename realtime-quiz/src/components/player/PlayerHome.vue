<template>
  <div>
    <div v-if="!showQuestions && !didHostForceQuizEnd" class="player-home card">
      <div class="img-header">
        <a href="http://www.depa.eb.mil.br/" target="_blank">
          <img src="./assets/cm-1.png" class="card-img-top" alt="5º Desafio Global do Conhecimento" />
        </a>
      </div>
      <div v-if="conferindoSala" class="card-body" role="status">
        <h1 class="card-title h5">Sala do quiz</h1>
        <p class="card-text">Conferindo a sala…</p>
      </div>
      <div v-else-if="falhaNaSala" class="card-body">
        <h1 class="card-title h5">Sala do quiz</h1>
        <div class="alert alert-danger" role="alert">
          Não foi possível conferir a sala. Confira a conexão e tente de novo.
        </div>
        <button type="button" class="btn" @click="conferirSala()">
          Conferir a sala de novo
        </button>
      </div>
      <div v-else-if="!isRoomClosed" class="card-body">
        <h1 class="card-title h5">{{ didPlayerEnterRoom ? `Vamos, ${myNickname}!` : 'Entre no quiz' }}</h1>
        <template v-if="!didPlayerEnterRoom">
          <label for="nome-da-equipe" class="rotulo-nome">Nome da equipe</label>
          <p id="ajuda-nome-da-equipe" class="card-text">Insira o nome da sua equipe para identificarmos</p>
          <div class="nickname-input">
            <input
              class="form-control host-nickname"
              id="nome-da-equipe"
              aria-describedby="ajuda-nome-da-equipe"
              :aria-invalid="erroNome ? 'true' : null"
              v-model="myNickname"
              :maxlength="maximoDoNome"
              @keyup.enter="enterRoomWithNickname()"
            />
            <button
              type="button"
              class="btn"
              @click="enterRoomWithNickname()"
            >
              Entrar
            </button>
          </div>
          <p v-if="erroNome" class="erro-form" role="alert">{{ erroNome }}</p>
        </template>
        <template v-else>
          <OnlinePlayers
            :timer="timer"
            :onlinePlayersArr="onlinePlayersArr"
            :didHostStartGame="didHostStartGame"
          ></OnlinePlayers>
          <div v-if="!didHostStartGame">
            <hr />
            <small class="text-muted"
              >Esperando o host, <strong>{{ hostNickname }}</strong
              >, começar o quiz</small
            >
          </div>
        </template>
      </div>
      <div v-else class="card-body">
        <h1 class="card-title h5">Sala indisponível</h1>
        <p class="card-text">
          Esta sala não está mais disponível: o host saiu ou o quiz já começou.
          Peça um link novo ao host.
        </p>
      </div>
      <div class="card-footer text-muted div-black">
      </div>
    </div>
    <p v-if="hostFora && !showFinalScreen && !didHostForceQuizEnd" class="alert alert-warning" role="status">
      O host perdeu a conexão. Se ele não voltar em 30 segundos, o quiz termina com o placar atual.
    </p>
    <Question
      v-if="showQuestions && !showAnswer && !didHostForceQuizEnd"
      :newQuestion="newQuestion"
      :newChoices="newChoices"
      :newQuestionNumber="newQuestionNumber"
      :isLastQuestion="isLastQuestion"
      :questionTimer="questionTimer"
      :correctAnswerIndex="correctAnswerIndex"
      :showImg="showImg"
      :questionImgLink="questionImgLink"
      :isAdminView="false"
      :myInputCh="myInputCh"
      @player-answer="playerAnswer($event)"
    ></Question>
    <Answer
      v-if="showAnswer && !didHostForceQuizEnd"
      :correctAnswer="newChoices[correctAnswerIndex]"
      :didAnswerCorrectly="didAnswerCorrectly"
      :isAdminView="false"
    ></Answer>
    <Leaderboard
      v-if="showAnswer && !showFinalScreen && !didHostForceQuizEnd"
      :leaderboard="leaderboard"
      :finalScreen="false"
      :isPlayer="true"
    ></Leaderboard>
    <div class="live-stats" v-if="!showAnswer && showQuestions && !didHostForceQuizEnd">
      <LiveStats
        :numAnswered="numAnswered"
        :numPlaying="numPlaying"
      ></LiveStats>
    </div>
    <template v-if="didHostForceQuizEnd">
      <div class="alert alert-danger alert-quiz-ended" role="alert">
        <h1 class="h4">Este quiz terminou.</h1>
        O host encerrou o quiz ou saiu. Para jogar de novo, peça um link novo ao host.
      </div>
    </template>
    <template v-if="showFinalScreen">
      <div v-if="!didHostForceQuizEnd" class="quiz-end-player">
        O quiz terminou
      </div>
      <div>
        <Leaderboard
          :isPlayer="true"
          :leaderboard="leaderboard"
          :finalScreen="true"
        ></Leaderboard>
      </div>
    </template>
  </div>
</template>

<script>
import Question from '../common/Question.vue';
import Answer from '../common/Answer.vue';
import OnlinePlayers from '../common/OnlinePlayers.vue';
import LiveStats from '../common/LiveStats.vue';
import Leaderboard from '../common/Leaderboard.vue';

import axios from 'axios';
import { markRaw } from 'vue';
import { MAXIMO_DO_NOME, incluirEquipe, nomeValido, retirarEquipe } from '../../sala.js';
export default {
  name: 'WaitingArea',
  /* tempoRealDesligado vem do App para todas as rotas; declarada para não virar atributo no HTML. */
  props: ['realtime', 'tempoRealDesligado'],
  components: {
    Question,
    Answer,
    OnlinePlayers,
    LiveStats,
    Leaderboard
  },
  data() {
    return {
      isRoomClosed: null,
      conferindoSala: true,
      falhaNaSala: false,
      erroNome: null,
      maximoDoNome: MAXIMO_DO_NOME,
      hostFora: false,
      quizRoomCode: null,
      myQuizRoomCh: null,
      myInputCh: null,
      headerImgLink:
        'https://user-images.githubusercontent.com/5900152/108396467-c713bc00-720e-11eb-95d8-a5f9e571b153.png',
      myNickname: '',
      myAvatarColor: null,
      didPlayerEnterRoom: false,
      onlinePlayersArr: [],
      hostNickname: null,
      didHostStartGame: false,
      timer: null,
      showQuestions: false,
      newQuestion: null,
      newChoices: null,
      newQuestionNumber: null,
      isLastQuestion: null,
      questionTimer: 30,
      correctAnswerIndex: null,
      showAnswer: false,
      myClientId: null,
      didAnswerCorrectly: null,
      clickedPlayerQuestionIndex: null,
      clickedPlayerAnswerIndex: null,
      showImg: false,
      questionImgLink: null,
      didHostForceQuizEnd: false,
      numAnswered: 0,
      numPlaying: 0,
      leaderboard: null,
      showFinalScreen: false
    };
  },
  methods: {
    subscribeToQuizRoomChEvents() {
      this.myQuizRoomCh.subscribe('new-player', msg => {
        this.handleNewPlayerEntered(msg);
      });
      this.myQuizRoomCh.subscribe('player-left', msg => {
        this.onlinePlayersArr = retirarEquipe(this.onlinePlayersArr, msg.data.clientId);
      });
      this.myQuizRoomCh.subscribe('entry-refused', msg => {
        if (msg.data.clientId === this.realtime.auth.clientId) this.sairPorAtraso();
      });
      this.myQuizRoomCh.subscribe('host-away', () => {
        this.hostFora = true;
      });
      this.myQuizRoomCh.subscribe('host-back', () => {
        this.hostFora = false;
      });
      this.myQuizRoomCh.subscribe('start-quiz-timer', msg => {
        this.didHostStartGame = true;
        this.timer = msg.data.countDownSec;
      });
      this.myQuizRoomCh.subscribe('new-question', msg => {
        this.handleNewQuestionReceived(msg);
      });
      this.myQuizRoomCh.subscribe('question-timer', msg => {
        this.questionTimer = msg.data.countDownSec;
        if (this.questionTimer < 0) {
          this.questionTimer = 30;
        }
      });
      this.myQuizRoomCh.subscribe('correct-answer', msg => {
        this.handleCorrectAnswerReceived(msg);
      });
      this.myQuizRoomCh.subscribe('quiz-ending', msg => {
        this.handleQuizEnding(msg);
      });
      this.myQuizRoomCh.subscribe('live-stats-update', msg => {
        this.numAnswered = msg.data.numAnswered;
        this.numPlaying = msg.data.numPlaying;
      });
      this.myQuizRoomCh.subscribe('full-leaderboard', msg => {
        this.leaderboard = msg.data.leaderboard;
      });
    },
    handleNewPlayerEntered(msg) {
      const equipe = msg.data.newPlayerState;
      if (equipe.isHost) this.hostNickname = equipe.nickname;
      this.onlinePlayersArr = incluirEquipe(this.onlinePlayersArr, equipe);
    },
    /* O quiz começou entre abrir a página e apertar "Entrar": mostra a sala fechada, em vez de jogar fora do placar. */
    sairPorAtraso() {
      this.myQuizRoomCh.unsubscribe();
      this.myQuizRoomCh.presence.leave();
      this.didPlayerEnterRoom = false;
      this.showQuestions = false;
      this.isRoomClosed = true;
    },
    handleNewQuestionReceived(msg) {
      this.showQuestions = true;
      this.showAnswer = false;
      this.newQuestionNumber = msg.data.questionNumber;
      this.newQuestion = msg.data.question;
      this.newChoices = msg.data.choices;
      this.isLastQuestion = msg.data.isLastQuestion;
      this.showImg = msg.data.showImg;
      this.questionImgLink = msg.data.imgLink;
      this.numAnswered = msg.data.numAnswered;
      this.numPlaying = msg.data.numPlaying;
    },
    handleCorrectAnswerReceived(msg) {
      if (this.newQuestionNumber == msg.data.questionNumber) {
        this.correctAnswerIndex = msg.data.correctAnswerIndex;
        if (
          this.newQuestionNumber - 1 == this.clickedPlayerQuestionIndex &&
          this.clickedPlayerAnswerIndex == this.correctAnswerIndex
        ) {
          this.didAnswerCorrectly = true;
        } else {
          this.didAnswerCorrectly = false;
        }
        this.showAnswer = true;
      }
      if (this.isLastQuestion) {
        this.showFinalScreen = true;
      }
    },
    handleQuizEnding(msg) {
      this.didHostForceQuizEnd = true;
      if (msg.data && msg.data.leaderboard) {
        this.leaderboard = msg.data.leaderboard;
        this.showFinalScreen = true;
      }
    },
    setUpMyChannel() {
      /* O clientId só existe depois do token; o canal de respostas depende dele (permissão por clientId). */
      const ligar = () => {
        this.myClientId = this.realtime.auth.clientId;
        this.myInputCh = markRaw(this.realtime.channels.get(
          `${this.quizRoomCode}:player-ch-${this.myClientId}`
        ));
      };
      if (this.realtime.auth.clientId) {
        ligar();
      } else {
        this.realtime.connection.once('connected', ligar);
      }
    },
    /* Pergunta ao servidor se a sala aceita equipes; falha de rede vira aviso com nova tentativa. */
    conferirSala() {
      this.conferindoSala = true;
      this.falhaNaSala = false;
      return axios
        .get('/checkRoomStatus', { params: { quizCode: this.quizRoomCode } })
        .then(resposta => {
          this.isRoomClosed = resposta.data.isRoomClosed;
        })
        .catch(() => {
          this.falhaNaSala = true;
        })
        .finally(() => {
          this.conferindoSala = false;
        });
    },
    enterRoomWithNickname() {
      if (!nomeValido(this.myNickname)) {
        this.erroNome = 'Escreva o nome da equipe para entrar.';
        return;
      }
      this.erroNome = null;
      this.myNickname = this.myNickname.trim();
      /* Ouvir antes de entrar: a sala pode responder na hora. */
      this.subscribeToQuizRoomChEvents();
      this.myQuizRoomCh.presence.enter({
        nickname: this.myNickname,
        avatarColor: this.myAvatarColor,
        isHost: false
      });
      this.didPlayerEnterRoom = true;
      this.getExistingPresenceSet();
      this.setUpMyChannel();
    },
    getExistingPresenceSet() {
      this.myQuizRoomCh.presence.get((err, players) => {
        if (!err) {
          for (let i = 0; i < players.length; i++) {
            let { nickname, avatarColor, isHost } = players[i].data;
            if (!isHost) {
              this.onlinePlayersArr = incluirEquipe(this.onlinePlayersArr, {
                clientId: players[i].clientId,
                nickname,
                avatarColor,
                isHost
              });
            } else {
              this.hostNickname = nickname;
            }
          }
        } else {
          console.log(err);
        }
      });
    },
    playerAnswer(obj) {
      this.clickedPlayerQuestionIndex = obj.questionIndex;
      this.clickedPlayerAnswerIndex = obj.playerAnswerIndex;
    }
  },
  created() {
    this.quizRoomCode = this.$route.query.quizCode;
    this.conferirSala();
    this.myQuizRoomCh = markRaw(this.realtime.channels.get(
      `${this.quizRoomCode}:primary`
    ));
    this.myAvatarColor =
      '#' +
      Math.random()
        .toString(16)
        .slice(-6);
  },
  beforeUnmount() {
    if (this.myQuizRoomCh) {
      this.myQuizRoomCh.presence.leave();
    }
    this.questionTimer = 30;
  }
};
</script>

<style scoped>
.alert-quiz-ended {
  width: 60%;
  margin: 20px auto;
  text-align: center;
}
.player-home {
  margin: 0px auto;
  text-align: center;
  width: 60%;
}
.nickname-input {
  display: flex;
  justify-content: space-evenly;
  width: 50%;
  text-align: center;
  margin: 0 auto;
}

.rotulo-nome {
  display: block;
  font-weight: bold;
}
.erro-form {
  color: #b00020;
  font-weight: bold;
  margin-top: 8px;
}

.player-leaderboard {
  width: 40%;
}

button {
  min-height: 44px;
  background: rgba(43, 107, 79);
  background: linear-gradient(90deg,
      rgba(43, 107, 79, 1) 75%,
      rgba(1, 67, 57, 1) 100%);
  border: 1px solid #ffffff;
  color: #ffffff;
}

button:hover {
  background: rgba(179, 210, 194);
  color: rgba(1, 67, 57);
  border: 1px solid rgba(1, 67, 57);
}

button:active {
  background: #ffffff;
  color: #e40000;
  border: 1px solid #e40000;
}

.img-header {
  width: 100%;
  background-color: rgba(179, 210, 194);
  border-bottom: 1px gray solid;
}

.card-img-top {
  width: 70%;
}

.div-black {
  background-color: rgba(179, 210, 194)-;
}

.link {
  color: #ffffff;
}

.live-stats {
  width: 50%;
  margin: 0px auto;
  text-align: center;
}

.quiz-end-player {
  /* Texto escuro sobre o verde do fundo: o branco dava menos de 3:1. */
  color: #1a1a1a;
  margin: auto;
  text-align: center;
  font-size: 2rem;
}

@media only screen and (max-width: 480px) {
  .player-home {
    margin: 0px auto;
    text-align: center;
    width: 90%;
  }
  .nickname-input {
    display: flex;
    justify-content: space-evenly;
    width: 70%;
    text-align: center;
    margin: 0 auto;
  }
  .alert-quiz-ended {
    width: 90%;
    margin: 20px auto;
    text-align: center;
  }
  .live-stats {
    width: 100%;
    margin: 20px auto;
    text-align: center;
  }
}
</style>
