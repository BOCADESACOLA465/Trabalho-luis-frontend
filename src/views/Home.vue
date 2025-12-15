<template>
  <div class="home">

    <div class="caixa crt">
      <h1 class="titulo"> Bem-vindo a NewGames!</h1>
      <p class="subtitulo">Entre para jogar e registrar seus recordes!</p>

      <div class="buttons">
        <button class="btn pixel" @click="goTo('cadastro')"> Cadastrar</button>
        <button class="btn pixel" @click="goTo('login')"> Login</button>
      </div>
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
/* ----- FUNDO ----- */
.home {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  font-family: 'PressStart', 'Arial Black', sans-serif;
  text-align: center;
  padding: 20px;

  /* Imagem de fundo */
  background-image: url('/img/backe.png');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;

  /* Escurece o fundo para dar contraste */
  position: relative;
}

.home::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
}

/* ----- CAIXA ----- */
.caixa {
  position: relative;
  z-index: 2;
  background: rgba(17, 17, 17, 0.75); /* caixa translúcida */
  padding: 40px;
  border-radius: 12px;
  border: 3px solid #333;
  box-shadow: 8px 8px 0 #000, inset -3px -3px 0 #444;
  max-width: 500px;
  width: 100%;
  animation: fadeIn 0.7s ease;
  backdrop-filter: blur(3px); /* leve blur */
}

/* ----- EFEITO CRT RETRÔ ----- */
.crt {
  position: relative;
  overflow: hidden;
}

.crt::before {
  content: "";
  position: absolute;
  inset: 0;
  
  /* scanlines */
  background: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.05) 0px,
    rgba(255, 255, 255, 0.05) 1px,
    rgba(0, 0, 0, 0) 2px
  );

  z-index: 3;
  pointer-events: none;
}

.crt::after {
  content: "";
  position: absolute;
  inset: 0;

  /* brilho/curvatura para simular CRT */
  background: radial-gradient(circle, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.3) 70%);
  mix-blend-mode: overlay;

  z-index: 3;
  pointer-events: none;
}

/* ----- TEXTOS ----- */
.titulo {
  font-size: 22px;
  margin-bottom: 15px;
  color: #ff6600;
  text-shadow: 2px 2px 0 #000;
}

.subtitulo {
  font-size: 14px;
  margin-bottom: 35px;
  color: #ffcc00;
  text-shadow: 1px 1px 0 #111;
}

/* ----- BOTÕES ----- */
.buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.btn {
  padding: 15px 25px;
  cursor: pointer;
  font-size: 14px;
  border: none;
  border-radius: 8px;
  background: #222;
  color: #ffcc00;
  font-family: 'PressStart', 'Arial Black', sans-serif;
  border: 2px solid #444;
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

/* ----- ANIMAÇÃO ENTRADA ----- */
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
