// Testes da publicação pelo admin e da checagem de conflito (src/lib/github.js).
// Nada aqui fala com o GitHub de verdade: um "GitHub de mentira" responde às chamadas.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { publicar, lerDados, ConflitoPublicacao, ARQUIVOS_DADOS } from '../../src/lib/github.js'
import exemplo from '../dados/exemplo.json'

const cfg = { repo: 'org/repo', token: 'token-de-teste', branch: 'main' }
const PASTA = 'frontend-react/src/data'

/** Versão como o admin a guarda: o SHA de cada um dos 5 JSON. */
const versao = shas => ARQUIVOS_DADOS.map(n => `${n}:${shas[n]}`).join('|')
const SHAS = { edicao: 'e1', site: 's1', startups: 'st1', mentores: 'm1', workshops: 'w1' }

/**
 * GitHub de mentira. `shas` são os SHAs dos JSON no commit atual;
 * `patch` é o que o GitHub responde ao mover a branch (200 ou 422).
 */
function githubFalso({ shas = SHAS, patch = 200 } = {}) {
  const chamadas = []
  let blobs = 0
  const resp = (status, corpo) => new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })
  const fetch = vi.fn(async (url, opcoes = {}) => {
    const metodo = opcoes.method || 'GET'
    const rota = url.replace('https://api.github.com/repos/org/repo', '')
    const corpo = opcoes.body ? JSON.parse(opcoes.body) : undefined
    chamadas.push({ metodo, rota, corpo })
    if (rota === '/git/ref/heads/main') return resp(200, { object: { sha: 'commit-atual' } })
    if (rota === `/contents/${PASTA}?ref=commit-atual`)
      return resp(200, Object.entries(shas).map(([n, sha]) => ({ name: `${n}.json`, sha })))
    if (rota.startsWith(`/contents/${PASTA}/`)) {
      const nome = rota.slice(`/contents/${PASTA}/`.length).split('.json')[0]
      return new Response(JSON.stringify(exemplo[nome]), { status: 200 })
    }
    if (rota === '/git/commits/commit-atual') return resp(200, { tree: { sha: 'arvore-atual' } })
    if (rota === '/git/blobs') return resp(201, { sha: `blob-${++blobs}` })
    if (rota === '/git/trees') return resp(201, { sha: 'arvore-nova' })
    if (rota === '/git/commits') return resp(201, { sha: 'commit-novo' })
    if (rota === '/git/refs/heads/main')
      return patch === 422 ? resp(422, { message: 'Update is not a fast forward' }) : resp(200, { object: { sha: 'commit-novo' } })
    return resp(404, { message: 'Not Found' })
  })
  return { fetch, chamadas, escritas: () => chamadas.filter(c => c.metodo !== 'GET') }
}

let gh
const usar = opcoes => { gh = githubFalso(opcoes); vi.stubGlobal('fetch', gh.fetch) }
beforeEach(() => usar())
afterEach(() => vi.unstubAllGlobals())

describe('checagem de conflito', () => {
  it('rascunho sem base (versão desconhecida): recusa sem falar com o GitHub', async () => {
    const erro = await publicar(cfg, exemplo, null).catch(e => e)
    expect(erro).toBeInstanceOf(ConflitoPublicacao)
    expect(erro.motivo).toBe('desconhecida')
    expect(gh.chamadas).toHaveLength(0)
  })

  it('alguém publicou depois que o rascunho começou: recusa e não grava nada', async () => {
    const base = versao({ ...SHAS, startups: 'st0-antigo' })
    const erro = await publicar(cfg, exemplo, base).catch(e => e)
    expect(erro).toBeInstanceOf(ConflitoPublicacao)
    expect(erro.motivo).toBe('mudou')
    expect(gh.escritas()).toHaveLength(0)
  })

  it('outra publicação entrou nos segundos finais (GitHub responde 422): vira conflito', async () => {
    usar({ patch: 422 })
    const erro = await publicar(cfg, exemplo, versao(SHAS)).catch(e => e)
    expect(erro).toBeInstanceOf(ConflitoPublicacao)
    expect(erro.motivo).toBe('mudou')
  })

  it('a branch é movida sem "force" (o GitHub recusa se não for continuação)', async () => {
    await publicar(cfg, exemplo, versao(SHAS))
    const patch = gh.chamadas.find(c => c.metodo === 'PATCH')
    expect(patch.rota).toBe('/git/refs/heads/main')
    expect(patch.corpo).toEqual({ sha: 'commit-novo', force: false })
  })
})

