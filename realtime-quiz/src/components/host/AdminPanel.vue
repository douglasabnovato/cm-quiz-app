<template>
  <section class="alert alert-secondary admin-panel" aria-labelledby="painel-do-host">
    <h2 id="painel-do-host" class="alert-heading h4">Painel do host</h2>
    <hr />
    <button
      type="button"
      class="btn btn-dark btn-next"
      v-if="!isLastQuestion"
      :disabled="enviado"
      @click="showNextQuestion()"
    >
      Próxima pergunta
    </button>
    <button v-else type="button" class="btn btn-dark btn-next" @click="$emit('end-quiz-now')">
      Ver o placar final
    </button>
    <p v-if="falhou" class="falha-do-painel" role="alert">
      O pedido não chegou à sala. Confira a conexão e tente de novo.
    </p>
    <br />
    <button v-if="!isLastQuestion" type="button" class="btn btn-link end-btn" @click="endQuizNow()">
      Encerrar o quiz e mostrar o placar
    </button>
  </section>
</template>

<script>
export default {
  name: 'AdminPanel',
  props: ['hostAdminCh', 'prevQuestionNumber', 'isLastQuestion'],
  emits: ['end-quiz-now'],
  data() {
    return { enviado: false, falhou: false };
  },
  methods: {
    showNextQuestion() {
      this.enviado = true;
      this.falhou = false;
      this.hostAdminCh.publish('next-question', { prevQIndex: this.prevQuestionNumber - 1 }, erro => {
        if (erro) {
          this.enviado = false;
          this.falhou = true;
        }
      });
    },
    endQuizNow() {
      this.hostAdminCh.publish('end-quiz-now', {
        end: true
      });
      this.$emit('end-quiz-now');
    }
  }
};
</script>

<style scoped>
.admin-panel {
  width: 90%;
  margin: 20px auto;
  text-align: center;
}

.btn-next {
  margin-bottom: 20px;
}

/* Cor escura sobre o cinza do painel: o azul padrão do btn-link não chegava a 4,5:1. */
.end-btn {
  color: #014339;
  text-decoration: underline;
  font-size: 1rem;
  min-height: 44px;
  margin: 0px;
}

.falha-do-painel {
  color: #8a0019;
  font-weight: bold;
}
</style>
