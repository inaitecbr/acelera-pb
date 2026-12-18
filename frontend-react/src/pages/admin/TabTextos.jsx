import { useId } from 'react'
import { MARCADORES } from '../../lib/dados'
import SITE_PADRAO from '../../padroes/site.json'

const TEMA_PADRAO = SITE_PADRAO.tema
import { Campo, FotoInput, SeletorIcone } from './campos'
import { erroDeLink } from '../../lib/links'
import { useConfirmar } from './Confirmar'
import Icone from '../../components/Icone'

// O que cada texto é e onde aparece no site (mostrado abaixo do nome do campo).
const DESCRICOES = {
  'hero.titulo1': 'Primeira parte do título grande no topo da home (em branco).',
  'hero.titulo2': 'Segunda parte do título, destacada em laranja.',
  'hero.subAndamento': 'Frase abaixo do título enquanto a edição está em andamento.',
  'hero.subConcluida': 'Frase abaixo do título depois que a edição é marcada como concluída.',
  'hero.rotuloAnos': 'Legenda do 4º número do topo. O número é calculado pelo ano de fundação (aba Edição).',
  'sobre.tag': 'Texto pequeno em laranja acima do título da seção.',
  'sobre.titulo1': 'Primeira linha do título da seção “Sobre”.',
  'sobre.titulo2': 'Segunda linha, destacada em laranja.',
  'sobre.texto': 'Parágrafo que explica o programa e a gamificação.',
  'cronograma.tag': 'Texto pequeno acima do título do cronograma.',
  'cronograma.titulo1': 'Início do título do cronograma.',
  'cronograma.titulo2': 'Final do título, em laranja. {n} vira o número da edição.',
  'startups.tag': 'Texto pequeno acima do título da lista de empresas.',
  'startups.titulo1': 'Início do título da lista de empresas.',
  'startups.titulo2': 'Final do título, em laranja.',
  'workshops.tag': 'Texto pequeno acima do título da trilha.',
  'workshops.titulo1': 'Início do título da trilha de workshops.',
  'workshops.titulo2': 'Final do título, em laranja.',
  'workshops.sub': 'Frase abaixo do título. {workshops} vira a quantidade de workshops cadastrados.',
  'ctaMentorias.tag': 'Texto pequeno acima do título do bloco de mentorias (final da home).',
  'ctaMentorias.titulo1': 'Primeira linha do título do bloco.',
  'ctaMentorias.titulo2': 'Segunda linha, em laranja.',
  'ctaMentorias.subAndamento': 'Texto do bloco enquanto a edição está em andamento.',
  'ctaMentorias.subConcluida': 'Texto do bloco depois que a edição é concluída.',
  'ctaMentorias.botaoAndamento': 'Texto do botão que leva à página Mentorias (em andamento).',
  'ctaMentorias.botaoConcluida': 'Texto do botão que leva à página Mentorias (concluída).',
  'ranking.tituloAndamento': 'Completa “Ranking …” no título da página enquanto a edição acontece.',
  'ranking.tituloConcluida': 'Completa “Ranking …” depois que a edição é concluída.',
  'mentorias.tag': 'Texto pequeno acima do título da página Mentorias.',
  'mentorias.titulo1Andamento': 'Primeira linha do título enquanto a edição acontece.',
  'mentorias.titulo2Andamento': 'Segunda linha (em laranja) enquanto a edição acontece.',
  'mentorias.subAndamento': 'Texto de apresentação enquanto a edição acontece.',
  'mentorias.titulo1Concluida': 'Primeira linha do título depois da edição concluída.',
  'mentorias.titulo2Concluida': 'Segunda linha (em laranja) depois da edição concluída.',
  'mentorias.subConcluida': 'Texto de apresentação depois da edição concluída.',
  'tecnova.marca': 'Faixa no topo da página Tecnova. {tecnova} vira o nome do programa.',
  'tecnova.rodape': 'Faixa no rodapé da página Tecnova.',
  'tecnova.titulo1': 'Primeira linha do título da página.',
  'tecnova.titulo2': 'Segunda linha, em laranja.',
  'tecnova.sub': 'Texto de apresentação abaixo do título.',
  'tecnova.vazio': 'Aparece quando nenhum mentor do Tecnova está com a agenda aberta.',
  'rodape.descricao': 'Texto ao lado do logo no rodapé. Enter quebra a linha.',
  'rodape.local': 'Linha de endereço abaixo da descrição.',
  'rodape.linkedin': 'Endereço da página no LinkedIn. Deixe vazio para esconder o ícone.',
  'rodape.instagram': 'Endereço do perfil no Instagram. Deixe vazio para esconder o ícone.',
  'rodape.tituloLinks': 'Título da última coluna de links do rodapé.',
  'rodape.copyright': 'Linha de direitos no fim da página. {anoAtual} vira o ano de hoje.',
  'rodape.credito': 'Assinatura no canto inferior direito.',
  'seo.descricao': 'Texto de 1 ou 2 frases (até ~160 caracteres) que aparece no Google e no cartão do link.',
  'seo.urlSite': 'Só preencha se o site tiver domínio próprio (ex.: https://acelera.inaitec.com.br/). Vazio: usa o endereço do GitHub Pages.',
  'tecnova.seoTitulo': 'Título do cartão quando alguém compartilha o link /tecnova.html.',
  'tecnova.seoDescricao': 'Descrição do cartão quando alguém compartilha o link /tecnova.html.',
  // Interface
  'interface.formatoEdicao': 'Como o número da edição aparece em todo o site. {n} vira “6ª”.',
  'interface.dataVazia': 'Texto no lugar de uma data que ainda não foi preenchida (Demo Day, workshops).',
  'interface.semNome': 'Aparece se uma startup for salva sem nome.',
  'interface.pularParaConteudo': 'Link escondido para quem navega pelo teclado ou leitor de tela.',
  'interface.avisoPrevia': 'Faixa no topo da pré-visualização do admin.',
  'interface.menu.abrir': 'Lido por leitores de tela no botão do menu do celular.',
  'interface.menu.fechar': 'Lido por leitores de tela no botão do menu do celular, quando aberto.',
  'interface.menu.voltarInicio': 'Lido por leitores de tela no logo do menu.',
  'interface.numeros.startups': 'Legenda do 1º número do topo da home.',
  'interface.numeros.diasDemoDay': 'Legenda do 2º número enquanto falta tempo para o Demo Day.',
  'interface.numeros.demoDay': 'Legenda do 2º número no dia do Demo Day e depois dele (mostra a data).',
  'interface.numeros.pontos': 'Legenda do 3º número: soma dos pontos de todas as startups.',
  'interface.botoes.verRanking': 'Botão do topo da home, edição em andamento.',
  'interface.botoes.verRankingFinal': 'Botão do topo da home, edição concluída.',
  'interface.botoes.verMais': 'Aparece embaixo de textos longos (bio do mentor, cartões do “Sobre”) quando eles são cortados.',
  'interface.botoes.verMenos': 'Fecha o texto aberto pelo “ver mais”.',
  'interface.cronograma.anteriores': 'Lido por leitores de tela na seta que volta o cronograma (só aparece quando as etapas não cabem na tela).',
  'interface.cronograma.proximas': 'Lido por leitores de tela na seta que avança o cronograma.',
  'interface.botoes.sobre': 'Segundo botão do topo da home (rola até “Como funciona”).',
  'interface.ranking.titulo': 'Primeira palavra do título da página Ranking.',
  'interface.ranking.atualizadoEm': 'Selo no topo do ranking. {data} vira a data.',
  'interface.ranking.resultadoFinal': 'Selo no topo do ranking quando a edição está concluída.',
  'interface.ranking.classificacao': 'Título acima da lista completa.',
  'interface.ranking.umaStartup': 'Contagem quando há uma startup.',
  'interface.ranking.variasStartups': 'Contagem com várias startups. {qtd} vira o número.',
  'interface.ranking.detalhamento': 'Título do quadro que abre ao clicar numa startup.',
  'interface.ranking.pts': 'Abreviação de pontos, ao lado dos números.',
  'interface.vazio.startups': 'Home, no lugar da lista de empresas, quando ainda não há startups.',
  'interface.vazio.ranking': 'Página Ranking, quando ainda não há startups.',
  'interface.vazio.mentores': 'Página Mentorias, quando ainda não há mentores.',
  'interface.mentores.agendar': 'Botão do card do mentor com agenda aberta.',
  'interface.mentores.agendarAria': 'Lido por leitores de tela no botão. {nome} vira o nome do mentor.',
  'interface.mentores.tagVitrine': 'Etiqueta dos cards quando nenhuma agenda está aberta. {edicao} vira “6ª Edição”.',
  'interface.mentores.secaoEmBreve': 'Título da seção de mentores com agenda “em breve”.',
  'interface.mentores.secaoEncerrada': 'Título da seção de mentores com agenda fechada.',
  'interface.workshops.prefixoMentor': 'Antes da especialidade, no perfil que abre ao clicar no workshop.',
  'interface.tecnova.tituloAba': 'Nome da aba do navegador na página Tecnova.',
  'interface.tecnova.tag': 'Texto pequeno acima do título da página Tecnova.',
  'interface.rodape.demoDay': 'Linha fixa na coluna Programa do rodapé.',
  'interface.rodape.edicao': 'Linha fixa na coluna Sobre do rodapé.',
  'interface.rodape.ariaLinkedin': 'Lido por leitores de tela no ícone do LinkedIn.',
  'interface.rodape.ariaInstagram': 'Lido por leitores de tela no ícone do Instagram.',
}

