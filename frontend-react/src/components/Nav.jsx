import { useState, useEffect } from 'react'
import { useDados, img } from '../lib/dados'

// Itens do menu: o texto e se aparece vêm de site.interface.menu (aba Textos do admin).
// `secao`: rola até uma seção da home em vez de trocar de página.
const ITENS = [
  { id: 'inicio', alvo: 'home' },
  { id: 'programa', alvo: 'sobre', secao: true },
  { id: 'cronograma', alvo: 'cronograma', secao: true },
  { id: 'trilha', alvo: 'workshops', secao: true },
  { id: 'ranking', alvo: 'ranking' },
  { id: 'mentorias', alvo: 'mentorias' },
]

export default function Nav({ page, navigate }) {
  const { edicao, site, ui, t } = useDados()
  const menu = ui.menu
  // Item cujo destino não existe some sozinho (a home não mostra o cronograma sem etapas).
  const existe = { cronograma: edicao.cronograma.length > 0 }
  const [open, setOpen] = useState(false)
  const [activeNav, setActiveNav] = useState(page)

  useEffect(() => {
    let raf
    function onScroll() {
      if (raf) return
      raf = requestAnimationFrame(() => {
        const nav = document.getElementById('main-nav')
        if (nav) nav.classList.toggle('nav-scrolled', window.scrollY > 40)
        raf = null
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  function go(p, e) {
    e?.preventDefault()
    navigate(p)
    setActiveNav(p)
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goSection(p, hash) {
    const needsPageChange = page !== p
    navigate(p, false)
    setActiveNav(hash)
    setOpen(false)
    setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
    }, needsPageChange ? 80 : 0)
  }

  return (
    <nav id="main-nav" role="navigation" aria-label="Navegação principal">
      <button
        className="nav-logo"
        onClick={e => go('home', e)}
        aria-label={t(menu.voltarInicio)}
      >
        <img src={img(site.imagens?.logo || 'logo.png')} alt={edicao.programa} style={{ height: 46, width: 'auto', display: 'block' }} />
      </button>

      <div
        className={`nav-center${open ? ' open' : ''}`}
        id="nav-center"
        role="menubar"
        aria-label="Menu principal"
      >
        {ITENS.filter(it => menu[it.id]?.visivel !== false && existe[it.id] !== false).map(it => (
          <a key={it.id} className={`nav-btn${activeNav === it.alvo ? ' on' : ''}`} href={`#${it.alvo}`} role="menuitem"
            aria-current={!it.secao && activeNav === it.alvo ? 'page' : undefined}
            onClick={e => { e.preventDefault(); it.secao ? goSection('home', it.alvo) : go(it.alvo) }}>
            {t(menu[it.id]?.texto)}
          </a>
        ))}
      </div>

      <button
        className={`nav-hamburger${open ? ' open' : ''}`}
        id="nav-hamburger"
        onClick={() => setOpen(o => !o)}
        aria-label={t(open ? menu.fechar : menu.abrir)}
        aria-expanded={open}
        aria-controls="nav-center"
      >
        <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
      </button>
    </nav>
  )
}
