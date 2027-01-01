/**
 * Draws the low-poly illustrations: models each one in 3D, shades every facet by one shared light,
 * and writes the result as a plain SVG. Run `npm run art` after changing a model.
 */
import { writeFileSync } from 'node:fs'

const LIGHT = unit([0.55, 0.75, 0.55])
const PITCH = 0.3
const C = {
  white: '#ffffff', pink: '#f77fbd', yellow: '#fcd62b', hull: '#1287e0', window: '#3aa5f0',
  deep: '#0f6cba', gold: '#f9b81a', cloud: '#edf5ff', foam: '#f4faff',
}
/** What a colour turns into in full shadow. Anything else darkens towards navy. */
const SHADOW = {
  [C.white]: '#a9c3e4', [C.cloud]: '#a3bfe3', [C.foam]: '#b5d3f0', [C.pink]: '#c9438f',
  [C.yellow]: '#e08f00', [C.gold]: '#d97a00', [C.hull]: '#0b4fa0', [C.window]: '#1668b8',
}

function unit(v) {
  const l = Math.hypot(...v) || 1
  return v.map((n) => n / l)
}
const minus = (a, b) => a.map((n, i) => n - b[i])
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t)

/** Seeded, so a rebuild gives the same picture. */
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const jitter = (n) => (random() - 0.5) * 2 * n

const place = ({ yaw = 0, at = [0, 0, 0], scale = 1 }) => ([x, y, z]) => [
  (x * Math.cos(yaw) + z * Math.sin(yaw)) * scale + at[0],
  y * scale + at[1],
  (-x * Math.sin(yaw) + z * Math.cos(yaw)) * scale + at[2],
]
const moved = (faces, where) => faces.map((f) => ({ ...f, p: f.p.map(place(where)) }))

/** Camera looks slightly down. Returns screen x, screen y and nearness. */
const view = ([x, y, z]) => [
  x, -(y * Math.cos(PITCH) - z * Math.sin(PITCH)), y * Math.sin(PITCH) + z * Math.cos(PITCH),
]

function shade(hex, normal) {
  const light = 0.4 + 0.78 * Math.max(0, dot(normal, LIGHT)) + jitter(0.035)
  const base = rgb(hex)
  const dark = SHADOW[hex] ? rgb(SHADOW[hex]) : mix(base, [10, 60, 140], 0.6)
  const c = light < 1 ? mix(dark, base, light) : mix(base, [255, 255, 255], (light - 1) * 2)
  return '#' + c.map((n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')).join('')
}

/** One solid, farthest facets first. Solids facing away from the camera are skipped unless `thin`. */
function draw(faces, { thin = false } = {}) {
  return faces
    .map((f) => {
      const s = f.p.map(view)
      const area = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (s[1][1] - s[0][1])
      let n = unit(cross(minus(f.p[1], f.p[0]), minus(f.p[2], f.p[0])))
      if (area > 0) {
        if (!thin) return null
        n = n.map((v) => -v)
      }
      return { s, near: s.reduce((t, q) => t + q[2], 0) / s.length, fill: shade(f.c, n) }
    })
    .filter(Boolean)
    .sort((a, b) => a.near - b.near)
    .map(({ s, fill }) => `<path fill="${fill}" stroke="${fill}" d="M${s.map((q) => `${+q[0].toFixed(1)} ${+q[1].toFixed(1)}`).join('L')}z"/>`)
    .join('')
}

const quad = (a, b, c, d, color) => [{ p: [a, b, c], c: color }, { p: [a, c, d], c: color }]

/** Turns facets outward, for shapes that surround `centre`. */
const outward = (faces, centre = [0, 0, 0]) =>
  faces.map((f) => {
    const n = cross(minus(f.p[1], f.p[0]), minus(f.p[2], f.p[0]))
    const mid = [0, 1, 2].map((i) => (f.p[0][i] + f.p[1][i] + f.p[2][i]) / 3)
    return dot(n, minus(mid, centre)) < 0 ? { ...f, p: [f.p[0], f.p[2], f.p[1]] } : f
  })

function box([x0, y0, z0], [x1, y1, z1], color, taper = 0) {
  const t = taper
  const low = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]
  const top = [[x0 + t, y1, z0 + t], [x1 - t, y1, z0 + t], [x1 - t, y1, z1 - t], [x0 + t, y1, z1 - t]]
  const sides = [0, 1, 2, 3].flatMap((i) => quad(low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i], color))
  return outward([...sides, ...quad(...top, color)], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])
}

