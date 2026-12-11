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
// Este arquivo não depende de React nem do Vite.

export const TIPOS_CRITERIO = [
  { value: 'quantidade', label: 'Quantidade' },
  { value: 'sim_nao', label: 'Sim ou não' },
]

export const COR_AJUSTES = '#F5C842'

export const CATEGORIAS_PADRAO = [
  { id: 'engajamento', nome: 'Engajamento', cor: '#60C4D8' },
  { id: 'desenvolvimento', nome: 'Desenvolvimento', cor: '#00C08B' },
  { id: 'tracao', nome: 'Tração', cor: '#FA8400' },
]

export const CRITERIOS_PADRAO = [
  { id: 'aula', nome: 'Aulas assistidas', tipo: 'quantidade', pontos: 10, categoria: 'engajamento', colunaPlanilha: 'Aulas' },
  { id: 'mentoria', nome: 'Horas de mentoria', tipo: 'quantidade', pontos: 5, categoria: 'engajamento', colunaPlanilha: 'Mentoria' },
  { id: 'falta', nome: 'Faltas em mentoria', tipo: 'quantidade', pontos: -5, categoria: 'engajamento', colunaPlanilha: 'Faltas mentoria' },
  { id: 'canvas', nome: 'Canvas feito', tipo: 'sim_nao', pontos: 15, categoria: 'desenvolvimento', colunaPlanilha: 'Canvas' },
  { id: 'entrevistas', nome: 'Entrevistas realizadas', tipo: 'sim_nao', pontos: 15, categoria: 'desenvolvimento', colunaPlanilha: 'Entrevistas' },
  { id: 'mvp', nome: 'MVP funcional', tipo: 'sim_nao', pontos: 30, categoria: 'desenvolvimento', colunaPlanilha: 'MVP' },
  { id: 'testando', nome: 'Pessoas testando', tipo: 'sim_nao', pontos: 30, categoria: 'tracao', colunaPlanilha: 'Pessoas testando' },
  { id: 'pagantes', nome: 'Clientes pagantes', tipo: 'sim_nao', pontos: 40, categoria: 'tracao', colunaPlanilha: 'Clientes pagantes' },
]

export const ESTAGIOS_PADRAO = ['Ideação', 'Operação', 'Tração', 'Escala']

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

/** Grupos exibidos no detalhamento do ranking (uma linha por categoria + ajustes). */
export function detalhamento(startup, edicao) {
  const r = calcularPontos(startup, edicao)
  const grupos = (edicao.categorias || []).map(cat => ({ key: cat.nome, color: cat.cor, subtotal: r.porCategoria[cat.id] || 0 }))
  if (r.ajuste) grupos.push({ key: 'Ajustes', color: COR_AJUSTES, subtotal: r.ajuste })
  return grupos
}

/** Startups com `pts` calculado, da maior para a menor pontuação. */
export function ordenarStartups(startups, edicao) {
  return startups
    .map(s => ({ ...s, pts: calcularPontos(s, edicao).total }))
    .sort((a, b) => b.pts - a.pts || a.name.localeCompare(b.name))
}

// ── Padrões ──────────────────────────────────────────────────────────────────

/** Garante que as regras existam (ex.: arquivo editado à mão sem alguma lista). Não altera o original. */
export function completarDados(raw) {
  if (!raw?.edicao) return raw
  const edicao = { ...raw.edicao }
  if (!edicao.criterios) edicao.criterios = CRITERIOS_PADRAO
  if (!edicao.categorias?.length) edicao.categorias = CATEGORIAS_PADRAO
  if (!edicao.estagios?.length) edicao.estagios = ESTAGIOS_PADRAO
  return { ...raw, edicao, startups: (raw.startups || []).map(s => ({ valores: {}, ajuste: 0, ...s })) }
}
