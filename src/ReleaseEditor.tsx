import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { X } from 'lucide-react'
import { formats, statuses, type Release } from './releases'

type Props = {
  release: Release | null
  today: string
  onSave: (release: Release) => void
  onClose: () => void
}

export default function ReleaseEditor({ release, today, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
    title.current?.focus()
  }, [])

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('title')).trim()
    if (!name) {
      setError('Enter a release title.')
      title.current?.focus()
      return
    }
    try {
      onSave({
        id: release?.id ?? crypto.randomUUID(),
        title: name,
        date: String(fields.get('date')),
        format: fields.get('format') as Release['format'],
        status: fields.get('status') as Release['status'],
        next: String(fields.get('next')).trim(),
      })
      dialog.current?.close()
    } catch {
      setError('Could not save in this browser. Check that local storage is available and try again.')
    }
  }

  return <dialog ref={dialog} className="editor" aria-labelledby="editor-title" onClose={onClose}>
    <div className="editor-head">
      <h2 id="editor-title">{release ? 'Edit release' : 'Add release'}</h2>
      <button className="icon-button" type="button" aria-label="Close editor" onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button>
    </div>
    <form onSubmit={save}>
      <label>Title<input name="title" ref={title} required maxLength={90} defaultValue={release?.title} placeholder="e.g. Glass Hours" /></label>
      <div className="editor-pair">
        <label>Format<select name="format" defaultValue={release?.format}>{formats.map(option => <option key={option}>{option}</option>)}</select></label>
        <label>Target date<input name="date" type="date" required min="1900-01-01" max="9999-12-31" defaultValue={release?.date ?? today} /></label>
      </div>
      <label>Status<select name="status" defaultValue={release?.status}>{statuses.map(option => <option key={option}>{option}</option>)}</select></label>
      <label>Next step <span className="optional">(optional)</span><input name="next" maxLength={120} defaultValue={release?.next} placeholder="e.g. Upload subtitles" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="editor-actions">
        <button className="secondary" type="button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="primary" type="submit">{release ? 'Save changes' : 'Add release'}</button>
      </div>
    </form>
  </dialog>
}
