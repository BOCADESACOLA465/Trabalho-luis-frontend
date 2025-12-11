<template>
  <div class="page-background">
    <canvas ref="canvas" width="600" height="800"></canvas>
    <div class="score-display">
      <p>Pontuação: {{ score }}</p>
      <p v-if="gameOver" style="color:red;">GAME OVER!</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import Matter from "matter-js";

const canvas = ref(null);
const score = ref(0);
const gameOver = ref(false);

let engine, render, runner;
let blockSize = 30;
let activePiece = null;
let allBlocks = [];

// Dimensões do mapa
const MAP_WIDTH = 600;
const MAP_HEIGHT = 800;

// Plataforma física (base da torre)
const PLATFORM_WIDTH = 200;
const PLATFORM_HEIGHT = 40;
const PLATFORM_X = MAP_WIDTH / 2;
const PLATFORM_Y = 500;

// Zona de perigo (abaixo da plataforma)
const DANGER_ZONE_OFFSET = 50;
const DANGER_ZONE_Y = PLATFORM_Y + PLATFORM_HEIGHT / 2 + DANGER_ZONE_OFFSET;

// Offset da câmera vertical
let cameraOffsetY = 0;

// Tetraminós clássicos (I, O, T, S, Z, J, L)
const shapes = [
  [[0,0],[1,0],[2,0],[3,0]], // I
  [[0,0],[1,0],[0,1],[1,1]], // O
  [[1,0],[0,1],[1,1],[2,1]], // T
  [[1,0],[2,0],[0,1],[1,1]], // S
  [[0,0],[1,0],[1,1],[2,1]], // Z
  [[0,0],[0,1],[1,1],[2,1]], // J
  [[2,0],[0,1],[1,1],[2,1]]  // L
];

// Cria uma peça composta
function spawnPiece() {
  const shape = shapes[Math.floor(Math.random() * shapes.length)];
  const startX = MAP_WIDTH/2 - blockSize;
  const startY = 50;

  const parts = shape.map(([x, y]) => {
    return Matter.Bodies.rectangle(
      startX + x*blockSize,
      startY + y*blockSize,
      blockSize,
      blockSize,
      {
        restitution: 0,
        friction: 0.9,
        frictionStatic: 0.8,
        frictionAir: 0.05,
        density: 0.003
      }
    );
  });

  const compound = Matter.Body.create({
    parts: parts,
    friction: 0.9,
    frictionStatic: 0.8,
    frictionAir: 0.05
  });

  Matter.World.add(engine.world, compound);
  activePiece = compound;
  allBlocks.push(...parts);
  score.value += 10;
}

function setup() {
  engine = Matter.Engine.create();
  engine.world.gravity.y = 0.5; // queda mais lenta

  // Limites do mapa
  const leftWall = Matter.Bodies.rectangle(-25, MAP_HEIGHT/2, 50, MAP_HEIGHT*10, { isStatic: true });
  const rightWall = Matter.Bodies.rectangle(MAP_WIDTH+25, MAP_HEIGHT/2, 50, MAP_HEIGHT*10, { isStatic: true });
  const ground = Matter.Bodies.rectangle(MAP_WIDTH/2, MAP_HEIGHT+25, MAP_WIDTH, 50, { isStatic: true });
  Matter.World.add(engine.world, [leftWall, rightWall, ground]);

  // Plataforma física
  const platform = Matter.Bodies.rectangle(PLATFORM_X, PLATFORM_Y, PLATFORM_WIDTH, PLATFORM_HEIGHT, {
    isStatic: true,
    render: { fillStyle: "#555" }
  });
  Matter.World.add(engine.world, platform);

  render = Matter.Render.create({
    canvas: canvas.value,
    engine: engine,
    options: { width: MAP_WIDTH, height: MAP_HEIGHT, wireframes: false, background: '#111' }
  });

  runner = Matter.Runner.create();
  Matter.Runner.run(runner, engine);
  Matter.Render.run(render);

  spawnPiece();

  // Evento de atualização
  Matter.Events.on(engine, "afterUpdate", () => {
    if (gameOver.value) return;

    // Checa se algum bloco atingiu a zona de perigo
    allBlocks.forEach(block => {
      if (block.position.y > DANGER_ZONE_Y) {
        gameOver.value = true;
      }
    });

    // Checa se a peça ativa parou
    if (activePiece) {
      const vel = activePiece.velocity;
      const stopped = Math.abs(vel.x) < 0.1 && Math.abs(vel.y) < 0.1;
      if (stopped) {
        activePiece = null;
        spawnPiece();
      }

      // Scroll vertical
      const topY = Math.min(...activePiece.parts.slice(1).map(b => b.position.y));
      if (topY - cameraOffsetY < 200) {
        cameraOffsetY -= 5;
      }
    }
  });

  // Desenho da zona de perigo visual
  Matter.Events.on(render, "afterRender", () => {
    const ctx = render.context;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.translate(0, cameraOffsetY);

    ctx.fillStyle = "rgba(255,0,0,0.2)";
    ctx.fillRect(0, DANGER_ZONE_Y, MAP_WIDTH, MAP_HEIGHT*10);

    // Plataforma visual
    ctx.fillStyle = "#555";
    ctx.fillRect(PLATFORM_X - PLATFORM_WIDTH/2, PLATFORM_Y - PLATFORM_HEIGHT/2, PLATFORM_WIDTH, PLATFORM_HEIGHT);
  });
}

// Controles aplicados ao corpo composto
function keyPress(e) {
  if (!activePiece || gameOver.value) return;

  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) {
    e.preventDefault();
  }

  let dx = 0, dy = 0;
  let rotate = 0;

  if (e.key === "ArrowLeft") dx = -blockSize;
  if (e.key === "ArrowRight") dx = blockSize;
  if (e.key === "ArrowDown") dy = blockSize;
  if (e.key === "ArrowUp") rotate = Math.PI/2;

  if (dx !== 0 || dy !== 0) Matter.Body.translate(activePiece, {x: dx, y: dy});
  if (rotate !== 0) Matter.Body.rotate(activePiece, rotate);
}

onMounted(() => {
  setup();
  window.addEventListener("keydown", keyPress);
});

onUnmounted(() => {
  window.removeEventListener("keydown", keyPress);
  Matter.Render.stop(render);
  Matter.Runner.stop(runner);
  Matter.World.clear(engine.world, false);
  Matter.Engine.clear(engine);
});
</script>

<style scoped>
.page-background {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-height: 100vh;
  padding-top: 30px;
  background: #222;
}

canvas {
  border: 4px solid #333;
  border-radius: 12px;
}

.score-display {
  margin-top: 12px;
  font-family: 'PressStart', 'Arial Black', sans-serif;
  color: #ffcc00;
}
</style>
