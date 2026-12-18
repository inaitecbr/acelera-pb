import { useState } from 'react'
import { STATUS_MENTOR } from '../../components/MentorCard'
import { novoId } from '../../lib/utils'
import { Campo, Selecao, FotoInput, Cabecalho, salvarItem, removerItem } from './campos'
import { erroDeLink } from '../../lib/links'

const COR_STATUS = {
  aberta: ['color-mix(in srgb, var(--green) 18%, transparent)', 'var(--green)'],
  em_breve: ['color-mix(in srgb, var(--accent) 18%, transparent)', 'var(--accent)'],
  fechada: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.4)'],
}

function MentorForm({ inicial, onSalvar, onCancelar, showToast }) {
  const [m, setM] = useState(inicial)
  const set = campo => valor => setM(x => ({ ...x, [campo]: valor }))

  function submit(e) {
    e.preventDefault()
    if (!m.nome.trim()) { showToast('Informe o nome do mentor.'); return }
    if (erroDeLink(m.calendarUrl)) { showToast('Corrija o link de agendamento antes de salvar.'); return }
    onSalvar({ ...m, nome: m.nome.trim(), especialidade: m.especialidade.trim(), bio: m.bio.trim(), calendarUrl: m.calendarUrl.trim() })
  }

  return (
    <form className="fc" onSubmit={submit}>
      <h4>{inicial.nome ? `Editar ${inicial.nome}` : 'Novo mentor'}</h4>
      <div className="frow f2">
        <Campo label="Nome *" valor={m.nome} onChange={set('nome')} required dica="Nome exibido no card do mentor." />
        <Campo label="Especialidade" valor={m.especialidade} onChange={set('especialidade')} placeholder="ex: Marketing & Growth" dica="Área de atuação, exibida abaixo do nome." />
      </div>
      <div className="frow f2">
        <Campo label="Link de agendamento" valor={m.calendarUrl} onChange={set('calendarUrl')} placeholder="https://calendar.app.google/..."
          erro={erroDeLink(m.calendarUrl)}
          dica="Link da agenda do mentor (Google Agenda, Calendly...). O botão “Agendar horário” só aparece com a agenda aberta." />
        <Selecao label="Status da agenda" valor={m.status} onChange={set('status')} opcoes={STATUS_MENTOR}
          dica="Agenda aberta: aparece em destaque com botão de agendar. Em breve / Fechada: aparece numa seção separada, sem botão." />
      </div>
      <Campo label="Bio curta" tipo="textarea" valor={m.bio} onChange={set('bio')} limite={220}
        dica="Duas ou três frases sobre a experiência do mentor. Aparece no card; textos maiores aparecem cortados, com o botão “ver mais”." />
      <FotoInput valor={m.photoUrl} onChange={set('photoUrl')} showToast={showToast} dica="Foto de rosto; você ajusta o recorte redondo. Sem foto, aparecem as iniciais." />
      <div className="factions">
        <button className="btn-s" type="submit">Salvar</button>
        <button className="btn-c" type="button" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function TabMentores({ dados, alterar, showToast, programa }) {
  const [editando, setEditando] = useState(null)
  const mentores = dados.mentores.filter(m => (m.programa || 'acelera') === programa)
  const abertos = mentores.filter(m => m.status === 'aberta').length
  const pagina = programa === 'tecnova' ? `/#tecnova (${dados.edicao.tecnovaNome || 'Tecnova'})` : 'Mentorias'

  function salvar(m) {
    alterar('mentores', l => salvarItem(l, m))
    setEditando(null)
  }

  return (
    <div className="asec on">
      {editando ? (
        <MentorForm key={editando.id} inicial={editando} onSalvar={salvar} onCancelar={() => setEditando(null)} showToast={showToast} />
      ) : (
        <Cabecalho
          texto={`${mentores.length} mentor(es) na página ${pagina} · ${abertos} com agenda aberta`}
          botao="+ Novo mentor"
          onNovo={() => setEditando({ id: novoId('M'), programa, nome: '', especialidade: '', bio: '', calendarUrl: '', status: 'aberta', photoUrl: '' })}
        />
      )}
      {programa === 'acelera' && abertos === 0 && (
        <p className="adm-dica" style={{ marginBottom: '1rem' }}>
          Nenhuma agenda aberta: a página Mentorias mostra todos os mentores como vitrine.
        </p>
      )}

      <div className="tbl-wrap">
        <table className="atbl">
          <thead><tr><th>Nome</th><th>Especialidade</th><th>Agenda</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {mentores.length === 0 && <tr><td colSpan={5} className="empty" style={{ padding: '1.5rem' }}>Nenhum mentor cadastrado.</td></tr>}
            {mentores.map(m => {
              const [bg, cor] = COR_STATUS[m.status] || COR_STATUS.fechada
              return (
                <tr key={m.id}>
                  <td className="td-n">{m.nome}</td>
                  <td>{m.especialidade || <span style={{ opacity: .4 }}>—</span>}</td>
                  <td>{m.calendarUrl
                    ? <a href={m.calendarUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--orange)', fontSize: 12 }}>Ver link ↗</a>
                    : <span style={{ opacity: .4 }}>—</span>}
                  </td>
                  <td>
                    <select className="adm-status" value={m.status} style={{ background: bg, color: cor }} aria-label={`Status da agenda de ${m.nome}`}
                      onChange={e => alterar('mentores', l => salvarItem(l, { ...m, status: e.target.value }))}>
                      {STATUS_MENTOR.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="ab" onClick={() => setEditando(m)}>Editar</button>
                    <button className="ab del" onClick={() => window.confirm(`Remover "${m.nome}"?`) && alterar('mentores', l => removerItem(l, m.id))}>Excluir</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