describe('publicação sem conflito', () => {
  it('grava os 5 arquivos num único commit em cima do commit atual', async () => {
    const r = await publicar(cfg, exemplo, versao(SHAS), 'Mensagem de teste')
    const blobs = gh.chamadas.filter(c => c.rota === '/git/blobs')
    expect(blobs).toHaveLength(5)
    const arvore = gh.chamadas.find(c => c.rota === '/git/trees').corpo
    expect(arvore.base_tree).toBe('arvore-atual')
    expect(arvore.tree.map(t => t.path)).toEqual(ARQUIVOS_DADOS.map(n => `${PASTA}/${n}.json`))
    const commit = gh.chamadas.find(c => c.rota === '/git/commits' && c.metodo === 'POST').corpo
    expect(commit).toEqual({ message: 'Mensagem de teste', tree: 'arvore-nova', parents: ['commit-atual'] })
    expect(r.commit).toBe('commit-novo')
  })

  it('devolve a nova versão (os SHAs dos arquivos gravados), que vira a base do próximo rascunho', async () => {
    const r = await publicar(cfg, exemplo, versao(SHAS))
    expect(r.versao).toBe('edicao:blob-1|site:blob-2|startups:blob-3|mentores:blob-4|workshops:blob-5')
  })

  it('o conteúdo gravado é o JSON dos dados, com a data de atualização', async () => {
    await publicar(cfg, exemplo, versao(SHAS))
    const [blobEdicao, , blobStartups] = gh.chamadas.filter(c => c.rota === '/git/blobs').map(c => c.corpo)
    const edicao = JSON.parse(blobEdicao.content)
    expect(edicao.programa).toBe(exemplo.edicao.programa)
    expect(Date.parse(edicao.atualizadoEm)).not.toBeNaN()
    expect(JSON.parse(blobStartups.content)).toEqual(exemplo.startups)
  })

  it('foto nova (data:) vira arquivo em public/fotos/ e o JSON guarda só o caminho', async () => {
    const dados = structuredClone(exemplo)
    dados.startups[0].foto = 'data:image/png;base64,AAAA'
    const r = await publicar(cfg, dados, versao(SHAS))
    const blobs = gh.chamadas.filter(c => c.rota === '/git/blobs').map(c => c.corpo)
    expect(blobs).toHaveLength(6)
    expect(blobs[5]).toEqual({ content: 'AAAA', encoding: 'base64' })
    expect(r.dados.startups[0].foto).toMatch(/^fotos\/startups\/teste-a-foto-\w+\.png$/)
    expect(dados.startups[0].foto).toBe('data:image/png;base64,AAAA') // o rascunho não é alterado
  })
})

describe('leitura e mensagens de erro', () => {
  it('lerDados lê os 5 arquivos do mesmo commit e devolve a versão deles', async () => {
    const r = await lerDados(cfg)
    expect(r.versao).toBe(versao(SHAS))
    expect(r.dados.startups).toEqual(exemplo.startups)
    const leituras = gh.chamadas.filter(c => c.rota.startsWith(`/contents/${PASTA}/`))
    expect(leituras).toHaveLength(5)
    expect(leituras.every(c => c.rota.endsWith('?ref=commit-atual'))).toBe(true)
  })

  it('token vencido (401) vira uma mensagem em português', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 401 })))
    await expect(lerDados(cfg)).rejects.toThrow('Token inválido ou expirado')
  })

  it('sem internet vira uma mensagem em português', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    await expect(lerDados(cfg)).rejects.toThrow('Não foi possível falar com o GitHub')
  })
})
