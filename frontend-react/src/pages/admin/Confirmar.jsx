import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

/**
 * Caixa de confirmação do próprio painel, no lugar do window.confirm do navegador.
 *
 * Uso, em qualquer aba:
 *   const confirmar = useConfirmar()
 *   if (!(await confirmar({ titulo: 'Excluir "X"?', botao: 'Excluir', perigo: true }))) return
 *
 * Usa o elemento <dialog> do navegador: ele prende o foco dentro da caixa,
 * fecha com Esc (vale como "Cancelar") e é anunciado por leitores de tela.
 */
const Contexto = createContext(null)

export function useConfirmar() {
  const confirmar = useContext(Contexto)
  if (!confirmar) throw new Error('useConfirmar precisa estar dentro de <ConfirmarProvider>.')
  return confirmar
}

export function ConfirmarProvider({ children }) {
  const [pedido, setPedido] = useState(null)
  const dialogo = useRef(null)
  const resolver = useRef(null)

  const confirmar = useCallback(opcoes => new Promise(resolve => {
    resolver.current?.(false) // um pedido anterior sem resposta conta como "Cancelar"
    resolver.current = resolve
    setPedido(opcoes)
  }), [])

  useEffect(() => {
    const d = dialogo.current
    if (pedido && d && !d.open) d.showModal()
  }, [pedido])

  const responder = resposta => {
    resolver.current?.(resposta)
    resolver.current = null
    dialogo.current?.open && dialogo.current.close()
    setPedido(null)
  }

  return (
    <Contexto.Provider value={confirmar}>
      {children}
      <dialog ref={dialogo} className="adm-dialogo" aria-labelledby="adm-dialogo-titulo"
        onCancel={e => { e.preventDefault(); responder(false) }}>
        {pedido && (
          <>
            <h4 id="adm-dialogo-titulo">{pedido.titulo}</h4>
            {pedido.mensagem && <p>{pedido.mensagem}</p>}
            <div className="factions">
              <button type="button" className="btn-c" onClick={() => responder(false)} autoFocus={pedido.perigo}>
                {pedido.cancelar || 'Cancelar'}
              </button>
              <button type="button" className={pedido.perigo ? 'btn-s btn-perigo' : 'btn-s'} onClick={() => responder(true)} autoFocus={!pedido.perigo}>
                {pedido.botao || 'Confirmar'}
              </button>
            </div>
          </>
        )}
      </dialog>
    </Contexto.Provider>
  )
}
