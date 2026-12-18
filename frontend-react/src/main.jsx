import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import ErrorBoundary, { ErroSite } from './components/ErrorBoundary'
import './acelera-nav.css'
import './liquid-glass.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Última proteção: erro ao montar os dados (antes de qualquer página). */}
    <ErrorBoundary fallback={<ErroSite />}>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
