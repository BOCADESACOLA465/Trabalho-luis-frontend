<template>
  <div class="page-background">
    <navbar class="navbar"/>

    <div class="handheld-layout">
      <!-- CONSOLE PORTÁTIL -->
      <div class="handheld-frame">
        <!-- Tela do jogo -->
        <div class="screen-container">
          <canvas ref="canvas"></canvas>
        </div>

        <!-- Score e Recorde -->
        <div class="score-display">
          <p>Pontuação: {{ score }}</p>
          <p>Recorde: {{ currentHighScore }}</p>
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
        <TetrisRanking />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import Matter from "matter-js";
import axios from "axios";
import navbar from "../components/navbar.vue";
import TetrisRanking from "../components/TetrisRanking.vue";

const canvas = ref(null);
const score = ref(0);
const currentHighScore = ref(0);
const gameOver = ref(false);

let engine, render, runner;
let blockSize = 30;
let activePiece = null;
let allBlocks = [];

const VIEW_WIDTH = 400;
const VIEW_HEIGHT = 400;
const PLATFORM_WIDTH = 200;
const PLATFORM_HEIGHT = 20;
const PLATFORM_X = VIEW_WIDTH / 2;
const PLATFORM_Y = 350;
const DANGER_ZONE_Y = PLATFORM_Y + PLATFORM_HEIGHT / 2 + 50;

let cameraY = PLATFORM_Y - 100;
let cameraZoom = 1;

const shapes = [
  [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[1,0],[0,1],[1,1]],
  [[1,0],[0,1],[1,1],[2,1]],
  [[1,0],[2,0],[0,1],[1,1]],
  [[0,0],[1,0],[1,1],[2,1]],
  [[0,0],[0,1],[1,1],[2,1]],
  [[2,0],[0,1],[1,1],[2,1]]
];

function resizeGame() {
  const maxHeight = window.innerHeight - 120;
  const maxWidth = window.innerWidth;
  let scale = Math.min(maxWidth / VIEW_WIDTH, maxHeight / VIEW_HEIGHT);
  if(scale>1) scale=1;

  canvas.value.style.width = `${VIEW_WIDTH * scale}px`;
  canvas.value.style.height = `${VIEW_HEIGHT * scale}px`;

  if(render) Matter.Render.setPixelRatio(render, scale);
}

function spawnPiece(){
  const shape = shapes[Math.floor(Math.random()*shapes.length)];
  const startX = VIEW_WIDTH/2;
  const startY = cameraY - 300; 

  const blocks = shape.map(([x,y]) =>
    Matter.Bodies.rectangle(
      startX + x*blockSize,
      startY + y*blockSize,
      blockSize,
      blockSize,
      { restitution: 0, friction: 0.9, frictionStatic: 0.8, frictionAir: 0.05, density: 0.003 }
    )
  );

  const compound = Matter.Body.create({ parts: blocks, friction:0.9, frictionStatic:0.8, frictionAir:0.05 });
  Matter.World.add(engine.world, compound);
  activePiece = compound;
  allBlocks.push(...blocks);

  score.value += 10;
  if(score.value > currentHighScore.value) currentHighScore.value = score.value;
}

function setup(){
  engine = Matter.Engine.create();
  engine.world.gravity.y = 0.5;

  const leftWall = Matter.Bodies.rectangle(-25,0,50,50000,{isStatic:true});
  const rightWall = Matter.Bodies.rectangle(VIEW_WIDTH+25,0,50,50000,{isStatic:true});
  const ground = Matter.Bodies.rectangle(VIEW_WIDTH/2,20000,VIEW_WIDTH,50,{isStatic:true});
  const platform = Matter.Bodies.rectangle(PLATFORM_X, PLATFORM_Y, PLATFORM_WIDTH, PLATFORM_HEIGHT, {isStatic:true});

  Matter.World.add(engine.world,[leftWall,rightWall,ground,platform]);

  render = Matter.Render.create({
    canvas: canvas.value,
    engine,
    options:{width:VIEW_WIDTH,height:VIEW_HEIGHT,wireframes:false,background:"#000"}
  });

  runner = Matter.Runner.create();
  Matter.Runner.run(runner, engine);
  Matter.Render.run(render);

  spawnPiece();
  Matter.Events.on(engine,"afterUpdate",updateGameLogic);

  resizeGame();
  window.addEventListener("resize",resizeGame);
}

function updateCamera(){
  if(!allBlocks.length) return;
  const highestBlock = Math.min(...allBlocks.map(b=>b.position.y));
  const lowestBlock = Math.max(...allBlocks.map(b=>b.position.y));

  cameraY += ((highestBlock + lowestBlock)/2 - cameraY)*0.05;
  const towerHeight = lowestBlock - highestBlock + 100;
  const zoomFactor = VIEW_HEIGHT/(towerHeight+200);
  cameraZoom += (Math.min(1,Math.max(0.7,zoomFactor))-cameraZoom)*0.05;

  const center = Matter.Vector.create(VIEW_WIDTH/2, cameraY);
  Matter.Render.lookAt(render, center,{x:VIEW_WIDTH/cameraZoom,y:VIEW_HEIGHT/cameraZoom});
}

async function endGame(){
  gameOver.value = true;
  try{
    const token = localStorage.getItem("token");
    await axios.put(
      "http://localhost:5000/api/me",
      { tetrisHighScore: currentHighScore.value },
      { headers:{ Authorization:`Bearer ${token}` } }
    );
  }catch(err){ console.error("Erro ao salvar pontuação:",err); }
}

