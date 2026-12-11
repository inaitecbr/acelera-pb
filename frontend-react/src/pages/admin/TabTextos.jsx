import { MARCADORES } from '../../lib/dados'
import { Campo, FotoInput } from './campos'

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
}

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
            {campos.map(([k, label, tipo, dica]) => (
              <Campo key={k} label={label} tipo={tipo || 'text'} dica={dica} valor={item[k]} onChange={v => set(i, k, v)} />
            ))}
          </div>
          <span className="adm-etapa-btns">
            <button type="button" className="ab" onClick={() => mover(i, -1)} aria-label="Mover para cima">↑</button>
            <button type="button" className="ab" onClick={() => mover(i, 1)} aria-label="Mover para baixo">↓</button>
            <button type="button" className="ab del" onClick={() => onChange(itens.filter((_, j) => j !== i))} aria-label="Remover">✕</button>
          </span>
        </div>
      ))}
      <button type="button" className="btn-add" onClick={() => onChange([...itens, novo])}>{rotuloNovo}</button>
    </>
  )
}

export default function TabTextos({ dados, alterar, showToast }) {
  const site = dados.site
  /** Altera um campo dentro de uma seção: set('hero', 'titulo1')(valor) */
  const set = (secao, campo) => valor =>
    alterar('site', s => ({ ...s, [secao]: { ...s[secao], [campo]: valor } }))
  // Campo de texto ligado a site[secao][campo]
  const C = (secao, campo, label, extra = {}) => (
    <Campo label={label} valor={site[secao]?.[campo]} onChange={set(secao, campo)} dica={DESCRICOES[`${secao}.${campo}`]} {...extra} />
  )
  const area = { tipo: 'textarea' }

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Textos e imagens do site</h4>
        <p className="adm-dica">
          Tudo o que aparece no site pode ser mudado aqui. Use <b>Pré-visualizar</b> (no topo) para ver como fica antes de publicar.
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
          dica="Nome que aparece na aba do navegador e nos favoritos." />
      </Grupo>

      <Grupo titulo="Home — topo" descricao="A primeira tela da home: título grande, frase de apresentação e os números em destaque.">
        <div className="frow f2">
          {C('hero', 'titulo1', 'Título (parte branca)')}
          {C('hero', 'titulo2', 'Título (parte colorida)')}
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
          campos={[['icone', 'Ícone (emoji)', null, 'Um emoji, ex.: 🏆'], ['titulo', 'Título', null, 'Título do cartão'], ['texto', 'Texto', 'textarea', 'Explicação curta']]}
          novo={{ icone: '✨', titulo: '', texto: '' }}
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

      <Grupo titulo="Rodapé" descricao="Parte de baixo de todas as páginas: descrição, endereço, redes sociais e links.">
        {C('rodape', 'descricao', 'Descrição', area)}
        <div className="frow f3">
          {C('rodape', 'local', 'Endereço / local')}
          {C('rodape', 'linkedin', 'Link do LinkedIn')}
          {C('rodape', 'instagram', 'Link do Instagram')}
        </div>
        {C('rodape', 'tituloLinks', 'Título da coluna de links')}
        <ListaEditavel
          itens={site.rodape.links}
          campos={[['texto', 'Texto', null, 'O que aparece no rodapé'], ['url', 'Endereço', null, 'https://... para sites, mailto:... para e-mail']]}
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
