# Auditoria do site Acelera Pedra Branca — dezembro/2026

Escopo: todo o código em `frontend-react/`, os dados publicados em `src/data/` (versão `4d9add4`, a que está no ar), o `README.md`, o workflow de deploy e os arquivos soltos na raiz.
O build passa (`npm run build`, sem erros nem avisos).

**Resumo em uma linha:** a arquitetura está certa para o caso (site estático + admin que publica no GitHub, sem servidor), e a pontuação é de fato configurável. O que impede de chamar de "100% editável" e "produto final" são cerca de 40 textos fixos nos componentes, cores espalhadas em ~160 valores literais, um risco de perda de dados na publicação, um cadastro de teste no ar e uma camada grande de sobras de template.

---

## 1. Editabilidade e arquitetura

### 1.1 O que já está bem resolvido

- Textos das seções, imagens, logo e links do rodapé: `src/data/site.json`, editáveis na aba **Textos e imagens**.
- Regras de pontuação (ações, pesos, categorias e cores, níveis, estágios): `src/data/edicao.json`, aba **Regras de pontuação**. O cálculo em `src/lib/pontuacao.js` não tem nenhum peso fixo. **Mudar o peso de uma missão não exige tocar em código.**
- Marcadores (`{programa}`, `{n}`, `{demoDay}`…) evitam repetir o nome do programa e a edição nos textos.

### 1.2 Textos fixos nos componentes (não aparecem no admin)

| Arquivo:linha | Texto fixo |
|---|---|
| `src/pages/HomePage.jsx:6` | Status do cronograma: "Concluído", "Em andamento", "Pendente" (aparecem para leitor de tela) |
| `src/pages/HomePage.jsx:86` | Botão "Ver ranking" / "Ver ranking final" |
| `src/pages/HomePage.jsx:88` | Botão "Sobre o programa" |
| `src/pages/HomePage.jsx:93, 97, 101` | Números do topo: "Startups", "Dias para o Demoday" / "Demo Day", "A definir", "Pontos lançados" |
| `src/pages/HomePage.jsx:166` | Lista vazia: "As startups desta edição serão anunciadas em breve." (também com estilo inline) |
| `src/pages/HomePage.jsx:183` | Etiqueta do estágio "Est. {n}" |
| `src/pages/RankingPage.jsx:26` | Palavra "Ranking" do título (só o complemento é editável) |
| `src/pages/RankingPage.jsx:37, 46, 47, 64` | "Resultado final", "Atualizado em", "Classificação completa", "{n} startups", "Nenhuma startup cadastrada ainda." |
| `src/components/ranking/Podium.jsx:4-6` | "🥇 1º Lugar", "🥈 2º Lugar", "🥉 3º Lugar" |
| `src/components/ranking/RankingCard.jsx:66` | "Detalhamento da pontuação" |
| `src/components/WorkshopsSection.jsx:7-10` | Status do workshop: "Realizado", "Hoje", "Próximo", "Em breve" |
| `src/components/WorkshopsSection.jsx:39` | Cabeçalho da tabela: "#", "Data", "Tema", "Mentor", "Status" |
| `src/components/WorkshopsSection.jsx:72` | Prefixo "Mentor · " |
| `src/components/MentorCard.jsx:5-7, 42, 52-53` | "Agenda aberta", "Em breve", "Fechada", "Agendar horário →", "Agenda encerrada" |
| `src/pages/MentoriasPage.jsx:25, 29` | "Os mentores desta edição serão anunciados em breve.", "Mentor · {edição}" |
| `src/pages/MentoriasTecnovaPage.jsx:17, 29` | Título da aba "{nome} - Mentorias" e etiqueta "{nome} · Mentorias" |
| `src/components/Nav.jsx:57-74` | Todo o menu: Início, Programa, Cronograma, Trilha, Ranking, Mentorias. Não dá para renomear nem esconder itens |
| `src/components/Footer.jsx:44-59` | Colunas "PROGRAMA" e "SOBRE" inteiras (títulos e links) |
| `src/components/Footer.jsx:21, 32` | `aria-label` "LinkedIn INAITEC" / "Instagram INAITEC" |
| `src/lib/dados.js:63` | "a definir" (usado em todas as datas vazias) |
| `src/lib/dados.js:75` | Formato "Nª Edição" |
| `src/App.jsx:50` | Aviso da pré-visualização |
| `frontend-react/index.html:7-8` | `<title>` e `meta description` com "Acelera Pedra Branca" e "INAITEC". **É o que o Google e o WhatsApp leem**, porque o título editável só é aplicado depois que o JavaScript roda. Não há `og:image` nem `og:title` |
| `frontend-react/index.html:5` | Favicon fixo em `logo.png`: trocar o logo no admin não troca o ícone da aba |
| `frontend-react/public/tecnova.html:6-24` | "Tecnova III", título, descrição e imagem de compartilhamento fixos. Ignora o nome do Tecnova editado no admin |

