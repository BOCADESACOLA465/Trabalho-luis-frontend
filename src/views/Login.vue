<template>
  <div class="login-page">

    <div class="login-box crt">
      <h1 class="titulo">Login</h1>

      <form @submit.prevent="login">
        <input v-model="form.email" type="email" placeholder="Email" required />
        <input v-model="form.password" type="password" placeholder="Senha" required />

        <button type="submit" class="btn pixel">Entrar</button>
      </form>

      <p v-if="mensagem" class="mensagem">{{ mensagem }}</p>

      <p class="cadastro-link">
        Ainda não tem uma conta?
        <router-link to="/cadastro">Cadastre-se aqui</router-link>
      </p>

      <p class="forgot">
        <router-link to="/forgot-password">Esqueci minha senha</router-link>
      </p>
    </div>

  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

export default {
  name: 'Login',
  setup() {
    const router = useRouter();
    const form = ref({ email: '', password: '' }); // 🔹 Usar "password" conforme backend
    const mensagem = ref('');

    const login = async () => {
      try {
        const response = await api.post('/auth/login', form.value);

        localStorage.setItem('token', response.data.token);
        router.push('/principal');
      } catch (error) {
        if (error.response?.data?.message) {
          mensagem.value = error.response.data.message;
        } else {
          mensagem.value = 'Erro ao efetuar login.';
        }
        console.error('Erro no login:', error);
      }
    };

    return { form, mensagem, login };
  }
};
</script>

<style scoped>
/* ----- FUNDO DA PÁGINA COM BLUR ----- */
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  padding: 20px;

  position: relative;
  overflow: hidden;
}

/* Imagem + blur */
.login-page::before {
  content: "";
  position: absolute;
  inset: 0;

  background-image: url('/img/fundo1.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  filter: blur(6px);
  transform: scale(1.05);
  z-index: 0;
}

/* Camada escura */
.login-page::after {
  content: "";
  position: absolute;
  inset: 0;

  background: rgba(0, 0, 0, 0.55);
  z-index: 1;
}

/* ----- CAIXA ----- */
.login-box {
  position: relative;
  z-index: 2;

  background: rgba(17, 17, 17, 0.75);
  padding: 40px;
  width: 100%;
  max-width: 450px;
  border-radius: 12px;
  border: 3px solid #333;
  box-shadow: 8px 8px 0 #000, inset -3px -3px 0 #444;

  backdrop-filter: blur(3px);
  animation: fadeIn 0.7s ease;

  text-align: center;
}

/* ----- EFEITO CRT ----- */
.crt {
  position: relative;
  overflow: hidden;
}

.crt::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    to bottom,
    rgba(255,255,255,0.05) 0px,
    rgba(255,255,255,0.05) 1px,
    rgba(0,0,0,0) 2px
  );
  z-index: 3;
  pointer-events: none;
}

.crt::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.3) 70%);
  mix-blend-mode: overlay;
  z-index: 3;
  pointer-events: none;
}

/* ----- TÍTULO ----- */
.titulo {
  font-family: 'PressStart', 'Arial Black', sans-serif;
  font-size: 22px;
  color: #ff6600;
  text-shadow: 2px 2px 0 #000;
  margin-bottom: 20px;
}

/* ----- INPUTS ----- */
input {
  width: 100%;
  padding: 12px;
  margin-bottom: 15px;
  border-radius: 8px;
  border: 2px solid #444;
  background: #1a1a1a;
  color: #ffcc00;
  font-family: 'PressStart', sans-serif;
  font-size: 12px;
  box-shadow: inset -3px -3px 0 #333;
}

/* ----- BOTÃO RETRÔ ----- */
.btn {
  width: 100%;
  padding: 15px;
  cursor: pointer;

  border-radius: 8px;
  border: 2px solid #444;
  background: #222;
  color: #ffcc00;

  font-family: 'PressStart', 'Arial Black', sans-serif;
  font-size: 14px;

  box-shadow: 4px 4px 0 #000;
  transition: 0.2s;
}

.pixel:hover {
  transform: translateY(-4px);
  background: #ff6600;
  color: #111;
  border-color: #ffcc00;
  box-shadow: 0 6px 14px rgba(0,0,0,0.5);
}

/* ----- MENSAGEM DE ERRO ----- */
.mensagem {
  margin-top: 1rem;
  color: #ff4444;
  font-family: 'PressStart', sans-serif;
  font-size: 12px;
}

/* ----- LINKS ----- */
.cadastro-link,
.forgot {
  margin-top: 15px;
  color: #ffcc00;
  font-family: 'PressStart', sans-serif;
  font-size: 12px;
}

a {
  color: #ff6600;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

/* ----- ANIMAÇÃO ----- */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
