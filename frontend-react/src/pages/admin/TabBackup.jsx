import { ARQUIVOS_DADOS } from '../../lib/github'
import { completarDados } from '../../lib/dados'

export default function TabBackup({ dados, setDados, showToast }) {
  function baixar() {
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `acelera-backup-${dados.edicao.edicao}a-edicao-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function restaurar(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    file.text().then(txt => {
      const d = JSON.parse(txt)
      if (!ARQUIVOS_DADOS.every(k => d[k])) throw new Error('arquivo não é um backup deste site')
      if (!window.confirm('Substituir tudo pelos dados do backup? (Só vai para o site depois de publicar.)')) return
      setDados(completarDados(d))
      showToast('Backup carregado. Confira e publique.')
    }).catch(err => showToast('Não foi possível ler o backup: ' + err.message))
  }

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Backup</h4>
        <p className="adm-dica" style={{ marginBottom: '1rem' }}>
          Baixa um arquivo com tudo o que está no painel: edição, startups, pontos, mentores e workshops (fotos novas inclusas).
          Toda publicação também fica guardada no histórico do GitHub, então dá para recuperar qualquer versão antiga.
        </p>
        <div className="factions">
          <button className="btn-s" onClick={baixar}>Baixar backup</button>
          <label className="btn-c" style={{ cursor: 'pointer' }}>
            Restaurar backup…
            <input type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={restaurar} />
          </label>
        </div>
      </div>
    </div>
  )
}