### 1.3 Marca e identidade visual

- **Nome do programa:** está em 4 lugares independentes: `edicao.programa`, `site.hero.titulo1` + `titulo2` ("Acelera" / "Pedra Branca"), `index.html` e `tecnova.html`. Renomear exige editar os quatro, e dois deles só pelo código.
- **Cores:** existe um `:root` com variáveis em `src/acelera-nav.css:2-27` (bom começo), mas:
  - nenhuma cor é editável pelo admin;
  - há **68 cores hex literais nos CSS**, **19 nos JSX** e **73 `rgba(250,132,0…)` / `rgba(96,196,216…)`** que repetem o laranja e o azul-petróleo sem usar a variável. Trocar o laranja da marca hoje é um "localizar e substituir" em três arquivos, com risco de esquecer metade.
  - cores fixas em lógica: `src/lib/dados.js:40` (cores dos níveis por posição), `src/lib/utils.js:1` (paleta do ranking), `src/components/ranking/Podium.jsx:70-71` (ouro/prata/bronze), `src/components/ranking/RankingCard.jsx:32, 47`, `src/pages/admin/TabMentores.jsx:6-10`.
  - estágios só têm 4 cores (`.st1`…`.st4`); do 5º em diante, repetem.
- **Imagem de fundo padrão do topo:** está embutida como base64 dentro do CSS (`src/acelera-nav.css:148`, rotulada como PNG mas é JPEG). Ela pesa a maior parte dos **235 kB do CSS** e atrasa a primeira pintura de todas as páginas. Não dá para trocá-la pelo admin, só sobrepor.
- **Campos específicos do INAITEC no "esquema" da edição:** `anoFundacaoInaitec` e `tecnovaNome` (`edicao.json`). O 4º número do topo é sempre "anos de INAITEC". Funciona, mas amarra o produto a uma organização e a um segundo programa.
- **Pesos das missões:** 100% configuráveis. Um único ponto de atenção: os padrões estão **duplicados** em `src/lib/pontuacao.js:20-37` e `src/lib/dados.js:34-37` além do `edicao.json`. Se um dia alguém apagar uma lista do JSON à mão, o site volta silenciosamente para os pesos antigos do código.

### 1.4 Resiliência do layout a textos maiores ou menores

| Onde | O que acontece | Correção |
|---|---|---|
| Pódio (`Podium.jsx:128-138`) | Nome longo ("Soluções Integradas em Agronegócio Ltda.") quebra em 3–4 linhas e empurra o personagem para baixo; os três degraus ficam desalinhados | `line-clamp: 2` + `title` com o nome completo |
| Linha do ranking (`liquid-glass.css:932-946`) | Nome e área são cortados com "…" e não há como ler o nome inteiro (sem `title`, sem expandir) | Adicionar `title={startup.name}` e mostrar o nome completo no detalhamento |
| Título do topo (`acelera-nav.css:186`) | Fonte de até 100 px. Um título de 4–5 palavras ocupa a tela inteira no notebook | Limite de caracteres sugerido no admin (ex.: 24) + `clamp` mais baixo |
| Cronograma (`acelera-nav.css:776-787`) | Com 7 ou mais etapas, a linha do tempo rola na horizontal, mas **a barra de rolagem está escondida**: no celular, quem não arrasta não vê as últimas etapas, incluindo o Demo Day | Mostrar sombra/seta de "tem mais" ou quebrar em coluna no mobile |
| Cards de mentores (`acelera-nav.css:1435`) | Bio sem limite: um card com 6 linhas e outro com 1 ficam com alturas muito diferentes | `line-clamp: 4` + "ver mais" |
| Cartões do "Sobre" | Sem limite de texto; um cartão longo estica a linha inteira | Limite no admin + `line-clamp` |
| Números | Pontuações sem separador de milhar (`1500`, não `1.500`) | `n.toLocaleString('pt-BR')` |
| Contagem | "1 startups" no ranking (`RankingPage.jsx:47`) | Tratar o singular |
| Campos vazios | `workshops.sub` vira "0 workshops de metodologia aplicada"; "Demo Day · a definir" aparece como título de cartão, no rodapé e no topo ao mesmo tempo | Esconder blocos que dependem de dado vazio |

