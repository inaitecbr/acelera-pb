import { useState } from 'react'
import { calcularPontos, nivelDe, nomeEstagio } from '../../lib/dados'
import { novoId } from '../../lib/utils'
import { Campo, Selecao, FotoInput, Cabecalho, salvarItem, removerItem } from './campos'
import { useConfirmar } from './Confirmar'

export const STARTUP_VAZIA = { name: '', area: '', stage: 1, foto: '', persona: '', valores: {}, ajuste: 0 }

const sinal = n => (n > 0 ? `+${n}` : `${n}`)

function StartupForm({ inicial, edicao, onSalvar, onCancelar, showToast }) {
  const [s, setS] = useState({ ...inicial, valores: { ...inicial.valores } })
  const set = campo => valor => setS(x => ({ ...x, [campo]: valor }))
  const setValor = (id, v) => setS(x => ({ ...x, valores: { ...x.valores, [id]: v } }))
  const pts = calcularPontos(s, edicao)
  const quantidades = edicao.criterios.filter(c => c.tipo === 'quantidade')
  const simNao = edicao.criterios.filter(c => c.tipo === 'sim_nao')

  function submit(e) {
    e.preventDefault()
    if (!s.name.trim()) { showToast('Informe o nome da startup.'); return }
    const valores = {}
    for (const c of edicao.criterios) valores[c.id] = c.tipo === 'sim_nao' ? !!s.valores[c.id] : Number(s.valores[c.id]) || 0
    onSalvar({ ...s, name: s.name.trim(), area: s.area.trim(), stage: Number(s.stage) || 1, ajuste: Number(s.ajuste) || 0, valores })
  }

  return (
    <form className="fc" onSubmit={submit}>
      <h4>{inicial.name ? `Editar ${inicial.name}` : 'Nova startup'}</h4>
      <div className="frow f2">
        <Campo label="Nome *" valor={s.name} onChange={set('name')} required dica="Como a startup aparece no ranking e na lista de empresas da home." />
        <Campo label="Área" valor={s.area} onChange={set('area')} placeholder="ex: Fintech / Saúde" dica="Segmento de atuação, exibido abaixo do nome." />
      </div>
      <div className="frow f2">
        <Selecao label="Estágio" valor={s.stage} onChange={v => set('stage')(Number(v))}
          dica="Fase em que a startup está. Os nomes dos estágios são definidos em Regras de pontuação."
          opcoes={edicao.estagios.map((nome, i) => ({ value: i + 1, label: `${i + 1} – ${nome}` }))} />
        <div />
      </div>
      <div className="frow f2">
        <FotoInput label="Logo / foto" valor={s.foto} onChange={set('foto')} redondo={false} showToast={showToast}
          dica="Imagem quadrada (você ajusta o recorte). Aparece no ranking e no pódio." />
        <FotoInput label="Personagem do pódio (opcional)" valor={s.persona} onChange={set('persona')} redondo={false} semCorte
          showToast={showToast} dica="Ilustração em PNG com fundo transparente. Se existir, substitui a logo no pódio do top 3." />
      </div>

      <h4 className="u-mt-05">Pontuação</h4>
      <p className="adm-sub">Informe o que a startup já fez em cada ação. Nas ações de quantidade, digite o número (ex.: aulas assistidas); nas de sim ou não, marque a caixa. O total e o nível são calculados automaticamente.</p>
      {edicao.criterios.length === 0 && (
        <p className="adm-dica">Nenhuma ação cadastrada. Crie as ações que valem pontos em <b>Regras de pontuação</b>.</p>
      )}
      {quantidades.length > 0 && (
        <div className="frow f3">
          {quantidades.map(c => (
            <Campo key={c.id} label={`${c.nome} (${sinal(c.pontos)} cada)`} tipo="number" min="0" step="any"
              valor={s.valores[c.id] ?? 0} onChange={v => setValor(c.id, v)} />
          ))}
        </div>
      )}
      {simNao.length > 0 && (
        <div className="adm-checks">
          {simNao.map(c => (
            <label key={c.id} className="adm-check">
              <input type="checkbox" checked={!!s.valores[c.id]} onChange={e => setValor(c.id, e.target.checked)} />
              {c.nome} <small>({sinal(c.pontos)})</small>
            </label>
          ))}
        </div>
      )}
      <div className="frow f2">
        <Campo label="Bônus / desconto manual" tipo="number" valor={s.ajuste} onChange={set('ajuste')}
          dica="Pontos extras fora das regras (ex.: prêmio de destaque). Use número negativo para descontar. Aparece no ranking como “Ajustes”." />
        <div className="adm-total">
          <span>Total</span>
          <strong>{pts.total} pts</strong>
          <small>
            {edicao.categorias.map(cat => `${cat.nome} ${pts.porCategoria[cat.id] || 0}`).join(' · ')}
            {pts.ajuste ? ` · Ajuste ${pts.ajuste}` : ''}
          </small>
        </div>
      </div>

      <div className="factions">
        <button className="btn-s" type="submit">Salvar</button>
        <button className="btn-c" type="button" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function TabStartups({ dados, alterar, showToast }) {
  const confirmar = useConfirmar()
  const [editando, setEditando] = useState(null)
  const { edicao } = dados
  const quantidades = edicao.criterios.filter(c => c.tipo === 'quantidade')
  const lista = dados.startups
    .map(s => ({ s, pts: calcularPontos(s, edicao).total }))
    .sort((a, b) => b.pts - a.pts)

  function salvar(s) {
    alterar('startups', l => salvarItem(l, s))
    setEditando(null)
    showToast('Startup salva. Lembre de publicar.')
  }

  function somar(s, c) {
    alterar('startups', l => salvarItem(l, { ...s, valores: { ...s.valores, [c.id]: (Number(s.valores?.[c.id]) || 0) + 1 } }))
  }

  async function excluir(s) {
    if (!(await confirmar({ titulo: `Excluir “${s.name || 'startup sem nome'}”?`, mensagem: 'A startup e os pontos dela saem do ranking quando você publicar.', botao: 'Excluir', perigo: true }))) return
    alterar('startups', l => removerItem(l, s.id))
  }

  return (
    <div className="asec on">
      {editando ? (
        <StartupForm key={editando.id} inicial={editando} edicao={edicao} onSalvar={salvar} onCancelar={() => setEditando(null)} showToast={showToast} />
      ) : (
        <Cabecalho
          texto={`${lista.length} startup${lista.length !== 1 ? 's' : ''} · use "+1" para lançar rápido, "Editar" para tudo, ou a aba "Importar planilha".`}
          botao="+ Nova startup"
          onNovo={() => setEditando({ ...STARTUP_VAZIA, id: novoId('S') })}
        />
      )}

      <div className="tbl-wrap">
        <table className="atbl">
          <thead>
            <tr>
              <th>#</th><th>Nome</th><th>Estágio</th>
              {quantidades.map(c => <th key={c.id}>{c.nome}</th>)}
              <th>Pts</th><th>Nível</th><th></th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan={6 + quantidades.length} className="empty empty--tabela">Nenhuma startup cadastrada.</td></tr>}
            {lista.map(({ s, pts }, i) => {
              const lv = nivelDe(pts, edicao.niveis)
              return (
                <tr key={s.id}>
                  <td className="u-fraco">{i + 1}</td>
                  <td className="td-n">{s.name}<div className="td-sub">{s.area}</div></td>
                  <td className="u-peq">{nomeEstagio(edicao, s.stage)}</td>
                  {quantidades.map(c => (
                    <td key={c.id} className="u-sem-quebra">
                      {Number(s.valores?.[c.id]) || 0}{' '}
                      <button className="ab" title={`Somar 1 em “${c.nome}”`} aria-label={`Somar 1 em ${c.nome} para ${s.name}`} onClick={() => somar(s, c)}>+1</button>
                    </td>
                  ))}
                  <td className="td-pt">{pts}</td>
                  <td><span className={`rlv ${lv.c}`}>{lv.n}</span></td>
                  <td className="u-sem-quebra">
                    <button className="ab" onClick={() => setEditando(s)}>Editar</button>
                    <button className="ab del" onClick={() => excluir(s)}>Excluir</button>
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
