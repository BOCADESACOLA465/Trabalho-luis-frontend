<template>
  <nav class="navbar">
    <!-- Logo -->
    <div class="logo">
      NewGames
    </div>

    <!-- Links de navegação -->
    <div class="nav-links">
      <router-link to="/principal">Home</router-link>
      <router-link to="/sobre">Sobre</router-link>
      <router-link to="/ranking">Ranking</router-link>
    </div>

    <!-- Informações do usuário -->
    <div class="user-info" v-if="user" @click="goToPerfil">
      <img :src="user.avatar || '/default-avatar.png'" alt="Avatar" class="avatar"/>
      <span class="username">{{ user.name }}</span>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const user = ref(null);
const router = useRouter();

function goToPerfil() {
  router.push({ name: "Perfil" });
}

onMounted(async () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const { data } = await axios.get("http://localhost:5000/api/me", {
      headers: { Authorization: `Bearer ${token}` }
    });
    user.value = data;
  } catch (err) {
    console.error("Erro ao buscar usuário logado:", err);
  }
});
</script>

<style scoped>
/* Navbar principal */
.navbar {
  
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 0 25px;
  height: 70px;
  width: 100%;
  background: linear-gradient(135deg, #1a1a1a 0%, #222 100%);
  border-bottom: 3px solid #ff6600;
  color: white;
  box-shadow: 0 6px 15px rgba(0,0,0,0.5);
  border-radius: 0 0 12px 12px;
  position: fixed;
  top: -20px;
  left: 0;
  z-index: 1000;
  flex-wrap: nowrap;
  box-sizing: border-box;
  font-family: 'Arial Black', sans-serif;
}




/* Logo */
.logo {
  font-family: 'RetroPixel', 'Arial Black', sans-serif; /* <- aqui */
  font-size: 24px;
  font-weight: bold;
  color: #ff5e00;
  text-shadow: 2px 2px 0 #000, 4px 4px 5px rgba(0,0,0,0.5);
  flex-shrink: 0;
  cursor: pointer;
  font-size: 30px;
}

/* Links de navegação */
.nav-links {
  font-family: 'RetroPixel', 'Arial Black', sans-serif; /* <- aqui */
  display: flex;
  gap: 20px;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-size: 25px;
}

.nav-links a {
  color: #ffcc00;
  text-decoration: none;
  font-weight: bold;
  text-shadow: 1px 1px 0 #000;
  padding: 6px 12px;
  border: 2px solid transparent;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.nav-links a:hover {
  background-color: #ff6600;
  border-color: #ffcc00;
  color: #fff;
  transform: scale(1.05);
  text-shadow: 1px 1px 2px #000;
}

/* Perfil do usuário */
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  background: linear-gradient(45deg, #333, #444);
  border: 2px solid #ff6600;
  border-radius: 12px;
  cursor: pointer;
  flex-shrink: 0;
  max-width: 220px;
  min-width: 0;
  transition: all 0.2s ease;
}

.user-info:hover {
  background: linear-gradient(45deg, #555, #666);
  transform: scale(1.05);
  box-shadow: 0 0 10px #ff6600;
}

/* Avatar */
.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #ffcc00;
  flex-shrink: 0;
}

/* Nome do usuário */
.username {
  font-weight: bold;
  color: #ffcc00;
  text-shadow: 1px 1px 0 #000;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Responsividade */
@media (max-width: 600px) {
  .navbar {
    
    flex-direction: column;
    align-items: flex-start;
    height: auto;
    padding: 10px 20px;
    gap: 10px;
  }

  .nav-links {
    width: 100%;
    flex-wrap: wrap;
    justify-content: flex-start;
  }

  .user-info {
    width: 100%;
    max-width: 100%;
    justify-content: flex-start;
  }

  .username {
    max-width: calc(100% - 50px);
  }
}
</style>
