import { MARK_PATH } from './marks'
import { cellState, MONTH_INDEXES, progressText, type Resolution, type Today, yearScore } from './model'

const W = 1080
const PAD = 80
const ROW = 168
const INK = '#131d22'
const MUTED = '#3f484e'
const DISPLAY = '"Bricolage Grotesque Variable", sans-serif'
const BODY = '"Figtree Variable", sans-serif'

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text
  const chars = [...text]
  while (chars.length && ctx.measureText(chars.join('') + '…').width > max) chars.pop()
  return chars.join('').trimEnd() + '…'
}

const SUN = { x: W - 210, y: 160, r: 100 }

function drawSunrise(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340)
  sky.addColorStop(0, '#fdfcdc')
  sky.addColorStop(1, '#fed9b7')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, 340)

  ctx.strokeStyle = '#f07167'
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    const end = i % 2 ? 126 : 138
    ctx.beginPath()
    ctx.moveTo(SUN.x + Math.cos(a) * 116, SUN.y + Math.sin(a) * 116)
    ctx.lineTo(SUN.x + Math.cos(a) * end, SUN.y + Math.sin(a) * end)
    ctx.stroke()
  }
  ctx.fillStyle = '#f07167'
  ctx.beginPath()
  ctx.arc(SUN.x, SUN.y, SUN.r, 0, Math.PI * 2)
  ctx.fill()

  const waves: [string, number, number][] = [['#00afb9', 268, -26], ['#0081a7', 290, 24], ['#006482', 315, -18]]
  for (const [color, y, bend] of waves) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(W / 3, y + bend, (W * 2) / 3, y - bend, W, y)
    ctx.lineTo(W, 340)
    ctx.lineTo(0, 340)
    ctx.fill()
  }
}

/** Draws titles and statuses only. Reasons and notes are personal, so they stay out. */
export async function drawShareCard(canvas: HTMLCanvasElement, year: number, list: Resolution[], today: Today) {
  await Promise.all([document.fonts.load(`800 40px ${DISPLAY}`), document.fonts.load(`600 30px ${BODY}`)])
  const top = 420
  canvas.width = W
  canvas.height = top + list.length * ROW + 10
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, canvas.height)
  drawSunrise(ctx)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = INK
  ctx.font = `600 34px ${BODY}`
  ctx.fillText('My resolutions', PAD, 98)
  ctx.font = `800 150px ${DISPLAY}`
  ctx.fillText(String(year), PAD - 6, 230)

  const score = yearScore(list)
  if (score !== null) {
    ctx.textAlign = 'center'
    ctx.font = `800 72px ${DISPLAY}`
    ctx.fillText(`${score}%`, SUN.x, SUN.y + 18)
    ctx.font = `600 26px ${BODY}`
    ctx.fillText('so far', SUN.x, SUN.y + 52)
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
      ctx.roundRect(x, y + 24, size, size, 20)
      ctx.fillStyle = { on: '#e1f4ff', off: '#fed9b7', done: '#c5faff', carried: '#e8fdff', open: '#fdfcdc', future: '#fdfcdc' }[state]
      ctx.fill()
      ctx.strokeStyle = { on: '#0081a7', off: '#f07167', done: '#00afb9', carried: '#99dfe3', open: '#dae4eb', future: '#dae4eb' }[state]
      ctx.lineWidth = 2
      ctx.stroke()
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
        ctx.strokeStyle = INK
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke(path)
      }
      ctx.restore()
    }
  })
}
