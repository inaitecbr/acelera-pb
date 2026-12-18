// Testes do cálculo de pontuação (src/lib/pontuacao.js).
// Se um destes falhar, a pontuação mostrada no ranking mudou: confira antes de publicar.
import { describe, it, expect } from 'vitest'
import {
  calcularPontos, valorDe, detalhamento, assinaturaPontuacao, ordenarStartups, completarDados,
  CRITERIOS_PADRAO, CATEGORIAS_PADRAO,
} from '../../src/lib/pontuacao.js'
import exemplo from '../dados/exemplo.json'

// Regras pequenas, escritas aqui, para o resultado esperado ser fácil de conferir de cabeça.
const edicao = {
  categorias: [
    { id: 'eng', nome: 'Engajamento', cor: '#111' },
    { id: 'dev', nome: 'Desenvolvimento', cor: '#222' },
  ],
  criterios: [
    { id: 'aula', nome: 'Aulas', tipo: 'quantidade', pontos: 10, categoria: 'eng' },
    { id: 'falta', nome: 'Faltas', tipo: 'quantidade', pontos: -5, categoria: 'eng' },
    { id: 'mvp', nome: 'MVP', tipo: 'sim_nao', pontos: 30, categoria: 'dev' },
  ],
}

describe('valorDe', () => {
  it('quantidade usa o número (texto numérico também vale)', () => {
    expect(valorDe({ valores: { aula: 3 } }, edicao.criterios[0])).toBe(3)
    expect(valorDe({ valores: { aula: '4' } }, edicao.criterios[0])).toBe(4)
  })
  it('quantidade vazia ou inválida vale 0', () => {
    expect(valorDe({ valores: {} }, edicao.criterios[0])).toBe(0)
    expect(valorDe({}, edicao.criterios[0])).toBe(0)
    expect(valorDe({ valores: { aula: 'abc' } }, edicao.criterios[0])).toBe(0)
  })
  it('sim ou não vira 1 ou 0', () => {
    expect(valorDe({ valores: { mvp: true } }, edicao.criterios[2])).toBe(1)
    expect(valorDe({ valores: { mvp: false } }, edicao.criterios[2])).toBe(0)
    expect(valorDe({ valores: {} }, edicao.criterios[2])).toBe(0)
  })
})

describe('calcularPontos', () => {
  it('soma quantidade × pontos e sim/não × pontos, por categoria', () => {
    const r = calcularPontos({ valores: { aula: 5, falta: 2, mvp: true } }, edicao)
    expect(r.porCategoria).toEqual({ eng: 50 - 10, dev: 30 })
    expect(r.ajuste).toBe(0)
    expect(r.total).toBe(70)
  })
  it('critério negativo desconta', () => {
    expect(calcularPontos({ valores: { aula: 1, falta: 1 } }, edicao).total).toBe(5)
  })
  it('ajuste (bônus ou desconto) entra no total, mas fora das categorias', () => {
    const r = calcularPontos({ valores: { aula: 2 }, ajuste: 15 }, edicao)
    expect(r.porCategoria.eng).toBe(20)
    expect(r.ajuste).toBe(15)
    expect(r.total).toBe(35)
  })
  it('o total nunca fica negativo', () => {
    expect(calcularPontos({ valores: { falta: 10 } }, edicao).total).toBe(0)
    expect(calcularPontos({ valores: {}, ajuste: -100 }, edicao).total).toBe(0)
  })
  it('startup sem nada lançado tem 0 em todas as categorias', () => {
    expect(calcularPontos({}, edicao)).toEqual({ porCategoria: { eng: 0, dev: 0 }, ajuste: 0, total: 0 })
  })
  it('regras sem critérios ou sem categorias não quebram', () => {
    expect(calcularPontos({ valores: { aula: 3 } }, {}).total).toBe(0)
  })
})

describe('detalhamento', () => {
  it('os subtotais somam o total quando não há piso', () => {
    const s = { valores: { aula: 3, falta: 1, mvp: true }, ajuste: 7 }
    const grupos = detalhamento(s, edicao)
    const soma = grupos.reduce((t, g) => t + g.subtotal, 0)
    expect(soma).toBe(calcularPontos(s, edicao).total)
  })
  it('cada ação mostra valor e pontos', () => {
    const [eng] = detalhamento({ valores: { aula: 3, falta: 1 } }, edicao)
    expect(eng.acoes.map(a => [a.criterio.id, a.valor, a.pts])).toEqual([['aula', 3, 30], ['falta', 1, -5]])
  })
  it('o grupo de ajustes só aparece quando há ajuste, com o rótulo recebido', () => {
    expect(detalhamento({ valores: {} }, edicao)).toHaveLength(2)
    const grupos = detalhamento({ valores: {}, ajuste: -3 }, edicao, 'Bônus e descontos')
    expect(grupos).toHaveLength(3)
    expect(grupos[2]).toMatchObject({ key: 'Bônus e descontos', subtotal: -3, acoes: [] })
  })
})

