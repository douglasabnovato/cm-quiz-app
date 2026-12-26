<template>
  <div class="card" :class="viewType">
    <div class="card-header">Pergunta {{ newQuestionNumber }}</div>
    <h1 ref="titulo" tabindex="-1" class="question-div card-title h2">{{ newQuestion }}</h1>
    <div class="img-div" v-if="showImg">
      <img
        :src="questionImgLink"
        class="img-fluid q-img"
        alt="Imagem da pergunta"
      />
    </div>
    <Answer
      v-if="showAnswer"
      :correctAnswer="newChoices[correctAnswerIndex]"
      :isAdminView="true"
    ></Answer>
    <div class="card-body" v-if="!showAnswer">
      <div class="choices-container" v-if="!answerSubmitted && !isAdminView">
        <button
          type="button"
          class="btn btn-outline-dark choice-btn"
          v-for="(choice, index) in newChoices"
          :key="choice"
          @click="sendMyAnswer(choice, index)"
        >
          {{ choice }}
        </button>
      </div>
      <div class="choices-container" v-if="isAdminView">
        <div class="choice-div" v-for="choice in newChoices" :key="choice">
          {{ choice }}
        </div>
      </div>
      <div class="submitted-msg" role="status">
        <p v-if="answerSubmitted" class="h5">
          Resposta enviada. Esperando as outras equipes responderem…
        </p>
      </div>
    </div>
    <div v-if="!(isAdminView && showAnswer)" class="progress">
      <div
        class="progress-bar progress-bar-striped progress-bar-animated bg-dark"
        role="progressbar"
        aria-label="Tempo restante, em segundos"
        :style="{ width: (questionTimer / 30) * 100 + '%' }"
        :aria-valuenow="questionTimer"
        aria-valuemin="0"
        aria-valuemax="30"
      >
        {{ questionTimer }}
      </div>
    </div>
  </div>
</template>

<script>
import Answer from '../common/Answer.vue';

export default {
  name: 'Question',
  components: {
    Answer
  },
  props: [
    'isAdminView',
    'newQuestion',
    'newChoices',
    'newQuestionNumber',
    'isLastQuestion',
    'questionTimer',
    'correctAnswerIndex',
    'myInputCh',
    'showImg',
    'questionImgLink',
    'showAnswer',
    'correctAnswer'
  ],
  emits: ['player-answer'],
  data() {
    return {
      answerSubmitted: false,
      viewType:
        this.isAdminView == true
          ? 'questions-card-host'
          : 'questions-card-player'
    };
  },
  /* Na equipe, cada pergunta abre a tela de novo: o foco vai ao título, para o leitor de tela anunciar. */
  mounted() {
    if (!this.isAdminView) this.$refs.titulo.focus();
  },
  methods: {
    sendMyAnswer(choice, index) {
      if (!this.isAdminView) {
        this.answerSubmitted = true;
        /* O botão que tinha o foco some: o foco volta ao título. */
        this.$refs.titulo.focus();
        this.$emit('player-answer', {
          questionIndex: this.newQuestionNumber - 1,
          playerAnswerIndex: index
        });
        this.myInputCh.publish('player-answer', {
          questionIndex: this.newQuestionNumber - 1,
          playerAnswerIndex: index,
          choice: choice
        });
      }
    }
  }
};
</script>

<style scoped>
.questions-card-player {
  width: 60%;
  margin: 20px auto;
  text-align: center;
}

.questions-card-host {
  width: 90%;
  margin: 20px auto;
  text-align: center;
}

.question-div {
  margin: 20px;
  overflow-wrap: anywhere;
}

/* O título só recebe foco pelo programa, nunca pelo Tab. */
.question-div:focus {
  outline: none;
}

.img-div {
  margin: 0 auto;
  max-width: 50%;
}

.q-img {
  max-height: 200px;
}

.choices-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.choice-btn {
  flex: 0 46%;
  min-height: 60px;
  margin: 2%;
}

.choice-div {
  flex: 0 46%;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  margin: 2%;
  border: thin solid gray;
}

.submitted-msg {
  text-align: center;
  margin: 0px auto;
  color: #595959;
}

@media only screen and (max-width: 480px) {
  .questions-card-player {
    width: 90%;
    margin: 10px auto;
    text-align: center;
  }

  .question-div {
    margin: 20px;
    font-size: 1.125rem;
  }

  .img-div {
    margin: 0 auto;
    max-width: 50%;
  }

  .q-img {
    max-height: 100px;
  }

  .choices-container {
    display: block;
  }

  .choice-btn {
    width: 96%;
    min-height: 60px;
    margin: 2%;
  }

  .choice-div {
    width: 96%;
    min-height: 60px;
    margin: 2%;
    border: gray;
  }
  .submitted-msg {
    text-align: center;
    margin: 0px auto;
    color: #595959;
  }
}
</style>
