<template>
  <div class="ranking-box">
    <h3> Top 10 Gamers</h3>

    <ul>
      <li 
        v-for="(player, i) in ranking" 
        :key="player._id"
        :class="{ highlight: player._id === currentUserId }"
      >
        <span class="pos">{{ i + 1 }}°</span>

        <img 
          v-if="player.avatar"
          :src="player.avatar"
          class="avatar"
        />
        <div v-else class="avatar placeholder"></div>

        <span class="name">{{ player.name }}</span>

        <span class="score">{{ player.highScore }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const ranking = ref([]);
const currentUserId = localStorage.getItem("userId");

async function loadRanking() {
  try {
    const { data } = await axios.get("http://localhost:5000/api/ranking");
    ranking.value = data;
  } catch (e) {
    console.error("Erro ao carregar ranking:", e);
  }
}

onMounted(() => {
  loadRanking();
  setInterval(loadRanking, 5000);
});
</script>


<style>
.ranking-box {
  width: 260px;
  background: #111;
  padding: 15px;
  border-radius: 8px;
  color: white;
  box-shadow: 0 0 20px rgba(0,255,115,0.4);
  font-family: 'PressStart';
  font-size: 10px; /* escolha um tamanho que caiba */
}

.ranking-box h3 {
  text-align: center;
  margin-bottom: 12px;
  color: #00ff73;
  font-family: 'PressStart';
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

li {
  display: flex;
  align-items: center;
  background: #1a1a1a;
  padding: 6px;
  border-radius: 6px;
  margin-bottom: 6px;
}

li.highlight {
  background: #003d1f !important;
  border: 1px solid #00ff73;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  margin: 0 8px;
}

.avatar.placeholder {
  background: gray;
}

.pos {
  width: 28px;
  font-weight: bold;
  color: #00ff73;
}

.name {
  flex: 1;
}

.score {
  font-weight: bold;
  color: #00ff73;
}
</style>
