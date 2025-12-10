<template>
  <div class="page">
    <h1>Redefinir Senha</h1>

    <form @submit.prevent="resetar">
      <input v-model="senha" type="password" placeholder="Nova senha" required />
      <button type="submit">Salvar nova senha</button>
    </form>

    <p>{{ mensagem }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api';

const route = useRoute();
const router = useRouter();

const senha = ref('');
const mensagem = ref('');

const resetar = async () => {
  try {
    const token = route.params.token;

    const res = await api.post(`/auth/reset-password/${token}`, {
  password: senha.value
});
   

    mensagem.value = res.data.message;

    setTimeout(() => router.push('/login'), 1500);
  } catch (err) {
    mensagem.value = err.response?.data?.message || 'Erro ao redefinir senha';
  }
};
</script>
