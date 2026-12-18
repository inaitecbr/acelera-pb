import { useState } from 'react'
import { Campo, Selecao } from './campos'
import { useConfirmar } from './Confirmar'
import Icone from '../../components/Icone'

const STATUS_EDICAO = [
  { value: 'em_andamento', label: 'Em andamento (ranking “ao vivo”)' },
  { value: 'concluida', label: 'Concluída (ranking “final”)' },
]
const STATUS_ETAPA = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'andamento', label: 'Em andamento' },
  { value: 'concluido', label: 'Concluído' },
]

function NovaEdicao({ dados, alterar, showToast }) {
  const [aberto, setAberto] = useState(false)
  const [manterStartups, setManterStartups] = useState(false)
  const proxima = dados.edicao.edicao + 1
  const confirmar = useConfirmar()

  async function iniciar() {
    if (!(await confirmar({
      titulo: `Começar a ${proxima}ª edição?`,
      mensagem: (manterStartups ? 'As startups serão mantidas, com a pontuação zerada.' : 'Todas as startups da edição atual serão removidas.') +
        '\n\nDica: baixe um backup antes (aba Backup). A edição anterior também fica guardada no histórico do GitHub.',
      botao: `Começar a ${proxima}ª edição`, perigo: true,
    }))) return
    alterar('edicao', e => ({
      ...e,
      edicao: proxima,
      ano: new Date().getFullYear(),
      status: 'em_andamento',
      demoDay: '',
      cronograma: e.cronograma.map(etapa => ({ ...etapa, status: 'pendente', data: '' })),
    }))
    alterar('startups', l => (manterStartups
      ? l.map(s => ({ ...s, valores: {}, ajuste: 0 }))
      : []))
    setAberto(false)
    showToast(`${proxima}ª edição preparada. Preencha a data do Demo Day, o cronograma e as startups, e depois publique.`)
  }

  return (
    <div className="fc adm-perigo">
      <h4>Começar uma nova edição</h4>
      <p className="adm-dica">
        Muda para a {proxima}ª edição, marca como “em andamento”, limpa o Demo Day e as datas do cronograma e zera o ranking.
        Mentores, workshops e regras de pontuação são mantidos para você editar. Nada vai para o site até você clicar em “Publicar”.
      </p>
      {!aberto ? (
        <button className="btn-c" onClick={() => setAberto(true)}>Preparar {proxima}ª edição…</button>
      ) : (
        <>
          <label className="adm-check u-my-075">
            <input type="checkbox" checked={manterStartups} onChange={e => setManterStartups(e.target.checked)} />
            Manter as startups atuais (só zerar a pontuação)
          </label>
          <div className="factions">
            <button className="btn-s" onClick={iniciar}>Começar {proxima}ª edição</button>
            <button className="btn-c" onClick={() => setAberto(false)}>Cancelar</button>
          </div>
        </>
      )}
    </div>
  )
}

