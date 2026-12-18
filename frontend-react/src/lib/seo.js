// Metadados das páginas HTML (título, descrição, imagem de compartilhamento e ícone da aba),
// gerados no build a partir dos dados publicados. Usado pelo vite.config.js.
//
// Por que no build e não no React: o Google, o WhatsApp e o LinkedIn leem o HTML como ele chega do
// servidor, sem rodar o JavaScript. Se o título só fosse trocado pelo React, eles veriam o antigo.
// Como o admin publica gerando um commit, e cada commit refaz o build, o HTML sai sempre atualizado.
//
// Não depende de React nem do navegador.
import SITE_PADRAO from '../padroes/site.json'
import EDICAO_PADRAO from '../padroes/edicao.json'
import { mesclar } from './mesclar'

const escapar = texto => String(texto ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const comBarra = url => (url.endsWith('/') ? url : url + '/')

/**
 * URL pública do site, nesta ordem:
 * 1. a definida no admin (Textos e imagens → Google e compartilhamento → Endereço do site);
 * 2. a informada no build (`urlPadrao`: VITE_SITE_URL, ou o endereço de produção que a Vercel informa);
 * 3. a do GitHub Pages: https://dono.github.io + base (ex.: https://inaitecbr.github.io/acelera-pb/).
 *    Fora do GitHub Pages (hospedagem 'vercel') não há como adivinhar: sem 1 ou 2, fica vazia (sem og:url).
 */
export function urlDoSite(seo, { repo, base = '/', urlPadrao = '', hospedagem = 'github-pages' } = {}) {
  const definida = String(seo?.urlSite || '').trim()
  if (definida) return comBarra(definida)
  if (urlPadrao) return comBarra(urlPadrao)
  if (hospedagem !== 'github-pages') return ''
  const [dono] = String(repo || '').split('/')
  return dono ? `https://${dono.toLowerCase()}.github.io${base}` : ''
}

/** Caminho relativo ("logo.png", "fotos/x.jpg") ou URL completa. */
const absoluta = (url, base) => (/^(https?:|data:)/.test(url) ? url : base + String(url || '').replace(/^\.?\//, ''))

/**
 * @param {object} siteBruto   conteúdo de src/data/site.json
 * @param {object} edicaoBruta conteúdo de src/data/edicao.json
 * @param {object} onde        { repo: "dono/nome", base: "/acelera-pb/", urlPadrao: "https://..." } (ver urlDoSite)
 */
export function metadados(siteBruto, edicaoBruta, onde = {}) {
  const site = mesclar(SITE_PADRAO, siteBruto)
  const edicao = mesclar(EDICAO_PADRAO, edicaoBruta)
  const n = `${edicao.edicao}ª`
  const valores = {
    programa: edicao.programa,
    n,
    ano: edicao.ano,
    edicao: String(site.interface.formatoEdicao).replace('{n}', n),
    anoAtual: new Date().getFullYear(),
  }
  const t = texto => String(texto ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in valores ? valores[k] : m))
  const url = urlDoSite(site.seo, onde)
  const imagemRel = site.imagens?.compartilhamento
  const imagem = url && imagemRel ? absoluta(imagemRel, url) : ''
  return {
    url,
    // Ícone com o caminho completo a partir do base (ex.: /acelera-pb/logo.png), igual aos arquivos do build.
    favicon: absoluta(site.imagens?.logo || 'logo.png', onde.base || '/'),
    site: { titulo: t(site.tituloAba || '{programa}'), descricao: t(site.seo.descricao), imagem, url },
  }
}

/** Tags do <head> (título, descrição, Open Graph, Twitter e ícone). */
export function tagsHead(m, favicon) {
  const linhas = [
    `<title>${escapar(m.titulo)}</title>`,
    `<meta name="description" content="${escapar(m.descricao)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapar(m.titulo)}" />`,
    `<meta property="og:description" content="${escapar(m.descricao)}" />`,
    m.url && `<meta property="og:url" content="${escapar(m.url)}" />`,
    m.imagem && `<meta property="og:image" content="${escapar(m.imagem)}" />`,
    `<meta name="twitter:card" content="${m.imagem ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${escapar(m.titulo)}" />`,
    `<meta name="twitter:description" content="${escapar(m.descricao)}" />`,
    m.imagem && `<meta name="twitter:image" content="${escapar(m.imagem)}" />`,
    favicon && `<link rel="icon" href="${escapar(favicon)}" />`,
  ]
  return linhas.filter(Boolean).join('\n    ')
}
