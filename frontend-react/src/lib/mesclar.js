// Mescla os dados publicados por cima dos padrões (src/padroes/).
//
// Serve para que uma chave nova adicionada ao código (ex.: um texto novo da interface)
// não derrube o site antes de alguém publicar de novo pelo admin: enquanto o JSON publicado
// não tem a chave, vale o padrão.
//
// Regras:
// - objeto + objeto: mescla chave por chave (as chaves que só existem no publicado são mantidas);
// - lista publicada: substitui a lista do padrão inteira (não mistura itens);
// - valor publicado ausente, null, ou de tipo diferente do padrão: usa o padrão;
// - texto vazio ("") é um valor válido: a pessoa apagou de propósito.
//
// Não depende de React nem do Vite.

const tipo = v => (v === null ? 'null' : Array.isArray(v) ? 'lista' : typeof v)

export function mesclar(padrao, publicado) {
  if (publicado === undefined || publicado === null) return padrao
  if (padrao === undefined || padrao === null) return publicado
  if (tipo(padrao) !== tipo(publicado)) return padrao
  if (tipo(padrao) !== 'object') return publicado
  const saida = { ...padrao }
  for (const chave of Object.keys(publicado)) saida[chave] = mesclar(padrao[chave], publicado[chave])
  return saida
}
