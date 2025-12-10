<template>
  <div class="home">
    <h1>Bem-vindo!</h1>

    <div class="buttons">
      <button @click="goTo('cadastro')">Cadastrar</button>
      <button @click="goTo('login')">Login</button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goTo(route) {
  router.push(`/${route}`)
}
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  gap: 20px;
}

.buttons {
  display: flex;
  gap: 15px;
}

button {
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  border: none;
  background-color: #42b883;
  color: white;
  border-radius: 6px;
  transition: 0.2s;
}

button:hover {
  background-color: #33996c;
}
</style>
