import { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import { DadosContext, DADOS_PUBLICADOS, CHAVE_RASCUNHO, derivar } from './lib/dados'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Toast, { useToast } from './components/Toast'
import AccessibilityPanel from './components/AccessibilityPanel'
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
  try { return JSON.parse(localStorage.getItem(CHAVE_RASCUNHO)) || DADOS_PUBLICADOS } catch { return DADOS_PUBLICADOS }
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

  return (
    <DadosContext.Provider value={dados}>
      {PREVIA && (
        <div className="previa-aviso" role="status">
          Pré-visualização do rascunho — ainda não publicado. As mudanças feitas no admin aparecem aqui na hora.
        </div>
      )}
      <Site />
    </DadosContext.Provider>
  )
}

function Site() {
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
    return <MentoriasTecnovaPage />
  }

  return (
    <>
      <a href="#main-content" className="skip-link">Ir para o conteúdo principal</a>
      <Nav page={page} navigate={navigate} />
      <main id="main-content" tabIndex={-1}>
        {page === 'home'      && <HomePage navigate={navigate} />}
        {page === 'ranking'   && <RankingPage />}
        {page === 'mentorias' && <MentoriasPage />}
        {page === 'admin'     && (
          <Suspense fallback={<div className="empty" style={{ padding: '8rem 1rem', textAlign: 'center' }}>Carregando painel...</div>}>
            <AdminPage showToast={showToast} />
          </Suspense>
        )}
      </main>
      <Footer navigate={navigate} />
      <AccessibilityPanel />
      <Toast msg={msg} visible={visible} />
    </>
  )
}
