import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { drawHandler } from './api/coffee.js'

// Local results use a separate key and cannot be redeemed in production.
function coffee(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/coffee', (req, res) => {
    drawHandler(req, res, 'local-only-coffee-draw-test-key-2026', req.socket.remoteAddress, 'local')
  })
}

export default defineConfig({
  plugins: [react(), { name: 'local-coffee', configureServer: coffee, configurePreviewServer: coffee }],
})
