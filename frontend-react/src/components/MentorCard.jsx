import { getInitials } from '../lib/utils'
import { img, useDados } from '../lib/dados'
import TextoRecolhivel from './TextoRecolhivel'

// Opções do admin (o texto que aparece no site vem de site.interface.mentores.status).
export const STATUS_MENTOR = [
  { value: 'aberta',   label: 'Agenda aberta' },
  { value: 'em_breve', label: 'Em breve' },
  { value: 'fechada',  label: 'Fechada' },
]

/** `vitrine`: mostra o mentor sem status de agenda (ex.: edição encerrada). */
export default function MentorCard({ m, vitrine = false }) {
  const { ui, t } = useDados()
  const tm = ui.mentores
  const inactive = !vitrine && m.status !== 'aberta'
  return (
    <div className={`ment-card${inactive ? ' ment-card--soon' : ''}`}>
      <div className="ment-card-top">
        <div className={`ment-avatar${inactive ? ' ment-avatar--dim' : ''}`}>
          {m.photoUrl
            ? <img src={img(m.photoUrl)} alt={m.nome} className="ment-avatar-img" />
            : <span className="mentor-ini">{getInitials(m.nome) || '?'}</span>
          }
        </div>
        <div className="ment-info">
          <span className={`ment-tag${inactive ? ' ment-tag--soon' : ''}`}>
            {t(vitrine ? tm.tagVitrine : (tm.status[m.status] ?? tm.status.em_breve))}
          </span>
          <h2 className="ment-nome">{m.nome}</h2>
          {m.especialidade && <p className="ment-esp">{m.especialidade}</p>}
        </div>
      </div>

      {m.bio && <TextoRecolhivel className="ment-bio" linhas={4}>{m.bio}</TextoRecolhivel>}

      {!vitrine && m.status === 'aberta' && m.calendarUrl && (
        <a
          className="ment-btn"
          href={m.calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(tm.agendarAria, { nome: m.nome })}
        >
          {t(tm.agendar)}
        </a>
      )}
    </div>
  )
}

/** Seções "Em breve" e "Agenda encerrada" abaixo da lista principal. */
export function SecoesMentores({ mentores }) {
  const { ui, t } = useDados()
  const grupos = [
    { titulo: t(ui.mentores.secaoEmBreve), lista: mentores.filter(m => m.status === 'em_breve') },
    { titulo: t(ui.mentores.secaoEncerrada), lista: mentores.filter(m => m.status === 'fechada') },
  ]
  return grupos.filter(g => g.lista.length > 0).map(g => (
    <div className="ment-section ment-section--dim" key={g.titulo}>
      <div className="si">
        <p className="sec-tag" style={{ marginBottom: '1.5rem' }}>{g.titulo}</p>
        <div className="ment-grid">
          {g.lista.map(m => <MentorCard key={m.id} m={m} />)}
        </div>
      </div>
    </div>
  ))
}
