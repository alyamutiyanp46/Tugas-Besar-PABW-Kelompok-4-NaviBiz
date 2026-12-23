import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const html = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url))

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173 },
  build: {
    rollupOptions: {
      input: {
        picker: html('index.html'),
        adminPemerintah: html('admin-pemerintah.html'),
        pemilikUmkm: html('pemilik-umkm.html'),
        konsumen: html('konsumen.html'),
        calonPemilik: html('calon-pemilik.html'),
      },
    },
  },
})
