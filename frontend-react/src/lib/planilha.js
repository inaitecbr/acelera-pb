// Importação da planilha de pontuação (Google Sheets / Excel).
// Basta selecionar as células na planilha, copiar (Ctrl+C) e colar no admin (ou colar um .csv).
//
// As colunas são reconhecidas pelo cabeçalho: cada ação da aba "Regras de pontuação" tem um
// "nome da coluna na planilha". O admin mostra o mapeamento e deixa ajustar coluna por coluna.
import { normalizar } from './utils'

// Destinos especiais de uma coluna (além dos ids das ações).
export const COL_NOME = '__nome'
export const COL_ESTAGIO = '__estagio'
export const COL_IGNORAR = ''

function separar(linha, sep) {
  if (sep === '\t') return linha.split('\t')
  const cols = []
  let atual = '', aspas = false
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i]
    if (c === '"') {
      if (aspas && linha[i + 1] === '"') { atual += '"'; i++ } else aspas = !aspas
    } else if (c === sep && !aspas) { cols.push(atual); atual = '' } else atual += c
  }
  cols.push(atual)
  return cols
}

/** Texto colado -> matriz de células. */
export function lerTabela(texto) {
  const linhas = String(texto || '').split(/\r?\n/).filter(l => l.trim())
  if (!linhas.length) return []
  const sep = linhas[0].includes('\t') ? '\t'
    : (linhas[0].split(';').length > linhas[0].split(',').length ? ';' : ',')
  return linhas.map(l => separar(l, sep).map(c => c.trim()))
}

export function numero(v) {
  const n = parseFloat(String(v ?? '').trim().replace(',', '.'))
  return Number.isFinite(n) ? Math.max(0, n) : 0
}

export function simNao(v) {
  const s = normalizar(v)
  if (!s || s.startsWith('nao') || s === 'false' || s === '0' || s === 'n') return false
  if (['sim', 's', 'x', 'ok', 'true', 'feito', '✓', '✔'].includes(s)) return true
  return (parseFloat(s) || 0) > 0
}

const PALAVRAS_VAZIAS = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'e', 'a', 'o', 'por', 'na', 'no'])
const palavras = t => normalizar(t).split(/[^a-z0-9]+/).filter(p => p && !PALAVRAS_VAZIAS.has(p))

/** Parece uma linha de cabeçalho? (alguma célula, além da 1ª, não é número nem sim/não) */
function pareceCabecalho(linha) {
  return linha.slice(1).some(c => c && Number.isNaN(parseFloat(c.replace(',', '.'))) && !['sim', 'nao', 's', 'n', 'x'].includes(normalizar(c)))
}

/**
 * Sugere para cada coluna um destino: nome, estágio, id de uma ação ou ignorar.
 * Com cabeçalho: compara o título com o "nome da coluna na planilha" (ou o nome) de cada ação.
 * Sem cabeçalho: 1ª coluna = nome, demais na ordem das ações.
 */
export function sugerirMapa(tabela, criterios) {
  if (!tabela.length) return { temCabecalho: false, mapa: [] }
  const cab = tabela[0]
  const temCabecalho = pareceCabecalho(cab)
  if (!temCabecalho) {
    return { temCabecalho, mapa: cab.map((_, i) => (i === 0 ? COL_NOME : criterios[i - 1]?.id ?? COL_IGNORAR)) }
  }
  const usados = new Set()
  const mapa = cab.map((titulo, i) => {
    const t = normalizar(titulo)
    if (i === 0 || /^(empresas?|nome|startups?)$/.test(t)) return COL_NOME
    if (t.includes('estagio') && !t.includes('inicial')) return COL_ESTAGIO
    // 1) igual ao nome da coluna ou ao nome da ação
    let alvo = criterios.find(c => !usados.has(c.id) && [c.colunaPlanilha, c.nome].some(x => x && normalizar(x) === t))
    // 2) maior sobreposição de palavras
    if (!alvo) {
      const pt = palavras(titulo)
      let melhor = 0
      for (const c of criterios) {
        if (usados.has(c.id)) continue
        const pc = new Set([...palavras(c.colunaPlanilha), ...palavras(c.nome)])
        const comuns = pt.filter(p => pc.has(p)).length
        const nota = comuns / Math.max(pt.length, 1)
        if (comuns && nota > melhor) { melhor = nota; alvo = c }
      }
      if (melhor < 0.5) alvo = null
    }
    if (!alvo) return COL_IGNORAR
    usados.add(alvo.id)
    return alvo.id
  })
  return { temCabecalho, mapa }
}

const LINHA_IGNORADA = /^(empresas?|nome|startups?)$|pontos|pesos|total/

/** Aplica o mapa à tabela: lista de { nome, estagio, valores } */
export function lerLinhas(tabela, mapa, temCabecalho, criterios) {
  const iNome = mapa.indexOf(COL_NOME)
  if (iNome < 0) return []
  const porId = Object.fromEntries(criterios.map(c => [c.id, c]))
  return tabela.slice(temCabecalho ? 1 : 0).flatMap(linha => {
    const nome = linha[iNome]
    if (!nome || LINHA_IGNORADA.test(normalizar(nome))) return []
    const valores = {}
    let estagio = null
    mapa.forEach((destino, i) => {
      if (destino === COL_ESTAGIO) { const n = parseInt(linha[i], 10); if (n > 0) estagio = n }
      const c = porId[destino]
      if (c) valores[c.id] = c.tipo === 'sim_nao' ? simNao(linha[i]) : numero(linha[i])
    })
    return [{ nome, estagio, valores }]
  })
}

/** Acha a startup do site com o mesmo nome (ignora acentos/maiúsculas; aceita nome parcial). */
export function acharStartup(startups, nome) {
  const n = normalizar(nome)
  return startups.find(s => normalizar(s.name) === n)
    || startups.find(s => { const x = normalizar(s.name); return x.includes(n) || n.includes(x) })
}
