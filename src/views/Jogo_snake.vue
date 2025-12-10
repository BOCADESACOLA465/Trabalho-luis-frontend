<template>
  <div class="page-background">
    <navbar class="navbar"/>

    <div class="handheld-layout">
      <!-- CONSOLE PORTÁTIL -->
      <div class="handheld-frame">
        <!-- Tela do jogo -->
        <div class="screen-container">
          <canvas ref="canvas" width="400" height="400"></canvas>
        </div>

        <!-- Score e Recorde -->
        <div class="score-display">
          <p>Pontuação: {{ score }}</p>
          <p>Recorde: {{ highScore }}</p>
        </div>

        <!-- Controles Retro -->
        <div class="controls">
          <!-- D-Pad -->
          <div class="d-pad">
            <div class="button up"></div>
            <div class="button left"></div>
            <div class="button right"></div>
            <div class="button down"></div>
          </div>

          <!-- Botões A/B -->
          <div class="action-buttons">
            <div class="button a">A</div>
            <div class="button b">B</div>
          </div>

          <!-- Start/Select -->
          <div class="start-select">
            <div class="button start">Start</div>
            <div class="button select">Select</div>
          </div>
        </div>

        <!-- Game Over Modal -->
        <div v-if="gameOver" class="game-over-modal">
          <p>Game Over!</p>
          <button @click="restartGame">Jogar Novamente</button>
        </div>
      </div>

      <!-- Ranking lateral -->
      <div class="ranking-wrapper">
        <Ranking />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import axios from "axios";
import Ranking from "../components/Ranking.vue";
import navbar from "../components/navbar.vue";

// --- ESTADO ---
const canvas = ref(null);
const score = ref(0);
const highScore = ref(0);
const gameOver = ref(false);

// --- VARIÁVEIS ---
let ctx;
let gridSize = 20;
let snake = [{ x: 200, y: 200, prevX: 200, prevY: 200 }];
let direction = "RIGHT";
let food = { x: 100, y: 100, points: 1 };
let growth = 0;
let speed = 125;
let lastMoveTime = 0;
let animationId = null;

// --- FUNÇÕES ---
function update() {
  const head = snake[0];
  const newHead = { prevX: head.x, prevY: head.y, x: head.x, y: head.y };

  if (direction === "UP") newHead.y -= gridSize;
  if (direction === "DOWN") newHead.y += gridSize;
  if (direction === "LEFT") newHead.x -= gridSize;
  if (direction === "RIGHT") newHead.x += gridSize;

  if (newHead.x < 0 || newHead.x >= 400 || newHead.y < 0 || newHead.y >= 400) {
    endGame();
    return;
  }

  for (let i = 1; i < snake.length; i++) {
    if (checkCollisionSegment(snake[i])) {
      endGame();
      return;
    }
  }

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    let pontos = food.points;
    score.value += pontos;
    growth += pontos;

    food.x = Math.floor(Math.random() * 20) * gridSize;
    food.y = Math.floor(Math.random() * 20) * gridSize;
    food.points = Math.random() < 0.25 ? 2 : 1;
  }

  if (growth > 0) growth--;
  else snake.pop();
}

function draw(progress) {
  ctx.clearRect(0, 0, 400, 400);

  ctx.fillStyle = food.points === 2 ? "#facc15" : "red";
  ctx.fillRect(food.x, food.y, gridSize, gridSize);

  for (let i = 1; i < snake.length; i++) {
    const segment = snake[i];
    const interpX = segment.prevX + (segment.x - segment.prevX) * progress;
    const interpY = segment.prevY + (segment.y - segment.prevY) * progress;

    ctx.fillStyle = "#4ade80";
    ctx.strokeStyle = "#166534";
    ctx.beginPath();
    ctx.roundRect(interpX, interpY, gridSize, gridSize, 6);
    ctx.fill();
    ctx.stroke();
  }

  const head = snake[0];
  const interpX = head.prevX + (head.x - head.prevX) * progress;
  const interpY = head.prevY + (head.y - head.prevY) * progress;

  ctx.fillStyle = "#22c55e";
  ctx.strokeStyle = "#14532d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(interpX, interpY, gridSize, gridSize, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(interpX + 6, interpY + 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(interpX + 14, interpY + 6, 3, 0, Math.PI * 2);
  ctx.fill();
}

function keyPress(e) {
  const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
  if (keys.includes(e.key)) e.preventDefault();
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
}

