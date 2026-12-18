// Testes da mescla dos dados publicados com os padrões (src/lib/mesclar.js).
// É ela que impede o site de quebrar quando o código ganha um texto novo que o JSON publicado ainda não tem.
import { describe, it, expect } from 'vitest'
import { mesclar } from '../../src/lib/mesclar.js'
import { completarDados } from '../../src/lib/pontuacao.js'
import SITE_PADRAO from '../../src/padroes/site.json'

const padrao = { hero: { titulo1: 'Acelera', titulo2: 'PB' }, links: [{ t: 'a' }, { t: 'b' }], interface: { vazio: 'nada' } }

describe('mesclar', () => {
  it('chave que falta no publicado vem do padrão', () => {
    const r = mesclar(padrao, { hero: { titulo1: 'Novo' } })
    expect(r.hero).toEqual({ titulo1: 'Novo', titulo2: 'PB' })
    expect(r.interface.vazio).toBe('nada')
  })
  it('null ou tipo diferente do padrão: vale o padrão', () => {
    const r = mesclar(padrao, { hero: null, interface: 'texto' })
    expect(r.hero).toEqual(padrao.hero)
    expect(r.interface).toEqual(padrao.interface)
  })
  it('lista publicada substitui a do padrão inteira (não mistura itens)', () => {
    expect(mesclar(padrao, { links: [{ t: 'x' }] }).links).toEqual([{ t: 'x' }])
    expect(mesclar(padrao, { links: [] }).links).toEqual([])
  })
  it('texto vazio é mantido (a pessoa apagou de propósito)', () => {
    expect(mesclar(padrao, { hero: { titulo1: '' } }).hero.titulo1).toBe('')
  })
  it('chave que só existe no publicado é mantida', () => {
    expect(mesclar(padrao, { extra: 1 }).extra).toBe(1)
  })
  it('publicado ausente: devolve o padrão', () => {
    expect(mesclar(padrao, undefined)).toBe(padrao)
    expect(mesclar(padrao, null)).toBe(padrao)
  })
  it('não altera o padrão', () => {
    const copia = structuredClone(padrao)
    mesclar(padrao, { hero: { titulo1: 'X' }, links: [] })
    expect(padrao).toEqual(copia)
  })
})

describe('textos da interface', () => {
  it('um site.json antigo, sem a seção "interface", recebe todos os textos padrão', () => {
    const d = completarDados({ site: { hero: { titulo1: 'Meu título' } } })
    expect(d.site.hero.titulo1).toBe('Meu título')
    expect(d.site.interface).toEqual(SITE_PADRAO.interface)
  })
})
