import { useEffect, useRef, useMemo } from 'react'
import { useDados, diasAte, img, nomeEstagio } from '../lib/dados'
import WorkshopsSection from '../components/WorkshopsSection'
import Rico from '../components/Rico'
import TextoRecolhivel from '../components/TextoRecolhivel'
import TrilhoRolavel from '../components/TrilhoRolavel'
import Icone, { IconeCartao } from '../components/Icone'
import { ALVO_RANKING } from './RankingPage'

export default function HomePage({ navigate }) {
  const heroRef = useRef(null)
  const glowRef = useRef(null)
  const spotRef = useRef(null)
  const { edicao: EDICAO, site, ui, startups, concluida, t, nivel, rotuloEdicao: edicao, data, pontos, nomeStartup, corEstagio } = useDados()
  const demoDay = data(EDICAO.demoDay)
  const daysLeft = diasAte(EDICAO.demoDay)
  const anosInaitec = new Date().getFullYear() - EDICAO.anoFundacaoInaitec

  const totalPts = useMemo(
    () => startups.reduce((s, x) => s + (x.pts || 0), 0),
    [startups]
  )

  const numeros = [
    startups.length > 0 && { id: 'startups', rotulo: t(ui.numeros.startups), valor: pontos(startups.length) },
    EDICAO.demoDay && (daysLeft > 0
      ? { id: 'demo', rotulo: t(ui.numeros.diasDemoDay), valor: daysLeft }
      : { id: 'demo', rotulo: t(ui.numeros.demoDay), valor: demoDay, data: true }),
    totalPts > 0 && { id: 'pontos', rotulo: t(ui.numeros.pontos), valor: pontos(totalPts) },
    anosInaitec > 0 && { id: 'anos', rotulo: t(site.hero.rotuloAnos), valor: anosInaitec },
  ].filter(Boolean)

  function abrirNoRanking(id) {
    try { sessionStorage.setItem(ALVO_RANKING, id) } catch { /* navegador sem sessionStorage: só abre o ranking */ }
    navigate('ranking')
  }

  useEffect(() => {
    const bg = document.getElementById('parallax-bg')
    if (!bg) return
    let raf
    function onScroll() {
      if (raf) return
      raf = requestAnimationFrame(() => {
        bg.style.transform = `translate3d(0, ${window.scrollY * 0.35}px, 0)`
        raf = null
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    const hero = heroRef.current
    const glow = glowRef.current
    const spot = spotRef.current
    if (!hero || !glow || !spot) return
    function onMove(e) {
      const r  = hero.getBoundingClientRect()
      const x  = e.clientX - r.left
      const y  = e.clientY - r.top
      glow.style.left    = x + 'px'
      glow.style.top     = y + 'px'
      spot.style.left    = x + 'px'
      spot.style.top     = y + 'px'
      glow.style.opacity = '1'
      spot.style.opacity = '1'
    }
    function onLeave() {
      glow.style.opacity = '0'
      spot.style.opacity = '0'
    }
    hero.addEventListener('mousemove', onMove)
    hero.addEventListener('mouseleave', onLeave)
    return () => {
      hero.removeEventListener('mousemove', onMove)
      hero.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <div id="page-home" className="page on">

      {/* ── HERO ── */}
      <section className="hero" id="hero" ref={heroRef} aria-label={`Apresentação do ${EDICAO.programa}`}>
        <div className="parallax-bg" id="parallax-bg" aria-hidden="true"
          style={site.imagens?.fundoHero ? { backgroundImage: `url(${img(site.imagens.fundoHero)})` } : undefined} />
        <div className="parallax-overlay" aria-hidden="true" />
        <div className="hero-grid" id="hero-grid" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true">
          <div className="hero-glow-inner" ref={glowRef} id="hero-glow-inner" />
          <div className="hero-spotlight" ref={spotRef} id="hero-spotlight" />
        </div>
        <div className="hero-pill" aria-hidden="true"><span className="pill-dot" />{edicao} · {EDICAO.ano}</div>

        <h1>{t(site.hero.titulo1)}<span className="hi"> {t(site.hero.titulo2)}</span></h1>
        <p className="hero-sub">
          <Rico texto={t(concluida ? site.hero.subConcluida : site.hero.subAndamento)} />
        </p>
        <div className="hero-btns">
          <button className="btn-p" onClick={() => navigate('ranking')}>{t(concluida ? ui.botoes.verRankingFinal : ui.botoes.verRanking)}</button>
          <button className="btn-o" onClick={() => document.getElementById('sobre')?.scrollIntoView({ behavior: 'smooth' })}>
            {t(ui.botoes.sobre)}
          </button>
        </div>
        {/* Pré-lançamento: número zerado ou sem data não aparece (um "0" grande parece site quebrado). */}
        {numeros.length > 0 && (
          <dl className={`hero-nums hero-nums--${numeros.length}`} aria-label="Números do programa">
            {numeros.map(nm => (
              <div key={nm.id}>
                <dt className="hnum-l">{nm.rotulo}</dt>
                <dd className={`hnum-v${nm.data ? ' hnum-v--date' : ''}`}>{nm.valor}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* ── SOBRE ── */}
      <section className="sobre" id="sobre" aria-labelledby="sobre-heading">
        <div className="si">
          <div className="sec-tag">{t(site.sobre.tag)}</div>
          <h2 className="sec-h" id="sobre-heading">{t(site.sobre.titulo1)}<br /><em>{t(site.sobre.titulo2)}</em></h2>
          <p className="sec-sub"><Rico texto={t(site.sobre.texto)} /></p>
          <div className="pillars">
            {site.sobre.pilares.map((p, i) => (
              <div className="pill-card" key={i}>
                <div className="pill-ico"><IconeCartao valor={p.icone} /></div>
                <div className="pill-t">{t(p.titulo)}</div>
                <TextoRecolhivel as="div" className="pill-d" linhas={5}><Rico texto={t(p.texto)} /></TextoRecolhivel>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CRONOGRAMA ── (some se não houver etapas; o menu esconde o item junto) */}
      {EDICAO.cronograma.length > 0 && <section className="crono-sec" id="cronograma" aria-labelledby="crono-heading">
        <div className="si">
          <div className="sec-tag" aria-hidden="true">{t(site.cronograma.tag)}</div>
          <h2 className="sec-h" id="crono-heading">{t(site.cronograma.titulo1)} <em>{t(site.cronograma.titulo2)}</em></h2>
          <TrilhoRolavel className="crono-h-track">
            <ol className="crono-h-inner" id="cronoInner" aria-label="Etapas do programa">
              {EDICAO.cronograma.map((etapa, i, todas) => {
                const step = {
                  title: etapa.titulo, sub: etapa.sub, date: etapa.data,
                  done: etapa.status === 'concluido', active: etapa.status === 'andamento', finish: i === todas.length - 1,
                }
                const state = t(ui.statusEtapa[etapa.status] || ui.statusEtapa.pendente)
                return (
                  <li key={i} className={`crono-h-item${step.done ? ' done' : ''}${step.active ? ' active' : ''}${step.finish ? ' finish' : ''}`}
                    aria-label={`${step.title}${step.sub ? ` — ${step.sub}` : ''}${step.date ? ` — ${step.date}` : ''}: ${state}`}>
                    <div className="crono-h-dot" aria-hidden="true">
                      {step.finish ? <Icone nome="bandeira" className="crono-h-ico" /> : step.done && <Icone nome="check" className="crono-h-ico" espessura={3.5} />}
                    </div>
                    <div className="crono-h-body">
                      <div className="crono-h-title">{step.title}</div>
                      {step.sub  && <div className="crono-h-sub">{step.sub}</div>}
                      {step.date && <div className="crono-h-date">{step.date}</div>}
                    </div>
                  </li>
                )
              })}
            </ol>
          </TrilhoRolavel>
        </div>
      </section>}

      {/* ── STARTUPS CHIPS ── */}
      <section className="startups-sec" id="startups" aria-labelledby="startups-heading">
        <div className="si">
          <div className="sec-tag" aria-hidden="true">{t(site.startups.tag)}</div>
          <h2 className="sec-h" id="startups-heading">{t(site.startups.titulo1)} <em>{t(site.startups.titulo2)}</em></h2>
          {startups.length === 0 && <p className="vazio-msg">{t(ui.vazio.startups)}</p>}
          {startups.length > 0 && (
            <ul className="chips" id="startups-chips" aria-label="Startups participantes">
              {startups.map((s) => {
                const lv = nivel(s.pts || 0)
                const estagio = nomeEstagio(EDICAO, s.stage)
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => abrirNoRanking(s.id)}
                      aria-label={`${nomeStartup(s)}${s.area ? `, ${s.area}` : ''}, ${t(ui.startups.estagio)} ${estagio}, ${t(ui.startups.nivel)} ${lv.n} — ${t(ui.startups.verNoRanking)}`}
                    >
                      <span className="chip-n">{nomeStartup(s)}</span>
                      {s.area && <span className="chip-a">{s.area}</span>}
                      <span className="chip-s" style={{ '--cor-estagio': corEstagio(s.stage) }}>{estagio}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

      {/* ── WORKSHOPS ── */}
      <WorkshopsSection />

      {/* ── CTA MENTORIAS ── */}
      <section className="mentoria-cta" aria-label="Agendar mentoria">
        <div className="si mentoria-cta-inner">
          <p className="sec-tag">{t(site.ctaMentorias.tag)}</p>
          <h2 className="mentoria-cta-h">
            {t(site.ctaMentorias.titulo1)}<br /><em>{t(site.ctaMentorias.titulo2)}</em>
          </h2>
          <p className="mentoria-cta-sub">
            <Rico texto={t(concluida ? site.ctaMentorias.subConcluida : site.ctaMentorias.subAndamento)} />
          </p>
          <button className="btn-p mentoria-cta-btn" onClick={() => navigate('mentorias')}>
            {t(concluida ? site.ctaMentorias.botaoConcluida : site.ctaMentorias.botaoAndamento)}
          </button>
        </div>
      </section>

    </div>
  )
}
