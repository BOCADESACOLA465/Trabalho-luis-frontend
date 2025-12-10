<template>
  <div class="perfil-container">
    <h1>Perfil do Usuário</h1>

    <div class="perfil-card">
      <!-- Avatar -->
      <div class="avatar-wrapper">
        <img :src="avatarPreview || user.avatar || '/default-avatar.png'" alt="Avatar" class="avatar"/>
        <input type="file" @change="onFileChange" />
      </div>

      <!-- Informações -->
      <div class="info">
        <label>
          Nome:
          <input type="text" v-model="user.name" :disabled="!editMode" />
        </label>
        <label>
          Email:
          <input type="text" v-model="user.email" disabled />
        </label>
        <p>Recorde: {{ user.highScore }}</p>
      </div>
    </div>

    <!-- Botões -->
    <div class="botoes">
      <button v-if="!editMode" @click="editMode = true">Editar</button>
      <button v-else @click="salvarAlteracoes">Salvar</button>
      <button @click="logout" class="logout-btn">Logout</button>
    </div>

    <p v-if="message" class="mensagem">{{ message }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

const router = useRouter();
const user = ref({});
const editMode = ref(false);
const avatarPreview = ref(null);
const message = ref("");

// Carrega os dados do usuário ao montar a página
onMounted(async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    const { data } = await axios.get("http://localhost:5000/api/me", {
      headers: { Authorization: `Bearer ${token}` }
    });
    user.value = data;
  } catch (err) {
    console.error("Erro ao carregar perfil:", err);
    message.value = "Não foi possível carregar o perfil.";
  }
});

const avatarFile = ref(null);

// --- Função para trocar a imagem ---
function onFileChange(event) {
  const file = event.target.files[0];
  if (file) {
    avatarPreview.value = URL.createObjectURL(file);
    avatarFile.value = file; // arquivo real para enviar
  }
}

// --- Função para salvar alterações ---
async function salvarAlteracoes() {
  try {
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("name", user.value.name);

    // Só envia imagem se usuário selecionar
    if (avatarFile.value) {
      formData.append("avatar", avatarFile.value);
    }

    const { data } = await axios.put(
      "http://localhost:5000/api/usuarios/me",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      }
    );

    user.value = data.usuario;
    avatarFile.value = null;
    editMode.value = false;
    message.value = "Perfil atualizado com sucesso!";

  } catch (err) {
    console.error("Erro ao salvar alterações:", err);
    message.value = "Erro ao atualizar perfil.";
  }
}


// Logout
function logout() {
  localStorage.removeItem("token");
  router.push("/login");
}
</script>

<style scoped>
.perfil-container {
  max-width: 600px;
  margin: auto;
  padding: 30px;
  font-family: Arial, sans-serif;
  text-align: center;
}

.perfil-card {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 12px;
}

.avatar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-wrapper input[type="file"] {
  margin-top: 10px;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.info {
  flex: 1;
  text-align: left;
}

.info label {
  display: block;
  margin-bottom: 10px;
}

.info input {
  width: 100%;
  padding: 6px;
  margin-top: 4px;
  border-radius: 6px;
  border: 1px solid #ccc;
}

.botoes {
  display: flex;
  justify-content: center;
  gap: 10px;
}

button {
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  background: #007bff;
  color: white;
  font-weight: bold;
  transition: 0.2s;
}

button:hover {
  background: #0056b3;
}

.logout-btn {
  background: #dc3545;
}

.logout-btn:hover {
  background: #b02a37;
}

.mensagem {
  margin-top: 10px;
  font-weight: bold;
  color: green;
}
</style>
