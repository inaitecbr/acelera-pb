import { useEffect, useRef, useState } from 'react'
import { useDados } from '../lib/dados'
import Icone from './Icone'

/**
 * Faixa com rolagem horizontal que avisa quando há mais conteúdo fora da tela:
 * uma sombra e uma seta aparecem do lado que ainda tem o que ver.
 * As setas também rolam a faixa (útil no computador, sem gesto de arrastar).
 */
export default function TrilhoRolavel({ className = '', children }) {
  const { ui, t } = useDados()
  const ref = useRef(null)
  const [lados, setLados] = useState({ esq: false, dir: false })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => {
      const resto = el.scrollWidth - el.clientWidth - el.scrollLeft
      const novo = { esq: el.scrollLeft > 4, dir: resto > 4 }
      setLados(a => (a.esq === novo.esq && a.dir === novo.dir ? a : novo))
    }
    medir()
    el.addEventListener('scroll', medir, { passive: true })
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null
    obs?.observe(el)
    if (el.firstElementChild) obs?.observe(el.firstElementChild)
    return () => { el.removeEventListener('scroll', medir); obs?.disconnect() }
  }, [])

  const rolar = sentido => {
    const el = ref.current
    if (!el) return
    const suave = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: sentido * el.clientWidth * 0.8, behavior: suave ? 'smooth' : 'auto' })
  }

  return (
    <div className={`trilho${lados.esq ? ' tem-esq' : ''}${lados.dir ? ' tem-dir' : ''}`}>
      <div ref={ref} className={className}>{children}</div>
      {lados.esq && (
        <button type="button" className="trilho-seta trilho-seta--esq" onClick={() => rolar(-1)} aria-label={t(ui.cronograma.anteriores)}><Icone nome="seta-esquerda" /></button>
      )}
      {lados.dir && (
        <button type="button" className="trilho-seta trilho-seta--dir" onClick={() => rolar(1)} aria-label={t(ui.cronograma.proximas)}><Icone nome="seta-direita" /></button>
      )}
    </div>
  )
}
