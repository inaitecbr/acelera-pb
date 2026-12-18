/**
 * Ícones do site e do admin, todos da mesma família (Lucide, licença ISC).
 * Cada ícone é importado pelo nome: o build inclui só os que aparecem aqui.
 *
 * Para trocar ou acrescentar um ícone: procure o nome em https://lucide.dev/icons,
 * importe abaixo e dê a ele um nome em português na lista ICONES.
 */
import {
  Accessibility, ArrowDown, ArrowUp, BookOpen, CalendarDays, ChartColumn, Check, ChevronLeft,
  ChevronDown, ChevronRight, Crown, ExternalLink, FileSpreadsheet, Flag, FolderOpen, Gem, GraduationCap,
  Handshake, Lightbulb, Medal, Megaphone, Microscope, Pencil, Rocket, Save, Settings, Sparkles,
  Star, Target, Trophy, Users, X, Zap,
} from 'lucide-react'

export const ICONES = {
  // cartões do "Sobre" (escolhidos no admin)
  trofeu: Trophy, estrela: Star, medalha: Medal, alvo: Target, foguete: Rocket,
  grafico: ChartColumn, raio: Zap, parceria: Handshake, ideia: Lightbulb, livro: BookOpen,
  pessoas: Users, megafone: Megaphone, bandeira: Flag, coroa: Crown, brilho: Sparkles,
  diamante: Gem, calendario: CalendarDays,
  // interface
  check: Check, 'seta-esquerda': ChevronLeft, 'seta-direita': ChevronRight, expandir: ChevronDown, acessibilidade: Accessibility,
  'seta-cima': ArrowUp, 'seta-baixo': ArrowDown, fechar: X, 'link-externo': ExternalLink, pasta: FolderOpen,
  editar: Pencil, planilha: FileSpreadsheet, formatura: GraduationCap, microscopio: Microscope,
  configuracoes: Settings, salvar: Save,
}

/** Ícones que o admin oferece para os cartões do "Sobre", na ordem em que aparecem. */
export const ICONES_CARTAO = [
  ['trofeu', 'Troféu'], ['estrela', 'Estrela'], ['medalha', 'Medalha'], ['alvo', 'Alvo'],
  ['foguete', 'Foguete'], ['grafico', 'Gráfico'], ['raio', 'Raio'], ['parceria', 'Aperto de mão'],
  ['ideia', 'Lâmpada'], ['livro', 'Livro'], ['pessoas', 'Pessoas'], ['megafone', 'Megafone'],
  ['bandeira', 'Bandeira'], ['coroa', 'Coroa'], ['brilho', 'Brilho'], ['diamante', 'Diamante'],
  ['calendario', 'Calendário'],
]

/**
 * Os cartões publicados antes desta versão guardam um emoji no campo `icone`.
 * Esta tabela traduz o emoji para o ícone equivalente, sem precisar mudar os dados.
 */
const EMOJI = {
  '🏆': 'trofeu', '⭐': 'estrela', '🌟': 'estrela', '🎖': 'medalha', '🏅': 'medalha', '🥇': 'medalha',
  '🎯': 'alvo', '🚀': 'foguete', '📈': 'grafico', '📊': 'grafico', '⚡': 'raio', '🤝': 'parceria',
  '💡': 'ideia', '📚': 'livro', '📖': 'livro', '👥': 'pessoas', '📣': 'megafone', '📢': 'megafone',
  '🏁': 'bandeira', '🚩': 'bandeira', '👑': 'coroa', '✨': 'brilho', '💎': 'diamante', '📅': 'calendario',
}

/** Nome do ícone para um valor salvo (nome novo ou emoji antigo). Devolve null se não reconhecer. */
export function nomeDoIcone(valor) {
  const v = String(valor ?? '').trim()
  if (ICONES[v]) return v
  return EMOJI[v.replace(/️/g, '')] ?? null
}

/** Ícone decorativo (o texto ao lado já diz o que é). */
export default function Icone({ nome, tamanho = '1em', className = '', espessura = 2 }) {
  const Svg = ICONES[nome]
  if (!Svg) return null
  return <Svg className={`icone ${className}`.trim()} width={tamanho} height={tamanho} strokeWidth={espessura} aria-hidden="true" focusable="false" />
}

/**
 * Ícone de cartão do "Sobre". Valor desconhecido (ex.: um emoji que não está na
 * tabela acima) cai no ícone "brilho", para o cartão nunca ficar sem desenho.
 */
export function IconeCartao({ valor, ...resto }) {
  return <Icone nome={nomeDoIcone(valor) ?? 'brilho'} {...resto} />
}