/** Lê um valor por caminho: ler(site, 'interface.menu.inicio.texto'). */
const ler = (obj, caminho) => caminho.split('.').reduce((o, k) => o?.[k], obj)

/** Devolve uma cópia de `obj` com o valor trocado no caminho (cria os objetos que faltarem). */
function gravarEm(obj, [k, ...resto], valor) {
  const atual = Array.isArray(obj) ? [...obj] : { ...obj }
  atual[k] = resto.length ? gravarEm(obj?.[k] ?? {}, resto, valor) : valor
  return atual
}

/** Cores da marca: [variável CSS, nome no admin, onde aparece]. */
const CORES_TEMA = [
  ['orange', 'Cor principal', 'Botões, títulos em destaque, números do topo, links.'],
  ['orange-lt', 'Cor principal (clara)', 'Fim dos degradês e textos sobre fundo escuro.'],
  ['green', 'Cor de sucesso', 'Itens concluídos, agenda aberta, destaques positivos.'],
  ['accent', 'Cor de apoio', 'Detalhes, brilhos do pódio, agenda “em breve”.'],
  ['bg', 'Fundo', 'Fundo principal de todas as páginas.'],
  ['bg-deep', 'Fundo escuro', 'Fundo do rodapé, faixas e painéis.'],
  ['teal-800', 'Fundo de cartões', 'Cartões e painéis sobre o fundo.'],
  ['gold', '1º lugar / ouro', 'Pódio, 1º do ranking, ajustes manuais.'],
  ['silver', '2º lugar / prata', 'Pódio e nível inicial.'],
  ['bronze', '3º lugar / bronze', 'Pódio.'],
]

