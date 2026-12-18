// Testes de navegação: abrem o site de verdade num navegador (Chromium) e conferem as páginas.
// Rodar: npm run test:navegacao   (antes, uma vez por computador: npx playwright install chromium)
import { defineConfig, devices } from '@playwright/test'
import { loadEnv } from 'vite'
import { baseDoSite } from './src/config.js'

const PORTA = 4174
// O mesmo base do build (VITE_BASE; padrão /acelera-pb/): o site é servido e testado nesse endereço.
const BASE = baseDoSite(loadEnv('production', process.cwd(), 'VITE_').VITE_BASE)

export default defineConfig({
  testDir: 'tests/navegacao',
  // No GitHub, um teste que passou "por sorte" num lugar e falhou noutro conta como falha: sem novas tentativas.
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: `http://localhost:${PORTA}${BASE}` },
  // Cada teste roda duas vezes: tela de computador e tela de celular.
  // Opcional: PW_CANAL=msedge (ou chrome) usa o navegador já instalado no computador,
  // sem precisar baixar o Chromium do Playwright.
  projects: [
    { name: 'computador', use: { ...devices['Desktop Chrome'], channel: process.env.PW_CANAL || undefined } },
    { name: 'celular', use: { ...devices['Pixel 7'], channel: process.env.PW_CANAL || undefined } },
  ],
  // Serve a pasta dist/ (o mesmo site que vai para o ar). Por isso, rode "npm run build" antes.
  webServer: {
    command: `npx vite preview --port ${PORTA} --strictPort`,
    url: `http://localhost:${PORTA}${BASE}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
