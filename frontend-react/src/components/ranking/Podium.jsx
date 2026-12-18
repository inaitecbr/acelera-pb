import { img, useDados } from '../../lib/dados'
import Icone from '../Icone'

/**
 * Pódio dos 3 primeiros. Toda a aparência fica no CSS (liquid-glass.css, seção
 * "Pódio"): cores e tamanhos de cada posição saem das classes rk3d-pod-1/2/3.
 */
function Persona({ startup }) {
  if (startup.persona || startup.foto) {
    return (
      <img
        className={`rk3d-persona-img${startup.persona ? '' : ' rk3d-persona-img--foto'}`}
        src={img(startup.persona || startup.foto)}
        alt=""
      />
    )
  }
  return (
    <div className="rk3d-persona-vazia">
      <div className="rk3d-persona-inicial">{startup.name?.trim()?.slice(0, 1).toUpperCase() || 'A'}</div>
    </div>
  )
}

function PodCard({ startup, rank }) {
  const { ui, t, pontos, nomeStartup } = useDados()
  const nome = nomeStartup(startup)
  return (
    <div className={`rk3d-pod rk3d-pod-${rank}`}>
      <div className="rk3d-pod-fumaca" aria-hidden="true" />

      <div className="rk3d-pod-copy">
        <div className="rk3d-pod-lugar">
          <Icone nome="medalha" /> {t(ui.ranking.podio[rank - 1] ?? `${rank}º`)}
        </div>
        <div className="rk3d-pod-nome" title={nome}>{nome}</div>
        <div className="rk3d-pod-pts">
          {pontos(startup.pts)}
          <span>{t(ui.ranking.pts)}</span>
        </div>
      </div>

      <div className="rk3d-persona">
        <div className="rk3d-persona-sombra" aria-hidden="true" />
        <div className="rk3d-persona-brilho" aria-hidden="true" />
        <Persona startup={startup} />
      </div>
    </div>
  )
}

export default function Podium({ top3 }) {
  const { ui, t, pontos, nomeStartup } = useDados()
  if (!top3?.length) return null

  const order = top3.length >= 3 ? [2, 1, 3] : top3.length === 2 ? [2, 1] : [1]

  return (
    <div className="rk3d-podium" id="podium-area" role="list" aria-label={t(ui.ranking.titulo)}>
      {order.map((rank) => {
        const startup = top3[rank - 1]
        if (!startup) return null
        return (
          <div key={startup.id} role="listitem" aria-label={`${t(ui.ranking.podio[rank - 1] ?? `${rank}º`)}: ${nomeStartup(startup)}, ${pontos(startup.pts)} ${t(ui.ranking.pts)}`}>
            <PodCard startup={startup} rank={rank} />
          </div>
        )
      })}
    </div>
  )
}