---

## 2. Placeholders e pontas soltas

### 2.1 Conteúdo provisório **publicado no ar**

- `src/data/mentores.json`: mentor **"mentor teste"**, especialidade **"especialidade teste"**, bio "mentor experiente", agenda **aberta**. Está aparecendo agora na página Mentorias.
- O link de agenda desse mentor é `google.com`, sem `https://`. O navegador trata como endereço relativo e o botão "Agendar horário" leva para `…/acelera-pb/google.com`, que dá 404. **O admin não valida links** (mentores, rodapé, redes sociais).
- `edicao.json`: Demo Day vazio e todas as datas do cronograma vazias. O site mostra "a definir" em 4 lugares.
- `site.json` → `rodape.links`: "Site INAITEC", "Parque Pedra Branca" e "Hub de Inovação" apontam **os três para `https://inaitec.com.br`**. Parecem três destinos e são um só.
- O cartão "Sistema de Pontuação" promete pesos "publicados no edital", mas não há link para nenhum edital.

### 2.2 Botões e links

- **Menu "Trilha" e rodapé "Workshops" sem destino:** com zero workshops, `WorkshopsSection.jsx:26` remove a seção inteira, mas o menu (`Nav.jsx:66`) e o rodapé (`Footer.jsx:58`) continuam rolando para `#workshops`, que não existe. O clique não faz nada.
- **Rodapé "Trilha Formativa"** (`Footer.jsx:47`) leva ao topo da home, não à trilha. Na mesma coluna, "Workshops" leva à trilha. São dois links para a mesma coisa, com comportamentos diferentes.
- **Chips das startups** (`HomePage.jsx:171-180`): o clique leva ao topo do ranking, não à startup clicada. `role="listitem button"` é inválido (dois papéis).
- **Linhas dos workshops** (`WorkshopsSection.jsx:46-51`): `div` clicável sem `role`, sem `tabIndex` e sem teclado. O `aria-label` "Ver perfil do mentor" substitui o conteúdo da linha para leitor de tela. Usa uma função global `window.toggleWs` e manipula classes no DOM (código herdado da versão HTML, ver o comentário "HTML original preservado" em `HomePage.jsx:191`).
- **Link "Admin" visível no rodapé público** (`Footer.jsx:80`): não é falha de segurança (sem token nada é publicado), mas passa a impressão de site em construção.
- Imagens: todas têm `alt`. As decorativas usam `alt=""` corretamente. Nenhum caminho de imagem quebrado nos dados atuais.

### 2.3 Promessas do README que não se cumprem

| README diz | Realidade |
|---|---|
| "**Tudo o que aparece no site é editável pelo admin**" | Falso para os ~40 textos da seção 1.2, o menu, duas colunas do rodapé, o título/descrição para Google e WhatsApp, o favicon e as cores |
| "Logo" editável | Sim no menu e no rodapé; não no favicon nem na imagem de compartilhamento |
| Regras: "criar, renomear, reordenar e excluir" | Níveis não reordenam (são ordenados pelos pontos, ok); estágios só removem o último |
| Admin "Importar planilha" | Implementado e funcionando |

### 2.4 Sobras e arquivos soltos

