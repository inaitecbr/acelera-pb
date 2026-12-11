import { useEffect } from 'react'
import MentorCard, { SecoesMentores } from '../components/MentorCard'
import Rico from '../components/Rico'
import { useDados } from '../lib/dados'

// Página avulsa (sem menu do Acelera) com os mentores do programa Tecnova.
// Acesso: /#tecnova  (ou /tecnova.html, que redireciona para cá)
export default function MentoriasTecnovaPage() {
  const { edicao, site, mentoresDoPrograma, t } = useDados()
  const tx = site.tecnova
  const nome = edicao.tecnovaNome || 'Tecnova'
  const mentores = mentoresDoPrograma('tecnova')
  const disponiveis = mentores.filter(m => m.status === 'aberta')

  useEffect(() => {
    const prevTitle = document.title
    document.title = `${nome} - Mentorias`
    return () => { document.title = prevTitle }
  }, [nome])

  return (
    <div id="page-tecnova" className="tecnova-standalone">
      <header className="tecnova-bar">
        <span className="tecnova-brand">{t(tx.marca)}</span>
      </header>

      <main id="main-content" tabIndex={-1}>
        <div className="ment-hero">
          <p className="sec-tag">{nome} · Mentorias</p>
          <h1 className="ment-title">{t(tx.titulo1)}<br /><em>{t(tx.titulo2)}</em></h1>
          <p className="ment-sub"><Rico texto={t(tx.sub)} /></p>
        </div>

        <div className="ment-section">
          <div className="si">
            {disponiveis.length === 0 ? (
              <div className="ment-empty"><p>{t(tx.vazio)}</p></div>
            ) : (
              <div className="ment-grid">
                {disponiveis.map(m => <MentorCard key={m.id} m={m} />)}
              </div>
            )}
          </div>
        </div>

        <SecoesMentores mentores={mentores} />
      </main>

      <footer className="tecnova-bar tecnova-bar--footer">
        <span className="tecnova-brand">{t(tx.rodape)}</span>
      </footer>
    </div>
  )
}
