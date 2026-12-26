<template>
  <div>
    <div v-if="didHostStartGame">
      <p class="h1">O quiz começa em</p>
      <p class="display-3">{{ timer }}</p>
    </div>
    As equipes aparecem aqui assim que entrarem
    <div class="online-players">
      <div
        v-for="player in onlinePlayersArr"
        :key="player.clientId"
        :style="{ color: player.avatarColor }"
        class="player-avatar"
      >
        <figure class="figure">
          <i class="fas fa-user-circle fa-3x" aria-hidden="true"></i>
          <figcaption class="figure-caption">
            {{ player.nickname }}
          </figcaption>
        </figure>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: ['timer', 'onlinePlayersArr', 'didHostStartGame']
};
</script>

<style scoped>
.online-players {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  flex-wrap: wrap;
  align-content: center;
  margin: 20px auto;
  max-width: 80%;
}

.player-avatar {
  width: 90px;
  min-height: 70px;
  margin: 0 4px;
  overflow-wrap: anywhere;
}

button {
  margin: 5px;
  width: 60%;
  font-size: 20px;
  background: rgb(255, 84, 22);
  background: linear-gradient(
    90deg,
    rgba(255, 84, 22, 1) 75%,
    rgba(228, 0, 0, 1) 100%
  );
  border: 1px solid #ffffff;
}

button:hover {
  background: #ffffff;
  color: #e40000;
  border: 1px solid #e40000;
}

@media only screen and (max-width: 480px) {
  .online-players {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: row;
    flex-wrap: wrap;
    align-content: center;
    margin: 20px auto;
    max-width: 80%;
  }
}
</style>