function updateGameLogic(){
  if(gameOver.value) return;

  for(const block of allBlocks){
    if(block.position.y > DANGER_ZONE_Y){
      if(!gameOver.value) endGame();
    }
  }

  if(activePiece){
    const stopped = Math.abs(activePiece.velocity.x)<0.1 && Math.abs(activePiece.velocity.y)<0.1;
    if(stopped){ activePiece=null; spawnPiece(); }
  }

  updateCamera();
}

function keyPress(e){
  if(!activePiece || gameOver.value) return;
  e.preventDefault();
  if(e.key==="ArrowLeft") Matter.Body.applyForce(activePiece, activePiece.position,{x:-0.02,y:0});
  if(e.key==="ArrowRight") Matter.Body.applyForce(activePiece, activePiece.position,{x:0.02,y:0});
  if(e.key==="ArrowDown") Matter.Body.applyForce(activePiece, activePiece.position,{x:0,y:0.04});
  if(e.key==="ArrowUp") Matter.Body.rotate(activePiece,Math.PI/2);
}

function restartGame(){
  for(const block of allBlocks) Matter.World.remove(engine.world,block);
  allBlocks = [];
  activePiece = null;
  score.value = 0;
  gameOver.value = false;
  spawnPiece();
  updateCamera();
}

onMounted(async()=>{
  setup();
  window.addEventListener("keydown",keyPress);

  try{
    const token = localStorage.getItem("token");
    const {data} = await axios.get("http://localhost:5000/api/me",{headers:{Authorization:`Bearer ${token}`}});
    currentHighScore.value = data.tetrisHighScore||0;
  }catch(err){ console.error("Erro ao buscar usuário ou recorde:",err);}
});

onUnmounted(()=>{
  window.removeEventListener("keydown",keyPress);
  window.removeEventListener("resize",resizeGame);
  Matter.Render.stop(render);
  Matter.Runner.stop(runner);
  Matter.World.clear(engine.world,false);
  Matter.Engine.clear(engine);
});
</script>

<style scoped>
.page-background{
  position: relative;
  min-height: 100vh;
  display:flex;
  flex-direction:column;
  align-items:center;
  padding-top:90px;
  overflow:hidden;
  background: linear-gradient(to bottom,#0a0a0a 0%,#111 50%,#222 100%);
}

.page-background::before {
  content: '';
  position: absolute;
  top:0;
  left:0;
  width:100%;
  height:100%;
  background: url('/img/fundo2.png') no-repeat center center;
  background-size: cover;
  filter: blur(3px);
  z-index: -1;
}

.handheld-layout{
  display:flex;
  justify-content:center;
  align-items:flex-start;
  gap:50px;
}

.handheld-frame{
  position:relative;
  background:#2c2c2c;
  border:6px solid #111;
  border-radius:24px;
  padding:20px;
  display:flex;
  flex-direction:column;
  align-items:center;
  width:520px;
  box-shadow:5px 5px 0 #111,inset -2px -2px 0 #444;
}

.screen-container{
  background:#111;
  border:4px solid #333;
  border-radius:12px;
  padding:6px;
  width:100%;
  max-width:400px;
  overflow:hidden;
}

canvas{
  display:block;
  background:#000;
  border-radius:6px;
  width:100%;
  height:auto;
}

.score-display{
  margin-top:12px;
  text-align:center;
  font-family:'PressStart','Arial Black',sans-serif;
}
.score-display p{
  margin:3px 0;
  font-weight:bold;
  color:#ffcc00;
  text-shadow:1px 1px 0 #111;
}

.controls{
  display:flex;
  justify-content:space-between;
  width:100%;
  margin-top:15px;
}

.d-pad{
  display:grid;
  grid-template-areas:
    ". up ."
    "left . right"
    ". down .";
  gap:6px;
}
.d-pad .button{
  width:28px;
  height:28px;
  background:#555;
  border:2px solid #333;
  border-radius:4px;
  cursor:pointer;
}
.d-pad .up{ grid-area:up; }
.d-pad .down{ grid-area:down; }
.d-pad .left{ grid-area:left; }
.d-pad .right{ grid-area:right; }

.action-buttons{
  display:flex;
  flex-direction:column;
  gap:8px;
}
.action-buttons .button{
  width:36px;
  height:36px;
  background:#ff6600;
  color:#111;
  font-weight:bold;
  display:flex;
  justify-content:center;
  align-items:center;
  border-radius:50%;
  cursor:pointer;
}

.start-select{
  display:flex;
  gap:12px;
  align-items:center;
}
.start-select .button{
  background:#444;
  color:#fff;
  padding:4px 10px;
  font-size:12px;
  font-weight:bold;
  border-radius:4px;
  cursor:pointer;
}

.game-over-modal{
  position:absolute;
  font-family:'PressStart','RetroPixel';
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  background:#111;
  padding:20px 25px;
  text-align:center;
  border:3px solid #ff6600;
  box-shadow:4px 4px 0 #222,0 0 0 #ff6600 inset;
}

.game-over-modal p{
  color:#ffcc00;
  font-weight:bold;
}

.game-over-modal button{
  font-family:'PressStart';
  margin-top:10px;
  padding:8px 18px;
  background:#ff6600;
  color:#111;
  border:none;
  border-radius:6px;
  font-weight:bold;
  cursor:pointer;
}

.game-over-modal button:hover{
  background:#ffcc00;
}
</style>
