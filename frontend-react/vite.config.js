import fs from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { configGithub, baseDoSite } from './src/config.js'
import { metadados, tagsHead } from './src/lib/seo.js'
import { html404 } from './src/lib/pagina404.js'

/**
 * Título, descrição, imagem de compartilhamento e ícone vêm dos dados (aba Textos do admin),
 * e não ficam escritos no index.html. Os dados são lidos na hora (no modo dev, cada recarga pega a versão mais nova).
 */
function metadadosDoSite(onde) {
  const ler = nome => JSON.parse(fs.readFileSync(new URL(`./src/data/${nome}.json`, import.meta.url), 'utf8'))
  return {
    name: 'metadados-do-site',
    transformIndexHtml(html) {
      const m = metadados(ler('site'), ler('edicao'), onde)
      return html.replace('<!-- metadados -->', tagsHead(m.site, m.favicon))
    },
  }
}

/** Gera dist/404.html, que leva endereços sem "#" (ex.: /acelera-pb/admin) para a tela certa (src/lib/pagina404.js). */
function pagina404(base) {
  return {
    name: 'pagina-404',
    apply: 'build',
    generateBundle() {
      // Com base relativo ("./") não dá para saber onde o site está; nesse caso não há 404.html.
      if (!base.startsWith('/')) return
      this.emitFile({ type: 'asset', fileName: '404.html', source: html404(base) })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Variáveis VITE_* do ambiente (ex.: configuradas na Vercel) ou de um arquivo .env.
  // Sem nenhuma, o build é o do site oficial. Ver README → "Publicar uma cópia em outro repositório/Vercel".
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // Na Vercel, a variável VERCEL=1 existe durante o build: a hospedagem é detectada sozinha.
  if (!env.VITE_HOSPEDAGEM && process.env.VERCEL) env.VITE_HOSPEDAGEM = 'vercel'
  const base = baseDoSite(env.VITE_BASE)
  const github = configGithub(env)
  const vercelUrl = github.hospedagem === 'vercel' && process.env.VERCEL_PROJECT_PRODUCTION_URL
  const urlPadrao = env.VITE_SITE_URL || (vercelUrl ? `https://${vercelUrl}/` : '')

  return {
    plugins: [react(), metadadosDoSite({ repo: github.repo, base, urlPadrao, hospedagem: github.hospedagem }), pagina404(base)],
    base,
    // A hospedagem detectada aqui chega ao admin (src/config.js), que mostra o link certo para acompanhar o deploy.
    define: { 'import.meta.env.VITE_HOSPEDAGEM': JSON.stringify(github.hospedagem) },
    server: { port: 5173 },
    // Testes de unidade (Vitest). Os de navegação (Playwright) ficam em tests/navegacao/ e têm config própria.
    test: { include: ['tests/unidade/**/*.test.js'] },
  }
})
