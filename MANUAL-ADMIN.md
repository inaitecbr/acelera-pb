# Manual do painel admin — Acelera Pedra Branca

Este manual é para quem vai **atualizar o site no dia a dia**: lançar pontos, trocar textos, cadastrar mentores e workshops.
Não é preciso saber programar.

- **Site:** https://inaitecbr.github.io/acelera-pb/
- **Painel admin:** https://inaitecbr.github.io/acelera-pb/#admin (não há link para ele no site; guarde nos favoritos)

## Sumário

1. [Como o site funciona, em 1 minuto](#1-como-o-site-funciona-em-1-minuto)
2. [Primeiro acesso: criar o token do GitHub](#2-primeiro-acesso-criar-o-token-do-github)
3. [Quando o token vencer](#3-quando-o-token-vencer)
4. [O dia a dia no painel](#4-o-dia-a-dia-no-painel)
5. [Publicar e conferir se entrou no ar](#5-publicar-e-conferir-se-entrou-no-ar)
6. [O aviso de conflito](#6-o-aviso-de-conflito)
7. [Backup: baixar e restaurar](#7-backup-baixar-e-restaurar)
8. [Começar uma nova edição do programa (checklist)](#8-começar-uma-nova-edição-do-programa-checklist)
9. [Deu problema: sintomas comuns e o que fazer](#9-deu-problema-sintomas-comuns-e-o-que-fazer)
10. [Acesso ao GitHub (para quem coordena a equipe)](#10-acesso-ao-github-para-quem-coordena-a-equipe)

---

## 1. Como o site funciona, em 1 minuto

- O site **não tem servidor nem banco de dados**. Todo o conteúdo (textos, startups, pontos, mentores, workshops) fica
  guardado em arquivos dentro do **GitHub**, um serviço onde o INAITEC guarda o site. A conta é da organização
  **inaitecbr**, e o espaço do site lá se chama **acelera-pb** (no GitHub, esse espaço é chamado de "repositório").
- O **painel admin** é uma página do próprio site que edita esses arquivos.
- O que você muda no painel fica primeiro como **rascunho**, salvo **só no navegador e no computador** que você está usando.
  Ninguém mais vê o rascunho.
- Quando você clica em **Publicar no site**, o painel grava as mudanças no GitHub. O GitHub então **testa o site** e,
  se estiver tudo certo, **coloca no ar**. Isso leva uns 3 minutos.
- Se um teste encontrar um problema, **o site não muda**: continua no ar a versão anterior, que funcionava.
  Veja o que fazer na seção [9](#9-deu-problema-sintomas-comuns-e-o-que-fazer).

---

## 2. Primeiro acesso: criar o token do GitHub

Para publicar, o painel precisa de uma autorização sua no GitHub. Essa autorização é um **token**: um código
comprido, como uma senha, que você cria no GitHub e cola no painel.

**O token é pessoal.** Cada pessoa da equipe cria o seu, com a própria conta do GitHub. Não existe um token "da equipe",
e ninguém deve usar o token de outra pessoa. Isso tem duas vantagens:

- o histórico do GitHub mostra **quem publicou cada alteração**;
- quando alguém sai da equipe e é removido da organização `inaitecbr`, **o token dessa pessoa deixa de conseguir
  publicar na mesma hora**, e os tokens dos outros continuam funcionando normalmente. Não é preciso trocar nada no painel.

**Antes de começar:** você precisa de uma conta no GitHub e de permissão para editar o repositório
`inaitecbr/acelera-pb`. Quem administra a organização `inaitecbr` no GitHub dá essa permissão
(veja a seção [10](#10-acesso-ao-github-para-quem-coordena-a-equipe)).

### Passo a passo

1. Entre no GitHub com a sua conta e abra **https://github.com/settings/personal-access-tokens/new**.
   (Caminho pelos menus: foto do perfil → **Settings** → **Developer settings** → **Personal access tokens** →
   **Fine-grained tokens** → **Generate new token**.)
2. Preencha a tela assim:

| Campo | O que escolher | Por quê |
|---|---|---|
| Tipo de token | **Fine-grained token** (é o tipo da página do passo 1) | É o tipo que permite limitar o acesso a um só repositório e a uma só permissão. O outro tipo ("classic") dá acesso a tudo o que a sua conta alcança. |
| **Token name** | Algo como `Admin Acelera – notebook da Ana` | Para você reconhecer depois qual token é qual e em qual computador ele está. |
| **Resource owner** | **inaitecbr** | O site pertence à organização, não à sua conta pessoal. Se `inaitecbr` não aparecer na lista, peça para ser incluída(o) na organização. |
| **Expiration** (validade) | **90 days** (90 dias) | Se o token vazar (por exemplo, num computador emprestado), ele para de funcionar sozinho. 90 dias equilibra segurança e trabalho: são 4 renovações por ano. Marque na agenda um lembrete uma semana antes de vencer. |
| **Repository access** | **Only select repositories** → escolha **inaitecbr/acelera-pb** | O token só consegue mexer no site, e em nenhum outro repositório da organização. |
| **Permissions** → **Repository permissions** → **Contents** | **Read and write** | "Contents" são os arquivos do repositório. Publicar é gravar arquivos, então é a única permissão necessária. O GitHub acrescenta sozinho **Metadata: Read-only**, que é obrigatória e só permite ver o nome e as informações básicas do repositório. **Não marque mais nada.** |

3. Clique em **Generate token** e **copie o código** que aparece (começa com `github_pat_`).
   O GitHub mostra esse código **uma vez só**. Se fechar a página antes de copiar, crie outro.
4. Abra o painel admin. Em **Repositório**, deixe `inaitecbr/acelera-pb`. Em **Token do GitHub**, cole o código e clique em **Entrar**.

> **Se o token ficar "pendente" (Pending):** a organização pode exigir que um administrador aprove tokens novos.
> Peça a quem administra a organização `inaitecbr` para aprovar em **Settings → Personal access tokens → Pending requests**
> (na página da organização). Até lá, o painel recusa a entrada com a mensagem de "repositório não encontrado" ou de
> "não tem permissão de escrita".

### Cuidados com o token

- O token fica salvo **só no navegador** em que você entrou. Em outro computador, é preciso entrar de novo.
- **Não envie o token por e-mail ou mensagem**, não empreste para colegas e não cole em outros sites. Quem tem o token
  consegue alterar o site em seu nome. Se uma colega precisa publicar, ela cria o próprio token.
- Em computador compartilhado, clique em **Sair** ao terminar.
- Se achar que o token vazou, apague-o no GitHub (mesma página do passo 1, lista **Fine-grained tokens** → o token →
  **Delete**) e crie outro.
- Dá para abrir o painel **sem token** (botão "Entrar sem token"). Assim você consegue editar e baixar backup, mas não publicar.

---

## 3. Quando o token vencer

**Como você percebe:**

- Uns dias antes, o GitHub costuma mandar um e-mail avisando que o token vai vencer.
- Depois que vence, ao abrir o painel aparece o quadro **"Não foi possível carregar os dados do GitHub"**, com a frase
  **"Token inválido ou expirado. Gere um novo token e entre de novo."**
- Na tela de entrada, a mesma frase aparece embaixo do campo do token.

**Calma: o seu rascunho não se perde.** As alterações não publicadas continuam guardadas no navegador.

**Como renovar:**

1. No GitHub, abra **Settings → Developer settings → Personal access tokens → Fine-grained tokens** e clique no token vencido.
2. Clique em **Regenerate token**, escolha a nova validade (90 dias) e copie o código novo.
   Se preferir, crie um token novo seguindo a seção [2](#2-primeiro-acesso-criar-o-token-do-github).
3. No painel, clique em **Sair e entrar com outro token** (ou **Sair**, no topo), cole o código novo e clique em **Entrar**.
4. Confira se as suas alterações continuam lá e publique normalmente.

---

## 4. O dia a dia no painel

O menu da esquerda tem as seções do painel. No topo de cada uma há uma explicação e os links para a página do site
que ela altera.

**Para conferir antes de publicar:** clique em **Pré-visualizar** (no topo). Abre o site com o seu rascunho, com
uma faixa avisando que é uma prévia. A prévia acompanha as mudanças enquanto você edita.

### Lançar pontos — aba **Startups e pontos**

- **+1** ao lado de uma ação soma 1 rapidamente (por exemplo, mais uma aula assistida).
- **Editar** abre a startup inteira: nome, área, estágio, logo, personagem do pódio e todas as ações.
  - Ações de **quantidade**: digite o número (aulas, horas de mentoria, faltas...).
  - Ações de **sim ou não**: marque se a startup cumpriu.
  - **Bônus / desconto manual**: pontos extras (positivo) ou desconto (negativo) fora das ações.
- O total e o nível são calculados sozinhos. O total **nunca fica negativo**.
- Quanto vale cada ação fica em **Regras de pontuação**. Mudou ali, o ranking inteiro é recalculado.

### Importar planilha — aba **Importar planilha**

Serve para atualizar os pontos de várias startups de uma vez.

1. Na planilha (Google Sheets ou Excel), selecione as linhas das empresas **junto com a linha de títulos**.
2. Copie (Ctrl+C) e cole (Ctrl+V) na caixa do painel.
3. Em **De onde vem cada informação**, confira qual coluna é o nome da startup e qual coluna é cada ação.
   As colunas são reconhecidas pelo título que está em **Regras de pontuação → Coluna na planilha**.
4. Confira a **Prévia** (startups encontradas e novas). Para cadastrar as empresas que ainda não estão no site, marque
   **Cadastrar as N empresa(s) que ainda não estão no site**.
5. Clique em **Aplicar**. Depois, pré-visualize e publique.

Nas ações de sim ou não, a planilha pode ter "sim", "x" ou um número maior que 0. Ações sem coluna e o bônus manual
continuam como estavam.

### Editar textos, cores e menu — aba **Textos e imagens**

Os textos estão separados por página e por seção (clique no título do grupo para abrir).

- **Imagens e título da aba:** logo, foto de fundo do topo da home e o nome que aparece na aba do navegador.
- **Google e compartilhamento:** o texto e a imagem que aparecem no Google e quando alguém compartilha o link.
- **Home, Ranking, Mentorias, Tecnova:** os textos de cada página.
- **Cores da marca:** as cores de todo o site. Mudar uma cor aqui muda o site inteiro.
- **Interface (menu, botões, mensagens) → Menu:** o texto de cada item do menu e a caixa **Aparece no menu**,
  para esconder um item. Itens que levariam a uma seção vazia somem sozinhos.
- **Rodapé:** descrição, endereço, redes sociais e links.

Dicas:

- Alguns campos mostram **"X de N caracteres sugeridos"**. É só uma sugestão para o texto caber bem no celular; o painel
  não bloqueia textos maiores.
- `**palavra**` deixa a palavra em **negrito**.
- Marcadores como `{n}` (número da edição), `{ano}` e `{demoDay}` são trocados sozinhos pelo valor certo. Não os apague
  sem querer.
- **Links precisam começar com `https://`** (ou `mailto:` para e-mail). Se não começarem, o painel mostra o aviso
  "Há links que não vão funcionar no site" e bloqueia a publicação até você corrigir.

### Cadastrar mentores — abas **Mentores** e **Mentores Tecnova**

- **+ Novo mentor**: nome, especialidade, mini-bio, foto, link da agenda (Google Agenda, Calendly...) e **Status da agenda**.
- **Aberta:** o mentor aparece em destaque, com o botão para agendar.
- **Em breve / Fechada:** aparece numa seção separada, sem botão.
- **Mentores Tecnova** são da página separada do programa Tecnova (`/#tecnova`), que não aparece no menu.

### Cadastrar workshops — aba **Workshops**

- **Data** e **Tema** são obrigatórios. Também dá para preencher o nome, a especialidade, a mini-bio e a foto de quem conduz.
- O número do encontro e o selo (realizado, hoje, próximo) saem **sozinhos pela data**.

---

## 5. Publicar e conferir se entrou no ar

1. Quando houver alterações, a faixa do topo mostra **"Você tem alterações não publicadas."** e os botões
   **Descartar** e **Publicar no site**.
2. Clique em **Publicar no site** e confirme.
3. Aparece o aviso **"Publicado."** com o link **Acompanhar o deploy no GitHub**.

**Quanto tempo leva:** uns 3 minutos (às vezes até 5). Nesse tempo o GitHub testa o site e só depois coloca no ar.

**Como conferir:**

1. Clique em **Acompanhar o deploy no GitHub**. Abre a página **Actions** do repositório.
2. A primeira linha da lista é a sua publicação ("Atualização pelo painel admin"):
   - **bolinha amarela girando:** testando e montando o site. Aguarde.
   - **✓ verde:** está no ar.
   - **✗ vermelho:** um teste encontrou um problema e o site **não** foi atualizado. Veja a seção [9](#9-deu-problema-sintomas-comuns-e-o-que-fazer).
3. Depois do ✓ verde, abra o site e recarregue a página com **Ctrl+Shift+R** (no Mac, **Cmd+Shift+R**).
   Isso força o navegador a buscar a versão nova. Se ainda aparecer a versão antiga, espere mais alguns minutos e
   recarregue de novo: às vezes o GitHub demora um pouco para entregar a versão nova a todo mundo.

---

## 6. O aviso de conflito

Às vezes, ao abrir o painel ou ao publicar, aparece um quadro vermelho:

- **"Alguém publicou o site depois que você começou estas alterações"**, ou
- **"Não dá para saber em qual versão do site este rascunho começou"**.

**O que significa:** o seu rascunho foi feito em cima de uma versão do site que não é mais a atual. Se ele fosse
publicado, **apagaria o que a outra pessoa fez** (ou o que você mesma(o) publicou de outro computador). Por isso a
publicação fica bloqueada. Isso não é um defeito: é uma proteção.

**O que fazer:**

1. Clique em **Ir para Backup** e depois em **Baixar backup**. Assim você guarda o que tinha feito, para consultar.
2. Clique em **Descartar e carregar a versão atual**. O painel passa a mostrar o site como ele está agora.
3. **Refaça as suas alterações** em cima da versão atual (consulte o arquivo de backup se precisar lembrar o que era) e publique.

**Não restaure o backup inteiro nesse caso:** ele traria de volta a versão antiga e apagaria o trabalho da outra
pessoa do mesmo jeito.

**Para evitar conflitos:** combine com a equipe quem está editando, e publique logo depois de terminar, em vez de deixar
um rascunho aberto por dias.

---

## 7. Backup: baixar e restaurar

Aba **Backup**.

- **Baixar backup:** baixa um arquivo `.json` com tudo o que está no painel naquele momento (edição, startups,
  pontos, mentores, workshops, textos e fotos novas). Guarde numa pasta da equipe (por exemplo, no Drive).
  Faça um backup antes de mudanças grandes e no início de cada edição.
- **Restaurar backup…:** escolha um arquivo de backup. O painel pergunta **"Substituir tudo pelos dados do backup?"**.
  Ao confirmar, **tudo o que está no painel é trocado** pelo conteúdo do arquivo. O site só muda depois que você
  **publicar**. Antes de publicar, use **Pré-visualizar** para conferir.

Atenção: restaurar um backup **volta o site inteiro** para o dia em que o backup foi feito. Tudo o que foi publicado
depois disso (por você ou por outra pessoa) some. Use quando é isso mesmo que você quer.

Além dos seus backups, **toda publicação fica guardada no histórico do GitHub**. Se precisar de uma versão antiga e
não tiver o arquivo, um desenvolvedor consegue recuperar qualquer publicação anterior.

---

## 8. Começar uma nova edição do programa (checklist)

- [ ] **Backup → Baixar backup** da edição que terminou e guarde na pasta da equipe. O nome do arquivo já vem com o
      número da edição e a data (por exemplo, `acelera-backup-6a-edicao-2027-11-30.json`).
- [ ] **Edição → Preparar Nª edição…**. Escolha se quer **manter as startups atuais** (só zera a pontuação) ou começar
      sem startups. Clique em **Começar Nª edição**.
      Isso muda o número da edição, marca como "em andamento", limpa o Demo Day e as datas do cronograma e zera o ranking.
      Mentores, workshops e regras de pontuação ficam como estavam, para você revisar.
- [ ] **Edição:** confira o ano, preencha a data do **Demo Day** e as etapas do **cronograma**.
- [ ] **Regras de pontuação:** revise as ações, os pontos, as categorias e os níveis desta edição.
- [ ] **Startups e pontos:** cadastre as startups (ou use **Importar planilha** com a opção de cadastrar as empresas novas).
- [ ] **Mentores** e **Workshops:** atualize a lista, os links de agenda e as datas.
- [ ] **Textos e imagens:** revise os textos que falam da edição (topo da home, Sobre, chamada para mentorias).
- [ ] **Pré-visualizar** e conferir home, ranking e mentorias, no computador e no celular.
- [ ] **Publicar no site** e conferir se ficou verde na página Actions.
- [ ] No fim do programa: **Edição → Situação: Concluída**. O ranking passa a mostrar "Resultado final". Publique.

---

## 9. Deu problema: sintomas comuns e o que fazer

**"Token inválido ou expirado. Gere um novo token e entre de novo."**
O token venceu ou foi apagado. Veja a seção [3](#3-quando-o-token-vencer). O rascunho continua guardado.

**"Repositório "inaitecbr/acelera-pb" não encontrado (ou o token não tem acesso a ele)."**
Confira, nesta ordem:
1. O campo **Repositório** está escrito exatamente `inaitecbr/acelera-pb`?
2. Ao criar o token, você escolheu **inaitecbr** em *Resource owner* e marcou o repositório **acelera-pb**?
3. O token está **pendente de aprovação** pela organização? (veja o quadro no fim da seção [2](#2-primeiro-acesso-criar-o-token-do-github))

**"O token não tem permissão de escrita."**
O token consegue ver o site, mas não gravar. Confira, nesta ordem:
1. Em **Permissions → Contents**, ficou **Read and write**? (se ficou *Read-only*, edite o token no GitHub ou crie outro);
2. Em **Repository access**, o repositório **acelera-pb** foi escolhido?
3. O token está **pendente de aprovação** pela organização? (veja o quadro no fim da seção [2](#2-primeiro-acesso-criar-o-token-do-github))
4. A sua conta tem permissão de edição no repositório? Se não, peça a quem administra a organização.

**"Não foi possível falar com o GitHub. Confira a conexão com a internet e tente de novo."**
Sem internet, rede da empresa bloqueando o GitHub, ou o GitHub fora do ar (veja https://www.githubstatus.com).
Clique em **Tentar de novo** depois. Nada se perde.

**O botão "Publicar no site" está apagado (não clica).**
Procure o motivo no topo do painel:
- quadro **"Há links que não vão funcionar no site"**: corrija os links listados (precisam começar com `https://`);
- quadro de **conflito**: veja a seção [6](#6-o-aviso-de-conflito);
- **"Sem token: publicação desligada"** no topo: você entrou sem token. Clique em **Sair** e entre com o token;
- **"Não foi possível carregar os dados do GitHub"**: resolva a mensagem que aparece no quadro e clique em **Tentar de novo**.

**Publiquei, apareceu "Publicado.", mas o site não mudou.**
1. Já passaram 5 minutos? Antes disso é normal.
2. Recarregue o site com **Ctrl+Shift+R**.
3. Abra a página **Actions** (link **Acompanhar o deploy no GitHub**, ou https://github.com/inaitecbr/acelera-pb/actions).
   - Amarelo: ainda está rodando. Aguarde.
   - **✗ vermelho: um teste automático encontrou um problema, e por isso o site não foi atualizado.** Veja o próximo item.

**A publicação ficou com ✗ vermelho na página Actions.**

O que aconteceu: as suas alterações **foram gravadas** no GitHub, mas antes de colocar no ar o GitHub testa o site, e um
teste falhou. Para não colocar um site quebrado no ar, **o site continua na versão anterior**, que funcionava. Nada foi
apagado. Normalmente o GitHub também manda um e-mail para quem publicou avisando da falha.

Por isso, o painel vai dizer "Tudo publicado" (os dados estão no GitHub), mas o site ainda mostra a versão antiga.

**Antes de tudo:** se na lista do Actions já existe uma linha **✓ verde mais acima** (uma publicação feita depois da
vermelha), não precisa fazer nada. Cada publicação leva **tudo** o que já foi gravado, então a verde já colocou as suas
alterações no ar.

**Primeira tentativa: rodar de novo (Re-run).** Às vezes o teste falha por instabilidade do próprio GitHub (internet
lenta, serviço fora do ar por alguns minutos), sem nenhum problema no site. Rodar de novo resolve a maioria desses casos.
Você precisa estar com a sua conta do GitHub aberta no navegador.

1. Abra https://github.com/inaitecbr/acelera-pb/actions (ou o link **Acompanhar o deploy no GitHub** do painel).
2. Clique no **título da linha vermelha** (por exemplo, "Atualização pelo painel admin"). Abre a página dessa publicação.
3. No canto superior direito, clique no botão **Re-run jobs**.
4. No menu que abre, escolha **Re-run failed jobs** (rodar de novo só o que falhou).
5. Na janela de confirmação, clique em **Re-run jobs**.
6. A bolinha volta a ficar amarela. Espere uns 3 minutos e recarregue a página:
   - **✓ verde:** resolvido. Era só instabilidade. Confira o site (seção [5](#5-publicar-e-conferir-se-entrou-no-ar)).
   - **✗ vermelho de novo:** aí há um problema de verdade. Siga os passos abaixo.

Se o botão **Re-run jobs** não aparecer, você não está com a conta do GitHub aberta, ou a sua conta não tem permissão de
edição no repositório (veja a seção [10](#10-acesso-ao-github-para-quem-coordena-a-equipe)).

**Se falhou de novo:**
1. Na página da publicação, clique em **Testar e montar o site** (à esquerda). A etapa com ✗ mostra o que falhou:
   - **"Testes de navegação"**: uma página do site ficou em branco ou deu erro com os dados publicados.
     A mensagem diz qual página (home, ranking ou mentorias). Continue no passo 2.
   - **"Instalar dependências"** ou **"Instalar o navegador dos testes"**: o GitHub continua instável. Espere uma hora,
     confira https://www.githubstatus.com e tente o Re-run de novo.
   - **"Testes de unidade"** ou **"Montar o site"**: em geral é algo no código, não no conteúdo. Chame um desenvolvedor.
2. No painel, clique em **Pré-visualizar** e abra a página indicada. Se aparecer **"Esta parte do site não carregou"**,
   desfaça a última alteração que você fez naquela parte e publique de novo.
3. Se não descobrir o que foi: restaure o **backup** feito antes da alteração e publique. Se também falhar, chame um
   desenvolvedor e mande o link da linha vermelha. Enquanto isso, o site continua no ar normalmente, na versão anterior.

**No site aparece "Esta parte do site não carregou".**
Recarregue a página. Se continuar, a parte com problema provavelmente depende de algo publicado há pouco: confira o
que mudou na última publicação, corrija pelo painel ou restaure o backup anterior e publique.

**No painel aparece "Esta seção encontrou um erro".**
O erro fica só naquela aba: as outras abas e o botão Publicar continuam funcionando, e o rascunho continua salvo.
Clique em outra aba e volte. Se continuar, baixe um backup e chame um desenvolvedor, mandando o "Detalhe técnico" que aparece no quadro.

**"O rascunho ficou grande demais para salvar no navegador. Publique para não perder as alterações."**
Fotos novas ocupam espaço até serem publicadas. Publique assim que puder (ou baixe um backup).
Para evitar, use fotos menores (até uns 500 KB cada).

**Minhas alterações sumiram.**
O rascunho fica só **no navegador e no computador** onde você editou. Em outro computador ou em outro navegador, ele não aparece.
Limpar os dados do navegador também apaga o rascunho. Por isso: publique quando terminar, e baixe um backup se for
deixar um trabalho grande pela metade.

**Mudei algo sem querer e ainda não publiquei.**
Clique em **Descartar** (no topo). O painel volta para a versão que está no site. Isso apaga **todas** as alterações não
publicadas, então só use se não houver mais nada que você queira manter.

**Publiquei algo errado.**
Corrija no painel e publique de novo. Se foi uma mudança grande, restaure o backup anterior e publique.

---

## 10. Acesso ao GitHub (para quem coordena a equipe)

O site, o histórico de todas as publicações e a hospedagem ficam na organização **inaitecbr** do GitHub. Quem tem o papel
de **Owner** (dono) da organização é quem consegue dar e tirar acesso das pessoas, aprovar tokens e mudar as configurações.

### A organização precisa de pelo menos dois owners do INAITEC

Se só uma pessoa for owner e ela sair do INAITEC, perder o acesso à conta (por exemplo, trocar de celular e perder a
verificação em duas etapas) ou simplesmente não estiver disponível, **ninguém mais consegue administrar o site**: não
dá para incluir uma pessoa nova na equipe, aprovar um token nem recuperar o acesso. Recuperar uma organização sem
owner depende do suporte do GitHub e pode levar muito tempo.

Por isso:

- mantenha **pelo menos duas pessoas do INAITEC** como owners, de preferência de áreas diferentes;
- use contas ligadas a pessoas do INAITEC (e não a fornecedores ou prestadores de serviço);
- peça que os owners ativem a **verificação em duas etapas** (2FA) e guardem os códigos de recuperação.

### Onde conferir

1. Abra https://github.com/orgs/inaitecbr/people (é preciso estar com uma conta da organização aberta).
2. Use o filtro **Role** e escolha **Owner**. A lista mostra quem são os owners.
3. Para tornar alguém owner: na mesma lista (sem filtro), clique nos **três pontinhos** ao lado da pessoa →
   **Change role** → **Owner**. Só um owner consegue fazer isso.

Confira essa lista **pelo menos uma vez por semestre** e sempre que alguém entrar ou sair da equipe.

### Quando alguém entra ou sai da equipe

- **Entrou:** um owner convida a pessoa para a organização (**People → Invite member**) e dá a ela permissão de edição
  no repositório `acelera-pb` (no repositório: **Settings → Collaborators and teams**). Depois, a pessoa cria o próprio
  token (seção [2](#2-primeiro-acesso-criar-o-token-do-github)).
- **Saiu:** um owner remove a pessoa da organização (**People** → três pontinhos ao lado dela → **Remove from organization**).
  O token dela deixa de conseguir publicar na mesma hora. Se ela era owner, confira se continuam existindo pelo menos dois.
