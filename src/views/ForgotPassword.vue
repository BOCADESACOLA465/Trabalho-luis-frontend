<template>
  <div class="page">
    <h1>Recuperar Senha</h1>

    <form @submit.prevent="enviarEmail">
      <input v-model="email" type="email" placeholder="Seu e-mail" required />
      <button type="submit">Enviar link de recuperação</button>
    </form>

    <p>{{ mensagem }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '../services/api';

const email = ref('');
const mensagem = ref('');

const enviarEmail = async () => {
  try {
    const res = await api.post('/auth/forgot-password', { email: email.value });

    mensagem.value = res.data.message;
  } catch (err) {
    mensagem.value = err.response?.data?.message || 'Erro ao enviar';
  }
};
</script>
