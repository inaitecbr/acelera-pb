import { useState, useId } from 'react'
import PhotoCropModal from '../../components/PhotoCropModal'
import { img } from '../../lib/dados'
import Icone, { ICONES_CARTAO, nomeDoIcone } from '../../components/Icone'

/** Descrição do campo (abaixo do rótulo): o que é e onde aparece no site. */
function Descricao({ id, texto }) {
  return texto ? <small className="adm-desc" id={id}>{texto}</small> : null
}

/**
 * Campo com rótulo e descrição. `tipo="textarea"` vira caixa de texto grande.
 * `erro`: mensagem em vermelho abaixo do campo (ex.: link inválido).
 * `limite`: tamanho sugerido em caracteres. Mostra um contador; passar do limite
 * não impede de publicar, só avisa que o texto pode ser cortado ou desalinhar o layout.
 * `usados`: quando o limite vale para mais de um campo juntos (ex.: as duas partes do título).
 */
export function Campo({ label, valor, onChange, tipo = 'text', dica, erro, limite, usados, ...resto }) {
  const id = useId()
  const qtd = usados ?? String(valor ?? '').length
  const passou = limite && qtd > limite
  const descritores = [dica && `${id}-d`, erro && `${id}-e`, limite && `${id}-l`].filter(Boolean).join(' ')
  const props = {
    id, className: `fc-inp${erro ? ' fc-inp--erro' : ''}`, value: valor ?? '',
    'aria-describedby': descritores || undefined,
    'aria-invalid': erro ? true : undefined,
    onChange: e => onChange(tipo === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value),
    ...resto,
  }
  return (
    <div className="fg">
      <label className="fl" htmlFor={id}>{label}</label>
      <Descricao id={`${id}-d`} texto={dica} />
      {tipo === 'textarea'
        ? <textarea rows={3} {...props} />
        : <input type={tipo} {...props} />}
      {erro && <small className="adm-erro" id={`${id}-e`} role="alert">{erro}</small>}
      {limite && (
        <small className={`adm-limite${passou ? ' adm-limite--passou' : ''}`} id={`${id}-l`}>
          {qtd} de {limite} caracteres sugeridos{usados !== undefined && ' (somando as duas partes)'}
          {passou && ' — textos maiores podem ser cortados ou desalinhar o layout'}
        </small>
      )}
    </div>
  )
}

/**
 * Escolha de ícone (cartões do "Sobre"): uma grade de botões, um por ícone.
 * Valores antigos com emoji aparecem já marcados no ícone equivalente.
 */
export function SeletorIcone({ label, valor, onChange, dica }) {
  const id = useId()
  const atual = nomeDoIcone(valor)
  return (
    <div className="fg">
      <span className="fl" id={`${id}-l`}>{label}</span>
      <Descricao id={`${id}-d`} texto={dica} />
      <div className="adm-icones" role="radiogroup" aria-labelledby={`${id}-l`} aria-describedby={dica ? `${id}-d` : undefined}>
        {ICONES_CARTAO.map(([nome, rotulo]) => (
          <button key={nome} type="button" role="radio" aria-checked={atual === nome} title={rotulo} aria-label={rotulo}
            className={`adm-icone${atual === nome ? ' on' : ''}`} onClick={() => onChange(nome)}>
            <Icone nome={nome} />
          </button>
        ))}
      </div>
    </div>
  )
}

export function Selecao({ label, valor, onChange, opcoes, dica }) {
  const id = useId()
  return (
    <div className="fg">
      <label className="fl" htmlFor={id}>{label}</label>
      <Descricao id={`${id}-d`} texto={dica} />
      <select id={id} className="fc-inp" value={valor} onChange={e => onChange(e.target.value)} aria-describedby={dica ? `${id}-d` : undefined}>
        {opcoes.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

const LIMITE_MB = 1.5

/** Reduz a imagem para no máximo `lado` px no maior lado e devolve um JPG (data URL). */
function reduzir(dataUrl, lado) {
  return new Promise((resolve, reject) => {
    const im = new Image()
    im.onload = () => {
      const k = Math.min(1, lado / Math.max(im.width, im.height))
      const c = document.createElement('canvas')
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k)
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', 0.82))
    }
    im.onerror = () => reject(new Error('Formato de imagem não suportado. Use JPG ou PNG.'))
    im.src = dataUrl
  })
}

/**
 * Foto com recorte quadrado (300×300 JPG).
 * `semCorte`: envia o arquivo como está (ex.: PNG com fundo transparente do pódio).
 */
export function FotoInput({ label = 'Foto', valor, onChange, redondo = true, semCorte = false, maxLado, showToast, dica }) {
  const id = useId()
  const [cropSrc, setCropSrc] = useState(null)

  function onArquivo(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (semCorte && !maxLado && file.size > LIMITE_MB * 1024 * 1024) {
      showToast?.(`Imagem grande demais (máx. ${LIMITE_MB} MB). Diminua a imagem e tente de novo.`)
      return
    }
    const reader = new FileReader()
    reader.onload = ev => {
      if (maxLado) reduzir(ev.target.result, maxLado).then(onChange).catch(err => showToast?.(err.message))
      else if (semCorte) onChange(ev.target.result)
      else setCropSrc(ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="fg fg--foto">
      <span className="fl">{label}</span>
      <Descricao id={`${id}-d`} texto={dica} />
      <div className="foto-upload-wrap">
        <div className={`foto-preview${semCorte ? ' foto-preview--inteira' : ''}`} style={valor ? { '--foto': `url(${img(valor)})` } : undefined}>
          {!valor && <span className="foto-preview-ph">Sem foto</span>}
        </div>
        <div className="foto-upload-actions">
          <label className="btn-upload" htmlFor={id}><Icone nome="pasta" /> Escolher arquivo</label>
          <input type="file" id={id} accept="image/png,image/jpeg,image/webp" className="u-oculto" onChange={onArquivo} />
          {valor && <button type="button" className="ab del" onClick={() => onChange('')}>Remover</button>}
        </div>
      </div>
      {cropSrc && (
        <PhotoCropModal
          src={cropSrc}
          onConfirm={b64 => { onChange(b64); setCropSrc(null) }}
          onCancel={() => setCropSrc(null)}
          onError={err => showToast?.(err?.message || 'Erro ao processar a imagem.')}
        />
      )}
    </div>
  )
}

/** Cabeçalho de aba com contador e botão "+ Novo". */
export function Cabecalho({ texto, botao, onNovo }) {
  return (
    <div className="fc adm-cab">
      <span>{texto}</span>
      {onNovo && <button className="btn-add u-m0" onClick={onNovo}>{botao}</button>}
    </div>
  )
}

/** Remove/edita item de uma lista por id. */
export const salvarItem = (lista, item) =>
  lista.some(x => x.id === item.id) ? lista.map(x => (x.id === item.id ? item : x)) : [...lista, item]
export const removerItem = (lista, id) => lista.filter(x => x.id !== id)