/** A round bar between two points. */
function bar(a, b, r, color) {
  const d = unit(minus(b, a))
  const u = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]))
  const v = cross(d, u)
  const ring = (c) => Array.from({ length: 6 }, (_, i) => {
    const t = (i * Math.PI) / 3
    return c.map((n, k) => n + r * (Math.cos(t) * u[k] + Math.sin(t) * v[k]))
  })
  const [p, q] = [ring(a), ring(b)]
  const mid = a.map((n, i) => (n + b[i]) / 2)
  return outward([
    ...p.flatMap((_, i) => quad(p[i], p[(i + 1) % 6], q[(i + 1) % 6], q[i], color)),
    ...[1, 2, 3, 4].flatMap((i) => [{ p: [q[0], q[i], q[i + 1]], c: color }, { p: [p[0], p[i], p[i + 1]], c: color }]),
  ], mid)
}

/** A rough ball, with 80 facets or a coarse 20. */
function ball(r, color, rough = 0, coarse = false) {
  const g = (1 + Math.sqrt(5)) / 2
  const v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]]
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
  const made = new Map()
  const point = (p) => {
    const key = unit(p).map((n) => n.toFixed(3)).join()
    if (!made.has(key)) made.set(key, unit(p).map((n) => n * r * (1 + jitter(rough))))
    return made.get(key)
  }
  const half = (a, b) => unit(a.map((n, i) => n + b[i]))
  return f.flatMap((t) => {
    const [a, b, c] = t.map((i) => unit(v[i]))
    if (coarse) return [{ p: [a, b, c].map(point), c: color }]
    const [ab, bc, ca] = [half(a, b), half(b, c), half(c, a)]
    return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]].map((p) => ({ p: p.map(point), c: color }))
  })
}

function cloud(where) {
  // Drawn one puff at a time, biggest last, so their overlaps stay clean.
  const puffs = [[29, 5, 10], [-26, 7, 13], [12, 10, 16], [-9, 13, 19]]
  return puffs.map(([x, y, r]) => {
    const faces = ball(r, C.cloud, 0.08).map((f) => ({ ...f, p: f.p.map((q) => [q[0] * 1.15 + x, Math.max(0, q[1] + y), q[2]]) }))
    return draw(moved(faces, where))
  }).join('')
}

function sun(where) {
  const spikes = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5
    const at = (r, t, z = 0) => [r * Math.cos(a + t), r * Math.sin(a + t), z]
    const [tip, l, r, top] = [at(33, 0), at(23.5, 0.2), at(23.5, -0.2), at(24, 0, 5)]
    return [{ p: [tip, top, r], c: C.gold }, { p: [tip, l, top], c: C.yellow }, { p: [l, r, top], c: C.yellow }]
  }).flat()
  return draw(moved(spikes, where), { thin: true }) + draw(moved(ball(18, C.yellow, 0.02), where))
}