describe('assinaturaPontuacao', () => {
  const dados = { edicao, startups: [{ id: 'a', name: 'A', valores: { aula: 1 }, ajuste: 0, foto: 'x.jpg' }] }
  it('muda quando muda algo que altera pontos', () => {
    const base = assinaturaPontuacao(dados)
    const maisAula = structuredClone(dados); maisAula.startups[0].valores.aula = 2
    const outroPeso = structuredClone(dados); outroPeso.edicao.criterios[0].pontos = 20
    const comAjuste = structuredClone(dados); comAjuste.startups[0].ajuste = 5
    for (const d of [maisAula, outroPeso, comAjuste]) expect(assinaturaPontuacao(d)).not.toBe(base)
  })
  it('não muda quando muda algo que não altera pontos (ex.: foto, nome da ação)', () => {
    const base = assinaturaPontuacao(dados)
    const outraFoto = structuredClone(dados); outraFoto.startups[0].foto = 'y.jpg'
    const outroNome = structuredClone(dados); outroNome.edicao.criterios[0].nome = 'Aulas assistidas'
    expect(assinaturaPontuacao(outraFoto)).toBe(base)
    expect(assinaturaPontuacao(outroNome)).toBe(base)
  })
})

describe('ordenarStartups', () => {
  it('da maior para a menor pontuação; empate em ordem alfabética', () => {
    const lista = [
      { id: '1', name: 'Zeta', valores: { aula: 1 } },
      { id: '2', name: 'Alfa', valores: { aula: 1 } },
      { id: '3', name: 'Beta', valores: { aula: 5 } },
    ]
    const r = ordenarStartups(lista, edicao)
    expect(r.map(s => [s.name, s.pts])).toEqual([['Beta', 50], ['Alfa', 10], ['Zeta', 10]])
  })
  it('não altera a lista original', () => {
    const lista = [{ id: '1', name: 'A', valores: {} }]
    ordenarStartups(lista, edicao)
    expect(lista[0]).not.toHaveProperty('pts')
  })
})

describe('dados de exemplo dos testes, com as regras padrão', () => {
  it('ranking esperado: A 140, B 75, C 0', () => {
    const d = completarDados(exemplo)
    expect(d.edicao.criterios).toEqual(CRITERIOS_PADRAO)
    const r = ordenarStartups(d.startups, d.edicao)
    expect(r.map(s => [s.id, s.pts])).toEqual([['teste-a', 140], ['teste-b', 75], ['teste-c', 0]])
  })
})

describe('completarDados (dados incompletos ou editados à mão)', () => {
  it('nada publicado: tudo vem dos padrões e as listas ficam vazias', () => {
    const d = completarDados(undefined)
    expect(d.edicao.criterios).toEqual(CRITERIOS_PADRAO)
    expect(d.edicao.categorias).toEqual(CATEGORIAS_PADRAO)
    expect(d.startups).toEqual([])
    expect(d.mentores).toEqual([])
    expect(d.workshops).toEqual([])
    expect(typeof d.site.hero.titulo1).toBe('string')
  })
  it('categorias e estágios vazios recebem o padrão', () => {
    const d = completarDados({ edicao: { categorias: [], estagios: [] } })
    expect(d.edicao.categorias.length).toBeGreaterThan(0)
    expect(d.edicao.estagios.length).toBeGreaterThan(0)
  })
  it('critérios publicados são mantidos como estão (não se misturam com os padrões)', () => {
    const d = completarDados({ edicao })
    expect(d.edicao.criterios).toEqual(edicao.criterios)
  })
  it('startup com campos faltando ou de tipo errado é corrigida', () => {
    const d = completarDados({ startups: [{ id: 'a' }, { id: 'b', name: 42, stage: 'x', valores: null, ajuste: 'y' }, null] })
    expect(d.startups[0]).toMatchObject({ name: '', area: '', stage: 1, valores: {}, ajuste: 0 })
    expect(d.startups[1]).toMatchObject({ name: '42', stage: 1, valores: {}, ajuste: 0 })
    expect(d.startups).toHaveLength(3)
    expect(() => ordenarStartups(d.startups, d.edicao)).not.toThrow()
  })
  it('mentores e workshops que não são objetos são descartados', () => {
    const d = completarDados({ mentores: [null, 'x', { id: 'm' }], workshops: 'não é lista' })
    expect(d.mentores).toEqual([{ id: 'm' }])
    expect(d.workshops).toEqual([])
  })
  it('não altera o objeto recebido', () => {
    const raw = { edicao: { edicao: 3 }, startups: [{ id: 'a' }] }
    const copia = structuredClone(raw)
    completarDados(raw)
    expect(raw).toEqual(copia)
  })
})
