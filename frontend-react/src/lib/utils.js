export const RKPAL = [
  '#E86060','#45D6A2','#FFD040','#60A8F0','#FF8A80',
  '#AB8BE0','#60C4BF','#FFB04A','#F07090','#90D060',
  '#60C0F4','#FF9050',
]

export function getInitials(name) {
  return (name || '')
    .trim()
    .split(/\s+/)
    .map(w => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Id curto e legível para novos registros (ex.: "S-K3F9Q"). */
export function novoId(prefixo) {
  return `${prefixo}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

/** "Ação Ltda." -> "acao ltda." — para comparar nomes sem acento/maiúsculas. */
export function normalizar(texto) {
  return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}
