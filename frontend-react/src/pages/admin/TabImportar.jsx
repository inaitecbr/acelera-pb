import { useState, useMemo, useEffect } from 'react'
import { calcularPontos } from '../../lib/dados'
import { lerTabela, sugerirMapa, lerLinhas, acharStartup, COL_NOME, COL_ESTAGIO, COL_IGNORAR } from '../../lib/planilha'
import { novoId } from '../../lib/utils'
import { STARTUP_VAZIA } from './TabStartups'

const letra = i => String.fromCharCode(65 + (i % 26))

export default function TabImportar({ dados, alterar, showToast, irPara }) {
  const { edicao } = dados
  const criterios = edicao.criterios
  const [texto, setTexto] = useState('')
  const [criarNovas, setCriarNovas] = useState(false)
  const tabela = useMemo(() => lerTabela(texto), [texto])
  const sugestao = useMemo(() => sugerirMapa(tabela, criterios), [tabela, criterios])
  const [mapa, setMapa] = useState([])
  const [temCabecalho, setTemCabecalho] = useState(false)

  // Nova colagem -> nova sugestão de mapeamento (o usuário pode ajustar depois).
  useEffect(() => { setMapa(sugestao.mapa); setTemCabecalho(sugestao.temCabecalho) }, [sugestao])

  const destinos = [
    { value: COL_IGNORAR, label: '— ignorar —' },
    { value: COL_NOME, label: 'Nome da startup' },
    { value: COL_ESTAGIO, label: 'Estágio (número)' },
    ...criterios.map(c => ({ value: c.id, label: c.nome })),
  ]
  const mapeados = criterios.filter(c => mapa.includes(c.id))

  const linhas = useMemo(() => lerLinhas(tabela, mapa, temCabecalho, criterios).map(l => {
    const atual = acharStartup(dados.startups, l.nome)
    const base = atual || STARTUP_VAZIA
    const novo = { ...base, valores: { ...base.valores, ...l.valores } }
    return {
      ...l, atual,
      ptsAntes: atual ? calcularPontos(atual, edicao).total : null,
      ptsDepois: calcularPontos(novo, edicao).total,
    }
  }), [tabela, mapa, temCabecalho, criterios, dados.startups, edicao])

  const encontradas = linhas.filter(l => l.atual)
  const novas = linhas.filter(l => !l.atual)
  const semNome = tabela.length > 0 && !mapa.includes(COL_NOME)

  function aplicar() {
    alterar('startups', lista => {
      let res = [...lista]
      for (const l of linhas) {
        const extra = l.estagio ? { stage: l.estagio } : {}
        if (l.atual) res = res.map(s => (s.id === l.atual.id ? { ...s, ...extra, valores: { ...s.valores, ...l.valores } } : s))
        else if (criarNovas) res.push({ ...STARTUP_VAZIA, id: novoId('S'), name: l.nome, ...extra, valores: l.valores })
      }
      return res
    })
    const n = encontradas.length + (criarNovas ? novas.length : 0)
    showToast(`${n} startup(s) atualizada(s). Confira e publique.`)
    setTexto('')
    irPara('startups')
  }

  const exibir = (c, v) => (c.tipo === 'sim_nao' ? (v ? 'sim' : 'não') : v)

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Importar pontuação da planilha</h4>
        <ol className="adm-passos">
          <li>Na planilha (Google Sheets ou Excel), selecione as linhas das empresas <b>com a linha de títulos</b>.</li>
          <li>Copie (Ctrl+C) e cole aqui embaixo (Ctrl+V). Também dá para colar o conteúdo de um arquivo .csv.</li>
          <li>Confira de qual coluna vem cada ação, ajuste se precisar e clique em <b>Aplicar</b>. Depois é só publicar.</li>
        </ol>
        <p className="adm-dica" style={{ marginBottom: '.75rem' }}>
          As colunas são reconhecidas pelo título configurado em <b>Regras de pontuação → Coluna na planilha</b>.
          Para ações de sim ou não, vale “sim”, “x” ou um número maior que 0. Ações sem coluna e o bônus manual de cada startup são mantidos.
        </p>
        <textarea className="fc-inp adm-colar" rows={8} value={texto} onChange={e => setTexto(e.target.value)}
          placeholder={'Empresa\tAulas\tMentoria\tCanvas\t...\nStartup Exemplo\t12\t14\tsim\t...'} aria-label="Conteúdo colado da planilha" />
      </div>

      {tabela.length > 0 && (
        <div className="fc">
          <h4>De onde vem cada informação</h4>
          <label className="adm-check" style={{ marginBottom: '.75rem' }}>
            <input type="checkbox" checked={temCabecalho} onChange={e => setTemCabecalho(e.target.checked)} />
            A primeira linha tem os títulos das colunas
          </label>
          <div className="adm-mapa">
            {(tabela[0] || []).map((titulo, i) => (
              <div key={i} className="adm-mapa-col">
                <span className="adm-mapa-tit">Coluna {letra(i)}{temCabecalho && titulo ? `: ${titulo}` : ''}</span>
                <select className="fc-inp" value={mapa[i] ?? COL_IGNORAR} aria-label={`Destino da coluna ${letra(i)}`}
                  onChange={e => setMapa(m => {
                    const c = [...m]
                    // cada destino só pode vir de uma coluna
                    if (e.target.value) c.forEach((v, j) => { if (v === e.target.value) c[j] = COL_IGNORAR })
                    c[i] = e.target.value
                    return c
                  })}>
                  {destinos.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
            ))}
          </div>
          {semNome && <p className="gate-err" style={{ display: 'block' }}>Escolha qual coluna tem o nome da startup.</p>}
          {criterios.filter(c => !mapa.includes(c.id)).length > 0 && (
            <p className="adm-dica">
              Sem coluna (valores atuais mantidos): {criterios.filter(c => !mapa.includes(c.id)).map(c => c.nome).join(', ')}.
            </p>
          )}
        </div>
      )}

      {linhas.length > 0 && (
        <div className="fc">
          <h4>Prévia: {encontradas.length} encontrada(s), {novas.length} nova(s)</h4>
          <div className="tbl-wrap">
            <table className="atbl">
              <thead>
                <tr>
                  <th>Na planilha</th><th>No site</th>
                  {mapeados.map(c => <th key={c.id}>{c.nome}</th>)}
                  <th>Antes</th><th>Depois</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((l, i) => (
                  <tr key={i}>
                    <td className="td-n">{l.nome}</td>
                    <td>{l.atual ? l.atual.name : <span style={{ color: 'var(--gold)' }}>{criarNovas ? 'nova startup' : 'não encontrada (ignorada)'}</span>}</td>
                    {mapeados.map(c => <td key={c.id}>{exibir(c, l.valores[c.id])}</td>)}
                    <td style={{ opacity: .6 }}>{l.ptsAntes ?? '—'}</td>
                    <td className="td-pt">{l.atual || criarNovas ? l.ptsDepois : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {novas.length > 0 && (
            <label className="adm-check" style={{ margin: '1rem 0' }}>
              <input type="checkbox" checked={criarNovas} onChange={e => setCriarNovas(e.target.checked)} />
              Cadastrar as {novas.length} empresa(s) que ainda não estão no site
            </label>
          )}
          <div className="factions">
            <button className="btn-s" onClick={aplicar}>Aplicar</button>
            <button className="btn-c" onClick={() => setTexto('')}>Limpar</button>
          </div>
        </div>
      )}
    </div>
  )
}