/** A round slab of sea, flatter in the middle where the boat sits. */
function sea(radius) {
  const rings = 6
  const around = 24
  const grid = Array.from({ length: rings + 1 }, (_, i) => Array.from({ length: around }, (_, j) => {
    const edge = i === rings
    const r = (radius * i) / rings + (edge || i === 0 ? 0 : jitter(5))
    const a = ((j + (i % 2) / 2) * 2 * Math.PI) / around + (edge ? 0 : jitter(0.05))
    return [r * Math.cos(a), i === 0 ? 0 : jitter(edge ? 2.5 : 1.5 + i), r * Math.sin(a)]
  }))
  const tone = (p) => {
    const h = p.reduce((s, q) => s + q[1], 0) / 3
    return '#' + mix(rgb(C.deep), rgb('#55c6f2'), Math.min(1, Math.max(0, 0.5 + h / 7))).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')
  }
  const up = (p) => (cross(minus(p[1], p[0]), minus(p[2], p[0]))[1] < 0 ? [p[0], p[2], p[1]] : p)
  const top = grid.slice(0, -1).flatMap((row, i) => row.flatMap((a, j) => {
    const k = (j + 1) % around
    const [b, c, d] = [row[k], grid[i + 1][j], grid[i + 1][k]]
    return (i % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]])
      .filter((p) => i > 0 || p[0] !== p[1]).map((p) => ({ p: up(p), c: tone(p) }))
  }))
  const rim = grid[rings]
  const lower = (k, y) => rim.map(([x, , z]) => [x * k + jitter(3), y + jitter(4), z * k + jitter(3)])
  const [mid, low] = [lower(0.9, -24), lower(0.6, -46)]
  const foot = [0, -56, 0]
  const sides = rim.flatMap((_, j) => {
    const k = (j + 1) % around
    return [...quad(rim[j], rim[k], mid[k], mid[j], C.hull), ...quad(mid[j], mid[k], low[k], low[j], C.deep), { p: [low[j], low[k], foot], c: C.deep }]
  })
  return draw(outward(sides, [0, -15, 0])) + draw(top)
}