/** Campo de cor: seletor + código (ex.: #FA8400). */
function CampoCor({ label, valor, onChange, dica }) {
  const id = useId()
  const valido = /^#[0-9a-f]{6}$/i.test(valor || '')
  return (
    <div className="fg adm-cor-campo">
      <label className="fl" htmlFor={id}>{label}</label>
      {dica && <small className="adm-desc">{dica}</small>}
      <span className="adm-cor-linha">
        <input id={id} className="adm-cor" type="color" value={valido ? valor : '#000000'} onChange={e => onChange(e.target.value.toUpperCase())} />
        <input className="fc-inp" value={valor || ''} onChange={e => onChange(e.target.value)} aria-label={`${label} (código da cor)`} maxLength={7} />
      </span>
    </div>
  )
}

/** Itens do menu, na ordem em que aparecem no site. */
const ITENS_MENU = [
  ['inicio', 'Início'], ['programa', 'Como funciona (rola até a seção “Sobre”)'], ['cronograma', 'Cronograma'],
  ['trilha', 'Trilha (workshops)'], ['ranking', 'Ranking'], ['mentorias', 'Mentorias'],
]

/** Grupo recolhível de campos. */
function Grupo({ titulo, descricao, aberto = false, children }) {
  return (
    <details className="fc adm-grupo" open={aberto}>
      <summary><h4>{titulo}</h4>{descricao && <small className="adm-grupo-desc">{descricao}</small>}</summary>
      <div className="adm-grupo-corpo">{children}</div>
    </details>
  )
}

