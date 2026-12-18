# Acelera Pedra Branca — site da gamificação

Site do programa de aceleração do INAITEC: ranking das startups, cronograma, trilha de workshops e mentores.

- **Site:** https://inaitecbr.github.io/acelera-pb/
- **Painel admin:** https://inaitecbr.github.io/acelera-pb/#admin
- **Repositório:** https://github.com/inaitecbr/acelera-pb

> **Vai atualizar o conteúdo (pontos, textos, mentores, workshops)?** Leia o **[MANUAL-ADMIN.md](MANUAL-ADMIN.md)**.
> Não é preciso saber programar nem mexer neste repositório.

Este README é para **desenvolvedores**.

---

## Visão geral

- **Sem servidor e sem banco de dados.** O conteúdo fica em arquivos JSON dentro deste repositório.
- O **painel admin** (`/#admin`) é parte do próprio site. Ele lê e grava esses JSON pela **API do GitHub**, com um
  token pessoal de quem está editando.
- Cada publicação é **um commit** na `main`. O GitHub Actions **testa**, monta e publica o site no **GitHub Pages**.
- Não há custos nem outros serviços. A única dependência externa em tempo de execução é a fonte (Satoshi, pelo CDN do Fontshare).

## Rodar localmente

Requisitos: **Node.js 22** (o mesmo do deploy) e npm.

```bash
cd frontend-react
npm ci                 # instala exatamente as versões do package-lock.json
npm run dev            # http://localhost:5173/acelera-pb/  (admin em /acelera-pb/#admin)
npm run build          # gera dist/
npm run preview        # serve dist/ em http://localhost:4173/acelera-pb/
```

O admin funciona no `npm run dev`: com um token, ele **publica no repositório de verdade** (a `main` do
`inaitecbr/acelera-pb`). Para testar a publicação sem afetar o site, use um fork e informe o repositório dele na tela
de login (ou `VITE_GITHUB_REPO=dono/repo npm run dev`).

