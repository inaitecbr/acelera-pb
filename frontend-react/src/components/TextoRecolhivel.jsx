import { useLayoutEffect, useRef, useState } from 'react'
import { useDados } from '../lib/dados'

/**
 * Texto que mostra no máximo `linhas` linhas. Se o texto for maior, aparece
 * um botão "Ver mais" que abre o resto (e "Ver menos" para fechar).
 * O botão só aparece quando o texto realmente foi cortado: a medida é refeita
 * quando o texto muda ou a largura da tela muda.
 */
export default function TextoRecolhivel({ linhas = 4, className = '', children, as: Tag = 'p' }) {
  const { ui, t } = useDados()
  const ref = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [cortado, setCortado] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || aberto) return
    const medir = () => setCortado(el.scrollHeight - el.clientHeight > 1)
    medir()
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null
    obs?.observe(el)
    return () => obs?.disconnect()
  }, [children, aberto, linhas])

  return (
    <>
      <Tag ref={ref} className={`txt-recolhivel${aberto ? ' aberto' : ''} ${className}`.trim()} style={{ '--linhas': linhas }}>
        {children}
      </Tag>
      {(cortado || aberto) && (
        <button type="button" className="txt-mais" aria-expanded={aberto} onClick={() => setAberto(a => !a)}>
          {t(aberto ? ui.botoes.verMenos : ui.botoes.verMais)}
        </button>
      )}
    </>
  )
}
