import { Fragment } from 'react'

/** Texto editável no admin: **negrito** vira <strong> e Enter vira quebra de linha. */
export default function Rico({ texto }) {
  return String(texto ?? '').split('\n').map((linha, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {linha.split(/\*\*(.+?)\*\*/g).map((parte, j) => (j % 2 ? <strong key={j}>{parte}</strong> : parte))}
    </Fragment>
  ))
}
