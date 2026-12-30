import { useRef, useState } from 'react'
import { type CheckIn, monthCheckIns, monthName, type Resolution, type Status, STATUS_LABEL } from '../lib/model'
import { Icon } from './Icon'
import { Mark, MARK_STYLE } from './Mark'
import { closeDialog, Modal } from './Modal'
import { WeatherScene } from './WeatherScene'

interface Props {
  resolution: Resolution
  month: number
  onAdd: (status: Status, note: string) => void
  onEdit: (checkIn: CheckIn) => void
  onDelete: (checkInId: string) => void
  onClose: () => void
}

const OPTIONS: Status[] = ['on', 'off', 'done']

/** Lists the month's check-ins. An empty month goes straight to the form. */
export function CheckInDialog({ resolution, month, onAdd, onEdit, onDelete, onClose }: Props) {
  const entries = monthCheckIns(resolution, month)
  const [view, setView] = useState<'list' | 'add' | CheckIn>(entries.length > 0 ? 'list' : 'add')
  const addButton = useRef<HTMLButtonElement>(null)
  const editing = typeof view === 'object' ? view : undefined

  const removeEntry = (id: string) => {
    onDelete(id)
    if (entries.length === 1) setView('add')
    // The button that had focus is about to disappear.
    else addButton.current?.focus()
  }

  return (
    <Modal title={resolution.title} onClose={onClose}>
      {resolution.why && <p className="mt-1.5 break-words text-muted">{resolution.why}</p>}
      {view === 'list' ? (
        <div className="mt-5">
          <h3 className="font-semibold">{monthName(month)} {resolution.year} check-ins</h3>
          <ul className="mt-2 space-y-2">
            {entries.map((c, i) => (
              <li key={c.id} className="flex items-start gap-3 rounded-2xl border border-line p-3">
                <span className={`grid size-11 shrink-0 place-items-center rounded-full ${MARK_STYLE[c.status]}`}>
                  <Mark status={c.status} />
                </span>
                <div className="min-w-0 flex-1 self-center">
                  <p className="font-semibold">{STATUS_LABEL[c.status]}</p>
                  {c.note && <p className="text-sm break-words whitespace-pre-wrap text-muted">{c.note}</p>}
                </div>
                <div className="flex shrink-0">
                  <button type="button" className="icon-btn" title="Edit" onClick={() => setView(c)}
                    aria-label={`Edit check-in ${i + 1}, ${STATUS_LABEL[c.status]}`}><Icon name="edit" /></button>
                  <button type="button" className="icon-btn" title="Delete" onClick={() => removeEntry(c.id)}
                    aria-label={`Delete check-in ${i + 1}, ${STATUS_LABEL[c.status]}`}><Icon name="trash" /></button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-quiet" onClick={closeDialog}>Close</button>
            <button ref={addButton} type="button" className="btn btn-primary" onClick={() => setView('add')}>
              <Icon name="plus" />Add another check-in
            </button>
          </div>
        </div>
      ) : (
        <CheckInForm question={`How did ${monthName(month)} ${resolution.year} go?`} checkIn={editing}
          onSave={(status, note) => (editing ? onEdit({ ...editing, status, note }) : onAdd(status, note))}
          onBack={entries.length > 0 ? () => setView('list') : undefined} />
      )}
    </Modal>
  )
}

interface FormProps {
  question: string
  checkIn?: CheckIn
  onSave: (status: Status, note: string) => void
  /** Returns to the list. Without it, Cancel closes the dialog. */
  onBack?: () => void
}

function CheckInForm({ question, checkIn, onSave, onBack }: FormProps) {
  const [status, setStatus] = useState<Status | null>(checkIn?.status ?? null)
  const [note, setNote] = useState(checkIn?.note ?? '')
  return (
    <form method="dialog" className="mt-5 space-y-5" onSubmit={() => status && onSave(status, note.trim())}>
      <fieldset>
        <legend className="font-semibold">{question}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {OPTIONS.map((option) => (
            <label key={option}
              className="flex flex-col items-center gap-2 rounded-2xl border-2 border-line px-1 py-3 text-sm font-semibold transition-colors hover:border-muted has-checked:border-primary has-checked:bg-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
              <input type="radio" name="status" value={option} required className="sr-only"
                autoFocus={option === (checkIn?.status ?? 'on')}
                checked={status === option} onChange={() => setStatus(option)} />
              <WeatherScene status={option} />
              <span className="flex flex-col items-center gap-1 text-center max-[22.5rem]:text-xs sm:flex-row"><Mark status={option} className="size-3.5" />{STATUS_LABEL[option]}</span>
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
        <button type="button" className="btn btn-quiet" onClick={onBack ?? closeDialog}>{onBack ? 'Back' : 'Cancel'}</button>
        <button className="btn btn-primary">{checkIn ? 'Save changes' : 'Save check-in'}</button>
      </div>
    </form>
  )
}