- **136 de 354 classes CSS (38 %) não são usadas por nenhum componente.** Exemplos: `expmap-*`, `gate-*`, `hrow`, `hpts-remocao`, `pod-*`, `lv-card`, `areas-grid`, `footer-partners`, `back-to-top`, `nav-cta`. São restos de telas que não existem mais.
- Seletores duplicados entre `acelera-nav.css` e `liquid-glass.css` (`.pill-card`, `.crono-h-track`…): o resultado depende da ordem de importação.
- `src/pages/RankingPage.jsx:9`: `const loading = false` fixo, com ramos de "carregando" que nunca executam.
- Raiz do repositório (fora do Git): `package.json` apontava para outro repositório, de uma conta pessoal; `tests/example.spec.js` e `playwright.config.js` eram o exemplo padrão do Playwright (testavam o site do Playwright, não este); `backup-supabase/` guarda dados da versão antiga. Nada disso estava no repositório, mas qualquer `git add .` levaria tudo junto. **Resolvido:** os arquivos de exemplo foram apagados; `backup-supabase/` fica a cargo da equipe.

---

## 3. Texto com cara de robô

Critério: frases que poderiam estar em qualquer site de qualquer programa, promessas que o sistema não cumpre, e construções típicas de texto gerado ("não é X: é Y", "jornada", "ecossistema", "transformando", "propósito").

| Onde (`site.json`) | Hoje | Sugestão |
|---|---|---|
| `hero.subAndamento` | "Acompanhe **em tempo real** a evolução das startups que estão **transformando** Pedra Branca no **hub de inovação do Sul do Brasil**." | "Pontuação das startups da {n} edição, atualizada a cada encontro. Veja quem está na frente e o que cada uma já entregou." |
| `sobre.tag` | "Sobre a Gamificação" | "Como funciona" |
| `sobre.titulo1/2` | "Competição com / **propósito e método**" | "Cada entrega / **vale ponto**" |
| `sobre.texto` | "…transforma a **jornada de aceleração** em uma corrida de pontos… A gamificação **não é um detalhe: é o motor** que mantém o engajamento, premia a consistência e torna o aprendizado mais divertido." | "Aula assistida, hora de mentoria, MVP no ar, cliente pagante: cada ação tem um peso, e a soma define a posição da startup. Quem aparece e entrega com regularidade sobe; falta em mentoria desconta. A equipe do INAITEC atualiza o placar ao longo do programa." |
| Cartão 1 | "Ranking **em Tempo Real** — …**Transparência total** entre os participantes durante toda a aceleração." | "**Placar aberto** — Todas as startups veem a mesma tabela, com os pontos de cada uma separados por categoria." |
| Cartão 2 | "Sistema de Pontuação — …Cada ação tem peso definido e **publicado no edital**." | "**O que vale ponto** — A tabela completa fica no ranking: quanto vale cada aula, mentoria e entrega." (e mostrar a tabela de fato, ver ação 4) |
| Cartão 3 | "{niveis}. Cada nível **desbloqueado traz benefícios e visibilidade no ecossistema**." | "{niveis}. O nível muda sozinho quando a startup atinge a pontuação mínima." (só cite benefício se ele existir e estiver escrito em algum lugar) |
| Cartão 4 | "…ganham destaque na apresentação para **investidores anjo, VCs e parceiros estratégicos**." | "As mais bem colocadas abrem as apresentações do Demo Day, para os investidores e empresas convidados pelo INAITEC." (confirmar com a coordenação o que de fato acontece) |
| `ranking.tituloAndamento` | "Ranking **ao vivo**" | "Ranking **parcial**" — o placar muda quando alguém publica, não ao vivo |
| `ctaMentorias.titulo1/2` | "**Aprenda com quem / já construiu**" | "Marque uma hora / **com um mentor**" |
| `ctaMentorias.subAndamento` | "Sessões **one-on-one** com os especialistas da trilha…" | "Uma hora com um mentor da trilha para destravar um problema específico da startup. Quando a agenda abre, é só escolher o horário." |
| `mentorias.titulo1/2Andamento` | "Conecte-se com quem / **já percorreu esse caminho**" | "Escolha um mentor / **e marque o horário**" |
| `mentorias.subAndamento` | "Sessões individuais de 1 hora, **one-on-one**…" | "Sessões individuais de 1 hora. Os mentores com agenda aberta aparecem primeiro." ("individual" e "one-on-one" dizem a mesma coisa) |
| `tecnova.titulo1/2` | "Suporte técnico especializado / **ao longo da jornada de inovação**" | "Especialistas para destravar / **a parte técnica do projeto**" (é o que o `tecnova.html` já diz — hoje as duas versões discordam) |
| `workshops.sub` | "{workshops} workshops de **metodologia aplicada**." | "{workshops} encontros práticos. Clique em um workshop para ver quem conduz." |
| `rodape.descricao` | "…do **ecossistema** Pedra Branca. Hub de Inovação e Tecnologia — INAITEC" | "Programa de aceleração de startups do INAITEC, no Parque Pedra Branca, em Palhoça (SC)." |
| `rodape.credito` | "Criado por **Equipe {programa}**" | Remover, ou "Feito pela equipe do INAITEC" |
| `hero.rotuloAnos` | "Anos INAITEC" | "anos de INAITEC" |
| `HomePage.jsx:101` | "Pontos **lançados**" (jargão do admin) | "Pontos somados" |
| `HomePage.jsx:97` | "Dias para o **Demoday**" | "Dias até o Demo Day" (a grafia "Demo Day" é usada em todo o resto) |
| `RankingPage.jsx:64` | "Nenhuma startup **cadastrada** ainda." (linguagem de sistema) | "O ranking abre quando as startups da {n} edição forem confirmadas." |
| `HomePage.jsx:166`, `MentoriasPage.jsx:25` | "…serão anunciadas **em breve**." | Dizer quando: "As startups são anunciadas depois da pré-seleção." (editável no admin) |

