<template>
  <!-- Navbar fixa -->
 <navbar/>

  <!-- Conteúdo principal -->
  <div class="principal">
    <p class="descricao">Escolha um jogo abaixo para começar a se divertir!</p>

    <div class="jogos-container">
      <router-link to="/jogo-snake" class="card-jogo">
        <h2>🐍 Snake Game</h2>
        <p>Versão clássica do jogo da cobrinha.</p>
      </router-link>

      <router-link to="/jogo-tetris" class="card-jogo">
        <h2>🧱 Tetris</h2>
        <p>Organize blocos e marque o máximo de pontos.</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import navbar from "../components/navbar.vue";

// Estado do usuário logado
const user = ref(null);
const router = useRouter();

function setUser(data) {
  user.value = data;
}

function goToPerfil() {
  router.push({ name: "Perfil" });
}

onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return;

    const { data } = await axios.get("http://localhost:5000/api/me", {
      headers: { Authorization: `Bearer ${token}` }
    });

    setUser(data);
  } catch (err) {
    console.error("Erro ao buscar usuário logado:", err);
  }
});
</script>

<style scoped>
/* Navbar interna (opcional, mas útil se quiser personalizar) */
/* === FUNDO === */
.principal {
  text-align: center;
  padding: 30px;
  padding-top: 200px; /* espaço para navbar fixa */
  font-family: 'PressStart', 'Arial Black', sans-serif;
  background: #2c2c2c;
  min-height: 100vh;
  color: #ffcc00;
}

/* Descrição */
.descricao {
  font-size: 18px;
  color: #ffcc00;
  margin-bottom: 30px;
  text-shadow: 1px 1px 0 #111;
}

/* Container de jogos */
.jogos-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  padding: 20px;
}

/* Card dos jogos */
.card-jogo {
  background: #111;
  border-radius: 12px;
  padding: 20px;
  text-decoration: none;
  color: #ffcc00;
  box-shadow: 5px 5px 0 #111, inset -2px -2px 0 #444;
  border: 2px solid #333;
  transition: 0.2s;
  font-family: 'PressStart', 'Arial Black', sans-serif;
}

.card-jogo h2 {
  margin: 0;
  font-size: 18px;
  color: #ff6600;
}

.card-jogo p {
  margin-top: 8px;
  color: #ffcc00;
}

.card-jogo:hover {
  transform: translateY(-5px);
  border-color: #ff6600;
  box-shadow: 0 6px 14px rgba(0,0,0,0.3);
}

</style>
