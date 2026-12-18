// Endereço sem "#" (ex.: /acelera-pb/admin): o GitHub Pages responde com o dist/404.html,
// que leva para /acelera-pb/#admin. O servidor de teste (vite preview) não usa o 404.html
// (devolve o index.html para tudo), então aqui o navegador recebe o 404.html como o GitHub Pages entregaria.
import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const ARQUIVO = new URL('../../dist/404.html', import.meta.url)

test.beforeEach(async ({ page, baseURL }) => {
  const inicio = new URL(baseURL).pathname
  await page.route(url => !['localhost', '127.0.0.1'].includes(url.hostname), route =>
    route.fulfill({ status: 200, body: '' })
  )
  // Caminho sem extensão e diferente do início do site = arquivo que não existe no GitHub Pages.
  await page.route(url => url.hostname === 'localhost' && /\/[^/.]+\/?$/.test(url.pathname) &&
    url.pathname !== inicio, route =>
    route.fulfill({ status: 404, contentType: 'text/html', body: fs.readFileSync(ARQUIVO, 'utf8') })
  )
})

test('o build gera o 404.html', () => {
  expect(fs.existsSync(ARQUIVO)).toBe(true)
})

test('/admin sem "#" abre o painel admin', async ({ page, baseURL }) => {
  await page.goto('admin')
  await expect(page).toHaveURL(`${baseURL}#admin`)
  await expect(page.locator('#adm-repo')).toBeVisible()
})

test('/ranking?previa sem "#" abre o ranking e mantém a prévia', async ({ page, baseURL }) => {
  await page.goto('ranking?previa')
  await expect(page).toHaveURL(`${baseURL}?previa#ranking`)
  await expect(page.locator('#main-content')).toBeVisible()
})
