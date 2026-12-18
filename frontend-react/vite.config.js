import fs from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { GITHUB } from './src/config.js'
import { metadados, tagsHead } from './src/lib/seo.js'

/** Lê os dados publicados na hora (no modo dev, cada recarga pega a versão mais nova). */
function lerMetadados() {
  const ler = nome => JSON.parse(fs.readFileSync(new URL(`./src/data/${nome}.json`, import.meta.url), 'utf8'))
  return metadados(ler('site'), ler('edicao'), process.env.VITE_GITHUB_REPO || GITHUB.repo)
}

/**
 * Título, descrição, imagem de compartilhamento e ícone vêm dos dados (aba Textos do admin),
 * e não ficam escritos no index.html.
 */
function metadadosDoSite() {
  return {
    name: 'metadados-do-site',
    transformIndexHtml(html) {
      const m = lerMetadados()
      return html.replace('<!-- metadados -->', tagsHead(m.site, m.favicon))
    },
  }
}

export default defineConfig({
  plugins: [react(), metadadosDoSite()],
  // Caminhos relativos: o mesmo build funciona no GitHub Pages
  // (usuario.github.io/repositorio/) ou em qualquer outro host estático.
  base: './',
  server: { port: 5173 },
  // Testes de unidade (Vitest). Os de navegação (Playwright) ficam em tests/navegacao/ e têm config própria.
  test: { include: ['tests/unidade/**/*.test.js'] },
})
