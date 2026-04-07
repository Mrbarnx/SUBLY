/* global process */
import { Buffer } from 'node:buffer'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { submitLeadRequest } from './server/submitLead.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'lead-submit-dev-endpoint',
        configureServer(server) {
          server.middlewares.use('/api/submit-lead', async (req, res) => {
            if (req.method !== 'POST') {
              const result = await submitLeadRequest({
                method: req.method,
                headers: req.headers,
                body: {},
                env,
              })
              res.statusCode = result.status
              Object.entries(result.headers || {}).forEach(([key, value]) => res.setHeader(key, value))
              res.end(result.body)
              return
            }

            const chunks = []
            req.on('data', (chunk) => chunks.push(chunk))
            req.on('end', async () => {
              let body = {}
              try {
                body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
              } catch {
                body = {}
              }

              const result = await submitLeadRequest({
                method: req.method,
                headers: req.headers,
                body,
                env,
              })

              res.statusCode = result.status
              Object.entries(result.headers || {}).forEach(([key, value]) => res.setHeader(key, value))
              res.end(result.body)
            })
          })
        },
      },
    ],
  }
})
