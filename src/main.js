import { createApp } from 'vue';
import App from './App.vue';
import router from './routes'; // IMPORTANTE
import './style.css'

createApp(App)
  .use(router) // usa o router
  .mount('#app');

  