**README:** o tom está bom, direto e prático. Só corrigir o exagero "Tudo o que aparece no site é editável pelo admin" até a ação 1 ser feita.

**Admin:** textos claros e úteis; não precisa de detox.

---

## 4. Blindagem visual e de UX

### 4.1 Estados que faltam

- **Site sem dados (situação atual) parece quebrado.** O topo mostra três números laranja de 48 px: "0 Startups", "A definir", "0 Pontos lançados". O ranking abre sem pódio e com uma frase de sistema. A trilha some. Falta um **modo pré-lançamento**: esconder números zerados, trocar o ranking por um bloco "o ranking abre em {data}" e manter a trilha visível com "datas em breve".
- **Sem proteção contra dado malformado:** não há `ErrorBoundary`. Uma startup sem `name` (backup antigo ou edição manual do JSON) quebra `pontuacao.js:72` (`a.name.localeCompare`), e o site inteiro fica em branco. O mesmo acontece se faltar uma seção do `site.json`: `dados.js:102` usa o JSON publicado inteiro ou o padrão inteiro, sem mesclar, e qualquer chave nova adicionada ao código no futuro derruba o site até alguém publicar de novo pelo admin.
- **Carregamento:** os dados vão dentro do build, então o site não precisa de estado de carregamento. O que pesa é o CSS de 235 kB (imagem em base64) e **três famílias de fonte de dois CDNs** (`index.html:10-15`: Satoshi, General Sans e Plus Jakarta Sans).

### 4.2 Consistência visual

- **Emojis como ícones** (🏆 ⭐ 🎖️ 🎯 nos cartões, 🥇🥈🥉 no pódio e no ranking, 📅 ✏️ 🚀 no admin): é o sinal mais forte de "template". Eles mudam de desenho entre Windows, Mac e Android. Trocar por um conjunto de SVG da mesma família.
- **Estilos inline no lugar do CSS:** `Podium.jsx` tem ~150 linhas de `style={{…}}` com cores fixas; `HomePage.jsx:166`, `WorkshopsSection.jsx:60` e `Footer.jsx:80` também. Esses trechos não seguem o tema.
- **Foco de teclado:** a regra global de `:focus-visible` (`acelera-nav.css:51-57`) cobre botões e links. A exceção são as linhas da trilha de workshops, que nem recebem foco (ver 2.2).
- **"Est. 1"** nos chips é abreviação críptica; mostrar o nome do estágio ("Ideação").
- **"Atualizado em"** no ranking usa a data da última publicação, qualquer que seja. Corrigir um texto do rodapé faz o ranking dizer que foi atualizado hoje. Separar a data da pontuação da data da publicação.

