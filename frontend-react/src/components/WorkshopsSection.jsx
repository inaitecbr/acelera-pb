import { useId, useState } from 'react'
import { useDados, img } from '../lib/dados'
import Icone from './Icone'

/** Situação do workshop pela data: realizado, hoje, o próximo da lista ou em breve. */
function wsStatus(dateStr, isNext, rotulos) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const d = new Date(dateStr + 'T00:00:00')
  if (d < today) return { cls: 'done', badge: rotulos.realizado, badgeCls: 'past' }
  if (d.getTime() === today.getTime()) return { cls: 'today', badge: rotulos.hoje, badgeCls: 'now' }
  if (isNext) return { cls: 'next', badge: rotulos.proximo, badgeCls: 'next' }
  return { cls: '', badge: rotulos.emBreve, badgeCls: 'upcoming' }
}

/**
 * Trilha de workshops. Cada linha é um botão que abre e fecha o perfil do mentor
 * (um aberto por vez). Funciona com mouse, toque e teclado (Tab + Enter/Espaço),
 * e o leitor de tela anuncia se a linha está aberta ou fechada (aria-expanded).
 */
export default function WorkshopsSection() {
  const { workshops, site, ui, t, data } = useDados()
  const tw = ui.workshops
  const base = useId()
  const [aberto, setAberto] = useState(null)

  // O primeiro workshop de hoje em diante é marcado como "próximo".
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const nextIdx = workshops.findIndex(w => new Date(w.data + 'T00:00:00') >= today)

  return (
    <section className="workshops-sec" id="workshops" aria-labelledby={`${base}-titulo`}>
      <div className="si">
        <div className="sec-tag" aria-hidden="true">{t(site.workshops.tag)}</div>
        <h2 className="sec-h" id={`${base}-titulo`}>{t(site.workshops.titulo1)} <em>{t(site.workshops.titulo2)}</em></h2>
        {/* Sem workshops a seção continua visível (o menu leva até ela), com o aviso no lugar da tabela. */}
        {workshops.length === 0 && <p className="sec-sub">{t(ui.vazio.workshops)}</p>}
        {workshops.length > 0 && <>
          <p className="sec-sub">{t(site.workshops.sub)}</p>
          <div className="ws-header-row" aria-hidden="true">
            <span>{t(tw.colunas.num)}</span><span>{t(tw.colunas.data)}</span><span>{t(tw.colunas.tema)}</span><span>{t(tw.colunas.mentor)}</span><span>{t(tw.colunas.status)}</span><span></span>
          </div>
          <ul className="ws-grid">
            {workshops.map((w, i) => {
              const { cls, badge, badgeCls } = wsStatus(w.data, i === nextIdx, tw.status)
              const estaAberto = aberto === w.id
              const painel = `${base}-ws-${i}`
              return (
                <li key={w.id} className={`ws-card${cls ? ' ' + cls : ''}${estaAberto ? ' expanded' : ''}`}>
                  <button
                    type="button"
                    className="ws-main"
                    aria-expanded={estaAberto}
                    aria-controls={painel}
                    onClick={() => setAberto(estaAberto ? null : w.id)}
                  >
                    <span className="ws-num">{String(w.num).padStart(2, '0')}</span>
                    <span className="ws-date-col">{data(w.data, true)}</span>
                    <span className="ws-title-col">{w.tema}</span>
                    <span className="ws-mentor-col">
                      {w.photoUrl
                        ? <img className="ws-mentor-thumb" src={img(w.photoUrl)} alt="" />
                        : <span className="ws-mentor-thumb ws-mentor-thumb--vazio" aria-hidden="true" />}
                      <span className="ws-mentor-name">{w.nomeMentor}</span>
                    </span>
                    <span className={`ws-badge ${badgeCls}`}>{t(badge)}</span>
                    <span className="ws-expand-btn" aria-hidden="true"><Icone nome="seta-direita" /></span>
                  </button>
                  <div className="ws-bio-panel" id={painel} hidden={!estaAberto}>
                    <div className="ws-bio-inner">
                      {w.photoUrl && <img className="ws-bio-photo" src={img(w.photoUrl)} alt={w.nomeMentor} />}
                      <div className="ws-bio-content">
                        <div className="ws-bio-name">{w.nomeMentor}</div>
                        <div className="ws-bio-role">{t(tw.prefixoMentor)}{w.roleMentor ? ` · ${w.roleMentor}` : ''}</div>
                        <div className="ws-bio-text">{w.bioMentor}</div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </>}
      </div>
    </section>
  )
}
