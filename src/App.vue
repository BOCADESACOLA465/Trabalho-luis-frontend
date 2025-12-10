<template>
  <div id="app">
    <!-- Navegação opcional -->
    

    <!-- Aqui o Vue renderiza a rota -->
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>


@font-face {
  font-family: 'RetroPixel';
  src: url('/fonts/retro-pixel.regular.otf') format('opentype');
  font-weight: normal;
  font-style: normal;
}

@font-face {
  font-family: 'PressStart';
  src: url('/fonts/PressStart2P-Regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
}

nav {
  text-align: center;
  margin: 1rem 0;
}

nav a {
  margin: 0 0.5rem;
  text-decoration: none;
  color: #007BFF;
}

nav a.router-link-active {
  font-weight: bold;
}



</style>
