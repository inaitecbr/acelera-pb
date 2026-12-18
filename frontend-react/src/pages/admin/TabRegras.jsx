import { NIVEIS_PADRAO, TIPOS_CRITERIO } from '../../lib/dados'
import { novoId } from '../../lib/utils'
import { useConfirmar } from './Confirmar'
import Icone from '../../components/Icone'

/** Botões de mover para cima, para baixo e remover de uma linha. */
function Acoes({ onMover, onRemover, podeRemover = true, motivo }) {
  return (
    <span className="adm-etapa-btns">
      <button type="button" className="ab" onClick={() => onMover(-1)} aria-label="Mover para cima"><Icone nome="seta-cima" /></button>
      <button type="button" className="ab" onClick={() => onMover(1)} aria-label="Mover para baixo"><Icone nome="seta-baixo" /></button>
      <button type="button" className="ab del" onClick={onRemover} disabled={!podeRemover} title={podeRemover ? 'Remover' : motivo} aria-label="Remover"><Icone nome="fechar" /></button>
    </span>
  )
}

const mover = (lista, i, d) => {
  if (i + d < 0 || i + d >= lista.length) return lista
  const c = [...lista]; [c[i], c[i + d]] = [c[i + d], c[i]]; return c
}

export default function TabRegras({ dados, alterar }) {
  const confirmar = useConfirmar()
  const ed = dados.edicao
  // Cores sugeridas para categorias novas: a paleta do tema (site.tema.paleta).
  const CORES_SUGERIDAS = dados.site.tema?.paleta?.length ? dados.site.tema.paleta : ['#60C4D8']
  const setEd = (campo, fn) => alterar('edicao', e => ({ ...e, [campo]: fn(e[campo]) }))
  const setLinha = (campo, i, k, v) => setEd(campo, l => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)))

  // ── Ações ──
  const usoCriterio = id => dados.startups.filter(s => {
    const v = s.valores?.[id]; return v && v !== 0
  }).length
  async function removerCriterio(c) {
    const n = usoCriterio(c.id)
    if (!(await confirmar({
      titulo: `Remover a ação “${c.nome}”?`,
      mensagem: n ? `${n === 1 ? '1 startup tem' : `${n} startups têm`} pontos nela; esses pontos deixam de contar.` : '',
      botao: 'Remover', perigo: true,
    }))) return
    setEd('criterios', l => l.filter(x => x.id !== c.id))
    alterar('startups', l => l.map(s => {
      if (!s.valores || !(c.id in s.valores)) return s
      const { [c.id]: _, ...resto } = s.valores
      return { ...s, valores: resto }
    }))
  }
  const novoCriterio = () => setEd('criterios', l => [...l, {
    id: novoId('C'), nome: 'Nova ação', tipo: 'quantidade', pontos: 10, categoria: ed.categorias[0]?.id || '', colunaPlanilha: '',
  }])

  // ── Categorias ──
  const emUso = id => ed.criterios.some(c => c.categoria === id)
  const novaCategoria = () => setEd('categorias', l => [...l, {
    id: novoId('CAT'), nome: 'Nova categoria', cor: CORES_SUGERIDAS[l.length % CORES_SUGERIDAS.length],
  }])

  // ── Níveis ──
  const niveis = ed.niveis?.length ? ed.niveis : NIVEIS_PADRAO

  // ── Estágios ──
  const maiorEstagioUsado = Math.max(0, ...dados.startups.map(s => Number(s.stage) || 0))

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Ações que valem pontos</h4>
        <p className="adm-dica u-mb-075">
          Cada ação aparece no cadastro das startups, na importação da planilha e no detalhamento do ranking.
          <b> Quantidade</b>: pontos por unidade (ex.: 10 por aula; use número negativo para descontar, ex.: −5 por falta).
          <b> Sim ou não</b>: pontos se a startup cumpriu. Mudou um valor? O ranking inteiro é recalculado.
        </p>
        <div className="adm-regra adm-regra--cab" aria-hidden="true">
          <span>Nome da ação</span><span>Tipo</span><span>Pontos</span><span>Categoria</span><span>Coluna na planilha</span><span />
        </div>
        {ed.criterios.map((c, i) => (
          <div className="adm-regra" key={c.id}>
            <input className="fc-inp" value={c.nome} onChange={e => setLinha('criterios', i, 'nome', e.target.value)} aria-label="Nome da ação" />
            <select className="fc-inp" value={c.tipo} onChange={e => setLinha('criterios', i, 'tipo', e.target.value)} aria-label={`Tipo de ${c.nome}`}>
              {TIPOS_CRITERIO.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <input className="fc-inp" type="number" step="any" value={c.pontos}
              onChange={e => setLinha('criterios', i, 'pontos', e.target.value === '' ? 0 : Number(e.target.value))} aria-label={`Pontos de ${c.nome}`} />
            <select className="fc-inp" value={c.categoria} onChange={e => setLinha('criterios', i, 'categoria', e.target.value)} aria-label={`Categoria de ${c.nome}`}>
              {ed.categorias.map(cat => <option key={cat.id} value={cat.id}>{cat.nome}</option>)}
            </select>
            <input className="fc-inp" value={c.colunaPlanilha || ''} placeholder={c.nome}
              onChange={e => setLinha('criterios', i, 'colunaPlanilha', e.target.value)} aria-label={`Coluna da planilha para ${c.nome}`} />
            <Acoes onMover={d => setEd('criterios', l => mover(l, i, d))} onRemover={() => removerCriterio(c)} />
          </div>
        ))}
        <button type="button" className="btn-add" onClick={novoCriterio} disabled={!ed.categorias.length}>+ Ação</button>
        <p className="adm-dica">“Coluna na planilha” é o título da coluna que a importação reconhece automaticamente (se vazio, usa o nome da ação).</p>
      </div>

      <div className="fc">
        <h4>Categorias</h4>
        <p className="adm-dica u-mb-075">Agrupam as ações no detalhamento da pontuação de cada startup no ranking.</p>
        {ed.categorias.map((cat, i) => (
          <div className="adm-nivel" key={cat.id}>
            <input className="fc-inp" value={cat.nome} onChange={e => setLinha('categorias', i, 'nome', e.target.value)} aria-label="Nome da categoria" />
            <input className="adm-cor" type="color" value={cat.cor} onChange={e => setLinha('categorias', i, 'cor', e.target.value)} aria-label={`Cor de ${cat.nome}`} />
            <Acoes onMover={d => setEd('categorias', l => mover(l, i, d))}
              onRemover={() => setEd('categorias', l => l.filter(x => x.id !== cat.id))}
              podeRemover={!emUso(cat.id)} motivo="Há ações nesta categoria. Mude a categoria delas antes." />
          </div>
        ))}
        <button type="button" className="btn-add" onClick={novaCategoria}>+ Categoria</button>
      </div>

      <div className="fc">
        <h4>Níveis</h4>
        <p className="adm-dica u-mb-075">Nome de cada nível e a pontuação mínima para alcançá-lo. O primeiro deve começar em 0.</p>
        {niveis.map((nv, i) => (
          <div className="adm-nivel" key={i}>
            <input className="fc-inp" value={nv.nome} onChange={e => setEd('niveis', () => niveis.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))} aria-label={`Nome do nível ${i + 1}`} />
            <input className="fc-inp" type="number" min="0" value={nv.min} onChange={e => setEd('niveis', () => niveis.map((x, j) => (j === i ? { ...x, min: Number(e.target.value) || 0 } : x)))} aria-label={`Pontos mínimos do nível ${i + 1}`} />
            <button type="button" className="ab del" onClick={() => setEd('niveis', () => niveis.filter((_, j) => j !== i))} aria-label="Remover nível" disabled={niveis.length <= 1}><Icone nome="fechar" /></button>
          </div>
        ))}
        <button type="button" className="btn-add" onClick={() => setEd('niveis', () => [...niveis, { nome: 'Novo nível', min: (niveis.at(-1)?.min || 0) + 100 }])}>+ Nível</button>
      </div>

      <div className="fc">
        <h4>Estágios das startups</h4>
        <p className="adm-dica u-mb-075">Fase em que cada startup está (aparece na home). Só dá para remover o último, e apenas se nenhuma startup estiver nele.</p>
        {ed.estagios.map((nome, i) => (
          <div className="adm-nivel" key={i}>
            <input className="fc-inp" value={nome} onChange={e => setEd('estagios', l => l.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Nome do estágio ${i + 1}`} />
            <span className="adm-dica u-m0">Estágio {i + 1}</span>
            <button type="button" className="ab del" aria-label="Remover estágio"
              disabled={i !== ed.estagios.length - 1 || i < maiorEstagioUsado || ed.estagios.length <= 1}
              onClick={() => setEd('estagios', l => l.slice(0, -1))}><Icone nome="fechar" /></button>
          </div>
        ))}
        <button type="button" className="btn-add" onClick={() => setEd('estagios', l => [...l, `Estágio ${l.length + 1}`])}>+ Estágio</button>
      </div>
    </div>
  )
}