### 4.3 Feedback ausente

- **Admin usa `window.confirm` do navegador** para publicar, excluir e começar edição. Funciona, mas é a caixa cinza do sistema operacional no meio de um painel caprichado.
- **Depois de "Publicar"** aparece "O site atualiza em 1–2 minutos" e nada mais. Falta um link para o deploy (aba Actions) ou uma verificação automática de quando a nova versão entrou no ar.
- **Detalhamento do ranking** mostra só o subtotal por categoria. A startup não vê *por que* tem 85 pontos (quantas aulas, quais entregas), justamente a informação que motiva.

### 4.4 Risco de perda de dados na publicação (o mais grave)

`src/lib/github.js:89-120` grava os cinco JSON inteiros a partir do rascunho local, sem conferir se o repositório mudou desde que o rascunho começou. E `AdminPage.jsx:187` mantém o rascunho antigo do navegador mesmo quando o GitHub tem uma versão mais nova.

Cenário real: Ana abre o admin na segunda, lança pontos e não publica. Bruno publica 3 startups novas na terça. Ana volta na quarta e publica. **As 3 startups de Bruno somem**, sem aviso. Com várias pessoas lançando pontos (é o caso de um ranking de aceleração), isso vai acontecer.

---

## 5. Plano de ação: as 5 mais urgentes

### 1. Limpar o que está no ar hoje (15 min, pelo admin)

Excluir o "mentor teste"; preencher Demo Day e as datas do cronograma, ou esconder o que não tiver data; corrigir os três links do rodapé que apontam para o mesmo endereço; aplicar a reescrita da seção 3. No código, validar URLs no admin (exigir `https://` ou `mailto:`).

### 2. Impedir que uma publicação apague a outra

Antes de gravar, comparar a versão do GitHub com a versão em que o rascunho se baseou:

```js
// src/lib/github.js — dentro de publicar(cfg, novos, base)
const remoto = await lerDados(cfg)
if (base && remoto.edicao.atualizadoEm !== base.edicao.atualizadoEm) {
  throw new Error(
    'Alguém publicou depois que você abriu o painel. ' +
    'Baixe um backup do seu rascunho, clique em Descartar para carregar a versão nova e refaça as alterações.'
  )
}
```

```js
// src/pages/admin/AdminPage.jsx — onPublicar
const { dados: gravados } = await publicar(cfg, dados, publicado)
```

E, ao abrir o painel, avisar quando existir rascunho mais antigo que a versão publicada.

### 3. Tirar os textos fixos dos componentes (exemplo prático)

**a) Uma seção `interface` no `src/data/site.json`:**

```json
"interface": {
  "menu": {
    "inicio": "Início", "programa": "Como funciona", "cronograma": "Cronograma",
    "trilha": "Trilha", "ranking": "Ranking", "mentorias": "Mentorias"
  },
  "numeros": {
    "startups": "Startups", "diasDemoDay": "Dias até o Demo Day",
    "demoDay": "Demo Day", "pontos": "Pontos somados"
  },
  "botoes": {
    "verRanking": "Ver ranking", "verRankingFinal": "Ver ranking final",
    "sobre": "Como funciona", "agendar": "Agendar horário →"
  },
  "vazio": {
    "startups": "As startups da {n} edição são anunciadas depois da pré-seleção.",
    "ranking": "O ranking abre quando as startups da {n} edição forem confirmadas.",
    "mentores": "Os mentores da {n} edição entram aqui antes do Bootcamp."
  },
  "podio": ["1º lugar", "2º lugar", "3º lugar"],
  "dataVazia": "a definir"
}
```

**b) Mesclar com os padrões, para que nenhuma chave nova derrube o site** (`src/lib/dados.js`):

