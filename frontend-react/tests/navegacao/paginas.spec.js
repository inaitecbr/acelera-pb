// Abre home, ranking e mentorias em três situações e confere que nenhuma página
// fica em branco, mostra a mensagem de erro do site ou registra erro no console.
//
//  - publicado: os dados que estão em src/data/ agora (o que vai para o ar);
//  - vazio:     nada cadastrado (começo de edição) — tests/dados/vazio.json;
//  - exemplo:   startups, mentores e workshops fictícios — tests/dados/exemplo.json.
//
// "vazio" e "exemplo" usam a prévia do admin (?previa): os dados entram pelo armazenamento
// do navegador, do mesmo jeito que o rascunho do admin. Nada é gravado em src/data/.
import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const ler = nome => JSON.parse(fs.readFileSync(new URL(`../dados/${nome}.json`, import.meta.url), 'utf8'))
const CHAVE_RASCUNHO = 'acelera-admin:rascunho' // a mesma de src/lib/dados.js

const CENARIOS = {
  publicado: null,
  vazio: ler('vazio'),
  exemplo: ler('exemplo'),
}
const PAGINAS = ['home', 'ranking', 'mentorias']

test.beforeEach(async ({ page }) => {
  // Endereços de fora (fonte do Fontshare, fotos externas, redes sociais) recebem uma resposta vazia.
  // Assim o teste não depende da internet: se o Fontshare cair, o site não deixa de ser publicado.
  await page.route(url => !['localhost', '127.0.0.1'].includes(url.hostname), route =>
    route.fulfill({ status: 200, body: '' })
  )
})

for (const [cenario, dados] of Object.entries(CENARIOS)) {
  for (const pagina of PAGINAS) {
    test(`${pagina} — site ${cenario}`, async ({ page }) => {
      const erros = []
      page.on('console', msg => { if (msg.type() === 'error') erros.push(`console: ${msg.text()}`) })
      page.on('pageerror', erro => erros.push(`erro na página: ${erro.message}`))

      if (dados) {
        await page.addInitScript(([chave, d]) => {
          localStorage.setItem(chave, JSON.stringify({ base: null, dados: d }))
        }, [CHAVE_RASCUNHO, dados])
      }
      // Endereço relativo ao base (ex.: /acelera-pb/#home), configurado no playwright.config.js.
      await page.goto(`${dados ? '?previa' : ''}#${pagina}`)

      // A página desenhou o conteúdo principal, com texto de verdade (não ficou em branco).
      const principal = page.locator('#main-content')
      await expect(principal).toBeVisible()
      await expect.poll(async () => (await principal.innerText()).trim().length).toBeGreaterThan(40)
      // Nenhuma parte trocada pela mensagem "Esta parte do site não carregou".
      await expect(page.locator('.erro-site')).toHaveCount(0)

      if (cenario === 'exemplo' && pagina === 'ranking') {
        await expect(principal).toContainText('Startup Teste A')
        await expect(principal).toContainText('140')
      }
      if (cenario === 'exemplo' && pagina === 'mentorias') {
        await expect(principal).toContainText('Mentora Teste')
      }
      if (cenario === 'vazio') {
        await expect(principal).not.toContainText('Startup Teste')
      }

      // Dá tempo para efeitos que rodam depois do primeiro desenho (animações, contadores).
      await page.waitForTimeout(500)
      expect(erros, 'erros no console do navegador').toEqual([])
    })
  }
}
