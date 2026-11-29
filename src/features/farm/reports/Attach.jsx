import { useEffect, useRef, useState } from 'react'
import { t } from '../../../strings/en'
import { fmtSize } from '../../../lib/report'
import { Icon } from '../../../components/icons'

const MAX = 5, LIMIT = 2 * 1024 * 1024
// Attach image or file: up to 5 files, 2 MB each. Files stay in the browser: only name, type and size are kept, image previews use temporary object URLs.
export default function Attach({ files, onChange }) {
  const ref = useRef(null), live = useRef(files), [errs, setErrs] = useState([])
  live.current = files
  useEffect(() => () => live.current.forEach((x) => x.url && URL.revokeObjectURL(x.url)), [])
  const pick = (e) => {
    const list = [...e.target.files], out = [...files], bad = []
    e.target.value = ''
    list.forEach((f) => {
      if (out.length >= MAX) { if (!bad.includes(t.composer.errCount)) bad.push(t.composer.errCount); return }
      if (f.size > LIMIT) { bad.push(t.composer.errSize(f.name)); return }
      out.push({ id: `${Date.now()}-${out.length}`, name: f.name, type: f.type || '', size: f.size, url: f.type.startsWith('image/') ? URL.createObjectURL(f) : null })
    })
    setErrs(bad); onChange(out)
  }
  const drop = (x) => { if (x.url) URL.revokeObjectURL(x.url); setErrs([]); onChange(files.filter((y) => y.id !== x.id)) }
  return <div className="field">
    <div className="flex"><button type="button" className="btn" onClick={() => ref.current.click()} disabled={files.length >= MAX}><Icon n="paperclip" size={18} />{t.composer.attachBtn}</button><span className="cap">{t.composer.attachCount(files.length)}</span>
      <input ref={ref} type="file" multiple hidden onChange={pick} /></div>
    <span className="cap">{t.composer.attachHint}</span>
    {errs.map((m) => <p className="form-err" role="alert" key={m}>{m}</p>)}
    {files.length > 0 && <ul className="list">{files.map((x) => <li key={x.id} className="file-row">
      {x.url ? <img className="file-th" src={x.url} alt="" width="40" height="40" /> : <span className="file-th ico"><Icon n={x.type.startsWith('image/') ? 'image' : 'file'} size={20} /></span>}
      <span className="nm">{x.name}</span><span className="cap">{fmtSize(x.size)}</span>
      <button type="button" className="btn icon" onClick={() => drop(x)} aria-label={t.composer.attachRemove(x.name)}><Icon n="close" size={18} /></button></li>)}</ul>}
  </div>
}
