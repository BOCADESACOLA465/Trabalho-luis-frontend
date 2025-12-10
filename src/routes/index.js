import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';
import Login from '../views/Login.vue';
import Cadastro from '../views/Cadastro.vue';
import Principal from '../views/Principal.vue';
import Jogo_snake from '../views/Jogo_snake.vue';
import Jogo_tetris from '../views/Jogo_tetris.vue';
import Perfil from '../views/Perfil.vue';

const routes = [
  {
    path: '/perfil',
    name: 'Perfil',
    component: Perfil
  },
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/cadastro',
    name: 'Cadastro',
    component: Cadastro
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/principal',
    name: 'Principal',
    component: Principal,
    meta: { requiresAuth: true } // Rota protegida
  },
  {
    path: '/:catchAll(.*)',
    redirect: '/' // Qualquer rota inválida redireciona para Home
  },
  {
  path: '/jogo-snake',
  component: Jogo_snake
},

{
  path: '/jogo-tetris',
  component: Jogo_tetris
}, 

{
  path: '/forgot-password',
  name: 'ForgotPassword',
  component: () => import('../views/ForgotPassword.vue')
},
{
  path: '/reset-password/:token',
  name: 'ResetPassword',
  component: () => import('../views/ResetPassword.vue')
}


];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guard de navegação para rotas protegidas
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');

  // Se a rota requer autenticação e não há token, redireciona para login
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else {
    next(); // permite a navegação
  }
});

export default router;
