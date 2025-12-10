<template>
  <div class="pagina-inicial">
    <h1>Cadastro</h1>

    <form @submit.prevent="cadastrar">
     <input v-model="form.name" placeholder="Nome" required />
<input v-model="form.email" placeholder="Email" type="email" required />
<input v-model="form.password" placeholder="Senha" type="password" required />

      <button type="submit">Criar Conta</button>
    </form>

    <p v-if="mensagem" class="mensagem">{{ mensagem }}</p>

    <p class="login-link">
      Já tem uma conta?
      <router-link to="/login">Faça login aqui</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '../services/api';

const form = ref({ name: '', email: '', password: '' });
const mensagem = ref('');

const cadastrar = async () => {
  try {
    const response = await api.post('/auth/cadastro', form.value);

    // Salvar token no localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }

    // Mensagem de sucesso
    mensagem.value = response.data.message || 'Cadastro realizado com sucesso!';

    // Limpar formulário
    form.value = { name: '', email: '', password: '' };

  } catch (e) {
    if (e.response && e.response.data && e.response.data.message) {
      mensagem.value = e.response.data.message;
    } else {
      mensagem.value = 'Erro no cadastro.';
    }
    console.error(e);
  }
};
</script>

<style scoped>
.pagina-inicial {
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #f9f9f9;
}

h1 {
  text-align: center;
  margin-bottom: 1rem;
}

input {
  display: block;
  width: 100%;
  margin-bottom: 1rem;
  padding: 0.5rem;
  border-radius: 4px;
  border: 1px solid #ccc;
}

button {
  width: 100%;
  padding: 0.6rem;
  border: none;
  border-radius: 4px;
  background-color: #4CAF50;
  color: white;
  font-size: 1rem;
  cursor: pointer;
}

button:hover {
  background-color: #45a049;
}

.mensagem {
  margin-top: 1rem;
  text-align: center;
  color: #d9534f; /* vermelho para erro */
}

.login-link {
  margin-top: 1rem;
  text-align: center;
}

.login-link a {
  color: #007BFF;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
