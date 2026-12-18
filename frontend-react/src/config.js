// Configuração do painel admin (#admin): em qual repositório ele publica e onde o site é hospedado.
//
// O admin não tem servidor: ao clicar em "Publicar", ele grava os arquivos de dados
// direto no repositório do GitHub, e a hospedagem (GitHub Pages pelo Actions, ou a Vercel)
// monta o site de novo a partir desse commit.
//
// Sem variáveis de ambiente, vale o site oficial: inaitecbr/acelera-pb, branch main, GitHub Pages.
// Uma cópia em outro repositório define no build (ver README → "Publicar uma cópia em outro repositório/Vercel"):
//   VITE_GITHUB_OWNER   dono do repositório        (padrão: inaitecbr)
//   VITE_GITHUB_REPO    nome do repositório        (padrão: acelera-pb; "dono/nome" também é aceito)
//   VITE_GITHUB_BRANCH  branch onde o admin grava  (padrão: main)
//   VITE_HOSPEDAGEM     "vercel" ou "github-pages" (padrão: vercel quando o build roda na Vercel)
//   VITE_BASE           endereço base do site      (padrão: /acelera-pb/; na raiz de um domínio, /)
//   VITE_SITE_URL       endereço público, para o og:url (opcional; ver src/lib/seo.js)

/**
 * Endereço base do site. Usado no build (vite.config.js) e nos testes. Padrão: /acelera-pb/ (GitHub Pages do inaitecbr/acelera-pb).
 * Uma cópia publicada na raiz de um domínio (ex.: Vercel) usa VITE_BASE=/.
 */
export function baseDoSite(valor) {
  const b = String(valor || '/acelera-pb/').trim()
  if (b.startsWith('.')) return b // caminho relativo ("./"): usado como está
  return `/${b.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
}

/** Lê as variáveis (import.meta.env no navegador, loadEnv no vite.config.js). */
export function configGithub(env = {}) {
  let dono = String(env.VITE_GITHUB_OWNER || 'inaitecbr').trim()
  let nome = String(env.VITE_GITHUB_REPO || 'acelera-pb').trim()
  if (nome.includes('/')) [dono, nome] = nome.split('/')
  return {
    repo: `${dono}/${nome}`, // "dono/nome-do-repositorio"
    branch: String(env.VITE_GITHUB_BRANCH || 'main').trim(),
    // Pasta do projeto React dentro do repositório
    pasta: 'frontend-react',
    hospedagem: env.VITE_HOSPEDAGEM === 'vercel' ? 'vercel' : 'github-pages',
  }
}

// No navegador, o Vite troca import.meta.env pelas variáveis VITE_* do build.
// No vite.config.js (Node), import.meta.env não existe e valem os padrões; lá o configGithub é chamado com o loadEnv.
export const GITHUB = configGithub(import.meta.env)
