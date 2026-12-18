// Testes da configuração por variáveis de ambiente: site oficial (sem variáveis) e cópia em outro repositório/Vercel.
import { describe, it, expect } from 'vitest'
import { configGithub, baseDoSite } from '../../src/config.js'
import { urlDoSite, metadados, tagsHead } from '../../src/lib/seo.js'

describe('configGithub (onde o admin publica)', () => {
  it('sem variáveis: o site oficial', () => {
    expect(configGithub({})).toEqual({ repo: 'inaitecbr/acelera-pb', branch: 'main', pasta: 'frontend-react', hospedagem: 'github-pages' })
    expect(configGithub(undefined).repo).toBe('inaitecbr/acelera-pb')
  })
  it('cópia: dono, nome, branch e hospedagem pelas variáveis', () => {
    const c = configGithub({ VITE_GITHUB_OWNER: 'outra-conta', VITE_GITHUB_REPO: 'acelera-pb', VITE_GITHUB_BRANCH: 'producao', VITE_HOSPEDAGEM: 'vercel' })
    expect(c).toMatchObject({ repo: 'outra-conta/acelera-pb', branch: 'producao', hospedagem: 'vercel' })
  })
  it('aceita "dono/nome" em VITE_GITHUB_REPO', () => {
    expect(configGithub({ VITE_GITHUB_REPO: 'outra-conta/outro-nome' }).repo).toBe('outra-conta/outro-nome')
  })
  it('hospedagem desconhecida vale GitHub Pages', () => {
    expect(configGithub({ VITE_HOSPEDAGEM: 'netlify' }).hospedagem).toBe('github-pages')
  })
})

describe('baseDoSite (VITE_BASE)', () => {
  it('padrão /acelera-pb/', () => expect(baseDoSite(undefined)).toBe('/acelera-pb/'))
  it('raiz do domínio', () => expect(baseDoSite('/')).toBe('/'))
  it('completa as barras que faltarem', () => {
    expect(baseDoSite('acelera-pb')).toBe('/acelera-pb/')
    expect(baseDoSite('/site/acelera/')).toBe('/site/acelera/')
  })
})

describe('urlDoSite (og:url e base da imagem de compartilhamento)', () => {
  const oficial = { repo: 'inaitecbr/acelera-pb', base: '/acelera-pb/' }
  it('oficial: GitHub Pages da organização com o base', () => {
    expect(urlDoSite({}, oficial)).toBe('https://inaitecbr.github.io/acelera-pb/')
  })
  it('endereço definido no admin tem prioridade', () => {
    expect(urlDoSite({ urlSite: 'https://acelera.exemplo.com' }, { ...oficial, urlPadrao: 'https://outro.vercel.app/' })).toBe('https://acelera.exemplo.com/')
  })
  it('cópia na Vercel sem endereço conhecido: vazio (melhor sem og:url do que com um errado)', () => {
    expect(urlDoSite({}, { repo: 'outra-conta/acelera-pb', base: '/', hospedagem: 'vercel' })).toBe('')
  })
  it('cópia na Vercel: endereço informado no build', () => {
    expect(urlDoSite({}, { repo: 'outra-conta/acelera-pb', base: '/', urlPadrao: 'https://acelera-pb.vercel.app' })).toBe('https://acelera-pb.vercel.app/')
  })
})

describe('metadados e tags do <head>', () => {
  it('ícone e imagem de compartilhamento seguem o base e a URL do site', () => {
    const site = { imagens: { logo: 'fotos/site/logo.png', compartilhamento: 'fotos/site/card.jpg' } }
    const oficial = metadados(site, {}, { repo: 'inaitecbr/acelera-pb', base: '/acelera-pb/' })
    expect(oficial.favicon).toBe('/acelera-pb/fotos/site/logo.png')
    expect(oficial.site.imagem).toBe('https://inaitecbr.github.io/acelera-pb/fotos/site/card.jpg')
    const copia = metadados(site, {}, { repo: 'outra-conta/acelera-pb', base: '/', urlPadrao: 'https://acelera-pb.vercel.app/' })
    expect(copia.favicon).toBe('/fotos/site/logo.png')
    expect(copia.site.url).toBe('https://acelera-pb.vercel.app/')
    expect(tagsHead(copia.site, copia.favicon)).toContain('<link rel="icon" href="/fotos/site/logo.png" />')
  })
  it('sem logo publicado: logo.png do base', () => {
    expect(metadados({}, {}, { repo: 'inaitecbr/acelera-pb', base: '/acelera-pb/' }).favicon).toBe('/acelera-pb/logo.png')
  })
})
