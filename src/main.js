import { createApp } from 'vue';
import App from './App.vue';
import router from './routes'; // IMPORTANTE

createApp(App)
  .use(router) // usa o router
  .mount('#app');

  