// Página 404: endereços sem "#" levam para a tela certa (src/lib/pagina404.js).
import { describe, it, expect } from 'vitest'
import { destino404, html404 } from '../../src/lib/pagina404.js'

describe('destino404', () => {
  const B = '/acelera-pb/'
  it('leva /admin para /#admin', () => {
    expect(destino404(B, '/acelera-pb/admin', '', '')).toBe('/acelera-pb/#admin')
    expect(destino404(B, '/acelera-pb/admin/', '', '')).toBe('/acelera-pb/#admin')
  })
  it('vale para qualquer tela e mantém a prévia (?previa)', () => {
    expect(destino404(B, '/acelera-pb/ranking', '?previa', '')).toBe('/acelera-pb/?previa#ranking')
    expect(destino404(B, '/acelera-pb/mentorias.html', '', '')).toBe('/acelera-pb/#mentorias')
  })
  it('usa só a primeira parte do caminho', () => {
    expect(destino404(B, '/acelera-pb/admin/qualquer/coisa', '', '')).toBe('/acelera-pb/#admin')
  })
  it('sem tela, mantém o # que já existia', () => {
    expect(destino404(B, '/acelera-pb/index.html', '', '#ranking')).toBe('/acelera-pb/#ranking')
  })
  it('funciona com o site na raiz do endereço (Vercel, domínio próprio)', () => {
    expect(destino404('/', '/admin', '', '')).toBe('/#admin')
  })
  it('caminho fora do base vai para o início do site', () => {
    expect(destino404(B, '/outro/admin', '', '')).toBe('/acelera-pb/#outro')
  })
})

describe('html404', () => {
  it('leva o base e roda sozinho (sem depender do resto do site)', () => {
    const html = html404('/acelera-pb/')
    expect(html).toContain('"/acelera-pb/"')
    expect(html).toContain('location.replace(destino404(')
    expect(html).toContain('<a href="/acelera-pb/">')
  })
})
