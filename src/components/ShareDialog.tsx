import { useEffect, useRef, useState } from 'react'
import { type Resolution, summaryText, type Today } from '../lib/model'
import { drawShareCard } from '../lib/shareCard'
import { closeDialog, Modal } from './Modal'

interface Props {
  year: number
  resolutions: Resolution[]
  today: Today
  onClose: () => void
}

export function ShareDialog({ year, resolutions, today, onClose }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const text = summaryText(year, resolutions)

  useEffect(() => {
    let stale = false
    const el = canvas.current
    if (!el) return
    drawShareCard(el, year, resolutions, today)
      .then(() => new Promise<Blob | null>((resolve) => el.toBlob(resolve, 'image/png')))
      .then((blob) => {
        if (stale) return
        if (blob) setFile(new File([blob], `resolutions-${year}.png`, { type: 'image/png' }))
        else setMessage("The image couldn't be created. You can still copy the text.")
      })
      .catch(() => {
        if (!stale) setMessage("The image couldn't be created. You can still copy the text.")
      })
    return () => { stale = true }
  }, [year, resolutions, today])

  const canShare = file !== null && !!navigator.canShare?.({ files: [file] })

  const share = async () => {
    if (!file) return
    try {
      await navigator.share({ files: [file] })
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) {
        setMessage("Sharing didn't work. Try downloading the image.")
      }
    }
  }

  const download = () => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Image downloaded.')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Text copied.')
    } catch {
      setMessage("Your browser blocked copying. Try downloading the image.")
    }
  }

  return (
    <Modal title={`Share your ${year}`} onClose={onClose}>
      <p className="mt-1.5 text-muted">Shows titles and statuses. Your reasons and notes stay private.</p>
      <canvas ref={canvas} role="img" aria-label={text}
        className="mx-auto mt-4 max-h-[50dvh] max-w-full rounded-2xl border border-line" />
      <p role="status" className="mt-3 min-h-6 text-sm font-semibold">{message}</p>
      <div className="mt-1 flex flex-wrap justify-end gap-2">
        <button type="button" className="btn btn-quiet" onClick={closeDialog}>Close</button>
        <button type="button" className="btn btn-quiet" onClick={copy}>Copy text</button>
        <button type="button" className={`btn ${canShare ? 'btn-quiet' : 'btn-primary'}`} disabled={!file} onClick={download}>
          Download image
        </button>
        {canShare && <button type="button" className="btn btn-primary" onClick={share}>Share</button>}
      </div>
    </Modal>
  )
}
