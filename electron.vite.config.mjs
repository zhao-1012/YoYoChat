import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    },
    /*server: {
      proxy: {
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    },*/
    plugins: [vue()],
    /*server: {
      host: '0.0.0.0', // 允许所有 IP 访问（局域网 + cpolar）
      allowedHosts: [
        '49f45947.r15.cpolar.top', // 允许你的 cpolar 域名
        '.cpolar.top' // 允许所有 cpolar 子域名（可选）
      ]
    }*/
  }
})
