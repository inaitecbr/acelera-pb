import { Component } from 'react'

/**
 * Se algo dentro dele der erro ao desenhar a tela, mostra `fallback` no lugar de deixar a página em branco.
 * O React só permite isso com componente de classe (não existe versão com hooks).
 *
 * Os textos de erro ficam no código, e não no site.json, de propósito: se o erro vier justamente
 * de um dado malformado, a mensagem não pode depender desse dado para aparecer.
 *
 * `fallback` pode ser um elemento ou uma função ({ erro, tentarDeNovo }) => elemento.
 * Para limpar o erro ao mudar de página/aba, use `key` (ex.: key={page}).
 */
export default class ErrorBoundary extends Component {
  state = { erro: null }

  static getDerivedStateFromError(erro) {
    return { erro }
  }

  componentDidCatch(erro, info) {
    // Fica no console do navegador (F12) para quem for investigar.
    console.error('Erro capturado:', erro, info?.componentStack)
  }

  tentarDeNovo = () => this.setState({ erro: null })

  render() {
    const { erro } = this.state
    if (!erro) return this.props.children
    const { fallback = null } = this.props
    return typeof fallback === 'function' ? fallback({ erro, tentarDeNovo: this.tentarDeNovo }) : fallback
  }
}

/** Mensagem do site público. */
export function ErroSite() {
  return (
    <div className="erro-site" role="alert">
      <h2>Esta parte do site não carregou</h2>
      <p>Recarregue a página. Se o problema continuar, avise a equipe do programa.</p>
      <button className="btn-p" onClick={() => window.location.reload()}>Recarregar a página</button>
    </div>
  )
}
