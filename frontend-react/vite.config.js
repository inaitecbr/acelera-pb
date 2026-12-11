import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: o mesmo build funciona no GitHub Pages
  // (usuario.github.io/repositorio/) ou em qualquer outro host estático.
  base: './',
  server: { port: 5173 },
})
