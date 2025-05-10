import { createRouter, createWebHistory } from 'vue-router'

const routers = [
  {
    path: '/',
    name: '登陆页面',
    //component: () => import('../views/login/Index.vue'),
    //component: () => import('../views/login/Index.vue'),
    redirect: '/login'
  },
  {
    path: '/login',
    name: '登录页面',
    component: () => import('../views/login/Index.vue')
  },
  {
    path: '/register',
    name: '账号注册',
    component: () => import('../views/register/Index.vue')
  },
  {
    path: '/reset-password',
    name: '密码重置',
    component: () => import('../views/resetPwd/Index.vue')
  },
  {
    path: '/home',
    name: '首页面',
    component: () => import('../views/home/Index.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes: routers
})

export default router
