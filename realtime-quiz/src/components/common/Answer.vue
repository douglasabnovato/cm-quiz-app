<template>
  <div class="card alert answer-div answer-card" :class="cardColorClass" :role="isAdminView ? null : 'alert'">
    <div class="answer-eval" v-if="!isAdminView">
      <i
        class="fas"
        :class="didAnswerCorrectly ? 'fa-check-circle' : 'fa-times-circle'"
        aria-hidden="true"
      ></i>
      {{ evalMessage }}
    </div>
    <hr v-if="!isAdminView" />
    <p class="h5">A resposta é</p>
    <!-- No host, a resposta fica dentro da pergunta (h1): aqui ela é h2. -->
    <component :is="isAdminView ? 'h2' : 'h1'" class="card-title answer-text h2">{{ correctAnswer }}</component>
  </div>
</template>

<script>
export default {
  name: 'Answer',
  props: ['correctAnswer', 'isAdminView', 'didAnswerCorrectly'],
  data() {
    return {
      evalMessage:
        this.didAnswerCorrectly === true ? 'Resposta certa' : 'Resposta errada',
      cardColorClass: null,
      viewType:
        this.isAdminView == true ? 'answer-card-host' : 'answer-card-player'
    };
  },
  methods: {},
  created() {
    if (this.isAdminView) {
      this.cardColorClass = 'alert-secondary';
    } else {
      this.cardColorClass = this.didAnswerCorrectly
        ? 'alert-success'
        : 'alert-danger';
    }
  }
};
</script>

<style scoped>
.answer-card {
  width: 60%;
  margin: 20px auto;
  text-align: center;
}

.answer-eval {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}
.answer-div {
  padding: 10px;
}

.answer-text {
  margin: 20px;
  overflow-wrap: anywhere;
}

@media only screen and (max-width: 480px) {
  .answer-card {
    width: 90%;
    margin: 20px auto;
    text-align: center;
  }
}
</style>
