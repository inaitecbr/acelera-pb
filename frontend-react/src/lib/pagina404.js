/**
 * Página 404 (dist/404.html), gerada no build pelo vite.config.js.
 *
 * O site só tem uma página de verdade (index.html); as telas ficam depois do "#" (#ranking, #admin...).
 * Quem digita o endereço sem o "#" (ex.: /acelera-pb/admin) pede ao servidor um arquivo que não existe.
 * O GitHub Pages (e a Vercel) respondem com o 404.html, que leva a pessoa para o endereço com "#":
 *   /acelera-pb/admin          → /acelera-pb/#admin
 *   /acelera-pb/ranking?previa → /acelera-pb/?previa#ranking
 *   /acelera-pb/qualquer/coisa → /acelera-pb/#qualquer   (nome desconhecido: o site mostra a home)
 */

/** Endereço de destino. Precisa ser autocontida: o texto desta função vai para dentro do 404.html. */
export function destino404(base, caminho, busca, hash) {
  var resto = caminho.indexOf(base) === 0 ? caminho.slice(base.length) : caminho.replace(/^\/+/, '')
  var tela = resto.split('/')[0].replace(/\.html?$/, '')
  if (tela === 'index') tela = ''
  return base + (busca || '') + (tela ? '#' + tela : (hash || ''))
}

/** Conteúdo do 404.html para um base absoluto (ex.: "/acelera-pb/" ou "/"). */
export function html404(base) {
  const b = JSON.stringify(base)
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="robots" content="noindex" />
<title>Abrindo o site…</title>
<script>
var destino404 = ${destino404.toString()};
location.replace(destino404(${b}, location.pathname, location.search, location.hash))
</script>
</head>
<body>
<p>Abrindo o site… Se nada acontecer, <a href="${base}">clique aqui</a>.</p>
</body>
</html>
`
}
