import { useState, useEffect, useCallback } from 'react'
import { GITHUB } from '../../config'
import { DADOS_PUBLICADOS, CHAVE_RASCUNHO, lerRascunho, calcularPontos, completarDados, assinaturaPontuacao } from '../../lib/dados'
import { problemasDeLinks } from '../../lib/links'
import { verificarAcesso, lerDados, publicar, ConflitoPublicacao } from '../../lib/github'
import TabEdicao from './TabEdicao'
import TabTextos from './TabTextos'
import TabRegras from './TabRegras'
import TabStartups from './TabStartups'
import TabImportar from './TabImportar'
import TabMentores from './TabMentores'
import TabWorkshops from './TabWorkshops'
import TabBackup from './TabBackup'
import ErrorBoundary from '../../components/ErrorBoundary'
import Icone from '../../components/Icone'
import { ConfirmarProvider, useConfirmar } from './Confirmar'
import './admin.css'

const CHAVE_LOGIN = 'apb-admin-login'

function ler(chave) {
  try { return JSON.parse(localStorage.getItem(chave)) } catch { return null }
}
function gravar(chave, valor) {
  try {
    if (valor == null) localStorage.removeItem(chave)
    else localStorage.setItem(chave, JSON.stringify(valor))
    return true
  } catch { return false }
}

// ── Deploy ───────────────────────────────────────────────────────────────────

/**
 * O que dizer depois de publicar e onde acompanhar, conforme a hospedagem (src/config.js).
 * - GitHub Pages: o workflow do Actions testa, monta e publica; o link abre a aba Actions.
 * - Vercel: não existe aba Actions. A integração da Vercel marca o próprio commit no GitHub com o
 *   andamento (e o link "Details" leva ao registro na Vercel), então o link abre a página do commit.
 */
function avisoDeploy(repo, commit) {
  if (GITHUB.hospedagem === 'vercel') {
    return {
      tempo: 'A Vercel monta o site e coloca no ar: leva poucos minutos.',
      link: commit ? `https://github.com/${repo}/commit/${commit}` : `https://github.com/${repo}/commits/${GITHUB.branch}`,
      textoLink: 'Acompanhar o deploy (Vercel)',
      dica: 'Na página que abre, o ícone ao lado do título desta publicação mostra o andamento: amarelo é “montando o site”, ✓ verde é “no ar”, ✗ vermelho é erro (o site continua na versão anterior e os dados ficam guardados). Clique no ícone e depois em “Details” para ver o registro na Vercel.',
    }
  }
  return {
    tempo: 'O GitHub testa e monta o site antes de colocar no ar: leva uns 3 minutos (às vezes até 5).',
    link: `https://github.com/${repo}/actions`,
    textoLink: 'Acompanhar o deploy no GitHub',
    dica: 'Na página que abre, a primeira linha é esta publicação: amarelo é “testando e montando o site”, verde é “no ar”. Vermelho quer dizer que um teste encontrou um problema: o site continua na versão anterior e os dados ficam guardados (veja “Deu problema” no MANUAL-ADMIN).',
  }
}

// ── Login ────────────────────────────────────────────────────────────────────

