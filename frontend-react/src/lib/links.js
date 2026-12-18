// Validação dos links digitados no admin.
//
// Exige https:// (ou mailto: onde e-mail faz sentido). Sem isso, o navegador trata o texto como
// um caminho dentro do próprio site: "google.com" vira ".../acelera-pb/google.com", que dá erro 404.

const RX_HTTPS = /^https:\/\/[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i
const RX_MAILTO = /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i

/** Mensagem de erro do link, ou '' se estiver certo. Link vazio é aceito quando `opcional`. */
export function erroDeLink(url, { email = false, opcional = true } = {}) {
  const v = String(url ?? '').trim()
  if (!v) return opcional ? '' : 'Preencha o endereço.'
  if (RX_HTTPS.test(v) || (email && RX_MAILTO.test(v))) return ''
  if (/^http:\/\//i.test(v)) return 'Use https:// (com “s”): http:// não é seguro e muitos navegadores bloqueiam.'
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `Para e-mail, escreva mailto:${v}`
  return email
    ? 'O endereço precisa começar com https:// (site) ou mailto: (e-mail). Ex.: https://inaitec.com.br'
    : 'O endereço precisa começar com https://. Ex.: https://calendar.app.google/...'
}

/** Todos os links inválidos dos dados, com o lugar onde estão (para bloquear a publicação). */
export function problemasDeLinks(dados) {
  const lista = []
  const r = dados.site?.rodape || {}
  if (erroDeLink(r.linkedin)) lista.push('Textos e imagens → Rodapé → Link do LinkedIn')
  if (erroDeLink(r.instagram)) lista.push('Textos e imagens → Rodapé → Link do Instagram')
  ;(r.links || []).forEach((l, i) => {
    if (erroDeLink(l.url, { email: true, opcional: false })) lista.push(`Textos e imagens → Rodapé → link ${i + 1} (“${l.texto || 'sem texto'}”)`)
  })
  for (const m of dados.mentores || []) {
    if (erroDeLink(m.calendarUrl)) {
      const aba = (m.programa || 'acelera') === 'tecnova' ? 'Mentores Tecnova' : 'Mentores'
      lista.push(`${aba} → ${m.nome || 'mentor sem nome'} → Link de agendamento`)
    }
  }
  return lista
}