async function endGame() {
  gameOver.value = true;
  cancelAnimationFrame(animationId);

  try {
    const token = localStorage.getItem("token");
    await axios.put(
      "http://localhost:5000/api/me",
      { score: score.value },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (score.value > highScore.value) highScore.value = score.value;
  } catch (err) {
    console.error("Erro ao salvar pontuação:", err);
  }
}

function checkCollisionSegment(segment) {
  const head = snake[0];
  return (head.x === segment.x && head.y === segment.y) || 
         (head.prevX === segment.x && head.prevY === segment.y);
}

function restartGame() {
  snake = [{ x: 200, y: 200, prevX: 200, prevY: 200 }];
  direction = "RIGHT";
  score.value = 0;
  gameOver.value = false;
  lastMoveTime = 0;
  growth = 0;
  food.x = Math.floor(Math.random() * 20) * gridSize;
  food.y = Math.floor(Math.random() * 20) * gridSize;
  food.points = Math.random() < 0.25 ? 2 : 1;

  requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
  if (gameOver.value) return;
  if (!lastMoveTime) lastMoveTime = timestamp;
  const delta = timestamp - lastMoveTime;
  const progress = Math.min(delta / speed, 1);
  draw(progress);

  if (delta >= speed) {
    snake.forEach(s => { s.prevX = s.x; s.prevY = s.y; });
    update();
    lastMoveTime = timestamp;
  }

  animationId = requestAnimationFrame(gameLoop);
}

onMounted(async () => {
  ctx = canvas.value.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  window.addEventListener("keydown", keyPress, { passive: false });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.get("http://localhost:5000/api/me", {
      headers: { Authorization: `Bearer ${token}` }
    });
    highScore.value = data.highScore || 0;
  } catch (err) {
    console.error("Erro ao buscar recorde:", err);
  }

  requestAnimationFrame(gameLoop);
});

onUnmounted(() => {
  window.removeEventListener("keydown", keyPress);
  cancelAnimationFrame(animationId);
});
</script>

<style scoped>
/* === FUNDO DA PÁGINA === */
.page-background {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 90px;
  overflow: hidden; /* evita que o blur ultrapasse os limites */
}

.page-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('/img/Background.png') no-repeat center center;
  background-size: cover;
  filter: blur(3px); /* aqui você ajusta o nível do blur */
  z-index: -1; /* mantém o conteúdo da página acima */
}


/* === LAYOUT PORTÁTIL RETRÔ === */
.handheld-layout {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 50px;
}

.handheld-frame {
  position: relative;
  background: #2c2c2c;
  border: 6px solid #111;
  border-radius: 24px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 520px;
  box-shadow: 5px 5px 0 #111, inset -2px -2px 0 #444;
}

.screen-container {
  background: #111;
  border: 4px solid #333;
  border-radius: 12px;
  padding: 6px;
}

canvas {
  display: block;
  background: #000;
  border-radius: 6px;
  width: 100%;
  height: auto;
}

/* Score */
.score-display {
  margin-top: 12px;
  text-align: center;
  font-family: 'PressStart', 'Arial Black', sans-serif;
}
.score-display p {
  margin: 3px 0;
  font-weight: bold;
  color: #ffcc00;
  text-shadow: 1px 1px 0 #111;
}

/* Controles */
.controls {
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-top: 15px;
}

.d-pad {
  display: grid;
  grid-template-areas:
    ". up ."
    "left . right"
    ". down .";
  gap: 6px;
}
.d-pad .button {
  width: 28px;
  height: 28px;
  background: #555;
  border: 2px solid #333;
  border-radius: 4px;
  cursor: pointer;
}
.d-pad .up { grid-area: up; }
.d-pad .down { grid-area: down; }
.d-pad .left { grid-area: left; }
.d-pad .right { grid-area: right; }

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.action-buttons .button {
  width: 36px;
  height: 36px;
  background: #ff6600;
  color: #111;
  font-weight: bold;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  cursor: pointer;
}

.start-select {
  display: flex;
  gap: 12px;
  align-items: center;
}
.start-select .button {
  background: #444;
  color: #fff;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: bold;
  border-radius: 4px;
  cursor: pointer;
}

/* Game Over Modal */
.game-over-modal {
  position: absolute;
  font-family: 'PressStart', 'RetroPixel';
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #111;
  padding: 20px 25px;
  text-align: center;
  border: 3px solid #ff6600;
  box-shadow: 4px 4px 0 #222, 0 0 0 #ff6600 inset;
  image-rendering: pixelated;
}

.game-over-modal p {
  color: #ffcc00;
  font-weight: bold;
}

.game-over-modal button {
  font-family: 'PressStart';
  margin-top: 10px;
  padding: 8px 18px;
  background: #ff6600;
  color: #111;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
}

.game-over-modal button:hover {
  background: #ffcc00;
}


</style>