function Login({ onEntrar }) {
  const salvo = ler(CHAVE_LOGIN)
  const [repo, setRepo] = useState(salvo?.repo || GITHUB.repo)
  const [token, setToken] = useState('')
  const [erro, setErro] = useState('')
  const [busy, setBusy] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setBusy(true); setErro('')
    const cfg = { repo: repo.trim(), token: token.trim(), branch: GITHUB.branch }
    try {
      await verificarAcesso(cfg)
      gravar(CHAVE_LOGIN, cfg)
      onEntrar(cfg)
    } catch (err) { setErro(err.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="adm-login">
      <form className="gate-card adm-login-card" onSubmit={entrar}>
        <h3>Painel Admin</h3>
        <p>Entre com um token do GitHub para editar e publicar o site.</p>
        <label className="fl" htmlFor="adm-repo">Repositório</label>
        <input id="adm-repo" className="ai" value={repo} onChange={e => setRepo(e.target.value)} placeholder="empresa/acelera-pedra-branca" required />
        <label className="fl" htmlFor="adm-token">Token do GitHub</label>
        <input id="adm-token" className="ai" type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="github_pat_..." required autoComplete="off" />
        {erro && <div className="gate-err on">{erro}</div>}
        <button className="gate-btn" type="submit" disabled={busy}>{busy ? 'Verificando...' : 'Entrar'}</button>

        <details className="adm-ajuda">
          <summary>Como criar o token?</summary>
          <ol>
            <li>No GitHub, abra <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Settings → Developer settings → Fine-grained tokens → Generate new token</a>.</li>
            <li>Em <b>Resource owner</b>, escolha a organização dona do repositório.</li>
            <li>Em <b>Repository access</b>, marque <b>Only select repositories</b> e escolha este repositório.</li>
            <li>Em <b>Permissions → Repository permissions → Contents</b>, escolha <b>Read and write</b>.</li>
            <li>Gere o token, copie e cole aqui. Ele fica salvo só neste navegador.</li>
          </ol>
        </details>
        <button type="button" className="adm-link" onClick={() => onEntrar(null)}>
          Entrar sem token (só editar e baixar backup)
        </button>
      </form>
    </div>
  )
}

// ── Painel ───────────────────────────────────────────────────────────────────

// Seções do painel: menu lateral + cabeçalho explicativo de cada uma.
const ABAS = [
  {
    id: 'edicao', grupo: 'Conteúdo', icone: 'calendario', label: 'Edição',
    desc: 'Número, ano, situação, Demo Day e cronograma',
    sobre: 'Dados da edição atual do programa. É aqui que se marca se a edição está em andamento ou concluída, se define a data do Demo Day e se começa uma nova edição.',
    onde: [['Home', 'home'], ['Ranking', 'ranking']],
  },
  {
    id: 'textos', grupo: 'Conteúdo', icone: 'editar', label: 'Textos e imagens',
    desc: 'Todos os textos, logo, fundo e rodapé',
    sobre: 'Os textos do site, separados por página e por seção, incluindo menu e botões. Também troca o logo, a foto de fundo do topo, as cores e os links do rodapé.',
    onde: [['Home', 'home'], ['Mentorias', 'mentorias']],
  },
  {
    id: 'startups', grupo: 'Programa', icone: 'foguete', label: 'Startups e pontos',
    desc: 'Cadastro das startups e lançamento de pontos',
    sobre: 'As startups participantes da edição. Abra uma startup para preencher o que ela fez em cada ação; o total e o nível são calculados automaticamente.',
    onde: [['Ranking', 'ranking'], ['Home (lista de empresas)', 'home']],
  },
  {
    id: 'importar', grupo: 'Programa', icone: 'planilha', label: 'Importar planilha',
    desc: 'Atualizar os pontos colando da planilha',
    sobre: 'Atalho para atualizar a pontuação de várias startups de uma vez, colando as células da planilha de controle. Mostra uma prévia antes de aplicar.',
    onde: [['Ranking', 'ranking']],
  },
  {
    id: 'mentores', grupo: 'Programa', icone: 'pessoas', label: 'Mentores',
    desc: 'Mentores do Acelera e links de agendamento',
    sobre: 'Mentores que aparecem na página Mentorias. Com a agenda “aberta”, o card mostra o botão para a startup agendar um horário.',
    onde: [['Mentorias', 'mentorias']],
  },
  {
    id: 'workshops', grupo: 'Programa', icone: 'formatura', label: 'Workshops',
    desc: 'Trilha formativa: datas, temas e mentores',
    sobre: 'Os encontros da trilha formativa. A numeração e o status (realizado, hoje, próximo) são automáticos, pela data.',
    onde: [['Home (Trilha)', 'home']],
  },
  {
    id: 'regras', grupo: 'Configuração', icone: 'configuracoes', label: 'Regras de pontuação',
    desc: 'Ações que valem pontos, categorias, níveis',
    sobre: 'Define como a pontuação funciona: quais ações valem pontos e quanto, como elas se agrupam, os níveis (Explorador, Elite...) e os estágios das startups. Mudou aqui, o ranking inteiro é recalculado.',
    onde: [['Ranking', 'ranking']],
  },
  {
    id: 'backup', grupo: 'Ferramentas', icone: 'salvar', label: 'Backup',
    desc: 'Baixar ou restaurar uma cópia dos dados',
    sobre: 'Gera um arquivo com todos os dados do painel, para guardar ou levar para outro computador. Restaurar só substitui o rascunho; o site muda depois de publicar.',
    onde: [],
  },
]
const GRUPOS = [...new Set(ABAS.map(a => a.grupo))]

/** Cabeçalho da seção: o que é + onde aparece no site (abre a pré-visualização). */
function IntroSecao({ aba }) {
  return (
    <header className="adm-intro">
      <h3><Icone nome={aba.icone} /> {aba.label}</h3>
      <p>{aba.sobre}</p>
      {aba.onde.length > 0 && (
        <p className="adm-intro-onde">
          Aparece em:{' '}
          {aba.onde.map(([nome, hash], i) => (
            <span key={hash + i}>{i > 0 && ' · '}<a href={`?previa#${hash}`} target="_blank" rel="noopener noreferrer">{nome} <Icone nome="link-externo" /></a></span>
          ))}
        </p>
      )}
    </header>
  )
}

export default function AdminPage({ showToast }) {
  const [cfg, setCfg] = useState(() => ler(CHAVE_LOGIN))
  const [logado, setLogado] = useState(() => Boolean(ler(CHAVE_LOGIN)))
  if (!logado) return <Login onEntrar={c => { setCfg(c); setLogado(true) }} />
  return (
    <ConfirmarProvider>
      <Painel
        cfg={cfg}
        showToast={showToast}
        sair={() => { gravar(CHAVE_LOGIN, null); setCfg(null); setLogado(false) }}
      />
    </ConfirmarProvider>
  )
}

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** Aviso que bloqueia a publicação: por que o rascunho não pode ir para o site e o que fazer. */
function AvisoConflito({ motivo, irParaBackup, descartar, ocupado }) {
  return (
    <div className="fc adm-conflito" role="alert">
      <h4>{motivo === 'mudou'
        ? 'Alguém publicou o site depois que você começou estas alterações'
        : 'Não dá para saber em qual versão do site este rascunho começou'}</h4>
      <p>
        {motivo === 'mudou'
          ? 'Se este rascunho fosse publicado, apagaria o que a outra pessoa fez. Por isso a publicação está bloqueada.'
          : 'Ele foi salvo antes de uma atualização do painel. Para não correr o risco de apagar o trabalho de alguém, ele não pode ser publicado.'}
      </p>
      <ol>
        <li>Baixe o backup do seu rascunho, para consultar o que você tinha feito.</li>
        <li>Clique em “Descartar e carregar a versão atual”.</li>
        <li>Refaça as suas alterações em cima da versão atual e publique.</li>
      </ol>
      <p className="adm-dica">Não restaure o backup inteiro: ele traria de volta a versão antiga e apagaria o trabalho da outra pessoa do mesmo jeito.</p>
      <div className="factions">
        <button className="btn-c" onClick={irParaBackup}>Ir para Backup</button>
        <button className="btn-s" onClick={descartar} disabled={ocupado}>Descartar e carregar a versão atual</button>
      </div>
    </div>
  )
}

function Painel({ cfg, showToast, sair }) {
  const [rascunhoInicial] = useState(lerRascunho)
  const [publicado, setPublicado] = useState(() => completarDados(DADOS_PUBLICADOS))
  const [dados, setDados] = useState(() => completarDados({ ...DADOS_PUBLICADOS, ...rascunhoInicial?.dados }))
  // Versão do GitHub que está carregada em `publicado` (null até ler, ou sem token).
  const [versaoPublicada, setVersaoPublicada] = useState(null)
  // Versão do GitHub em que o rascunho começou. Fica salva junto com o rascunho.
  const [base, setBase] = useState(rascunhoInicial?.base ?? null)
  // 'mudou' | 'desconhecida' | null: quando preenchido, a publicação fica bloqueada.
  const [conflito, setConflito] = useState(null)
  const [aba, setAba] = useState('startups')
  const [publicando, setPublicando] = useState(false)
  const [publicacao, setPublicacao] = useState(null) // { commit } da última publicação, para o aviso com o link do deploy
  const confirmar = useConfirmar()
  const [carregando, setCarregando] = useState(Boolean(cfg))
  // Mensagem quando a leitura do GitHub falha: o painel mostra o erro e o botão "Tentar de novo".
  const [erroCarga, setErroCarga] = useState(null)

  const alterado = !igual(dados, publicado)
  // Links sem https:// (ou mailto:) bloqueiam a publicação: no site, eles dariam erro 404.
  const linksRuins = problemasDeLinks(dados)

  /** Lê a versão mais recente do GitHub. `substituir`: joga fora o rascunho e usa a versão lida. */
  const carregar = useCallback(async substituir => {
    setCarregando(true)
    setErroCarga(null)
    try {
      const { dados: remoto, versao } = await lerDados(cfg)
      const atual = completarDados(remoto)
      const rascunho = substituir ? null : lerRascunho()
      setPublicado(atual)
      setVersaoPublicada(versao)
      if (!rascunho || igual(completarDados({ ...atual, ...rascunho.dados }), atual)) {
        // Sem rascunho (ou rascunho igual ao publicado): começa da versão atual.
        setDados(atual)
        setBase(versao)
        setConflito(null)
      } else if (!rascunho.base) {
        setConflito('desconhecida')
      } else if (rascunho.base !== versao) {
        setConflito('mudou')
      }
    } catch (err) {
      setErroCarga(err.message)
    } finally {
      setCarregando(false)
    }
  }, [cfg])

  // Busca a versão mais recente no GitHub (o site pode estar no meio de um deploy).
  useEffect(() => { if (cfg) carregar(false) }, [cfg, carregar])

  // Rascunho fica salvo no navegador, junto com a base, até publicar ou descartar.
  // Sem alterações, não há rascunho: a base passa a ser a versão carregada.
  useEffect(() => {
    // Sem saber a versão do GitHub, não mexe no rascunho salvo (ele fica como estava).
    if (carregando || erroCarga) return
    if (!alterado) {
      gravar(CHAVE_RASCUNHO, null)
      setBase(versaoPublicada)
      setConflito(null) // sem alterações, não há o que perder
      return
    }
    if (!gravar(CHAVE_RASCUNHO, { base, dados })) {
      showToast('O rascunho ficou grande demais para salvar no navegador. Publique para não perder as alterações.')
    }
  }, [dados, alterado, base, versaoPublicada, carregando, erroCarga, showToast])

  const alterar = useCallback((nome, valor) => {
    setDados(d => ({ ...d, [nome]: typeof valor === 'function' ? valor(d[nome]) : valor }))
  }, [])

  async function onPublicar() {
    if (!cfg) { showToast('Entre com um token do GitHub para publicar.'); return }
    if (linksRuins.length) { showToast('Corrija os links indicados no aviso antes de publicar.'); return }
    if (!(await confirmar({ titulo: 'Publicar as alterações no site?', mensagem: avisoDeploy(cfg.repo).tempo, botao: 'Publicar' }))) return
    setPublicando(true)
    setPublicacao(null)
    // "Pontuação atualizada em": só muda quando algo que mexe nos pontos mudou (ações, pesos, startups,
    // valores lançados). Corrigir um texto não muda essa data. A comparação é com a versão publicada.
    const pontuacaoMudou = assinaturaPontuacao(dados) !== assinaturaPontuacao(publicado)
    const paraPublicar = pontuacaoMudou
      ? { ...dados, edicao: { ...dados.edicao, pontuacaoAtualizadaEm: new Date().toISOString() } }
      : dados
    try {
      const { dados: gravados, versao, commit } = await publicar(cfg, paraPublicar, base)
      gravar(CHAVE_RASCUNHO, null)
      setPublicado(gravados)
      setDados(gravados)
      setVersaoPublicada(versao)
      setBase(versao)
      setPublicacao({ commit })
    } catch (err) {
      if (err instanceof ConflitoPublicacao) {
        setConflito(err.motivo)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        showToast('Erro ao publicar: ' + err.message)
      }
    } finally { setPublicando(false) }
  }

  async function descartar() {
    if (!(await confirmar({ titulo: 'Descartar todas as alterações não publicadas?', mensagem: 'O painel volta para a versão que está no site. Isso não tem como desfazer.', botao: 'Descartar', perigo: true }))) return
    setPublicacao(null)
    // Com token, recarrega do GitHub: a versão carregada ao abrir o painel pode já estar velha.
    if (cfg) carregar(true)
    else setDados(publicado)
  }

  const totalPts = dados.startups.reduce((s, x) => s + calcularPontos(x, dados.edicao).total, 0)
  const props = { dados, alterar, showToast }

  return (
    <div className="admin-panel on">
      <div className="admin-top">
        <h2>Painel Administrativo</h2>
        <div className="adm-top-dir">
          <span className="adm-repo">{cfg ? `GitHub: ${cfg.repo}` : 'Sem token: publicação desligada'}</span>
          <a className="logout-btn" href="?previa#home" target="_blank" rel="noopener noreferrer"
            title="Abre o site com as alterações ainda não publicadas">Pré-visualizar</a>
          <a className="logout-btn" href="./#home">Ver site</a>
          <button className="logout-btn" onClick={sair}>Sair</button>
        </div>
      </div>

      <div className={`adm-pub${alterado ? ' on' : ''}`} role="status">
        <span>
          {carregando ? 'Carregando dados do GitHub...'
            : alterado ? 'Você tem alterações não publicadas.'
            : 'Tudo publicado. As alterações ficam salvas neste navegador até você publicar.'}
        </span>
        {alterado && (
          <span className="adm-pub-btns">
            <button className="btn-c" onClick={descartar} disabled={publicando || carregando}>Descartar</button>
            <button className="btn-s" onClick={onPublicar} disabled={publicando || carregando || !cfg || Boolean(conflito) || Boolean(erroCarga) || linksRuins.length > 0}
              title={conflito ? 'Publicação bloqueada: veja o aviso abaixo' : undefined}>
              {publicando ? 'Publicando...' : 'Publicar no site'}
            </button>
          </span>
        )}
      </div>

      {/* Depois de publicar: a hospedagem monta o site. O link mostra o andamento (amarelo = montando, verde = no ar). */}
      {publicacao && !alterado && (() => {
        const aviso = avisoDeploy(cfg.repo, publicacao.commit)
        return (
        <div className="fc adm-publicado" role="status">
          <p><b>Publicado.</b> {aviso.tempo}{' '}
            <a href={aviso.link} target="_blank" rel="noopener noreferrer">
              {aviso.textoLink} <Icone nome="link-externo" />
            </a>
          </p>
          <p className="adm-dica">{aviso.dica}</p>
          <button type="button" className="adm-fechar" onClick={() => setPublicacao(null)} aria-label="Fechar aviso"><Icone nome="fechar" /></button>
        </div>
        )
      })()}

      {alterado && linksRuins.length > 0 && (
        <div className="fc adm-conflito" role="alert">
          <h4>Há links que não vão funcionar no site</h4>
          <p>Corrija cada um para começar com <b>https://</b> (ou <b>mailto:</b>, no caso de e-mail no rodapé). Enquanto isso, a publicação fica bloqueada.</p>
          <ul>{linksRuins.map(l => <li key={l}>{l}</li>)}</ul>
        </div>
      )}

      {conflito && (
        <AvisoConflito motivo={conflito} irParaBackup={() => setAba('backup')} descartar={descartar} ocupado={carregando} />
      )}

      <div className="astats">
        <div className="astat"><div className="astat-l">Edição</div><div className="astat-v">{dados.edicao.edicao}ª</div></div>
        <div className="astat"><div className="astat-l">Startups</div><div className="astat-v">{dados.startups.length}</div></div>
        <div className="astat"><div className="astat-l">Total de pontos</div><div className="astat-v au">{totalPts}</div></div>
        <div className="astat"><div className="astat-l">Mentores</div><div className="astat-v g">{dados.mentores.length}</div></div>
      </div>

      <div className="adm-layout">
        <div className="adm-nav" role="tablist" aria-label="Seções do painel" aria-orientation="vertical">
          {GRUPOS.map(g => (
            <div key={g} className="adm-nav-grupo">
              <span className="adm-nav-tit">{g}</span>
              {ABAS.filter(t => t.grupo === g).map(t => (
                <button key={t.id} role="tab" aria-selected={aba === t.id} aria-label={t.label}
                  className={`adm-nav-item${aba === t.id ? ' on' : ''}`} onClick={() => setAba(t.id)}>
                  <span className="adm-nav-ico"><Icone nome={t.icone} /></span>
                  <span><b>{t.label}</b><small>{t.desc}</small></span>
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="adm-main" role="tabpanel">
          <IntroSecao aba={ABAS.find(t => t.id === aba)} />
          {/* Só deixa editar depois de saber a versão do GitHub: é ela que vira a base do rascunho. */}
          {carregando && <p className="adm-dica">Carregando a versão mais recente do GitHub...</p>}
          {!carregando && erroCarga && (
            <div className="fc adm-conflito" role="alert">
              <h4>Não foi possível carregar os dados do GitHub</h4>
              <p>{erroCarga}</p>
              <p className="adm-dica">
                Sem essa leitura o painel não sabe qual é a versão publicada, então a edição fica pausada para não gerar um rascunho
                que depois não poderia ser publicado. Suas alterações não publicadas continuam guardadas neste navegador.
              </p>
              <div className="factions">
                <button className="btn-s" onClick={() => carregar(false)}>Tentar de novo</button>
                <button className="btn-c" onClick={sair}>Sair e entrar com outro token</button>
              </div>
            </div>
          )}
          {!carregando && !erroCarga && (
            // Erro dentro de uma aba fica só nela: o topo (Publicar, Descartar) e as outras abas continuam funcionando.
            <ErrorBoundary key={aba} fallback={({ erro, tentarDeNovo }) => (
              <div className="fc adm-conflito" role="alert">
                <h4>Esta seção encontrou um erro</h4>
                <p>As outras seções e o botão Publicar continuam funcionando, e as alterações não publicadas seguem salvas neste navegador.</p>
                <p className="adm-dica">Detalhe técnico: {String(erro?.message || erro)}</p>
                <div className="factions"><button className="btn-c" onClick={tentarDeNovo}>Tentar de novo</button></div>
              </div>
            )}>
            {aba === 'edicao' && <TabEdicao {...props} />}
            {aba === 'regras' && <TabRegras {...props} />}
            {aba === 'textos' && <TabTextos {...props} />}
            {aba === 'startups' && <TabStartups {...props} />}
            {aba === 'importar' && <TabImportar {...props} irPara={setAba} />}
            {aba === 'mentores' && <TabMentores {...props} programa="acelera" />}
            {aba === 'workshops' && <TabWorkshops {...props} />}
            {aba === 'backup' && <TabBackup {...props} setDados={setDados} />}
            </ErrorBoundary>
          )}
        </div>
      </div>
    </div>
  )
}
