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

/** URL pública do site: a definida no admin (seo.urlSite) ou a do GitHub Pages do repositório. */
function urlDoSite(seo, repo) {
  const definida = String(seo.urlSite || '').trim()
  if (definida) return definida.endsWith('/') ? definida : definida + '/'
  const [dono, nome] = String(repo || '').split('/')
  return dono && nome ? `https://${dono.toLowerCase()}.github.io/${nome}/` : ''
}

/** Caminho relativo ("logo.png", "fotos/x.jpg") ou URL completa. */
const absoluta = (url, base) => (/^https?:/.test(url) ? url : base + String(url || '').replace(/^\.?\//, ''))

/**
 * @param {object} siteBruto   conteúdo de src/data/site.json
 * @param {object} edicaoBruta conteúdo de src/data/edicao.json
 * @param {string} repo        "dono/repositorio" (para a URL do GitHub Pages)
 */
export function metadados(siteBruto, edicaoBruta, repo) {
  const site = mesclar(SITE_PADRAO, siteBruto)
  const edicao = mesclar(EDICAO_PADRAO, edicaoBruta)
  const n = `${edicao.edicao}ª`
  const valores = {
    programa: edicao.programa,
    n,
    ano: edicao.ano,
    tecnova: edicao.tecnovaNome || 'Tecnova',
    edicao: String(site.interface.formatoEdicao).replace('{n}', n),
    anoAtual: new Date().getFullYear(),
  }
  const t = texto => String(texto ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in valores ? valores[k] : m))
  const url = urlDoSite(site.seo, repo)
  const imagemRel = site.imagens?.compartilhamento
  const imagem = url && imagemRel ? absoluta(imagemRel, url) : ''
  return {
    url,
    favicon: site.imagens?.logo || 'logo.png',
    site: { titulo: t(site.tituloAba || '{programa}'), descricao: t(site.seo.descricao), imagem, url },
    tecnova: { titulo: t(site.tecnova.seoTitulo), descricao: t(site.tecnova.seoDescricao), imagem, url: url && url + 'tecnova.html' },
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
    favicon && `<link rel="icon" href="./${escapar(String(favicon).replace(/^\.?\//, ''))}" />`,
  ]
  return linhas.filter(Boolean).join('\n    ')
}

/** Página /tecnova.html: só metadados para compartilhamento + redirecionamento para /#tecnova. */
export function htmlTecnova(meta) {
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${tagsHead(meta.tecnova, meta.favicon)}
    <meta http-equiv="refresh" content="0; url=./#tecnova" />
    <script>window.location.replace('./#tecnova')</script>
  </head>
  <body>
    <p>Redirecionando… Se nada acontecer, <a href="./#tecnova">clique aqui</a>.</p>
  </body>
</html>
`
}