/** The hero's boat: bow towards +x, waterline at y = 0. */
function sailboat(where) {
  // Along the hull: position, half width, height of the rail.
  const ribs = [[-50, 13, 19], [-30, 19, 17.5], [-6, 21, 17.5], [18, 18, 20], [38, 10, 24], [56, 0.5, 29]]
  const levels = [[0, 0.72, C.pink], [6, 0.84, C.yellow], [9.5, 0.9, C.hull], [null, 1, null]]
  const rib = (i, side) => levels.map(([y, k], n) => {
    const [x, w, top] = ribs[i]
    // The bow leans forward and the stern leans back, more so higher up.
    const lean = (x > 0 ? 1 : -0.5) * (Math.abs(x) / 56) ** 3 * (n / 3 - 1) * 11
    return [x + lean, y ?? top, side * w * k]
  })
  const hull = []
  for (const side of [1, -1]) {
    for (let i = 0; i < ribs.length - 1; i++) {
      const [a, b] = [rib(i, side), rib(i + 1, side)]
      for (let n = 0; n < 3; n++) hull.push(...quad(a[n], b[n], b[n + 1], a[n + 1], levels[n][2]))
    }
  }
  const [l, r] = [rib(0, 1), rib(0, -1)]
  for (let n = 0; n < 3; n++) hull.push(...quad(l[n], r[n], r[n + 1], l[n + 1], levels[n][2]))
  const inset = (i, side) => [ribs[i][0], ribs[i][2], side * ribs[i][1]]
  const deck = ribs.slice(0, -1).flatMap((_, i) => quad(inset(i, 1), inset(i + 1, 1), inset(i + 1, -1), inset(i, -1), C.white))

  const pane = (x0, x1) => quad([x0, 23, 11.6], [x1, 23, 11.6], [x1, 29, 10.6], [x0, 29, 10.6], C.window)
  const cabin = box([-25, 16, -12], [20, 32, 12], C.white, 2.5)
  const roof = box([-25, 31, -11.5], [20, 35.5, 11.5], C.pink, 2)

  /** A triangle of cloth with a belly, split into facets. */
  const sail = (top, tack, clew, belly, color, n = 4) => {
    const at = (i, j) => {
      const [u, v] = [i / n, i ? j / i : 0]
      const foot = tack.map((t, k) => t + (clew[k] - t) * v)
      const p = top.map((t, k) => t + (foot[k] - t) * u)
      const inside = i > 0 && i < n && j > 0 && j < i
      const puff = belly * Math.sin(Math.PI * Math.min(u, 0.92)) * Math.sin(Math.PI * v)
      return [p[0] + (inside ? hash(i, j) * 4 : 0), p[1] + (inside ? hash(j, i) * 4 : 0), p[2] + puff + (inside ? hash(i + 3, j) * 3 : 0)]
    }
    const faces = []
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        faces.push({ p: [at(i, j), at(i + 1, j), at(i + 1, j + 1)], c: color })
        if (j < i) faces.push({ p: [at(i, j), at(i + 1, j + 1), at(i, j + 1)], c: color })
      }
    }
    return faces
  }
  const hash = (a, b) => ((Math.sin(a * 12.9 + b * 78.2) * 43758.5) % 1)

  const main = sail([1, 134, 0], [1, 46, 0], [-50, 45, 9], 12, C.pink)
  const jib = sail([6, 122, 0], [9, 50, 3], [52, 36, 0], 11, C.yellow)
  const flag = [
    { p: [[2, 150, 0], [2, 138, 0], [-10, 141, 4]], c: C.pink }, { p: [[2, 150, 0], [-10, 141, 4], [-9, 147, 3]], c: C.pink },
    { p: [[-9, 147, 3], [-10, 141, 4], [-25, 143, -1]], c: C.pink },
  ]
  // Spray along the waterline, heaviest at the bow, with a little wake behind.
  const clump = (x, y, z, size) => ball(size, C.foam, 0.2, true).map((f) => ({
    ...f, p: f.p.map((q) => [q[0] * 1.5 + x, Math.max(-1, q[1] * 0.75 + y), q[2] + z]),
  }))
  const foam = Array.from({ length: 15 }, (_, i) => {
    const t = (i / 14) * (ribs.length - 1)
    const n = Math.min(Math.floor(t), ribs.length - 2)
    const [a, b] = [rib(n, 1)[0], rib(n + 1, 1)[0]]
    const [x, , z] = a.map((v, k) => v + (b[k] - v) * (t - n))
    return clump(x + jitter(1.5), 0, z + 1.5, 1.8 + random() * 1.4 + Math.max(0, x) / 22)
  }).flat()
  const wake = [[-56, 6, 3], [-63, 2, 2.4], [-60, 11, 2], [-71, 7, 1.6]].flatMap(([x, z, size]) => clump(x, 0, z, size))
  const put = (f) => moved(f, where)
  return draw(put(wake)) + draw(put(outward(hull, [0, 10, 0])))
    + draw(put(deck), { thin: true })
    + draw(put(cabin)) + draw(put([...pane(-19, -9), ...pane(-6, 4), ...pane(7, 15)]), { thin: true }) + draw(put(roof))
    + draw(put(bar([2, 33, 0], [2, 154, 0], 1.7, C.yellow)))
    + draw(put(flag), { thin: true })
    + draw(put(jib), { thin: true }) + draw(put(main), { thin: true })
    + draw(put(bar([2, 43.5, 0], [-54, 42.5, 9], 1.7, C.yellow)))
    + draw(put(foam))
}

function save(name, viewBox, body) {
  writeFileSync(
    new URL(`../src/assets/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" stroke-width=".5" stroke-linejoin="round">${body}</svg>\n`,
  )
}

save('boat', '-140 -178 280 270', [
  sun({ at: [92, 128, -40] }),
  cloud({ at: [-88, 92, -40], scale: 0.95 }),
  sea(122),
  cloud({ at: [100, 48, -10], scale: 0.6 }),
  sailboat({ yaw: -0.45, at: [2, 1, 6], scale: 1.14 }),
].join(''))
