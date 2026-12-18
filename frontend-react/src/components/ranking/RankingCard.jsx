import { useState } from 'react'
import { getInitials } from '../../lib/utils'
import { detalhamento, img, useDados } from '../../lib/dados'

export default function RankingCard({ startup, index, accentColor, abertoInicial = false }) {
  const [open, setOpen] = useState(abertoInicial)
  const pts = startup.pts || 0
  const maxPts = startup.maxPts || 0
  const { edicao, nivel, ui, t, pontos, nomeStartup } = useDados()
  const nome = nomeStartup(startup)
  const level = nivel(pts)
  const rank = index + 1
  const barPct = maxPts > 0 ? Math.max(Math.round((pts / maxPts) * 100), pts > 0 ? 4 : 0) : 0
  const rankLabel = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank
  const groups = detalhamento(startup, edicao, t(ui.ranking.ajustes))

  return (
    <div
      id={`startup-${startup.id}`}
      className={`rrow rk3d-row${index === 0 ? ' rrow--first' : ''}${open ? ' expanded' : ''}${abertoInicial ? ' rk3d-row--alvo' : ''}`}
      role="listitem"
      aria-label={`${rank}º: ${nome}, ${pontos(pts)} ${t(ui.ranking.pts)}, ${t(ui.startups.nivel)} ${level.n}`}
    >
      <button
        type="button"
        className="rk3d-row-summary"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <div className="rk3d-rank" style={{ color: rank <= 3 ? '#fff' : 'rgba(255,255,255,.4)' }}>
          {rankLabel}
        </div>

        <div className="rk3d-avatar" style={{ background: `linear-gradient(135deg, ${accentColor}, var(--orange))` }}>
          {startup.foto && <img src={img(startup.foto)} alt="" />}
          {!startup.foto && <span>{getInitials(nome)}</span>}
        </div>

        <div className="rk3d-info">
          <div className="rk3d-name" title={nome}>{nome}</div>
          {startup.area && <div className="rk3d-area" title={startup.area}>{startup.area}</div>}
        </div>

        <div className="rk3d-track" aria-hidden="true">
          <div className="rk3d-bar" style={{ width: `${barPct}%` }} />
        </div>

        <div className="rk3d-score">
          <div className="rk3d-pts" style={{ color: rank === 1 ? 'var(--gold)' : '#fff' }}>
            {pontos(pts)}
          </div>
          <div className="rk3d-level" style={{ color: level.cor }}>
            {level.n}
          </div>
        </div>

        <div className="rk3d-chev" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      <div className="rk3d-detail">
        <div className="rk3d-detail-inner">
          <div className="rk3d-detail-box">
            <p className="rk3d-detail-nome">{nome}{startup.area && <span> · {startup.area}</span>}</p>
            <div className="rk3d-detail-head">
              <span>{t(ui.ranking.detalhamento)}</span>
              <span>= {pontos(pts)} {t(ui.ranking.pts)}</span>
            </div>
            {groups.map(g => (
              <div className="rk3d-cat" key={g.key}>
                <div className="rk3d-cat-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="rk3d-cat-dot" style={{ background: g.color, boxShadow: `0 0 8px ${g.color}` }} />
                    <span className="rk3d-cat-name" style={{ color: g.color }}>{g.key}</span>
                  </div>
                  <span className="rk3d-cat-sub">{pontos(g.subtotal)} {t(ui.ranking.pts)}</span>
                </div>
                {g.acoes.length > 0 && (
                  <ul className="rk3d-acoes">
                    {g.acoes.map(({ criterio: c, valor, pts: p }) => (
                      <li key={c.id} className={valor ? '' : 'zero'}>
                        <span>{c.nome}</span>
                        <span className="rk3d-acao-calc">
                          {c.tipo === 'sim_nao'
                            ? t(valor ? ui.ranking.feito : ui.ranking.naoFeito)
                            : `${pontos(valor)} × ${pontos(c.pontos)}`}
                        </span>
                        <span className="rk3d-acao-pts">{p > 0 ? '+' : ''}{pontos(p)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
