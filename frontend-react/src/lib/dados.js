// Dados do site — fonte única: os arquivos JSON em src/data/.
// Eles são editados pelo painel admin (#admin), que publica as mudanças no GitHub.
// As páginas leem tudo por `useDados()`; na pré-visualização do admin, o rascunho entra no lugar.
import { createContext, useContext } from 'react'
import edicaoJson from '../data/edicao.json'
import siteJson from '../data/site.json'
import startupsJson from '../data/startups.json'
import mentoresJson from '../data/mentores.json'
import workshopsJson from '../data/workshops.json'
import { completarDados, ordenarStartups } from './pontuacao'

/** Onde o admin guarda o rascunho no navegador (lido também pela pré-visualização). */
export const CHAVE_RASCUNHO = 'acelera-admin:rascunho'

/**
 * Rascunho salvo no navegador: { base, dados }, onde `base` é a versão do GitHub em que ele começou.
 * Rascunhos salvos antes desta mudança guardavam só os dados: voltam com base null (desconhecida).
 */
export function lerRascunho() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO))
    if (!salvo || typeof salvo !== 'object') return null
    if ('base' in salvo && salvo.dados) return { base: salvo.base || null, dados: salvo.dados }
    return { base: null, dados: salvo }
  } catch {
    return null
  }
}

export const DADOS_PUBLICADOS = {
  edicao: edicaoJson,
  site: siteJson,
  startups: startupsJson,
  mentores: mentoresJson,
  workshops: workshopsJson,
}

// ── Pontuação (regras configuráveis: ver lib/pontuacao.js) ───────────────────
export {
  calcularPontos, detalhamento, ordenarStartups, completarDados, valorDe,
  TIPOS_CRITERIO, CATEGORIAS_PADRAO, CRITERIOS_PADRAO, ESTAGIOS_PADRAO,
} from './pontuacao'

/** Nome do estágio N (1, 2, 3...) da edição. */
export const nomeEstagio = (edicao, n) => edicao.estagios?.[n - 1] || `Estágio ${n}`

// ── Níveis ───────────────────────────────────────────────────────────────────

export const NIVEIS_PADRAO = [
  { nome: 'Explorador', min: 0 }, { nome: 'Construtor', min: 50 }, { nome: 'Acelerador', min: 150 },
  { nome: 'Destaque', min: 300 }, { nome: 'Elite', min: 500 },
]
// Estilo de cada nível pela posição (1º, 2º, 3º...). Do 4º em diante usa o dourado.
const NIVEL_CLASSE = ['lv-exp', 'lv-con', 'lv-des', 'lv-eli']
const NIVEL_COR = ['#B0C8CC', '#00C08B', '#FA8400', '#F5C842']

/** Nível de uma pontuação: { n: nome, c: classe CSS, cor }. */
export function nivelDe(pts, niveis = NIVEIS_PADRAO) {
  const lista = [...(niveis?.length ? niveis : NIVEIS_PADRAO)].sort((a, b) => a.min - b.min)
  let i = 0
  lista.forEach((nv, j) => { if (pts >= nv.min) i = j })
  const k = Math.min(i, NIVEL_CLASSE.length - 1)
  return { n: lista[i].nome, c: NIVEL_CLASSE[k], cor: NIVEL_COR[k] }
}

// ── Workshops ────────────────────────────────────────────────────────────────

export function ordenarWorkshops(workshops) {
  return [...workshops]
    .sort((a, b) => (a.data || '').localeCompare(b.data || ''))
    .map((w, i) => ({ ...w, num: i + 1 }))
}

// ── Formatação ───────────────────────────────────────────────────────────────

/** "2026-07-23" -> "23/07/2026" (ou "23/07" com curto=true). Sem data: "a definir". */
export function formatarData(iso, curto = false) {
  if (!iso) return 'a definir'
  const [a, m, d] = iso.split('-')
  return curto ? `${d}/${m}` : `${d}/${m}/${a}`
}

export function diasAte(iso) {
  if (!iso) return 0
  const diff = new Date(iso + 'T00:00:00') - new Date()
  return Math.max(0, Math.ceil(diff / 86400000))
}

/** "5ª Edição" */
export const rotuloEdicao = ed => `${ed.edicao}ª Edição`

/** Caminhos de imagem são relativos ("fotos/x.jpg"); fotos novas no admin são data: URLs. */
export function img(src) {
  if (!src) return ''
  if (/^(https?:|data:|blob:)/.test(src)) return src
  return import.meta.env.BASE_URL + src.replace(/^\//, '')
}

// Marcadores que podem ser usados nos textos do site (aba "Textos" do admin).
export const MARCADORES = [
  ['{programa}', 'nome do programa'],
  ['{n}', 'número da edição (ex.: 5ª)'],
  ['{ano}', 'ano da edição'],
  ['{demoDay}', 'data do Demo Day'],
  ['{workshops}', 'quantidade de workshops'],
  ['{niveis}', 'lista de níveis (Explorador → ...)'],
  ['{tecnova}', 'nome do programa Tecnova'],
  ['{anoAtual}', 'ano de hoje'],
]

// ── Dados prontos para as páginas ────────────────────────────────────────────

/** Recebe os JSON "crus" e devolve tudo calculado para as páginas. */
export function derivar(bruto) {
  const raw = completarDados(bruto)
  const edicao = raw.edicao
  const site = raw.site || siteJson
  const niveis = edicao.niveis?.length ? edicao.niveis : NIVEIS_PADRAO
  const workshops = ordenarWorkshops(raw.workshops)
  const valores = {
    '{programa}': edicao.programa,
    '{n}': `${edicao.edicao}ª`,
    '{ano}': edicao.ano,
    '{demoDay}': formatarData(edicao.demoDay),
    '{workshops}': workshops.length,
    '{niveis}': [...niveis].sort((a, b) => a.min - b.min).map(n => n.nome).join(' → '),
    '{tecnova}': edicao.tecnovaNome || 'Tecnova',
    '{anoAtual}': new Date().getFullYear(),
  }
  return {
    edicao,
    site,
    concluida: edicao.status === 'concluida',
    startups: ordenarStartups(raw.startups, edicao),
    workshops,
    mentores: raw.mentores,
    mentoresDoPrograma: (programa = 'acelera') => raw.mentores.filter(m => (m.programa || 'acelera') === programa),
    /** Texto com os marcadores {..} trocados pelos valores da edição. */
    t: texto => String(texto ?? '').replace(/\{\w+\}/g, m => (m in valores ? valores[m] : m)),
    nivel: pts => nivelDe(pts, niveis),
  }
}

export const DadosContext = createContext(derivar(DADOS_PUBLICADOS))
export const useDados = () => useContext(DadosContext)
