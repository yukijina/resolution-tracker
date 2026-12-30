import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Native dialog: the browser handles the focus trap, Escape and returning focus.
 * Close it with <form method="dialog"> or closeDialog, never by unmounting it.
 */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border-t-8 border-teal bg-sheet p-5 text-ink sm:p-6">
      <h2 id={titleId} className="font-display text-2xl font-bold text-balance">{title}</h2>
      {children}
    </dialog>
  )
}

export const closeDialog = (e: { currentTarget: Element }) =>
  e.currentTarget.closest('dialog')?.close()
