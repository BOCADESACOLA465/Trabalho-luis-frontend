<template>
  <div class="login-page">
    <h1>Login</h1>

    <form @submit.prevent="login">
      <input v-model="form.email" type="email" placeholder="Email" required />
      <input v-model="form.password" type="password" placeholder="Senha" required />

      <button type="submit">Entrar</button>
    </form>

    <p v-if="mensagem" class="mensagem">{{ mensagem }}</p>

    <p class="cadastro-link">
      Ainda não tem uma conta?
      <router-link to="/cadastro">Cadastre-se aqui</router-link>
    </p>
    
    <p>
  <router-link to="/forgot-password">Esqueci minha senha</router-link>
</p>

  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api'; // sua instância axios configurada

export default {
  name: 'Login',
  setup() {
    const router = useRouter();
    const form = ref({ email: '', senha: '' });
    const mensagem = ref('');

    const login = async () => {
      try {
        const response = await api.post('/auth/login', form.value);

        // Salva token no localStorage
        localStorage.setItem('token', response.data.token);

        // Redireciona para Principal.vue
        router.push('/principal');
      } catch (error) {
        if (error.response && error.response.data && error.response.data.message) {
          mensagem.value = error.response.data.message;
        } else {
          mensagem.value = 'Erro ao efetuar login.';
        }
        console.error(error);
      }
    };

    return { form, mensagem, login };
  }
};
</script>

<style scoped>
.login-page {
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
  color: #d9534f;
}

.cadastro-link {
  font-size: medium;
  margin-top: 1rem;
  text-align: center;
}

.cadastro-link a {
  color: #007BFF;
  text-decoration: none;
}

.cadastro-link a:hover {
  text-decoration: underline;
}
</style>
