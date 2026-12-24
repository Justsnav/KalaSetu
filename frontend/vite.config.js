import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// A live site built without this would look for the backend on the visitor's own computer
const onHost = process.env.VERCEL || process.env.NETLIFY || process.env.RENDER
if (onHost && !process.env.VITE_API_URL) {
  throw new Error('Set VITE_API_URL to your backend address, e.g. https://kalasetu-api.onrender.com/api/v1')
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Only this computer can reach the dev server. Before adding `host: true` to open the
    // site on a phone, update Vite to 8.2.5 or later: older versions let anyone on the
    // network run code on this machine (GHSA-p4f5-76q4-ffq7).
    proxy: { '/api': 'http://localhost:5000' },
  },
})
