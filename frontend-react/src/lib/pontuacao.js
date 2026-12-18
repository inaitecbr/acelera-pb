// Modelo de pontuação — 100% configurável pelo admin (aba Edição → Pontuação).
//
// edicao.criterios:  ações que valem pontos
//   { id, nome, tipo: 'quantidade' | 'sim_nao', pontos, categoria, colunaPlanilha }
//   - quantidade: pontos por unidade (ex.: 10 por aula; negativo desconta, ex.: -5 por falta)
//   - sim_nao:    pontos se a startup cumpriu (ex.: MVP funcional = 30)
// edicao.categorias: agrupam as ações no detalhamento do ranking  { id, nome, cor }
// edicao.estagios:   nomes dos estágios das startups (posição 1, 2, 3...)
// startup.valores:   { [idDoCriterio]: número | true/false }   +   startup.ajuste (bônus/desconto)
//
// Este arquivo não depende de React.
import EDICAO_PADRAO from '../padroes/edicao.json'
import SITE_PADRAO from '../padroes/site.json'
import { mesclar } from './mesclar'

export const TIPOS_CRITERIO = [
  { value: 'quantidade', label: 'Quantidade' },
  { value: 'sim_nao', label: 'Sim ou não' },
]

export const COR_AJUSTES = 'var(--gold)' // cor do tema (site.tema.cores.gold)

// Padrões: fonte única em src/padroes/edicao.json (usados só quando a edição publicada não tem a lista).
export const CATEGORIAS_PADRAO = EDICAO_PADRAO.categorias
export const CRITERIOS_PADRAO = EDICAO_PADRAO.criterios
export const ESTAGIOS_PADRAO = EDICAO_PADRAO.estagios
export const NIVEIS_PADRAO = EDICAO_PADRAO.niveis

/** Valor numérico de uma ação para uma startup (sim/não vira 1/0). */
export function valorDe(startup, criterio) {
  const v = startup.valores?.[criterio.id]
  if (criterio.tipo === 'sim_nao') return v ? 1 : 0
  return Number(v) || 0
}

/** Pontos de uma startup: subtotal por categoria, ajuste e total (nunca negativo). */
export function calcularPontos(startup, edicao) {
  const porCategoria = {}
  for (const cat of edicao.categorias || []) porCategoria[cat.id] = 0
  let soma = 0
  for (const c of edicao.criterios || []) {
    const pts = valorDe(startup, c) * (Number(c.pontos) || 0)
    porCategoria[c.categoria] = (porCategoria[c.categoria] || 0) + pts
    soma += pts
  }
  const ajuste = Number(startup.ajuste) || 0
  return { porCategoria, ajuste, total: Math.max(0, soma + ajuste) }
}

/**
 * Grupos exibidos no detalhamento do ranking: uma linha por categoria (com as ações dela) + ajustes.
 * Cada ação: { criterio, valor, pts }. `valor` é a quantidade (ou 1/0 nas de sim ou não).
 * Só lê o resultado de calcularPontos e valorDe: não muda o cálculo.
 */
export function detalhamento(startup, edicao, rotuloAjustes = 'Ajustes') {
  const r = calcularPontos(startup, edicao)
  const grupos = (edicao.categorias || []).map(cat => ({
    key: cat.nome,
    color: cat.cor,
    subtotal: r.porCategoria[cat.id] || 0,
    acoes: (edicao.criterios || []).filter(c => c.categoria === cat.id).map(c => {
      const valor = valorDe(startup, c)
      return { criterio: c, valor, pts: valor * (Number(c.pontos) || 0) }
    }),
  }))
  if (r.ajuste) grupos.push({ key: rotuloAjustes, color: COR_AJUSTES, subtotal: r.ajuste, acoes: [] })
  return grupos
}

/**
 * "Impressão digital" de tudo o que muda a pontuação: as ações e seus pesos, e o que cada startup fez.
 * O admin compara a de antes e a de depois para saber se a pontuação mudou (e atualizar a data dela).
 */
export function assinaturaPontuacao(dados) {
  const criterios = (dados.edicao?.criterios || []).map(c => [c.id, c.tipo, Number(c.pontos) || 0, c.categoria])
  const startups = (dados.startups || []).map(s => [s.id, s.name, s.valores || {}, Number(s.ajuste) || 0])
  return JSON.stringify([criterios, startups])
}

/** Startups com `pts` calculado, da maior para a menor pontuação (empate: ordem alfabética). */
export function ordenarStartups(startups, edicao) {
  return startups
    .map(s => ({ ...s, pts: calcularPontos(s, edicao).total }))
    .sort((a, b) => b.pts - a.pts || String(a.name ?? '').localeCompare(String(b.name ?? '')))
}

// ── Padrões ──────────────────────────────────────────────────────────────────

const lista = v => (Array.isArray(v) ? v : [])
const objeto = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

/** Startup com os campos no formato esperado (ex.: JSON editado à mão, backup antigo). */
function completarStartup(s) {
  const st = objeto(s)
  return {
    ...st,
    name: typeof st.name === 'string' ? st.name : String(st.name ?? ''),
    area: typeof st.area === 'string' ? st.area : '',
    stage: Math.max(1, Math.round(Number(st.stage)) || 1),
    valores: objeto(st.valores),
    ajuste: Number(st.ajuste) || 0,
  }
}

/**
 * Garante que os dados tenham tudo o que as páginas usam (ex.: arquivo editado à mão sem alguma lista,
 * ou chave nova adicionada ao código). Não altera o original. Os padrões vêm de src/padroes/.
 */
export function completarDados(raw) {
  const r = objeto(raw)
  const edicao = mesclar(EDICAO_PADRAO, objeto(r.edicao))
  if (!edicao.categorias.length) edicao.categorias = CATEGORIAS_PADRAO
  if (!edicao.estagios.length) edicao.estagios = ESTAGIOS_PADRAO
  return {
    ...r,
    edicao,
    site: mesclar(SITE_PADRAO, objeto(r.site)),
    startups: lista(r.startups).map(completarStartup),
    mentores: lista(r.mentores).filter(m => m && typeof m === 'object'),
    workshops: lista(r.workshops).filter(w => w && typeof w === 'object'),
  }
}
