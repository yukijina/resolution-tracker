import { useState } from 'react'
import type { Resolution } from '../lib/model'
import { closeDialog, Modal } from './Modal'

interface Props {
  year: number
  resolution?: Resolution
  initialTitle?: string
  onSave: (title: string, why: string) => void
  onClose: () => void
}

export function ResolutionDialog({ year, resolution, initialTitle = '', onSave, onClose }: Props) {
  const [title, setTitle] = useState(resolution?.title ?? initialTitle)
  const [why, setWhy] = useState(resolution?.why ?? '')
  return (
    <Modal title={resolution ? 'Edit resolution' : `New resolution for ${year}`} onClose={onClose}>
      <form method="dialog" className="mt-5 space-y-4" onSubmit={() => onSave(title.trim(), why.trim())}>
        <label className="block font-semibold">
          Resolution
          <input className="field font-normal" value={title} onChange={(e) => setTitle(e.target.value)}
            required pattern=".*\S.*" title="Enter a resolution" maxLength={80} placeholder="Run a 10K" autoComplete="off" />
        </label>
        <label className="block font-semibold">
          Why it matters to you
          <textarea className="field font-normal" value={why} onChange={(e) => setWhy(e.target.value)}
            required rows={3} maxLength={240} placeholder="You'll see this at every check-in" />
        </label>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn btn-quiet" onClick={closeDialog}>Cancel</button>
          <button className="btn btn-primary">{resolution ? 'Save changes' : 'Add resolution'}</button>
        </div>
      </form>
    </Modal>
  )
}
