import vue from '@vitejs/plugin-vue'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [AntDesignVueResolver({ importStyle: false })],
    }),
  ],
  server: {
    proxy: {
      '/xxl-job': {
        target: 'http://172.19.74.139:35945',
        changeOrigin: true,
        // 关键：携带 Cookie 复用 Session 登录态
        cookieDomainRewrite: { '*': '' },
        headers: {
          'Connection': 'keep-alive',
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
