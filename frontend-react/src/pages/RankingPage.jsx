import { useMemo } from 'react'
import { RKPAL } from '../lib/utils'
import { useDados, rotuloEdicao, formatarData } from '../lib/dados'
import Podium from '../components/ranking/Podium'
import RankingCard from '../components/ranking/RankingCard'

export default function RankingPage() {
  const { edicao: EDICAO, site, startups, concluida: CONCLUIDA, t } = useDados()
  const loading = false
  const edicao = rotuloEdicao(EDICAO)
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
            <h1 className="rk-title">Ranking <em>{t(CONCLUIDA ? site.ranking.tituloConcluida : site.ranking.tituloAndamento)}</em></h1>
          </div>
          <div
            className="live"
            role="status"
            aria-live="polite"
            aria-label={CONCLUIDA
              ? `Resultado final da ${edicao.toLowerCase()}, Demo Day em ${formatarData(EDICAO.demoDay)}`
              : `Ranking atualizado em ${atualizado}`}
          >
            {!CONCLUIDA && <span className="live-d" aria-hidden="true" />}
            {CONCLUIDA ? 'Resultado final' : `Atualizado em ${atualizado}`}
          </div>
        </div>
      </div>

      <div className="rk-body rk3d-body">
        <Podium top3={top3} />

        <div className="rk3d-list-head">
          <div>Classificação completa</div>
          <span>{loading ? '...' : `${startups.length} startups`}</span>
        </div>

        <div
          className="race rk3d-list"
          id="race-area"
          role="list"
          aria-label="Ranking completo de startups"
          aria-live="polite"
          aria-busy={loading}
        >
          {loading && (
            <div className="empty" role="status" style={{ padding: '2rem', textAlign: 'center' }}>
              Carregando ranking...
            </div>
          )}
          {!loading && startups.length === 0 && (
            <div className="empty" role="status">Nenhuma startup cadastrada ainda.</div>
          )}
          {!loading && startupsWithMax.map((startup, index) => (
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
