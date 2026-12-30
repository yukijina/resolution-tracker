import { MARK_PATH } from './marks'
import { cellState, MONTH_INDEXES, progressText, type Resolution, type Today, yearScore } from './model'

const W = 1080
const PAD = 80
const ROW = 168
const INK = '#17203d'
const MUTED = '#56607d'
const DISPLAY = '"Bricolage Grotesque Variable", sans-serif'
const BODY = '"Figtree Variable", sans-serif'

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text
  const chars = [...text]
  while (chars.length && ctx.measureText(chars.join('') + '…').width > max) chars.pop()
  return chars.join('').trimEnd() + '…'
}

/** Draws titles and statuses only. Reasons and notes are personal, so they stay out. */
export async function drawShareCard(canvas: HTMLCanvasElement, year: number, list: Resolution[], today: Today) {
  await Promise.all([document.fonts.load(`800 40px ${DISPLAY}`), document.fonts.load(`600 30px ${BODY}`)])
  const top = 370
  canvas.width = W
  canvas.height = top + list.length * ROW + 10
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, canvas.height)
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, W, 290)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ffffff'
  ctx.font = `600 34px ${BODY}`
  ctx.fillText('My resolutions', PAD, 98)
  ctx.font = `800 150px ${DISPLAY}`
  ctx.fillText(String(year), PAD - 6, 230)

  const score = yearScore(list)
  if (score !== null) {
    ctx.textAlign = 'right'
    ctx.fillStyle = '#ffc531'
    ctx.fillText(`${score}%`, W - PAD, 230)
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 34px ${BODY}`
    ctx.fillText('Year so far', W - PAD, 98)
    ctx.textAlign = 'left'
  }

  const gap = 12
  const size = (W - PAD * 2 - gap * 11) / 12
  list.forEach((r, i) => {
    const y = top + i * ROW
    ctx.font = `600 26px ${BODY}`
    const progress = progressText(r)
    const progressWidth = ctx.measureText(progress).width
    ctx.fillStyle = MUTED
    ctx.fillText(progress, W - PAD - progressWidth, y)
    ctx.fillStyle = INK
    ctx.font = `700 38px ${DISPLAY}`
    ctx.fillText(fit(ctx, r.title, W - PAD * 2 - progressWidth - 30), PAD, y)

    for (const m of MONTH_INDEXES) {
      const state = cellState(r, m, today)
      const x = PAD + m * (size + gap)
      ctx.beginPath()
      ctx.roundRect(x, y + 24, size, size, 14)
      ctx.fillStyle = { on: '#2b59e0', off: '#fdeee9', done: '#ffc531', carried: '#fff3d1', open: '#e8edf5', future: '#e8edf5' }[state]
      ctx.fill()
      if (state !== 'on' && state !== 'off' && state !== 'done') continue
      const scale = (size * 0.6) / 24
      ctx.save()
      ctx.translate(x + size * 0.2, y + 24 + size * 0.2)
      ctx.scale(scale, scale)
      const path = new Path2D(MARK_PATH[state])
      if (state === 'done') {
        ctx.fillStyle = INK
        ctx.fill(path)
      } else {
        ctx.strokeStyle = state === 'on' ? '#ffffff' : '#c63a1e'
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke(path)
      }
      ctx.restore()
    }
  })
}
