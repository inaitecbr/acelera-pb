import { useState } from 'react'
import { ordenarWorkshops, formatarData } from '../../lib/dados'
import { novoId } from '../../lib/utils'
import { Campo, FotoInput, Cabecalho, salvarItem, removerItem } from './campos'
import { useConfirmar } from './Confirmar'

function WorkshopForm({ inicial, mentores, onSalvar, onCancelar, showToast }) {
  const [w, setW] = useState(inicial)
  const set = campo => valor => setW(x => ({ ...x, [campo]: valor }))

  function submit(e) {
    e.preventDefault()
    if (!w.data || !w.tema.trim()) { showToast('Data e tema são obrigatórios.'); return }
    onSalvar({ ...w, tema: w.tema.trim(), nomeMentor: w.nomeMentor.trim(), roleMentor: w.roleMentor.trim(), bioMentor: w.bioMentor.trim() })
  }

  // Preenche os dados do mentor a partir do cadastro de mentores (atalho).
  function usarMentor(id) {
    const m = mentores.find(x => x.id === id)
    if (m) setW(x => ({ ...x, nomeMentor: m.nome, roleMentor: m.especialidade, bioMentor: m.bio, photoUrl: m.photoUrl }))
  }

  return (
    <form className="fc" onSubmit={submit}>
      <h4>{inicial.tema ? 'Editar workshop' : 'Novo workshop'}</h4>
      <div className="frow f2">
        <Campo label="Data *" tipo="date" valor={w.data} onChange={set('data')} required dica="Define a ordem e o número do workshop, e o status automático (realizado, hoje, próximo)." />
        <Campo label="Tema *" valor={w.tema} onChange={set('tema')} required dica="Título do encontro na Trilha Formativa da home." />
      </div>
      {mentores.length > 0 && (
        <div className="fg">
          <label className="fl" htmlFor="ws-copiar">Copiar dados de um mentor cadastrado (opcional)</label>
          <select id="ws-copiar" className="fc-inp" value="" onChange={e => usarMentor(e.target.value)}>
            <option value="">— escolher —</option>
            {mentores.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </div>
      )}
      <div className="frow f2">
        <Campo label="Nome do mentor" valor={w.nomeMentor} onChange={set('nomeMentor')} dica="Quem conduz o workshop. Aparece na linha do workshop." />
        <Campo label="Especialidade do mentor" valor={w.roleMentor} onChange={set('roleMentor')} dica="Aparece no perfil que abre ao clicar no workshop." />
      </div>
      <Campo label="Mini-bio do mentor" tipo="textarea" valor={w.bioMentor} onChange={set('bioMentor')} dica="Texto do perfil que abre ao clicar no workshop." />
      <FotoInput label="Foto do mentor" valor={w.photoUrl} onChange={set('photoUrl')} showToast={showToast} dica="Miniatura na linha do workshop e foto no perfil." />
      <div className="factions">
        <button className="btn-s" type="submit">Salvar</button>
        <button className="btn-c" type="button" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function TabWorkshops({ dados, alterar, showToast }) {
  const confirmar = useConfirmar()
  const [editando, setEditando] = useState(null)
  const workshops = ordenarWorkshops(dados.workshops)
  const mentores = dados.mentores.filter(m => (m.programa || 'acelera') === 'acelera')

  function salvar(w) {
    const { num, ...limpo } = w // número é calculado pela data
    alterar('workshops', l => salvarItem(l, limpo))
    setEditando(null)
  }

  return (
    <div className="asec on">
      {editando ? (
        <WorkshopForm key={editando.id} inicial={editando} mentores={mentores} onSalvar={salvar} onCancelar={() => setEditando(null)} showToast={showToast} />
      ) : (
        <Cabecalho
          texto={`${workshops.length} workshop(s) na Trilha Formativa · o status (realizado/próximo) é automático pela data`}
          botao="+ Novo workshop"
          onNovo={() => setEditando({ id: novoId('WS'), data: '', tema: '', nomeMentor: '', roleMentor: '', bioMentor: '', photoUrl: '' })}
        />
      )}

      <div className="tbl-wrap">
        <table className="atbl">
          <thead><tr><th>#</th><th>Data</th><th>Tema</th><th>Mentor</th><th></th></tr></thead>
          <tbody>
            {workshops.length === 0 && <tr><td colSpan={5} className="empty empty--tabela">Nenhum workshop cadastrado.</td></tr>}
            {workshops.map(w => (
              <tr key={w.id}>
                <td className="u-fraco u-peq">{String(w.num).padStart(2, '0')}</td>
                <td className="u-peq">{formatarData(w.data)}</td>
                <td className="td-n">{w.tema}</td>
                <td>{w.nomeMentor || <span className="u-vazio">—</span>}</td>
                <td className="u-sem-quebra">
                  <button className="ab" onClick={() => setEditando(w)}>Editar</button>
                  <button className="ab del" onClick={async () => (await confirmar({ titulo: `Excluir o workshop “${w.tema || 'sem tema'}”?`, botao: 'Excluir', perigo: true })) && alterar('workshops', l => removerItem(l, w.id))}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
