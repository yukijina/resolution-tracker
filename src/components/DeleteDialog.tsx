import { counts, type Resolution } from '../lib/model'
import { closeDialog, Modal } from './Modal'

interface Props {
  resolution: Resolution
  onDelete: () => void
  onClose: () => void
}

export function DeleteDialog({ resolution, onDelete, onClose }: Props) {
  const { total } = counts(resolution)
  return (
    <Modal title={`Delete “${resolution.title}”?`} onClose={onClose}>
      <p className="mt-3 text-muted">
        {total > 0 && `This also deletes its ${total} check-in${total === 1 ? '' : 's'} and any notes. `}
        You can't undo this.
      </p>
      <form method="dialog" className="mt-6 flex justify-end gap-2" onSubmit={onDelete}>
        <button type="button" className="btn btn-quiet" onClick={closeDialog}>Cancel</button>
        <button className="btn btn-danger">Delete</button>
      </form>
    </Modal>
  )
}
