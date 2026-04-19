// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

const routes = [
  {
    path: '/login',
    component: () => import('@/views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('@/layouts/BasicLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '运行报表', icon: 'dashboard' }
      },
      {
        path: 'executor',
        name: 'Executor',
        component: () => import('@/views/ExecutorManage.vue'),
        meta: { title: '执行器管理', icon: 'cluster' }
      },
      {
        path: 'job',
        name: 'Job',
        component: () => import('@/views/JobManage.vue'),
        meta: { title: '任务管理', icon: 'schedule' }
      },
      {
        path: 'log',
        name: 'JobLog',
        component: () => import('@/views/JobLog.vue'),
        meta: { title: '调度日志', icon: 'file-text' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.public) {
    next()
    return
  }
  
  if (!userStore.isLogin) {
    const ok = await userStore.checkLogin()
    if (!ok) {
      next({ path: '/login', query: { redirect: to.fullPath } })
      return
    }
  }
  next()
})

export default router