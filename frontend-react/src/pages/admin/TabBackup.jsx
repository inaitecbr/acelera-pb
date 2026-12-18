import { ARQUIVOS_DADOS } from '../../lib/github'
import { completarDados } from '../../lib/dados'
import { useConfirmar } from './Confirmar'

export default function TabBackup({ dados, setDados, showToast }) {
  const confirmar = useConfirmar()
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
    file.text().then(async txt => {
      const d = JSON.parse(txt)
      if (!ARQUIVOS_DADOS.every(k => d[k])) throw new Error('arquivo não é um backup deste site')
      if (!(await confirmar({
        titulo: 'Substituir tudo pelos dados do backup?',
        mensagem: 'O que está no painel agora é trocado pelo conteúdo do arquivo. Só vai para o site depois de publicar.',
        botao: 'Substituir', perigo: true,
      }))) return
      setDados(completarDados(d))
      showToast('Backup carregado. Confira e publique.')
    }).catch(err => showToast('Não foi possível ler o backup: ' + err.message))
  }

  return (
    <div className="asec on">
      <div className="fc">
        <h4>Backup</h4>
        <p className="adm-dica u-mb-1">
          Baixa um arquivo com tudo o que está no painel: edição, startups, pontos, mentores e workshops (fotos novas inclusas).
          Toda publicação também fica guardada no histórico do GitHub, então dá para recuperar qualquer versão antiga.
        </p>
        <div className="factions">
          <button className="btn-s" onClick={baixar}>Baixar backup</button>
          <label className="btn-c">
            Restaurar backup…
            <input type="file" accept="application/json,.json" className="u-oculto" onChange={restaurar} />
          </label>
        </div>
      </div>
    </div>
  )
}