O endereço local tem `/acelera-pb/` porque o build usa o mesmo caminho do site no GitHub Pages (`base`, ver
[Publicar uma cópia](#publicar-uma-cópia-em-outro-repositóriovercel)).

## Estrutura de pastas

```
.github/workflows/deploy.yml   testes + build + deploy no GitHub Pages
MANUAL-ADMIN.md                manual do painel, para a equipe de comunicação
frontend-react/
  index.html                   título, descrição e og:* são preenchidos no build (plugin no vite.config.js)
  vite.config.js               build + plugin de metadados + config dos testes de unidade
  playwright.config.js         config dos testes de navegação
  public/                      arquivos servidos como estão (logo, fundo, fotos/ enviadas pelo admin)
  src/
    data/                      CONTEÚDO PUBLICADO (editado pelo admin, não à mão; ver abaixo)
    padroes/                   valores padrão de cada texto, cor e regra (site.json, edicao.json)
    lib/
      pontuacao.js             cálculo da pontuação, ordenação e normalização dos dados
      mesclar.js               mescla dados publicados sobre os padrões
      dados.js                 useDados(), derivar(), rascunho/prévia, formatação e marcadores ({n}, {ano}...)
      github.js                leitura e publicação via API do GitHub (checagem de conflito)
      planilha.js              importação de planilha colada (TSV/CSV)
      links.js                 validação dos links (bloqueia a publicação)
      seo.js                   metadados do <head> (título, descrição, og:*, ícone)
      pagina404.js             dist/404.html: endereço sem "#" (ex.: /acelera-pb/admin) vai para /acelera-pb/#admin
    components/                Nav, Footer, Icone (Lucide), ranking/, TextoRecolhivel, TrilhoRolavel...
    pages/                     Home, Ranking, Mentorias
    pages/admin/               painel admin (carregado só ao abrir #admin) — uma aba por arquivo
    acelera-nav.css, liquid-glass.css   estilos (só variáveis CSS para cores)
  tests/
    unidade/                   Vitest: pontuação, mescla, publicação/conflito
    navegacao/                 Playwright: home, ranking e mentorias no navegador
    dados/                     dados FICTÍCIOS usados pelos testes (exemplo.json, vazio.json)
```

## De onde vêm os dados

- **`frontend-react/src/data/`**: `edicao.json`, `site.json`, `startups.json`, `mentores.json`, `workshops.json`.
  São importados no bundle (o site não faz requisições para ler dados). **Não edite à mão**: o admin guarda a versão
  (SHAs) desses arquivos, e uma edição manual faz os rascunhos abertos caírem no aviso de conflito.
- **`frontend-react/src/padroes/`**: o valor padrão de cada campo. Os dados publicados são aplicados **por cima**,
  campo a campo (`mesclar.js`): objeto com objeto mescla chave a chave; lista publicada substitui a do padrão; valor
  ausente, `null` ou de tipo diferente usa o padrão; `""` é mantido. Assim, um texto novo adicionado ao código aparece
  com o valor padrão até alguém editá-lo, sem quebrar o site. `completarDados()` (em `pontuacao.js`) faz isso e também
  normaliza startups, mentores e workshops malformados.
- **Pontuação** (`pontuacao.js`): regras em `edicao.criterios` (`quantidade` = valor × pontos; `sim_nao` = pontos se
  cumpriu), agrupadas em `edicao.categorias`; cada startup guarda `valores: { idDaAcao: número | true/false }` e `ajuste`.
  Total = soma + ajuste, com piso 0. Empate: ordem alfabética.
- **Prévia** (`?previa` na URL): o rascunho do admin (`localStorage['acelera-admin:rascunho']` = `{ base, dados }`)
  entra no lugar dos dados publicados, e a página acompanha as edições feitas em outra aba.
- **Fotos**: enviadas pelo admin como `data:` URL; na publicação viram arquivos em `public/fotos/<lista>/` e o JSON guarda
  o caminho relativo. Fotos antigas nunca são apagadas, para backups e versões anteriores continuarem funcionando.
- **Tema**: as cores de `site.tema.cores` viram variáveis CSS (`--orange`, `--green`…) no `App.jsx`; o CSS só usa variáveis.

## Como funciona a publicação (`src/lib/github.js`)

O admin usa a **Git Data API** para gravar tudo em **um único commit** (5 JSON + fotos novas):

1. `GET /git/ref/heads/main` → commit atual da `main`.
2. **Checagem de conflito:** `GET /contents/frontend-react/src/data?ref=<commit>` devolve o blob SHA de cada JSON.
   A "versão dos dados" é o texto `edicao:<sha>|site:<sha>|startups:<sha>|mentores:<sha>|workshops:<sha>`.
   O rascunho guarda a versão em que começou (`base`). Se a versão atual for diferente, nada é gravado
   (`ConflitoPublicacao('mudou')`). Rascunho sem `base` também é recusado (`'desconhecida'`).
   Como o SHA depende só do conteúdo, commits que mexem só em código não geram conflito.
3. `POST /git/blobs` para cada arquivo → `POST /git/trees` com `base_tree` do commit atual → `POST /git/commits` com o commit atual como pai.
4. `PATCH /git/refs/heads/main` com **`force: false`**. Se outra publicação entrou entre a checagem e este passo,
   o GitHub responde 422 (não é fast-forward) e isso vira `ConflitoPublicacao('mudou')`.
5. A nova versão (SHAs dos blobs gravados) vira a `base` do próximo rascunho.

O token é **fine-grained**, só deste repositório, com **Contents: Read and write** (o passo a passo para a equipe está
no manual). Ele fica no `localStorage` do navegador de quem entrou (`apb-admin-login`).
Commits feitos com token pessoal disparam o workflow normalmente (só o `GITHUB_TOKEN` não dispara).

## Testes

```bash
cd frontend-react
npm run test:unidade                       # Vitest, ~1 s
npm run build && npm run test:navegacao    # Playwright, ~15 s (usa o dist/)
npm test                                   # os dois, com build no meio
```

Na primeira vez, baixe o navegador dos testes: `npx playwright install chromium`.
Alternativa sem baixar: `PW_CANAL=msedge npm run test:navegacao` (ou `chrome`) usa o navegador já instalado.

- **Unidade** (`tests/unidade/`, Vitest): cálculo de pontos (quantidade, sim/não, negativos, ajuste, piso 0),
  detalhamento, assinatura de pontuação, ordenação, `completarDados` com dados malformados, `mesclar`, e a publicação
  com um GitHub simulado (`fetch` falso): recusa sem base, recusa com versão diferente, 422 vira conflito,
  `force: false`, um único commit, fotos e mensagens de erro (401, sem internet).
  O Vitest foi escolhido por usar o mesmo pipeline do Vite: importa os módulos do site como estão (JSON, imports sem
  extensão), sem configuração extra.
- **Navegação** (`tests/navegacao/`, Playwright): abre home, ranking e mentorias em três cenários (dados publicados,
  site vazio e dados de exemplo), em tela de computador e de celular, e falha se a página ficar em branco, mostrar
  "Esta parte do site não carregou" ou registrar erro no console. Os cenários vazio e de exemplo entram pela prévia
  (`?previa` + `localStorage`). Requisições externas (Fontshare, fotos externas) recebem resposta vazia, para o
  deploy não depender de serviços de terceiros.
- **Dados de exemplo** ficam em `tests/dados/` e são fictícios. Nunca use `src/data/` nos testes.

## Deploy (`.github/workflows/deploy.yml`)

Roda a cada push na `main` (inclusive cada publicação do admin) e pode ser disparado à mão em **Actions → Run workflow**.

1. **Testar e montar o site**: `npm ci` → testes de unidade → `npm run build` → instala o Chromium →
   testes de navegação contra o `dist/` → envia o `dist/` como artefato do Pages.
2. **Colocar no ar** (`needs` do job 1): `actions/deploy-pages`.

Se qualquer passo do job 1 falhar, o job 2 não roda e **o site continua na versão anterior**. O commit (dados
publicados) fica na `main`; a próxima publicação que passar nos testes coloca tudo no ar. O artefato publicado é
exatamente o `dist/` que passou nos testes. `concurrency: pages` com `cancel-in-progress` faz uma publicação nova
cancelar a anterior que ainda estava rodando (a nova já contém tudo).

Configuração (uma vez): **Settings → Pages → Source: GitHub Actions**.
Endereços sem `#` (ex.: `/acelera-pb/admin`, `/acelera-pb/ranking`) chegam ao `404.html` gerado no build, que leva
para a tela certa (`/acelera-pb/#admin`). Ver `src/lib/pagina404.js`.
Numa cópia hospedada na Vercel, a variável de repositório `HOSPEDAGEM=vercel` faz o workflow só testar, sem as etapas
do Pages (ver a seção seguinte).

## Contas e acesso

- Tudo fica na organização **`inaitecbr`** do GitHub: código, dados, histórico e hospedagem.
- A organização deve ter **pelo menos dois owners do INAITEC** (ver a seção 10 do [manual](MANUAL-ADMIN.md)).
- Tokens são pessoais: quem é removido da organização deixa de conseguir publicar, sem afetar os outros.
- **Quem pode publicar:** quem tem acesso de escrita ao repositório, usando o próprio token.
  Dar ou tirar acesso: **Settings → Collaborators** (ou os times da organização).
- Se o repositório mudar de nome ou dono, ajuste os padrões em [`frontend-react/src/config.js`](frontend-react/src/config.js)
  e o `VITE_BASE` (ver a seção abaixo). A tela de login também aceita outro repositório.
- **Domínio próprio (opcional):** **Settings → Pages → Custom domain**. Com domínio próprio o site fica na raiz do
  endereço, então o build precisa de `VITE_BASE=/` (no workflow, em `env:` do passo de build).

## Publicar uma cópia em outro repositório/Vercel

O mesmo código pode gerar uma cópia do site em outro repositório (por exemplo, uma cópia pessoal hospedada na Vercel)
sem mudar nada no site oficial. Tudo se ajusta por **variáveis de ambiente lidas no build**. Sem nenhuma variável, o
build é o do site oficial.

| Variável | Para que serve | Padrão (site oficial) |
|---|---|---|
| `VITE_BASE` | Caminho em que o site fica no endereço. No GitHub Pages é `/<nome-do-repositório>/`; na Vercel e com domínio próprio é `/`. | `/acelera-pb/` |
| `VITE_GITHUB_OWNER` | Dono do repositório onde o admin publica. | `inaitecbr` |
| `VITE_GITHUB_REPO` | Nome do repositório (aceita também `dono/nome`). | `acelera-pb` |
| `VITE_GITHUB_BRANCH` | Branch em que o admin publica. | `main` |
| `VITE_HOSPEDAGEM` | `github-pages` ou `vercel`. Muda o aviso depois de publicar e o endereço padrão do `og:url`. | `github-pages` (ou `vercel`, detectado sozinho) |
| `VITE_SITE_URL` | Endereço completo do site, usado no `og:url` e na imagem de compartilhamento quando o admin não preencheu "Endereço do site". | GitHub Pages: `https://<dono>.github.io/<base>`; Vercel: `https://` + `VERCEL_PROJECT_PRODUCTION_URL` |

- **Detecção da Vercel:** durante o build a Vercel define `VERCEL=1` e `VERCEL_PROJECT_PRODUCTION_URL`. Com isso o
  build assume `VITE_HOSPEDAGEM=vercel` e usa o endereço de produção do projeto no `og:url`, sem configuração extra.
- **Onde cada coisa é lida:** `src/config.js` (`configGithub`, `baseDoSite`) é usado pelo site, pelo `vite.config.js`
  e pelo `playwright.config.js`, então o admin, os metadados e os testes de navegação usam sempre o mesmo valor.
- **"Acompanhar o deploy" no admin:** no GitHub Pages abre a aba **Actions** do repositório. Na Vercel não existe essa
  aba: o link abre a página do commit publicado no GitHub, onde a Vercel mostra o andamento no ícone ao lado do título
  (amarelo, verde ou vermelho); **Details** leva aos registros do deploy na Vercel.

**Configurar a cópia na Vercel** (Project Settings):

1. **Root Directory:** `frontend-react`. **Framework Preset:** Vite. **Build Command:** `npm run build`.
   **Output Directory:** `dist`.
2. **Environment Variables:** `VITE_BASE=/`, `VITE_GITHUB_OWNER=<dono da cópia>`, `VITE_GITHUB_REPO=<nome da cópia>`
   (e `VITE_GITHUB_BRANCH`, se não for `main`).
3. No repositório da cópia, em **Settings → Secrets and variables → Actions → Variables**, crie `HOSPEDAGEM=vercel`.
   O workflow continua rodando os testes a cada push, mas pula as etapas do GitHub Pages.

Atenção: **na Vercel os testes não bloqueiam o deploy**. A Vercel monta e publica sozinha a cada push, mesmo se o
workflow de testes falhar no GitHub. No site oficial (GitHub Pages) um teste falho impede a publicação.

Para conferir localmente o build de uma cópia, defina as variáveis antes do comando. No **PowerShell**:

```powershell
$env:VITE_BASE='/'; $env:VITE_GITHUB_OWNER='dono'; $env:VITE_GITHUB_REPO='repo'; npm run build; npm run test:navegacao
```

No Git Bash do Windows, evite `VITE_BASE=/`: ele converte o `/` num caminho do Windows (`C:/Program Files/Git/`).

## Para mudar o código

- **Texto novo na interface:** acrescente a chave em `src/padroes/site.json` (a mescla garante o valor até alguém
  publicar) e, se for editável, o campo correspondente em `pages/admin/TabTextos.jsx`.
- **Ícones:** [Lucide](https://lucide.dev) (`lucide-react`, licença ISC), centralizados em `src/components/Icone.jsx`
  (nomes em português; o admin escolhe pelo nome).
- **Fonte:** Satoshi Variable (pesos 300–900, normal e itálico) pelo CDN do Fontshare, declarada no `index.html`.
  O arquivo da fonte não fica no repositório: a licença do Fontshare não permite distribuí-lo num repositório público.
- **Metadados** (`<title>`, descrição, `og:*`, ícone) do `index.html` são gerados no build a partir do `site.json`
  (plugin em `vite.config.js`).
- Não renomeie campos dos JSON de `src/data/`: o site publicado e os backups da equipe usam esses nomes.
- Rode `npm test` antes de enviar. O workflow roda os mesmos testes e bloqueia o deploy se algum falhar.
