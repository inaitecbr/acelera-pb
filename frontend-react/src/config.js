// Configuração do painel admin (#admin).
//
// O admin não tem servidor: ao clicar em "Publicar", ele grava os arquivos de dados
// direto no repositório do GitHub, e o deploy automático (GitHub Actions → GitHub Pages)
// testa e coloca o site no ar em uns 3 minutos (veja .github/workflows/deploy.yml).
//
// Se o repositório mudar de lugar, troque `repo` aqui (ou digite na tela de login do admin).
export const GITHUB = {
  repo: import.meta.env?.VITE_GITHUB_REPO || 'inaitecbr/acelera-pb', // "dono/nome-do-repositorio"
  branch: 'main',
  // Pasta do projeto React dentro do repositório
  pasta: 'frontend-react',
}
