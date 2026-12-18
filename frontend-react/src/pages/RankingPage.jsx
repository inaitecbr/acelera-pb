import { useEffect, useMemo, useState } from 'react'
import { useDados } from '../lib/dados'
import Podium from '../components/ranking/Podium'
import RankingCard from '../components/ranking/RankingCard'

/** Chave usada pela home para pedir "abra o ranking já na startup X". */
export const ALVO_RANKING = 'acelera:ranking-alvo'

export default function RankingPage() {
  const { edicao: EDICAO, site, ui, startups, concluida: CONCLUIDA, t, rotuloEdicao: edicao, contarStartups, corPaleta, pontos } = useDados()
  const tr = ui.ranking
  // Data da última mudança na pontuação (gravada pelo admin só quando pontos, ações ou startups mudam).
  const atualizado = EDICAO.pontuacaoAtualizadaEm ? new Date(EDICAO.pontuacaoAtualizadaEm).toLocaleDateString('pt-BR') : ''

  const maxPts = startups[0]?.pts || 0
  const startupsWithMax = useMemo(
    () => startups.map((startup) => ({ ...startup, maxPts })),
    [startups, maxPts]
  )
  const top3 = startupsWithMax.slice(0, 3)

  // Veio de um chip da home: rola até a startup e abre o detalhamento dela.
  const [alvo] = useState(() => {
    try { const id = sessionStorage.getItem(ALVO_RANKING); sessionStorage.removeItem(ALVO_RANKING); return id } catch { return null }
  })
  useEffect(() => {
    if (!alvo) return
    const timer = setTimeout(() => {
      document.getElementById(`startup-${alvo}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 250) // depois da rolagem para o topo feita pela navegação
    return () => clearTimeout(timer)
  }, [alvo])

  const selo = CONCLUIDA ? t(tr.resultadoFinal) : atualizado ? t(tr.atualizadoEm, { data: atualizado }) : ''
  const categorias = Object.fromEntries((EDICAO.categorias || []).map(c => [c.id, c]))

  return (
    <div id="page-ranking" className="page on rk3d-page" style={{ position: 'relative' }}>
      <div className="rk-header rk3d-header">
        <div className="rk-header-top">
          <div>
            <div className="rk-eyebrow" aria-hidden="true">{EDICAO.programa} · {edicao}</div>
            <h1 className="rk-title">{t(tr.titulo)} <em>{t(CONCLUIDA ? site.ranking.tituloConcluida : site.ranking.tituloAndamento)}</em></h1>
          </div>
          {selo && (
            <div className="live" role="status">
              {!CONCLUIDA && <span className="live-d" aria-hidden="true" />}
              {selo}
            </div>
          )}
        </div>
      </div>

      <div className="rk-body rk3d-body">
        {startups.length === 0 ? (
          <div className="rk-vazio" role="status">
            <h2>{t(tr.vazioTitulo)}</h2>
            <p>{t(ui.vazio.ranking)}</p>
          </div>
        ) : (
          <>
            <Podium top3={top3} />

            <div className="rk3d-list-head">
              <div>{t(tr.classificacao)}</div>
              <span>{contarStartups(startups.length)}</span>
            </div>

            <div className="race rk3d-list" id="race-area" role="list" aria-label={t(tr.classificacao)}>
              {startupsWithMax.map((startup, index) => (
                <RankingCard
                  key={startup.id}
                  startup={startup}
                  index={index}
                  accentColor={corPaleta(index)}
                  abertoInicial={startup.id === alvo}
                />
              ))}
            </div>
          </>
        )}

        {EDICAO.criterios.length > 0 && (
          <section className="rk-regras" aria-labelledby="rk-regras-titulo">
            <h2 id="rk-regras-titulo">{t(tr.regrasTitulo)}</h2>
            <p>{t(tr.regrasSub)}</p>
            <table>
              <thead>
                <tr><th scope="col">{t(tr.colunaAcao)}</th><th scope="col">{t(tr.colunaPontos)}</th><th scope="col">{t(tr.colunaCategoria)}</th></tr>
              </thead>
              <tbody>
                {EDICAO.criterios.map(c => {
                  const pts = `${Number(c.pontos) > 0 ? '+' : ''}${pontos(c.pontos)}`
                  const cat = categorias[c.categoria]
                  return (
                    <tr key={c.id}>
                      <td>{c.nome}</td>
                      <td className={Number(c.pontos) < 0 ? 'neg' : ''}>{t(c.tipo === 'sim_nao' ? tr.seCumprir : tr.porUnidade, { pts })}</td>
                      <td>{cat && <span className="rk-regras-cat" style={{ '--cor-cat': cat.cor }}>{cat.nome}</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  )
}
