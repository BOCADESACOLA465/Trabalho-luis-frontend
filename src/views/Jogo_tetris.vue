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
let allPieces = [];

// Dimensões do mapa
const MAP_WIDTH = 600;
const MAP_HEIGHT = 800;

// Zona de controle para movimentação inicial da peça
const CONTROL_ZONE = { x: 150, y: 0, width: 300, height: 200 };

// Plataforma física (como um cubo/base)
const PLATFORM_WIDTH = 200;
const PLATFORM_HEIGHT = 40;
const PLATFORM_X = MAP_WIDTH/2;
const PLATFORM_Y = 500;

// Zona de perigo (abaixo da plataforma, alcançável pelas laterais)
const DANGER_ZONE_Y = PLATFORM_Y + PLATFORM_HEIGHT/2;

const shapes = [
  [[0,0],[1,0],[0,1],[1,1]],   // quadrado
  [[0,0],[1,0],[2,0],[3,0]],   // linha
  [[0,0],[0,1],[1,1],[2,1]],   // L
  [[2,0],[0,1],[1,1],[2,1]],   // J invertido
  [[1,0],[2,0],[0,1],[1,1]]    // S
];

function randomShape() {
  const shape = shapes[Math.floor(Math.random() * shapes.length)];
  return shape.map(([x,y]) => ({
    x: x*blockSize + CONTROL_ZONE.x + CONTROL_ZONE.width/2 - blockSize,
    y: y*blockSize + CONTROL_ZONE.y
  }));
}

function addShapeToWorld(shape) {
  const bodies = shape.map(({x,y}) => {
    return Matter.Bodies.rectangle(x, y, blockSize, blockSize, {
      restitution: 0,
      friction: 0.9,
      frictionStatic: 0.8,
      frictionAir: 0.05,
      density: 0.003
    });
  });

  const compound = Matter.Body.create({ parts: bodies });
  Matter.World.add(engine.world, compound);

  activePiece = compound;
  allPieces.push(compound);
}

function dropNewPiece() {
  if (!gameOver.value) {
    addShapeToWorld(randomShape());
    score.value += 10;
  }
}

function setup() {
  engine = Matter.Engine.create();
  engine.world.gravity.y = 1.2;

  // Limites do mapa
  const leftWall = Matter.Bodies.rectangle(-25, MAP_HEIGHT/2, 50, MAP_HEIGHT, { isStatic: true });
  const rightWall = Matter.Bodies.rectangle(MAP_WIDTH+25, MAP_HEIGHT/2, 50, MAP_HEIGHT, { isStatic: true });
  const ground = Matter.Bodies.rectangle(MAP_WIDTH/2, MAP_HEIGHT+25, MAP_WIDTH, 50, { isStatic: true });
  Matter.World.add(engine.world, [leftWall, rightWall, ground]);

  // Plataforma física (cubo/base da torre)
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

  dropNewPiece();

  // Evento de colisão para spawn da próxima peça
  Matter.Events.on(engine, "collisionStart", (event) => {
    const pairs = event.pairs;
    pairs.forEach(pair => {
      if (!activePiece || gameOver.value) return;

      const activeBlocks = activePiece.parts;
      const collided = activeBlocks.some(block =>
        (pair.bodyA === block && pair.bodyB !== activePiece && !activePiece.parts.includes(pair.bodyB)) ||
        (pair.bodyB === block && pair.bodyA !== activePiece && !activePiece.parts.includes(pair.bodyA))
      );

      if (collided) {
        Matter.Body.setVelocity(activePiece, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(activePiece, 0);
        Matter.Body.setStatic(activePiece, false);
        activePiece = null;
        dropNewPiece();
      }
    });
  });

  // Verifica se algum bloco caiu na zona de perigo (abaixo da plataforma)
  Matter.Events.on(engine, "afterUpdate", () => {
    if (gameOver.value) return;
    allPieces.forEach(piece => {
      piece.parts.forEach(block => {
        if (block.position.y > DANGER_ZONE_Y) {
          gameOver.value = true;
        }
      });
    });
  });

  // Desenho da zona de controle, zona de perigo e plataforma
  Matter.Events.on(render, "afterRender", () => {
    const ctx = render.context;

    // Zona de controle (verde)
    ctx.fillStyle = "rgba(0,255,0,0.2)";
    ctx.fillRect(CONTROL_ZONE.x, CONTROL_ZONE.y, CONTROL_ZONE.width, CONTROL_ZONE.height);

    // Zona de perigo (vermelho) - parte visível abaixo da plataforma
    ctx.fillStyle = "rgba(255,0,0,0.2)";
    ctx.fillRect(0, DANGER_ZONE_Y, MAP_WIDTH, MAP_HEIGHT - DANGER_ZONE_Y);

    // Plataforma (visual sobreposta, opcional)
    ctx.fillStyle = "#555";
    ctx.fillRect(PLATFORM_X - PLATFORM_WIDTH/2, PLATFORM_Y - PLATFORM_HEIGHT/2, PLATFORM_WIDTH, PLATFORM_HEIGHT);
  });
}

// Controles do jogador dentro da zona de controle
function keyPress(e) {
  if (!activePiece || gameOver.value) return;

  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault(); // bloqueia scroll
  }

  const move = { x: 0, y: 0, rotate: 0 };
  if (e.key === "ArrowLeft") move.x = -blockSize;
  if (e.key === "ArrowRight") move.x = blockSize;
  if (e.key === "ArrowDown") move.y = blockSize;
  if (e.key === "ArrowUp") move.rotate = Math.PI/2;

  const futurePositions = activePiece.parts.map(p => ({
    x: p.position.x + move.x,
    y: p.position.y + move.y
  }));

  const insideZone = futurePositions.every(p =>
    p.x >= CONTROL_ZONE.x &&
    p.x <= CONTROL_ZONE.x + CONTROL_ZONE.width &&
    p.y >= CONTROL_ZONE.y &&
    p.y <= CONTROL_ZONE.y + CONTROL_ZONE.height
  );

  if (insideZone) {
    if (move.x !== 0 || move.y !== 0) Matter.Body.translate(activePiece, { x: move.x, y: move.y });
    if (move.rotate !== 0) Matter.Body.rotate(activePiece, move.rotate);
  }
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
