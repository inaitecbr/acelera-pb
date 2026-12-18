// Leitura e publicação dos dados do site direto no GitHub (sem servidor próprio).
// Usa um token "fine-grained" com permissão Contents: Read and write no repositório.
import { GITHUB } from '../config'

const API = 'https://api.github.com'
export const ARQUIVOS_DADOS = ['edicao', 'site', 'startups', 'mentores', 'workshops']

const caminhoDados = nome => `${GITHUB.pasta}/src/data/${nome}.json`
const caminhoPublico = rel => `${GITHUB.pasta}/public/${rel}`

async function gh(cfg, rota, opcoes = {}) {
  let r
  try {
    r = await fetch(`${API}/repos/${cfg.repo}${rota}`, {
      // Sem cache do navegador: a checagem de conflito precisa da versão de agora, não de 1 minuto atrás.
      cache: 'no-store',
      ...opcoes,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${cfg.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
        ...opcoes.headers,
      },
    })
  } catch {
    // fetch só falha assim quando não chega ao GitHub (sem internet, rede bloqueada, GitHub fora do ar).
    throw new Error('Não foi possível falar com o GitHub. Confira a conexão com a internet e tente de novo.')
  }
  if (!r.ok) {
    let msg = `GitHub respondeu ${r.status}`
    try { msg += ': ' + (await r.json()).message } catch { /* sem corpo */ }
    if (r.status === 401) msg = 'Token inválido ou expirado. Gere um novo token e entre de novo.'
    if (r.status === 404) msg = `Repositório "${cfg.repo}" não encontrado (ou o token não tem acesso a ele).`
    const erro = new Error(msg)
    erro.status = r.status
    throw erro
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

// ── Versão dos dados ─────────────────────────────────────────────────────────
//
// A "versão" é o SHA de cada um dos 5 JSON, juntos num texto só. O SHA de um arquivo
// é calculado pelo GitHub a partir do conteúdo: muda se, e somente se, o conteúdo mudar.
// Commits que mexem só no código (ou só em fotos) não mudam a versão dos dados.

const montarVersao = shaPorArquivo =>
  ARQUIVOS_DADOS.map(nome => `${nome}:${shaPorArquivo[`${nome}.json`] || '-'}`).join('|')

/** Versão dos dados em um commit específico. */
async function versaoNoCommit(cfg, commitSha) {
  const arquivos = await gh(cfg, `/contents/${GITHUB.pasta}/src/data?ref=${commitSha}`)
  return montarVersao(Object.fromEntries(arquivos.map(a => [a.name, a.sha])))
}

/**
 * Publicação recusada para não apagar o trabalho de outra pessoa.
 * motivo: 'mudou' (alguém publicou depois que o rascunho começou) ou 'desconhecida' (rascunho sem base).
 */
export class ConflitoPublicacao extends Error {
  constructor(motivo) {
    super(motivo === 'mudou'
      ? 'Alguém publicou depois que este rascunho começou.'
      : 'Não dá para saber em qual versão este rascunho foi começado.')
    this.motivo = motivo
  }
}

/**
 * Lê os JSON atuais do repositório (versão mais recente, mesmo que o deploy ainda não tenha terminado)
 * e a versão deles. Tudo é lido do mesmo commit, para os 5 arquivos serem coerentes entre si.
 */
export async function lerDados(cfg) {
  const branch = cfg.branch || GITHUB.branch
  const commit = (await gh(cfg, `/git/ref/heads/${branch}`)).object.sha
  const [versao, ...textos] = await Promise.all([
    versaoNoCommit(cfg, commit),
    ...ARQUIVOS_DADOS.map(nome =>
      gh(cfg, `/contents/${caminhoDados(nome)}?ref=${commit}`, {
        raw: true, headers: { Accept: 'application/vnd.github.raw+json' },
      })
    ),
  ])
  const dados = Object.fromEntries(ARQUIVOS_DADOS.map((nome, i) => [nome, JSON.parse(textos[i])]))
  return { dados, versao }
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

/**
 * Grava todos os dados (e fotos novas) em um único commit.
 * `base` é a versão dos dados em que o rascunho começou: se o GitHub estiver em outra versão,
 * nada é gravado (ConflitoPublicacao).
 */
export async function publicar(cfg, novos, base, mensagem = 'Atualização pelo painel admin') {
  if (!base) throw new ConflitoPublicacao('desconhecida')
  const branch = cfg.branch || GITHUB.branch

  const ref = await gh(cfg, `/git/ref/heads/${branch}`)
  if (await versaoNoCommit(cfg, ref.object.sha) !== base) throw new ConflitoPublicacao('mudou')

  const { dados, imagens } = extrairFotos(novos)
  dados.edicao = { ...dados.edicao, atualizadoEm: new Date().toISOString() }
  const commitBase = await gh(cfg, `/git/commits/${ref.object.sha}`)

  const blob = (content, encoding) => gh(cfg, '/git/blobs', { method: 'POST', body: JSON.stringify({ content, encoding }) })

  const entradas = []
  const shaPorArquivo = {}
  for (const nome of ARQUIVOS_DADOS) {
    const b = await blob(JSON.stringify(dados[nome], null, 2) + '\n', 'utf-8')
    entradas.push({ path: caminhoDados(nome), mode: '100644', type: 'blob', sha: b.sha })
    shaPorArquivo[`${nome}.json`] = b.sha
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
  // Sem "force": se outra publicação entrou nos segundos entre a checagem e aqui,
  // o GitHub recusa (422, "not a fast forward") e nada muda.
  try {
    await gh(cfg, `/git/refs/heads/${branch}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha, force: false }) })
  } catch (err) {
    if (err.status === 422) throw new ConflitoPublicacao('mudou')
    throw err
  }

  return { dados, versao: montarVersao(shaPorArquivo), commit: commit.sha }
}
