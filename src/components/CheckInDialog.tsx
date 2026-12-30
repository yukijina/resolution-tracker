import { useState } from 'react'
import { type CheckIn, monthName, type Resolution, type Status, STATUS_LABEL } from '../lib/model'
import { Mark, MARK_STYLE } from './Mark'
import { closeDialog, Modal } from './Modal'

interface Props {
  resolution: Resolution
  month: number
  onSave: (checkIn: CheckIn | null) => void
  onClose: () => void
}

const OPTIONS: Status[] = ['on', 'off', 'done']

export function CheckInDialog({ resolution, month, onSave, onClose }: Props) {
  const existing = resolution.checkIns[month]
  const [status, setStatus] = useState<Status | null>(existing?.status ?? null)
  const [note, setNote] = useState(existing?.note ?? '')
  return (
    <Modal title={resolution.title} onClose={onClose}>
      {resolution.why && <p className="mt-1.5 break-words text-muted">{resolution.why}</p>}
      <form method="dialog" className="mt-5 space-y-5"
        onSubmit={() => status && onSave({ status, note: note.trim() })}>
        <fieldset>
          <legend className="font-semibold">How did {monthName(month)} {resolution.year} go?</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {OPTIONS.map((option) => (
              <label key={option}
                className="flex flex-col items-center gap-2 rounded-2xl border-2 border-line px-1 py-3 text-sm font-semibold transition-colors hover:border-muted has-checked:border-primary has-checked:bg-tint-sky has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                <input type="radio" name="status" value={option} required className="sr-only"
                  checked={status === option} onChange={() => setStatus(option)} />
                <span className={`grid size-12 place-items-center rounded-full ${MARK_STYLE[option]}`}>
                  <Mark status={option} />
                </span>
                {STATUS_LABEL[option]}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block font-semibold">
          Note <span className="font-normal text-muted">(optional)</span>
          <textarea className="field font-normal" rows={3} maxLength={280} value={note}
            onChange={(e) => setNote(e.target.value)} placeholder="What helped, or what got in the way?" />
        </label>
        <div className="flex flex-wrap justify-end gap-2">
          {existing && (
            <button type="button" className="btn mr-auto px-2 text-danger underline underline-offset-4"
              onClick={(e) => { onSave(null); closeDialog(e) }}>
              Clear
            </button>
          )}
          <button type="button" className="btn btn-quiet" onClick={closeDialog}>Cancel</button>
          <button className="btn btn-primary">Save check-in</button>
        </div>
      </form>
    </Modal>
  )
}
