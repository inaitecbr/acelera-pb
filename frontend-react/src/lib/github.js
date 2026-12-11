// Leitura e publicação dos dados do site direto no GitHub (sem servidor próprio).
// Usa um token "fine-grained" com permissão Contents: Read and write no repositório.
import { GITHUB } from '../config'

const API = 'https://api.github.com'
export const ARQUIVOS_DADOS = ['edicao', 'site', 'startups', 'mentores', 'workshops']

const caminhoDados = nome => `${GITHUB.pasta}/src/data/${nome}.json`
const caminhoPublico = rel => `${GITHUB.pasta}/public/${rel}`

async function gh(cfg, rota, opcoes = {}) {
  const r = await fetch(`${API}/repos/${cfg.repo}${rota}`, {
    ...opcoes,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
      ...opcoes.headers,
    },
  })
  if (!r.ok) {
    let msg = `GitHub respondeu ${r.status}`
    try { msg += ': ' + (await r.json()).message } catch { /* sem corpo */ }
    if (r.status === 401) msg = 'Token inválido ou expirado. Gere um novo token e entre de novo.'
    if (r.status === 404) msg = `Repositório "${cfg.repo}" não encontrado (ou o token não tem acesso a ele).`
    throw new Error(msg)
  }
  return opcoes.raw ? r.text() : r.json()
}

/** Confere se o token consegue gravar no repositório. */
export async function verificarAcesso(cfg) {
  const repo = await gh(cfg, '')
  if (!repo.permissions?.push) {
    throw new Error('O token não tem permissão de escrita. Marque "Contents: Read and write" ao criar o token.')
  }
  return repo
}

/** Lê os JSON atuais do repositório (versão mais recente, mesmo que o deploy ainda não tenha terminado). */
export async function lerDados(cfg) {
  const branch = cfg.branch || GITHUB.branch
  const textos = await Promise.all(ARQUIVOS_DADOS.map(nome =>
    gh(cfg, `/contents/${caminhoDados(nome)}?ref=${branch}`, {
      raw: true, headers: { Accept: 'application/vnd.github.raw+json' },
    })
  ))
  return Object.fromEntries(ARQUIVOS_DADOS.map((nome, i) => [nome, JSON.parse(textos[i])]))
}

// ── Fotos ────────────────────────────────────────────────────────────────────

const CAMPOS_FOTO = { startups: ['foto', 'persona'], mentores: ['photoUrl'], workshops: ['photoUrl'] }

/** Todos os lugares onde há imagem: [pasta, objeto, campo, id]. */
function locaisDeFoto(dados) {
  const locais = []
  for (const [lista, campos] of Object.entries(CAMPOS_FOTO))
    for (const item of dados[lista] || [])
      for (const c of campos) locais.push([lista, item, c, item.id])
  const imagens = dados.site?.imagens || {}
  for (const c of Object.keys(imagens)) locais.push(['site', imagens, c, 'site'])
  return locais
}

/**
 * Troca as fotos novas (data: URL) por arquivos em public/fotos/.
 * Devolve os dados prontos para gravar e a lista de arquivos de imagem a enviar.
 */
function extrairFotos(dados) {
  const imagens = []
  const copia = structuredClone(dados)
  const sufixo = Date.now().toString(36)
  for (const [pasta, obj, c, id] of locaisDeFoto(copia)) {
    const m = /^data:image\/([\w+]+);base64,(.+)$/.exec(obj[c] || '')
    if (!m) continue
    const ext = { jpeg: 'jpg', 'svg+xml': 'svg' }[m[1]] || m[1]
    const rel = `fotos/${pasta}/${id}-${c}-${sufixo}.${ext}`
    imagens.push({ path: caminhoPublico(rel), base64: m[2] })
    obj[c] = rel
  }
  return { dados: copia, imagens }
}

// ── Publicação ───────────────────────────────────────────────────────────────

/** Grava todos os dados (e fotos novas) em um único commit. */
export async function publicar(cfg, novos, mensagem = 'Atualização pelo painel admin') {
  const branch = cfg.branch || GITHUB.branch
  const { dados, imagens } = extrairFotos(novos)
  dados.edicao = { ...dados.edicao, atualizadoEm: new Date().toISOString() }

  const ref = await gh(cfg, `/git/ref/heads/${branch}`)
  const commitBase = await gh(cfg, `/git/commits/${ref.object.sha}`)

  const blob = (content, encoding) => gh(cfg, '/git/blobs', { method: 'POST', body: JSON.stringify({ content, encoding }) })

  const entradas = []
  for (const nome of ARQUIVOS_DADOS) {
    const b = await blob(JSON.stringify(dados[nome], null, 2) + '\n', 'utf-8')
    entradas.push({ path: caminhoDados(nome), mode: '100644', type: 'blob', sha: b.sha })
  }
  for (const im of imagens) {
    const b = await blob(im.base64, 'base64')
    entradas.push({ path: im.path, mode: '100644', type: 'blob', sha: b.sha })
  }

  // Fotos antigas NÃO são apagadas: assim, restaurar um backup ou voltar a uma versão
  // anterior continua funcionando (cada foto tem poucos KB).

  const arvore = await gh(cfg, '/git/trees', {
    method: 'POST', body: JSON.stringify({ base_tree: commitBase.tree.sha, tree: entradas }),
  })
  const commit = await gh(cfg, '/git/commits', {
    method: 'POST', body: JSON.stringify({ message: mensagem, tree: arvore.sha, parents: [ref.object.sha] }),
  })
  await gh(cfg, `/git/refs/heads/${branch}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) })

  return { dados, commit: commit.sha }
}