/** Lista editável (pilares, links do rodapé): cada item com seus campos + mover/remover. */
function ListaEditavel({ itens, campos, novo, onChange, rotuloNovo }) {
  const set = (i, k, v) => onChange(itens.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const mover = (i, d) => {
    if (i + d < 0 || i + d >= itens.length) return
    const c = [...itens]; [c[i], c[i + d]] = [c[i + d], c[i]]; onChange(c)
  }
  return (
    <>
      {itens.map((item, i) => (
        <div className="adm-item" key={i}>
          <div className="adm-item-campos">
            {campos.map(([k, label, tipo, dica, validar, limite]) => (tipo === 'icone'
              ? <SeletorIcone key={k} label={label} dica={dica} valor={item[k]} onChange={v => set(i, k, v)} />
              : <Campo key={k} label={label} tipo={tipo || 'text'} dica={dica} valor={item[k]} onChange={v => set(i, k, v)}
                  erro={validar?.(item[k])} limite={limite} />
            ))}
          </div>
          <span className="adm-etapa-btns">
            <button type="button" className="ab" onClick={() => mover(i, -1)} aria-label="Mover para cima"><Icone nome="seta-cima" /></button>
            <button type="button" className="ab" onClick={() => mover(i, 1)} aria-label="Mover para baixo"><Icone nome="seta-baixo" /></button>
            <button type="button" className="ab del" onClick={() => onChange(itens.filter((_, j) => j !== i))} aria-label="Remover"><Icone nome="fechar" /></button>
          </span>
        </div>
      ))}
      <button type="button" className="btn-add" onClick={() => onChange([...itens, novo])}>{rotuloNovo}</button>
    </>
  )
}

export default function TabTextos({ dados, alterar, showToast }) {
  const site = dados.site
  const confirmar = useConfirmar()
  /** Altera um campo dentro de uma seção: set('hero', 'titulo1')(valor) */
  const set = (secao, campo) => valor =>
    alterar('site', s => ({ ...s, [secao]: { ...s[secao], [campo]: valor } }))
  // Campo de texto ligado a site[secao][campo]
  const C = (secao, campo, label, extra = {}) => (
    <Campo label={label} valor={site[secao]?.[campo]} onChange={set(secao, campo)} dica={DESCRICOES[`${secao}.${campo}`]} {...extra} />
  )
  const area = { tipo: 'textarea' }
  // O título do topo é uma linha só na tela: o limite vale para as duas partes somadas.
  const tamanhoTitulo = `${site.hero?.titulo1 ?? ''} ${site.hero?.titulo2 ?? ''}`.trim().length
  // Campo ligado a um caminho dentro de site, ex.: 'interface.botoes.verRanking'
  const setCaminho = caminho => valor => alterar('site', s => gravarEm(s, caminho.split('.'), valor))
  const CI = (caminho, label, extra = {}) => (
    <Campo label={label} valor={ler(site, caminho)} onChange={setCaminho(caminho)} dica={DESCRICOES[caminho]} {...extra} />
  )

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Textos e imagens do site</h4>
        <p className="adm-dica">
          Os textos, imagens e cores do site mudam aqui. Use <b>Pré-visualizar</b> (no topo) para ver como fica antes de publicar.
          Nos textos, <code>**palavra**</code> deixa em <b>negrito</b>, e Enter quebra a linha.
        </p>
        <p className="adm-dica">
          Marcadores que se atualizam sozinhos:{' '}
          {MARCADORES.map(([m, d], i) => <span key={m}>{i > 0 && ' · '}<code>{m}</code> {d}</span>)}
        </p>
      </div>

      <Grupo titulo="Imagens e título da aba" descricao="Logo do menu e do rodapé, foto de fundo do topo da home e o nome que aparece na aba do navegador." aberto>
        <div className="frow f2">
          <FotoInput label="Logo (menu e rodapé)" valor={site.imagens?.logo} redondo={false} semCorte showToast={showToast}
            onChange={v => alterar('site', s => ({ ...s, imagens: { ...s.imagens, logo: v || 'logo.png' } }))}
            dica="Aparece no menu e no rodapé de todas as páginas. Use PNG com fundo transparente. “Remover” volta ao logo padrão." />
          <FotoInput label="Foto de fundo do topo da home" valor={site.imagens?.fundoHero} redondo={false} semCorte maxLado={1920} showToast={showToast}
            onChange={v => alterar('site', s => ({ ...s, imagens: { ...s.imagens, fundoHero: v } }))}
            dica="Imagem atrás do título da home. Opcional: sem foto, usa o fundo padrão. Imagens grandes são reduzidas automaticamente." />
        </div>
        <Campo label="Título da aba do navegador" valor={site.tituloAba} onChange={v => alterar('site', s => ({ ...s, tituloAba: v }))}
          dica="Nome que aparece na aba do navegador, nos favoritos, no Google e quando o link é compartilhado." />
      </Grupo>

      <Grupo titulo="Google e compartilhamento" descricao="O que aparece no Google e no cartão do link quando alguém compartilha o site no WhatsApp, LinkedIn etc.">
        <p className="adm-dica">Estes itens entram no site no próximo deploy (uns 3 minutos depois de publicar). A pré-visualização não mostra, porque eles ficam fora da página.
          O ícone da aba é o próprio logo.</p>
        {CI('seo.descricao', 'Descrição', area)}
        <FotoInput label="Imagem do cartão de compartilhamento" valor={site.imagens?.compartilhamento} redondo={false} semCorte maxLado={1200} showToast={showToast}
          onChange={v => alterar('site', s => ({ ...s, imagens: { ...s.imagens, compartilhamento: v } }))}
          dica="Ideal: 1200 × 630 px. Sem imagem, o cartão aparece só com texto." />
        {CI('seo.urlSite', 'Endereço do site (opcional)')}
        <div className="frow f2">
          {CI('tecnova.seoTitulo', 'Página Tecnova: título')}
          {CI('tecnova.seoDescricao', 'Página Tecnova: descrição')}
        </div>
      </Grupo>

      <Grupo titulo="Home — topo" descricao="A primeira tela da home: título grande, frase de apresentação e os números em destaque.">
        <div className="frow f2">
          {C('hero', 'titulo1', 'Título (parte branca)', { limite: 24, usados: tamanhoTitulo })}
          {C('hero', 'titulo2', 'Título (parte colorida)', { limite: 24, usados: tamanhoTitulo })}
        </div>
        {C('hero', 'subAndamento', 'Subtítulo — edição em andamento', area)}
        {C('hero', 'subConcluida', 'Subtítulo — edição concluída', area)}
        {C('hero', 'rotuloAnos', 'Rótulo do número de anos')}
      </Grupo>

      <Grupo titulo="Home — Sobre o programa" descricao="Seção que explica a gamificação, com os cartões de destaque.">
        <div className="frow f3">
          {C('sobre', 'tag', 'Etiqueta')}
          {C('sobre', 'titulo1', 'Título (linha 1)')}
          {C('sobre', 'titulo2', 'Título (linha 2, colorida)')}
        </div>
        {C('sobre', 'texto', 'Texto', area)}
        <span className="fl">Cartões</span>
        <small className="adm-desc">Os quadros de destaque abaixo do texto. Adicione, remova ou reordene.</small>
        <ListaEditavel
          itens={site.sobre.pilares}
          campos={[['icone', 'Ícone', 'icone', 'Desenho acima do título do cartão.'], ['titulo', 'Título', null, 'Título do cartão', null, 28], ['texto', 'Texto', 'textarea', 'Explicação curta. Textos maiores aparecem cortados, com o botão “ver mais”.', null, 140]]}
          novo={{ icone: 'brilho', titulo: '', texto: '' }}
          rotuloNovo="+ Cartão"
          onChange={v => set('sobre', 'pilares')(v)}
        />
      </Grupo>

      <Grupo titulo="Home — títulos das seções" descricao="Títulos do cronograma, da lista de empresas e da trilha de workshops.">
        <div className="frow f3">
          {C('cronograma', 'tag', 'Cronograma: etiqueta')}
          {C('cronograma', 'titulo1', 'Cronograma: título')}
          {C('cronograma', 'titulo2', 'Cronograma: título (colorido)')}
        </div>
        <div className="frow f3">
          {C('startups', 'tag', 'Startups: etiqueta')}
          {C('startups', 'titulo1', 'Startups: título')}
          {C('startups', 'titulo2', 'Startups: título (colorido)')}
        </div>
        <div className="frow f3">
          {C('workshops', 'tag', 'Workshops: etiqueta')}
          {C('workshops', 'titulo1', 'Workshops: título')}
          {C('workshops', 'titulo2', 'Workshops: título (colorido)')}
        </div>
        {C('workshops', 'sub', 'Workshops: texto')}
      </Grupo>

      <Grupo titulo="Home — chamada para mentorias" descricao="Bloco no final da home que leva para a página Mentorias.">
        <div className="frow f3">
          {C('ctaMentorias', 'tag', 'Etiqueta')}
          {C('ctaMentorias', 'titulo1', 'Título (linha 1)')}
          {C('ctaMentorias', 'titulo2', 'Título (linha 2, colorida)')}
        </div>
        {C('ctaMentorias', 'subAndamento', 'Texto — edição em andamento', area)}
        {C('ctaMentorias', 'subConcluida', 'Texto — edição concluída', area)}
        <div className="frow f2">
          {C('ctaMentorias', 'botaoAndamento', 'Botão — em andamento')}
          {C('ctaMentorias', 'botaoConcluida', 'Botão — concluída')}
        </div>
      </Grupo>

      <Grupo titulo="Página Ranking" descricao="Título da página de classificação.">
        <div className="frow f2">
          {C('ranking', 'tituloAndamento', 'Título “Ranking …” — em andamento')}
          {C('ranking', 'tituloConcluida', 'Título “Ranking …” — concluída')}
        </div>
      </Grupo>

      <Grupo titulo="Página Mentorias" descricao="Apresentação da página de mentores. Muda conforme a situação da edição.">
        {C('mentorias', 'tag', 'Etiqueta')}
        <div className="frow f2">
          {C('mentorias', 'titulo1Andamento', 'Título linha 1 — em andamento')}
          {C('mentorias', 'titulo2Andamento', 'Título linha 2 — em andamento')}
        </div>
        {C('mentorias', 'subAndamento', 'Texto — em andamento', area)}
        <div className="frow f2">
          {C('mentorias', 'titulo1Concluida', 'Título linha 1 — concluída')}
          {C('mentorias', 'titulo2Concluida', 'Título linha 2 — concluída')}
        </div>
        {C('mentorias', 'subConcluida', 'Texto — concluída', area)}
      </Grupo>

      <Grupo titulo="Página Tecnova (/#tecnova)" descricao="Página avulsa de mentores do programa Tecnova (não aparece no menu).">
        <div className="frow f2">
          {C('tecnova', 'marca', 'Barra do topo')}
          {C('tecnova', 'rodape', 'Barra do rodapé')}
        </div>
        <div className="frow f2">
          {C('tecnova', 'titulo1', 'Título linha 1')}
          {C('tecnova', 'titulo2', 'Título linha 2')}
        </div>
        {C('tecnova', 'sub', 'Texto', area)}
        {C('tecnova', 'vazio', 'Mensagem quando não há agenda aberta')}
      </Grupo>

      <Grupo titulo="Cores da marca" descricao="Cores usadas em todo o site: botões, destaques, fundo, pódio, níveis, estágios das startups e avatares do ranking.">
        <p className="adm-dica">Use a <b>Pré-visualizar</b> para conferir o contraste antes de publicar: texto branco precisa continuar legível sobre o fundo.</p>
        <div className="adm-cores">
          {CORES_TEMA.map(([nome, label, dica]) => (
            <CampoCor key={nome} label={label} dica={dica} valor={ler(site, `tema.cores.${nome}`)}
              onChange={setCaminho(`tema.cores.${nome}`)} />
          ))}
        </div>
        <span className="fl">Estágios das startups</span>
        <small className="adm-desc">Uma cor por estágio, na ordem da aba Regras. Do {(site.tema?.estagios?.length || 0) + 1}º estágio em diante, as cores são geradas automaticamente, sem repetir.</small>
        <div className="adm-cores">
          {(site.tema?.estagios || []).map((cor, i) => (
            <CampoCor key={i} label={`Estágio ${i + 1}`} valor={cor} onChange={setCaminho(`tema.estagios.${i}`)} />
          ))}
        </div>
        <span className="fl">Paleta de destaque</span>
        <small className="adm-desc">Cores dos avatares no ranking (em ciclo, pela posição) e sugestões para categorias novas.</small>
        <div className="adm-cores">
          {(site.tema?.paleta || []).map((cor, i) => (
            <CampoCor key={i} label={`Cor ${i + 1}`} valor={cor} onChange={setCaminho(`tema.paleta.${i}`)} />
          ))}
        </div>
        <button type="button" className="btn-c" onClick={async () => {
          if (await confirmar({ titulo: 'Voltar todas as cores para as originais do site?', mensagem: 'As cores escolhidas aqui são substituídas pelas do padrão.', botao: 'Voltar às originais' }))
            alterar('site', s => ({ ...s, tema: TEMA_PADRAO }))
        }}>Voltar às cores originais</button>
      </Grupo>

      <Grupo titulo="Interface (menu, botões, mensagens)"
        descricao="Textos curtos que se repetem pelo site: itens do menu, números do topo, botões, mensagens de lista vazia, selos e rótulos. Também dá para esconder itens do menu.">
        <span className="fl">Menu</span>
        <small className="adm-desc">Texto de cada item e se ele aparece. Itens que levam a uma seção vazia (ex.: Trilha sem workshops) somem sozinhos.</small>
        {ITENS_MENU.map(([id, nome]) => (
          <div className="adm-menu-item" key={id}>
            <Campo label={nome} valor={ler(site, `interface.menu.${id}.texto`)} onChange={setCaminho(`interface.menu.${id}.texto`)} />
            <label className="adm-check">
              <input type="checkbox" checked={ler(site, `interface.menu.${id}.visivel`) !== false}
                onChange={e => setCaminho(`interface.menu.${id}.visivel`)(e.target.checked)} />
              Aparece no menu
            </label>
          </div>
        ))}
        <div className="frow f3">
          {CI('interface.menu.voltarInicio', 'Logo do menu (leitor de tela)')}
          {CI('interface.menu.abrir', 'Abrir menu (leitor de tela)')}
          {CI('interface.menu.fechar', 'Fechar menu (leitor de tela)')}
        </div>

        <span className="fl">Topo da home</span>
        <div className="frow f2">
          {CI('interface.numeros.startups', 'Número 1')}
          {CI('interface.numeros.pontos', 'Número 3')}
          {CI('interface.numeros.diasDemoDay', 'Número 2 — antes do Demo Day')}
          {CI('interface.numeros.demoDay', 'Número 2 — no dia e depois')}
          {CI('interface.botoes.verRanking', 'Botão do ranking — em andamento')}
          {CI('interface.botoes.verRankingFinal', 'Botão do ranking — concluída')}
        </div>
        {CI('interface.botoes.sobre', 'Botão “Sobre”')}
        <div className="frow f2">
          {CI('interface.botoes.verMais', 'Botão “ver mais”')}
          {CI('interface.botoes.verMenos', 'Botão “ver menos”')}
        </div>
        <div className="frow f2">
          {CI('interface.cronograma.anteriores', 'Cronograma: seta para a esquerda')}
          {CI('interface.cronograma.proximas', 'Cronograma: seta para a direita')}
        </div>

        <span className="fl">Situação das etapas do cronograma</span>
        <small className="adm-desc">Lidas por leitores de tela em cada etapa da linha do tempo.</small>
        <div className="frow f3">
          {CI('interface.statusEtapa.pendente', 'Pendente')}
          {CI('interface.statusEtapa.andamento', 'Em andamento')}
          {CI('interface.statusEtapa.concluido', 'Concluída')}
        </div>
        <div className="frow f3">
          {CI('interface.startups.estagio', 'Palavra “estágio” (leitor de tela)')}
          {CI('interface.startups.nivel', 'Palavra “nível” (leitor de tela)')}
          {CI('interface.startups.verNoRanking', '“ver no ranking” (leitor de tela)')}
        </div>

        <span className="fl">Ranking</span>
        <div className="frow f3">
          {CI('interface.ranking.titulo', 'Título')}
          {CI('interface.ranking.atualizadoEm', 'Selo “atualizado em”')}
          {CI('interface.ranking.resultadoFinal', 'Selo de resultado final')}
          {CI('interface.ranking.classificacao', 'Título da lista')}
          {CI('interface.ranking.umaStartup', 'Contagem (uma)')}
          {CI('interface.ranking.variasStartups', 'Contagem (várias)')}
          {CI('interface.ranking.detalhamento', 'Título do detalhamento')}
          {CI('interface.ranking.pts', 'Abreviação de pontos')}
        </div>
        <div className="frow f3">
          {CI('interface.ranking.podio.0', 'Pódio — 1º')}
          {CI('interface.ranking.podio.1', 'Pódio — 2º')}
          {CI('interface.ranking.podio.2', 'Pódio — 3º')}
        </div>

        <span className="fl">Listas vazias</span>
        {CI('interface.vazio.startups', 'Home sem startups', area)}
        {CI('interface.vazio.ranking', 'Ranking sem startups', area)}
        {CI('interface.vazio.mentores', 'Mentorias sem mentores', area)}

        <span className="fl">Workshops</span>
        <div className="frow f3">
          {CI('interface.workshops.colunas.num', 'Coluna nº')}
          {CI('interface.workshops.colunas.data', 'Coluna data')}
          {CI('interface.workshops.colunas.tema', 'Coluna tema')}
          {CI('interface.workshops.colunas.mentor', 'Coluna mentor')}
          {CI('interface.workshops.colunas.status', 'Coluna situação')}
          {CI('interface.workshops.prefixoMentor', 'Rótulo do mentor')}
          {CI('interface.workshops.status.realizado', 'Situação: realizado')}
          {CI('interface.workshops.status.hoje', 'Situação: hoje')}
          {CI('interface.workshops.status.proximo', 'Situação: próximo')}
          {CI('interface.workshops.status.emBreve', 'Situação: depois do próximo')}
        </div>

        <span className="fl">Mentores</span>
        <div className="frow f3">
          {CI('interface.mentores.status.aberta', 'Etiqueta: agenda aberta')}
          {CI('interface.mentores.status.em_breve', 'Etiqueta: em breve')}
          {CI('interface.mentores.status.fechada', 'Etiqueta: fechada')}
          {CI('interface.mentores.agendar', 'Botão de agendar')}
          {CI('interface.mentores.agendarAria', 'Botão de agendar (leitor de tela)')}
          {CI('interface.mentores.tagVitrine', 'Etiqueta sem agenda aberta')}
          {CI('interface.mentores.secaoEmBreve', 'Seção “em breve”')}
          {CI('interface.mentores.secaoEncerrada', 'Seção “encerrada”')}
        </div>
        <div className="frow f2">
          {CI('interface.tecnova.tituloAba', 'Tecnova: título da aba')}
          {CI('interface.tecnova.tag', 'Tecnova: etiqueta')}
        </div>

        <span className="fl">Rodapé</span>
        <div className="frow f3">
          {CI('interface.rodape.colunaPrograma', 'Coluna 1: título')}
          {CI('interface.rodape.linkRanking', 'Coluna 1: link do ranking')}
          {CI('interface.rodape.linkTrilha', 'Coluna 1: link da trilha')}
          {CI('interface.rodape.linkMentorias', 'Coluna 1: link de mentorias')}
          {CI('interface.rodape.demoDay', 'Coluna 1: linha do Demo Day')}
          {CI('interface.rodape.colunaSobre', 'Coluna 2: título')}
          {CI('interface.rodape.linkPrograma', 'Coluna 2: link “como funciona”')}
          {CI('interface.rodape.linkCronograma', 'Coluna 2: link do cronograma')}
          {CI('interface.rodape.edicao', 'Coluna 2: linha da edição')}
          {CI('interface.rodape.ariaLinkedin', 'Ícone LinkedIn (leitor de tela)')}
          {CI('interface.rodape.ariaInstagram', 'Ícone Instagram (leitor de tela)')}
        </div>

        <span className="fl">Geral</span>
        <div className="frow f3">
          {CI('interface.formatoEdicao', 'Formato da edição')}
          {CI('interface.dataVazia', 'Data não preenchida')}
          {CI('interface.semNome', 'Startup sem nome')}
        </div>
        <div className="frow f2">
          {CI('interface.pularParaConteudo', 'Pular para o conteúdo')}
          {CI('interface.avisoPrevia', 'Aviso da pré-visualização')}
        </div>
      </Grupo>

      <Grupo titulo="Rodapé" descricao="Parte de baixo de todas as páginas: descrição, endereço, redes sociais e links.">
        {C('rodape', 'descricao', 'Descrição', area)}
        <div className="frow f3">
          {C('rodape', 'local', 'Endereço / local')}
          {C('rodape', 'linkedin', 'Link do LinkedIn', { erro: erroDeLink(site.rodape?.linkedin) })}
          {C('rodape', 'instagram', 'Link do Instagram', { erro: erroDeLink(site.rodape?.instagram) })}
        </div>
        {C('rodape', 'tituloLinks', 'Título da coluna de links')}
        <ListaEditavel
          itens={site.rodape.links}
          campos={[['texto', 'Texto', null, 'O que aparece no rodapé'],
            ['url', 'Endereço', null, 'https://... para sites, mailto:... para e-mail', v => erroDeLink(v, { email: true, opcional: false })]]}
          novo={{ texto: '', url: 'https://' }}
          rotuloNovo="+ Link"
          onChange={v => set('rodape', 'links')(v)}
        />
        {C('rodape', 'copyright', 'Texto de direitos (©)')}
        {C('rodape', 'credito', 'Crédito')}
      </Grupo>
    </div>
  )
}
