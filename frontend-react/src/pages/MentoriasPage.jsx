import MentorCard, { SecoesMentores } from '../components/MentorCard'
import Rico from '../components/Rico'
import { useDados, rotuloEdicao } from '../lib/dados'

export default function MentoriasPage() {
  const { edicao, site, concluida, mentoresDoPrograma, t } = useDados()
  const tx = site.mentorias
  const mentores = mentoresDoPrograma('acelera')
  const disponiveis = mentores.filter(m => m.status === 'aberta')
  // Sem nenhuma agenda aberta (ex.: edição encerrada), mostra todos como vitrine.
  const vitrine = disponiveis.length === 0
  const v = concluida ? 'Concluida' : 'Andamento'

  return (
    <div id="page-mentorias">
      <div className="ment-hero">
        <p className="sec-tag">{t(tx.tag)}</p>
        <h1 className="ment-title">{t(tx[`titulo1${v}`])}<br /><em>{t(tx[`titulo2${v}`])}</em></h1>
        <p className="ment-sub"><Rico texto={t(tx[`sub${v}`])} /></p>
      </div>

      <div className="ment-section">
        <div className="si">
          {mentores.length === 0 && (
            <div className="ment-empty"><p>Os mentores desta edição serão anunciados em breve.</p></div>
          )}
          <div className="ment-grid">
            {(vitrine ? mentores : disponiveis).map(m => (
              <MentorCard key={m.id} m={m} vitrine={vitrine} tagVitrine={`Mentor · ${rotuloEdicao(edicao)}`} />
            ))}
          </div>
        </div>
      </div>

      {!vitrine && <SecoesMentores mentores={mentores} />}
    </div>
  )
}
