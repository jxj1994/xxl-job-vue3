// src/store/modules/user.js
import { defineStore } from 'pinia'
import { checkLoginApi, loginApi, logoutApi } from '@/api'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('xxl_token') || '',
    userInfo: null, // 移除了 as any
    isLogin: false,
  }),
  actions: {
    async login(payload) { // 移除了 { userName: string; password: string } 类型定义
      const res = await loginApi(payload)
      if (res.code === 200) {
        this.isLogin = true
        this.userInfo = res.content
        localStorage.setItem('xxl_token', '1') // 标记登录态
        return true
      }
      return false
    },
    async checkLogin() {
      try {
        const res = await checkLoginApi()
        if (res.code === 200) {
          this.isLogin = true
          this.userInfo = res.content
          return true
        }
      }
      catch {
        // 未登录
      }
      this.isLogin = false
      return false
    },
    async logout() {
      await logoutApi()
      this.$reset()
      localStorage.removeItem('xxl_token')
    },
  },
})