```js
import sitePadrao from '../data/site.padrao.json' // cópia de referência, versionada com o código

/** Objeto publicado por cima do padrão; listas publicadas substituem as do padrão. */
function mesclar(padrao, publicado) {
  if (publicado === undefined) return padrao
  if (Array.isArray(padrao) || typeof padrao !== 'object' || padrao === null) return publicado
  const saida = { ...padrao }
  for (const chave of Object.keys(publicado)) saida[chave] = mesclar(padrao[chave], publicado[chave])
  return saida
}

export function derivar(bruto) {
  const raw = completarDados(bruto)
  const site = mesclar(sitePadrao, raw.site)
  // ...resto igual
}
```

**c) Usar nos componentes** (`src/pages/HomePage.jsx`):

```jsx
const { site, t } = useDados()
const ui = site.interface

<dt className="hnum-l">{t(ui.numeros.startups)}</dt>
<button className="btn-p" onClick={() => navigate('ranking')}>
  {t(concluida ? ui.botoes.verRankingFinal : ui.botoes.verRanking)}
</button>
{startups.length === 0 && <p className="vazio">{t(ui.vazio.startups)}</p>}
```

**d)** Adicionar um grupo "Interface (menu, botões, mensagens)" na aba Textos, reaproveitando o `Campo` e o `DESCRICOES` que já existem.

### 4. Tema e marca em um lugar só

**a) Cores no `site.json`, editáveis no admin com `<input type="color">` (já usado em Regras):**

```json
"tema": { "orange": "#FA8400", "green": "#00C08B", "bg": "#0D2E38", "bg-deep": "#091E28", "gold": "#F5C842" }
```

**b) Aplicar como variáveis CSS** (`src/App.jsx`):

```js
useEffect(() => {
  const raiz = document.documentElement.style
  for (const [nome, cor] of Object.entries(dados.site.tema || {})) raiz.setProperty(`--${nome}`, cor)
}, [dados.site.tema])
```

**c)** Trocar os literais por variáveis: `rgba(250,132,0,.07)` vira `color-mix(in srgb, var(--orange) 7%, transparent)` (o pódio já usa `color-mix`, então a compatibilidade está aceita). Fazer o mesmo nos JSX (`Podium.jsx`, `RankingCard.jsx`, `dados.js:40`).

**d)** Gerar `<title>`, `meta description`, `og:*` e favicon do `index.html` a partir do `site.json` no build (plugin `transformIndexHtml` do Vite, ~15 linhas). Fazer o mesmo com o `tecnova.html`. Tirar a imagem base64 do CSS e servir como arquivo em `public/`.

### 5. Estados vazios, honestidade do ranking e limpeza do template

- Modo pré-lançamento (seção 4.1) e menu que esconde "Trilha" quando não há workshops.
- Mostrar na página do ranking a **tabela de pontuação**, gerada de `edicao.criterios` (nome, pontos, categoria), e o detalhamento por ação de cada startup. Isso cumpre a promessa do cartão "O que vale ponto" sem texto extra.
- `ErrorBoundary` em volta do site, com mensagem amigável.
- Apagar as 136 classes CSS mortas, resolver os seletores duplicados, trocar emojis por SVG, mover os estilos inline do pódio para o CSS, reescrever a trilha de workshops em React (botão acessível, sem `window.toggleWs`), `title` nos nomes cortados, `toLocaleString('pt-BR')` nos pontos e singular/plural.
- Uma família de fonte, hospedada junto com o site.
- Na raiz: apagar `package.json`, `package-lock.json`, `playwright.config.js` e `tests/` (exemplo padrão), e tirar `backup-supabase/` da pasta do projeto.

---

## Melhorias futuras

- **Conflito de publicação: mostrar o que mudou.** Quando o painel bloqueia uma publicação porque alguém publicou antes, hoje ele pede para baixar o backup e refazer as alterações. Seria mais prático listar, na própria tela do aviso, o que a pessoa mudou no rascunho em relação à versão em que ele começou (ex.: "Startup X: Aulas 10 → 12", "Rodapé → Crédito"). Isso exige guardar uma cópia da base junto com o rascunho (hoje só o SHA é guardado) e uma função que compare os dois objetos campo a campo.
