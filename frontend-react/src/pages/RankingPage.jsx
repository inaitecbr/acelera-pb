import { useMemo } from 'react'
import { RKPAL } from '../lib/utils'
import { useDados } from '../lib/dados'
import Podium from '../components/ranking/Podium'
import RankingCard from '../components/ranking/RankingCard'

export default function RankingPage() {
  const { edicao: EDICAO, site, ui, startups, concluida: CONCLUIDA, t, data, rotuloEdicao: edicao, contarStartups } = useDados()
  const atualizado = EDICAO.atualizadoEm ? new Date(EDICAO.atualizadoEm).toLocaleDateString('pt-BR') : ''

  const maxPts = startups[0]?.pts || 0
  const startupsWithMax = useMemo(
    () => startups.map((startup) => ({ ...startup, maxPts })),
    [startups, maxPts]
  )
  const top3 = startupsWithMax.slice(0, 3)

  return (
    <div id="page-ranking" className="page on rk3d-page" style={{ position: 'relative' }}>
      <div className="rk-header rk3d-header">
        <div className="rk-header-top">
          <div>
            <div className="rk-eyebrow" aria-hidden="true">{EDICAO.programa} · {edicao}</div>
            <h1 className="rk-title">{t(ui.ranking.titulo)} <em>{t(CONCLUIDA ? site.ranking.tituloConcluida : site.ranking.tituloAndamento)}</em></h1>
          </div>
          <div
            className="live"
            role="status"
            aria-live="polite"
            aria-label={CONCLUIDA
              ? `${t(ui.ranking.resultadoFinal)} · ${edicao} · ${t(ui.numeros.demoDay)} ${data(EDICAO.demoDay)}`
              : t(ui.ranking.atualizadoEm, { data: atualizado })}
          >
            {!CONCLUIDA && <span className="live-d" aria-hidden="true" />}
            {CONCLUIDA ? t(ui.ranking.resultadoFinal) : t(ui.ranking.atualizadoEm, { data: atualizado })}
          </div>
        </div>
      </div>

      <div className="rk-body rk3d-body">
        <Podium top3={top3} />

        <div className="rk3d-list-head">
          <div>{t(ui.ranking.classificacao)}</div>
          <span>{contarStartups(startups.length)}</span>
        </div>

        <div className="race rk3d-list" id="race-area" role="list" aria-label={t(ui.ranking.classificacao)}>
          {startups.length === 0 && (
            <div className="empty" role="status">{t(ui.vazio.ranking)}</div>
          )}
          {startupsWithMax.map((startup, index) => (
            <RankingCard
              key={startup.id}
              startup={startup}
              index={index}
              accentColor={RKPAL[index % RKPAL.length]}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
