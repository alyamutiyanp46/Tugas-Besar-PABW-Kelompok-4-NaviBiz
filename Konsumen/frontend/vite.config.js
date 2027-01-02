import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const html = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url))
const backendDir = fileURLToPath(new URL('../backend', import.meta.url))
const backendEntry = fileURLToPath(new URL('../backend/dist/main.js', import.meta.url))
const BACKEND_HOST = '127.0.0.1'
const BACKEND_PORT = 3003
const BACKEND_HEALTH_URL = `http://${BACKEND_HOST}:${BACKEND_PORT}/api/health`

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: BACKEND_HOST, port })
    socket.setTimeout(500)
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    socket.once('timeout', () => {
      socket.destroy()
      resolve(false)
    })
    socket.once('error', () => resolve(false))
  })
}

async function waitForBackend(timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(BACKEND_HEALTH_URL, { signal: AbortSignal.timeout(1000) })
      if (res.ok) return true
    } catch {
      // Backend belum siap.
    }
    await new Promise((resolve) => setTimeout(resolve, 300))
  }
  return false
}

/**
 * Menjalankan backend NestJS otomatis saat `npm run dev` / `npm run preview`
 * agar frontend tidak menampilkan error "tidak dapat terhubung ke server"
 * hanya karena backend lupa dijalankan.
 */
function backendAutoStart() {
  let child = null
  let stopped = false

  const stop = () => {
    if (!child || stopped) return
    stopped = true
    try {
      child.kill()
    } catch {
      // Abaikan bila proses sudah berhenti.
    }
  }

  async function ensureBackend(logger) {
    if (await isPortOpen(BACKEND_PORT)) {
      const ok = await waitForBackend(5000)
      logger.info(
        ok
          ? '[backend] memakai server yang sudah berjalan di http://localhost:3003/api'
          : '[backend] port 3003 terpakai tetapi health check gagal.',
      )
      return
    }

    if (!existsSync(backendEntry)) {
      logger.warn(
        '[backend] ../backend/dist/main.js tidak ditemukan. Jalankan `npm run build` di folder backend.',
      )
      return
    }

    child = spawn(process.execPath, [backendEntry], {
      cwd: backendDir,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    process.once('exit', stop)

    child.stdout.on('data', (chunk) => {
      for (const line of String(chunk).split(/\r?\n/)) {
        if (/NaviBiz API siap|SeedService|ERROR/.test(line)) {
          logger.info(`[backend] ${line.trim()}`)
        }
      }
    })
    child.stderr.on('data', (chunk) => {
      const text = String(chunk).trim()
      if (text) logger.error(`[backend] ${text}`)
    })
    child.once('exit', (code) => {
      if (!stopped && code !== 0) {
        logger.error(`[backend] berhenti dengan kode ${code}`)
      }
    })

    const ok = await waitForBackend(20000)
    logger.info(
      ok
        ? '[backend] siap di http://localhost:3003/api'
        : '[backend] gagal siap dalam 20 detik. Cek pesan error di atas.',
    )
  }

  return {
    name: 'navibiz-backend-autostart',
    configureServer(server) {
      return ensureBackend(server.config.logger)
    },
    configurePreviewServer(server) {
      return ensureBackend(server.config.logger)
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), backendAutoStart()],
  server: {
    host: '127.0.0.1',
    port: 5176,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://localhost:3003', changeOrigin: true },
    },
  },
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
