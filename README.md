# Acelera Pedra Branca — site da gamificação

Site do programa de aceleração do INAITEC: ranking das startups, cronograma, trilha de workshops e mentores
(mais a página avulsa de mentores do Tecnova em `/#tecnova`).

- **Site:** https://inaitecbr.github.io/acelera-pb/
- **Admin:** https://inaitecbr.github.io/acelera-pb/#admin

**Tudo o que aparece no site é editável pelo admin**: textos, imagens, logo, links, edição, pontuação, níveis,
startups, mentores e workshops. Não é preciso mexer em código nem instalar nada.

**Não tem servidor nem banco de dados.** O conteúdo fica em arquivos JSON dentro deste repositório, e o
**painel admin** (`/#admin`, link "Admin" no rodapé) edita esses arquivos e publica direto no GitHub.
Depois de publicar, o site se atualiza sozinho em 1–2 minutos. Não tem custo e nada "dorme" por falta de uso.

---

## Usando o painel admin

1. Abra o site e entre em `/#admin`.
2. Entre com um **token do GitHub** (veja abaixo). Ele fica salvo só naquele navegador.
3. Faça as alterações nas abas. Elas ficam salvas como rascunho no navegador. Pode fechar e voltar depois.
4. Clique em **Pré-visualizar** para abrir o site com o rascunho (a prévia se atualiza enquanto você edita).
5. Clique em **Publicar no site**.

| Aba | Para quê |
|---|---|
| **Edição** | Número da edição, ano, situação (em andamento / concluída), data do Demo Day, cronograma da home e o botão **Começar nova edição** |
| **Regras de pontuação** | As ações que valem pontos (nome, tipo, pontos, categoria, coluna da planilha), as categorias (nome e cor), os níveis e os estágios das startups. Dá para criar, renomear, reordenar e excluir |
| **Textos e imagens** | Todos os textos das páginas, logo, foto de fundo, links e redes sociais do rodapé. Aceita `**negrito**` e marcadores como `{n}` (número da edição) e `{demoDay}`, que se atualizam sozinhos |
| **Startups e pontos** | Cadastrar startups, foto/logo, personagem do pódio e lançar os pontos de cada ação. Os botões "+1" somam rapidamente nas ações de quantidade |
| **Importar planilha** | Copiar as linhas da planilha (com os títulos) e colar. As colunas são reconhecidas pelo título, dá para ajustar qual coluna é qual ação, e há prévia antes de aplicar |
| **Mentores / Mentores Tecnova** | Cadastro, foto, link de agendamento e status da agenda (aberta / em breve / fechada) |
| **Workshops** | Trilha formativa. O número e o status (realizado/próximo) saem automaticamente da data |
| **Backup** | Baixar/restaurar um arquivo com todos os dados |

### Como a pontuação é calculada

Total = soma das ações + bônus/desconto manual (nunca fica negativo).

- **Ação de quantidade:** valor × pontos (ex.: 12 aulas × 10 = 120; 1 falta × −5 = −5).
- **Ação de sim ou não:** pontos se cumpriu (ex.: MVP funcional = 30).

As ações, os pontos, as categorias e os níveis ficam na aba **Regras de pontuação**. Qualquer mudança recalcula o ranking inteiro.

### Começar uma nova edição (checklist)

1. **Backup → Baixar backup** (o histórico do GitHub também guarda tudo, mas não custa).
2. **Edição → Preparar Nª edição**: zera o ranking e limpa as datas. Dá para manter as startups ou apagá-las.
3. Preencha a data do Demo Day e o cronograma.
4. Cadastre as startups (ou importe pela planilha com "Cadastrar as empresas que ainda não estão no site").
5. Atualize os mentores e os workshops.
6. **Publicar no site**.
7. No fim do programa: **Edição → Situação: Concluída**. O ranking passa a mostrar "Resultado final".

### Criando o token do GitHub

1. GitHub → foto do perfil → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   ([link direto](https://github.com/settings/personal-access-tokens/new)).
2. **Resource owner**: a organização dona do repositório.
3. **Repository access**: *Only select repositories* → este repositório.
4. **Permissions → Repository permissions → Contents: Read and write**.
5. Escolha a validade (ex.: 1 ano), gere e cole no admin. Quando expirar, é só gerar outro.

> A pessoa precisa ter acesso de escrita ao repositório. Sem token, o admin abre normalmente, mas só permite
> editar e baixar backup.

---

## Contas e hospedagem

Tudo roda na conta do GitHub do INAITEC (organização `inaitecbr`). Não há outros serviços nem custos.

- **Código e dados:** repositório `inaitecbr/acelera-pb`.
- **Hospedagem:** GitHub Pages. A cada publicação, o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
  gera e publica o site. Configuração (uma vez): **Settings → Pages → Source: GitHub Actions**.
- **Acompanhar um deploy:** aba **Actions** do repositório. Se algo falhar, o site continua na versão anterior.
- **Quem pode publicar:** qualquer pessoa com acesso de escrita ao repositório, usando o próprio token.
  Para dar ou tirar acesso: **Settings → Collaborators** (ou os times da organização).
- **Domínio próprio (opcional):** **Settings → Pages → Custom domain**. O site funciona em qualquer endereço.
- Se o repositório mudar de nome ou dono, digite o novo nome na tela de login do admin
  (ou ajuste `repo` em [`frontend-react/src/config.js`](frontend-react/src/config.js)).

---

## Para desenvolvedores

```bash
cd frontend-react
npm install
npm run dev      # http://localhost:5173  (admin em /#admin)
npm run build    # gera dist/
```

- React 18 + Vite, sem roteador (as páginas usam `#hash`).
- **Dados**: [`frontend-react/src/data/`](frontend-react/src/data/): `edicao.json`, `site.json` (textos e imagens), `startups.json`, `mentores.json`, `workshops.json`.
  As páginas leem tudo via `useDados()`. Com `?previa` na URL, o rascunho do admin entra no lugar dos dados publicados.
  Fotos ficam em `frontend-react/public/fotos/`, e os caminhos nos JSON são relativos (`fotos/...`).
- **Pontuação**: [`src/lib/pontuacao.js`](frontend-react/src/lib/pontuacao.js). As regras ficam em `edicao.json` (`criterios`, `categorias`, `estagios`, `niveis`)
  e cada startup guarda `valores: { idDaAcao: número | true/false }`.
- **Leitura dos dados**: [`src/lib/dados.js`](frontend-react/src/lib/dados.js) (`useDados()`, formatação, marcadores de texto).
- **Publicação**: [`src/lib/github.js`](frontend-react/src/lib/github.js) usa a API Git Data do GitHub e grava tudo em **um commit**
  (JSON + fotos novas). Fotos antigas nunca são apagadas, para que backups e versões anteriores continuem funcionando.
- **Importação da planilha**: [`src/lib/planilha.js`](frontend-react/src/lib/planilha.js) (reconhece as colunas pelo título; o mapeamento é ajustável).
- **Admin**: [`src/pages/admin/`](frontend-react/src/pages/admin/). Ele é carregado só quando alguém abre `#admin`.