export default function TabEdicao({ dados, alterar, showToast }) {
  const ed = dados.edicao
  const set = campo => valor => alterar('edicao', e => ({ ...e, [campo]: valor }))

  const setEtapa = (i, campo, valor) =>
    alterar('edicao', e => ({ ...e, cronograma: e.cronograma.map((x, j) => (j === i ? { ...x, [campo]: valor } : x)) }))
  const moverEtapa = (i, d) => alterar('edicao', e => {
    const c = [...e.cronograma]
    if (i + d < 0 || i + d >= c.length) return e
    ;[c[i], c[i + d]] = [c[i + d], c[i]]
    return { ...e, cronograma: c }
  })
  const removerEtapa = i => alterar('edicao', e => ({ ...e, cronograma: e.cronograma.filter((_, j) => j !== i) }))
  const novaEtapa = () => alterar('edicao', e => ({ ...e, cronograma: [...e.cronograma, { titulo: '', sub: '', data: '', status: 'pendente' }] }))

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Edição atual</h4>
        <p className="adm-sub">Identificação da edição que está acontecendo agora. Esses dados aparecem no topo da home, no ranking e no rodapé.</p>
        <div className="frow f3">
          <Campo label="Nome do programa" valor={ed.programa} onChange={set('programa')} dica="Usado no título da aba, no ranking e onde houver o marcador {programa} nos textos." />
          <Campo label="Número da edição" tipo="number" min="1" valor={ed.edicao} onChange={set('edicao')} dica="Ex.: 6 vira “6ª Edição” no topo da home, no ranking e no rodapé." />
          <Campo label="Ano" tipo="number" valor={ed.ano} onChange={set('ano')} dica="Aparece ao lado da edição (ex.: “6ª Edição · 2027”)." />
        </div>
        <div className="frow f3">
          <Selecao label="Situação" valor={ed.status} onChange={set('status')} opcoes={STATUS_EDICAO}
            dica="Em andamento: ranking “ao vivo” e textos de convite. Concluída: ranking “final” e textos de encerramento." />
          <Campo label="Data do Demo Day" tipo="date" valor={ed.demoDay} onChange={set('demoDay')} dica="A home mostra a contagem regressiva. Sem data, aparece “a definir”." />
          <Campo label="Ano de fundação do INAITEC" tipo="number" valor={ed.anoFundacaoInaitec} onChange={set('anoFundacaoInaitec')} dica="A home calcula sozinha os “Anos INAITEC” a partir deste ano." />
        </div>
        <div className="frow f3">
          <Campo label="Nome do programa Tecnova" valor={ed.tecnovaNome} onChange={set('tecnovaNome')} dica="Nome usado na página separada de mentores do Tecnova (/#tecnova)." />
        </div>
        {ed.status === 'em_andamento' && (
          <p className="adm-dica">Ao terminar a edição, mude a situação para “Concluída”: o ranking passa a mostrar “Resultado final”.</p>
        )}
      </div>

      <div className="fc">
        <h4>Cronograma (home)</h4>
        <p className="adm-sub">Linha do tempo exibida na home. Para cada etapa: título, subtítulo opcional, data em texto livre e situação (pendente, em andamento ou concluída). A última etapa aparece destacada como o evento final, como o Demo Day.</p>
        {ed.cronograma.map((etapa, i) => (
          <div className="adm-etapa" key={i}>
            <input className="fc-inp" value={etapa.titulo} onChange={e => setEtapa(i, 'titulo', e.target.value)} placeholder="Título" aria-label={`Título da etapa ${i + 1}`} />
            <input className="fc-inp" value={etapa.sub} onChange={e => setEtapa(i, 'sub', e.target.value)} placeholder="Subtítulo (opcional)" aria-label={`Subtítulo da etapa ${i + 1}`} />
            <input className="fc-inp" value={etapa.data} onChange={e => setEtapa(i, 'data', e.target.value)} placeholder="Data (ex.: 23 · 07 · 2026)" aria-label={`Data da etapa ${i + 1}`} />
            <select className="fc-inp" value={etapa.status} onChange={e => setEtapa(i, 'status', e.target.value)} aria-label={`Situação da etapa ${i + 1}`}>
              {STATUS_ETAPA.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <span className="adm-etapa-btns">
              <button type="button" className="ab" onClick={() => moverEtapa(i, -1)} aria-label="Mover para cima"><Icone nome="seta-cima" /></button>
              <button type="button" className="ab" onClick={() => moverEtapa(i, 1)} aria-label="Mover para baixo"><Icone nome="seta-baixo" /></button>
              <button type="button" className="ab del" onClick={() => removerEtapa(i)} aria-label="Remover etapa"><Icone nome="fechar" /></button>
            </span>
          </div>
        ))}
        <button type="button" className="btn-add" onClick={novaEtapa}>+ Etapa</button>
      </div>

      <NovaEdicao dados={dados} alterar={alterar} showToast={showToast} />
    </div>
  )
}
