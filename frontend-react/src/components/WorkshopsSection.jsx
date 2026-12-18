import { useEffect, useRef } from 'react'
import { useDados, img } from '../lib/dados'

function wsStatus(dateStr, isNext, rotulos) {
  const today = new Date(); today.setHours(0,0,0,0)
  const d = new Date(dateStr + 'T00:00:00')
  if (d < today) return { cls: 'done', badge: rotulos.realizado, badgeCls: 'past-badge' }
  if (d.getTime() === today.getTime()) return { cls: 'today', badge: rotulos.hoje, badgeCls: 'today-badge' }
  if (isNext) return { cls: 'next', badge: rotulos.proximo, badgeCls: 'next-badge' }
  return { cls: '', badge: rotulos.emBreve, badgeCls: 'next-badge' }
}

export default function WorkshopsSection() {
  const ref = useRef(null)
  const { workshops, site, ui, t, data } = useDados()
  const tw = ui.workshops

  useEffect(() => {
    window.toggleWs = function(el) {
      const isOpen = el.classList.contains('expanded')
      ref.current?.querySelectorAll('.ws-card.expanded').forEach(c => c.classList.remove('expanded'))
      if (!isOpen) el.classList.add('expanded')
    }
    return () => { delete window.toggleWs }
  }, [])

  // Find first future/today workshop to mark as "next"
  const today = new Date(); today.setHours(0,0,0,0)
  const nextIdx = workshops.findIndex(w => new Date(w.data + 'T00:00:00') >= today)

  return (
    <section className="workshops-sec" id="workshops">
      <div className="si">
        <div className="sec-tag">{t(site.workshops.tag)}</div>
        <h2 className="sec-h">{t(site.workshops.titulo1)} <em>{t(site.workshops.titulo2)}</em></h2>
        {/* Sem workshops a seção continua visível (o menu leva até ela), com o aviso no lugar da tabela. */}
        {workshops.length === 0 && <p className="sec-sub">{t(ui.vazio.workshops)}</p>}
        {workshops.length > 0 && <>
        <p className="sec-sub">{t(site.workshops.sub)}</p>
        <div className="ws-header-row">
          <span>{t(tw.colunas.num)}</span><span>{t(tw.colunas.data)}</span><span>{t(tw.colunas.tema)}</span><span>{t(tw.colunas.mentor)}</span><span>{t(tw.colunas.status)}</span><span></span>
        </div>
        <div className="ws-grid" ref={ref}>
          {workshops.map((w, i) => {
            const { cls, badge, badgeCls } = wsStatus(w.data, i === nextIdx, tw.status)
            const numStr = String(w.num).padStart(2, '0')
            return (
              <div
                key={w.id}
                className={`ws-card${cls ? ' ' + cls : ''}`}
                onClick={e => window.toggleWs(e.currentTarget)}
                aria-label="Ver perfil do mentor"
                data-date={w.data}
              >
                <div className="ws-main">
                  <span className="ws-num">{numStr}</span>
                  <span className="ws-date-col">{data(w.data, true)}</span>
                  <span className="ws-title-col">{w.tema}</span>
                  <div className="ws-mentor-col">
                    {w.photoUrl
                      ? <img className="ws-mentor-thumb" src={img(w.photoUrl)} alt={w.nomeMentor} />
                      : <span className="ws-mentor-thumb" style={{background:'rgba(255,255,255,.1)',borderRadius:'50%',display:'inline-block',width:32,height:32}} />
                    }
                    <span className="ws-mentor-name">{w.nomeMentor}</span>
                  </div>
                  <span className={`ws-badge ${badgeCls}`}>{t(badge)}</span>
                  <div className="ws-expand-btn">›</div>
                </div>
                <div className="ws-bio-panel">
                  <div className="ws-bio-inner">
                    {w.photoUrl && <img className="ws-bio-photo" src={img(w.photoUrl)} alt={w.nomeMentor} />}
                    <div className="ws-bio-content">
                      <div className="ws-bio-name">{w.nomeMentor}</div>
                      <div className="ws-bio-role">{t(tw.prefixoMentor)}{w.roleMentor ? ` · ${w.roleMentor}` : ''}</div>
                      <div className="ws-bio-text">{w.bioMentor}</div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        </>}
      </div>
    </section>
  )
}
