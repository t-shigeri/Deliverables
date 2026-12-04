import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // サイト本体と、Journalを書く管理画面（/admin/）。管理画面のコードはサイトを見る人には読み込まれない
      input: { main: 'index.html', admin: 'admin/index.html' },
    },
  },
})
