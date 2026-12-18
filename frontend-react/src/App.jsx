import { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import { DadosContext, DADOS_PUBLICADOS, CHAVE_RASCUNHO, lerRascunho, derivar, useDados } from './lib/dados'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Toast, { useToast } from './components/Toast'
import AccessibilityPanel from './components/AccessibilityPanel'
import ErrorBoundary, { ErroSite } from './components/ErrorBoundary'
import HomePage from './pages/HomePage'
import RankingPage from './pages/RankingPage'
import MentoriasPage from './pages/MentoriasPage'
import MentoriasTecnovaPage from './pages/MentoriasTecnovaPage'

// Admin carregado só quando alguém abre #admin (não pesa no site público).
const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

const PAGES = ['home', 'ranking', 'mentorias', 'tecnova', 'admin']

function getInitialPage() {
  const h = window.location.hash.replace('#', '')
  if (PAGES.includes(h)) return h
  return 'home'
}

// Pré-visualização: o admin abre o site com ?previa e o rascunho (salvo no navegador)
// aparece no lugar dos dados publicados.
const PREVIA = new URLSearchParams(window.location.search).has('previa')

function dadosIniciais() {
  if (!PREVIA) return DADOS_PUBLICADOS
  return lerRascunho()?.dados || DADOS_PUBLICADOS
}

export default function App() {
  const [raw, setRaw] = useState(dadosIniciais)
  const dados = useMemo(() => derivar(raw), [raw])

  // Na prévia, acompanha as edições feitas no admin em outra aba.
  useEffect(() => {
    if (!PREVIA) return
    const onStorage = e => { if (e.key === CHAVE_RASCUNHO) setRaw(dadosIniciais()) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => { document.title = dados.t(dados.site.tituloAba || '{programa}') }, [dados])

  // Cores da marca (site.tema.cores) viram variáveis CSS: --orange, --green, --bg...
  // O CSS usa só essas variáveis, então trocar uma cor no admin muda o site inteiro.
  const cores = dados.site.tema?.cores
  useEffect(() => {
    const raiz = document.documentElement.style
    for (const [nome, cor] of Object.entries(cores || {})) {
      if (typeof cor === 'string' && cor) raiz.setProperty(`--${nome}`, cor)
    }
  }, [cores])

  return (
    <DadosContext.Provider value={dados}>
      {PREVIA && (
        <div className="previa-aviso" role="status">
          {dados.t(dados.ui.avisoPrevia)}
        </div>
      )}
      <Site />
    </DadosContext.Provider>
  )
}

function Site() {
  const dados = useDados()
  const [page, setPage] = useState(getInitialPage)
  const { msg, visible, showToast } = useToast()

  function navigate(p, scrollTop = true) {
    setPage(p)
    window.location.hash = p
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' })
    // move o foco para o conteúdo principal ao navegar (leitores de tela)
    setTimeout(() => document.getElementById('main-content')?.focus(), 80)
  }

  useEffect(() => {
    function onHashChange() {
      const h = window.location.hash.replace('#', '')
      if (PAGES.includes(h)) setPage(h)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (page === 'tecnova') {
    return <ErrorBoundary fallback={<ErroSite />}><MentoriasTecnovaPage /></ErrorBoundary>
  }

  // Cada parte tem seu próprio ErrorBoundary: um erro no menu ou no rodapé não derruba a página,
  // e um erro numa página do site não derruba o painel admin (nem o contrário).
  // `key={page}` limpa o erro quando a pessoa muda de página.
  return (
    <>
      <a href="#main-content" className="skip-link">{dados.t(dados.ui.pularParaConteudo)}</a>
      <ErrorBoundary><Nav page={page} navigate={navigate} /></ErrorBoundary>
      <main id="main-content" tabIndex={-1}>
        {page === 'admin' ? (
          <ErrorBoundary key="admin" fallback={({ erro }) => <ErroAdmin erro={erro} />}>
            <Suspense fallback={<div className="empty" style={{ padding: '8rem 1rem', textAlign: 'center' }}>Carregando painel...</div>}>
              <AdminPage showToast={showToast} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <ErrorBoundary key={page} fallback={<ErroSite />}>
            {page === 'home'      && <HomePage navigate={navigate} />}
            {page === 'ranking'   && <RankingPage />}
            {page === 'mentorias' && <MentoriasPage />}
          </ErrorBoundary>
        )}
      </main>
      <ErrorBoundary><Footer navigate={navigate} /></ErrorBoundary>
      <ErrorBoundary><AccessibilityPanel /></ErrorBoundary>
      <Toast msg={msg} visible={visible} />
    </>
  )
}

/** Erro no painel fora de uma aba (ex.: ao carregar o painel). O rascunho continua salvo no navegador. */
function ErroAdmin({ erro }) {
  return (
    <div className="erro-site" role="alert">
      <h2>O painel encontrou um erro</h2>
      <p>As alterações não publicadas continuam salvas neste navegador. Recarregue a página para tentar de novo.</p>
      <p className="erro-detalhe">{String(erro?.message || erro)}</p>
      <button className="btn-p" onClick={() => window.location.reload()}>Recarregar o painel</button>
    </div>
  )
}
