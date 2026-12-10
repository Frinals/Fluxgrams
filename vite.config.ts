import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  
  // ✅ ДОБАВЛЕНО: Фикс для simple-peer (WebRTC), чтобы при звонке не вылетал черный экран
  define: {
    global: 'window',
  },
  
  // Умные пути: для ветки dev - /dev/, для main - корень (оставлено без изменений)
  base: process.env.GITHUB_REF === 'refs/heads/dev' ? '/Fluxgrams/dev/' : '/Fluxgrams/',
  
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        dev: resolve(__dirname, 'dev.html') // Добавляем нашу тестовую страницу
      }
    }
  },
})
