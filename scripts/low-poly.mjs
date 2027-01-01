/**
 * Draws the low-poly illustrations: models each one in 3D, shades every facet by one shared light,
 * and writes the result as a plain SVG. Run `npm run art` after changing a model.
 */
import { writeFileSync } from 'node:fs'

const LIGHT = unit([0.55, 0.75, 0.55])
const PITCH = 0.3
const C = {
  white: '#ffffff', pink: '#f77fbd', yellow: '#fcd62b', hull: '#1287e0', window: '#3aa5f0',
  deep: '#0f6cba', gold: '#f9b81a', cloud: '#edf5ff', foam: '#f4faff', sand: '#ffe28a', glass: '#8fe0f5', rock: '#8fa9c9',
}
/** What a colour turns into in full shadow. Anything else darkens towards navy. */
const SHADOW = {
  [C.white]: '#a9c3e4', [C.cloud]: '#a3bfe3', [C.foam]: '#b5d3f0', [C.pink]: '#c9438f',
  [C.yellow]: '#e08f00', [C.gold]: '#d97a00', [C.hull]: '#0b4fa0', [C.window]: '#1668b8',
  [C.sand]: '#dd9a35', [C.glass]: '#2a9fd0', [C.rock]: '#3f5f8c',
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

/** Rolls sideways, then turns, scales and moves. */
const place = ({ roll = 0, yaw = 0, at = [0, 0, 0], scale = 1 }) => ([x0, y0, z]) => {
  const x = x0 * Math.cos(roll) - y0 * Math.sin(roll)
  const y = x0 * Math.sin(roll) + y0 * Math.cos(roll)
  return [
    (x * Math.cos(yaw) + z * Math.sin(yaw)) * scale + at[0],
    y * scale + at[1],
    (-x * Math.sin(yaw) + z * Math.cos(yaw)) * scale + at[2],
  ]
}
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
      if (Math.abs(area) < 1e-6) return null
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

function sunParts(where) {
  const spikes = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5
    const at = (r, t, z = 0) => [r * Math.cos(a + t), r * Math.sin(a + t), z]
    const [tip, l, r, top] = [at(33, 0), at(23.5, 0.2), at(23.5, -0.2), at(24, 0, 5)]
    return [{ p: [tip, top, r], c: C.gold }, { p: [tip, l, top], c: C.yellow }, { p: [l, r, top], c: C.yellow }]
  }).flat()
  return { rays: draw(moved(spikes, where), { thin: true }), ball: draw(moved(ball(18, C.yellow, 0.02), where)) }
}
const sun = (where) => Object.values(sunParts(where)).join('')

/** Water is darker in its troughs. */
const waterTone = (p, range) => {
  const h = p.reduce((s, q) => s + q[1], 0) / 3
  const c = mix(rgb(C.deep), rgb('#55c6f2'), Math.min(1, Math.max(0, 0.5 + h / range)))
  return '#' + c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')
}

/** A round slab of sea, flatter in the middle where the boat sits. `k` scales its waves and thickness. */
function sea(radius, { rings = 6, around = 24, k: size = 1 } = {}) {
  const grid = Array.from({ length: rings + 1 }, (_, i) => Array.from({ length: around }, (_, j) => {
    const edge = i === rings
    const r = (radius * i) / rings + (edge || i === 0 ? 0 : jitter(5 * size))
    const a = ((j + (i % 2) / 2) * 2 * Math.PI) / around + (edge ? 0 : jitter(0.05))
    return [r * Math.cos(a), i === 0 ? 0 : jitter((edge ? 2.5 : 1.5 + i) * size), r * Math.sin(a)]
  }))
  const up = (p) => (cross(minus(p[1], p[0]), minus(p[2], p[0]))[1] < 0 ? [p[0], p[2], p[1]] : p)
  const top = grid.slice(0, -1).flatMap((row, i) => row.flatMap((a, j) => {
    const k = (j + 1) % around
    const [b, c, d] = [row[k], grid[i + 1][j], grid[i + 1][k]]
    return (i % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]])
      .filter((p) => i > 0 || p[0] !== p[1]).map((p) => ({ p: up(p), c: waterTone(p, 7 * size) }))
  }))
  const rim = grid[rings]
  const lower = (k, y) => rim.map(([x, , z]) => [x * k + jitter(3 * size), (y + jitter(4)) * size, z * k + jitter(3 * size)])
  const [mid, low] = [lower(0.9, -24), lower(0.6, -46)]
  const foot = [0, -56 * size, 0]
  const sides = rim.flatMap((_, j) => {
    const k = (j + 1) % around
    return [...quad(rim[j], rim[k], mid[k], mid[j], C.hull), ...quad(mid[j], mid[k], low[k], low[j], C.deep), { p: [low[j], low[k], foot], c: C.deep }]
  })
  return draw(outward(sides, [0, -15 * size, 0])) + draw(top)
}

/** The sailboat's pennant, apart so that the hero can flutter it. */
const PENNANT = [
  { p: [[2, 150, 0], [2, 138, 0], [-10, 141, 4]], c: C.pink }, { p: [[2, 150, 0], [-10, 141, 4], [-9, 147, 3]], c: C.pink },
  { p: [[-9, 147, 3], [-10, 141, 4], [-25, 143, -1]], c: C.pink },
]

/** Splits a four-sided panel into four facets around a slightly raised centre. */
const faceted = (a, b, c, d, color) => {
  const mid = a.map((n, i) => (n + b[i] + c[i] + d[i]) / 4 + jitter(i === 2 ? 0.9 : 2))
  return [[a, b], [b, c], [c, d], [d, a]].map(([p, q]) => ({ p: [p, q, mid], c: color }))
}

/** The sailboat: bow towards +x, waterline at y = 0. `fine` adds facets and fittings for the hero, and leaves out the pennant. */
function sailboat(where, fine = false) {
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
      for (let n = 0; n < 3; n++) hull.push(...(fine && n !== 1 ? faceted : quad)(a[n], b[n], b[n + 1], a[n + 1], levels[n][2]))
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

  const main = sail([1, 134, 0], [1, 46, 0], [-50, 45, 9], 12, C.pink, fine ? 5 : 4)
  const jib = sail([6, 122, 0], [9, 50, 3], [52, 36, 0], 11, C.yellow, fine ? 5 : 4)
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

  // Rails, a life ring and an anchor, only worth drawing at hero size.
  const rail = (side, at, height) => {
    const top = at.map(([i, t]) => {
      const [a, b] = [rib(i, side)[3], rib(i + 1, side)[3]]
      return a.map((v, k) => v + (b[k] - v) * t)
    })
    const up = ([x, y, z]) => [x, y + height, z]
    return [
      ...top.map((q) => bar(q, up(q), 0.6, C.yellow)),
      ...top.slice(1).map((q, i) => bar(up(top[i]), up(q), 0.8, C.yellow)),
    ].map((f) => draw(put(f))).join('')
  }
  const bow = [[3, 0.3], [3, 0.9], [4, 0.45], [4, 0.95]]
  const stern = [[0, 0.02], [0, 0.45], [0, 0.95]]
  const ring = Array.from({ length: 12 }, (_, i) => {
    const on = (j, radius, z) => [-33 + radius * Math.cos((j * Math.PI) / 6), 24 + radius * Math.sin((j * Math.PI) / 6), z]
    const c = Math.floor(i / 1.5) % 2 ? C.white : C.pink
    return [...quad(on(i, 7.5, 19), on(i + 1, 7.5, 19), on(i + 1, 5.3, 21), on(i, 5.3, 21), c),
      ...quad(on(i, 5.3, 21), on(i + 1, 5.3, 21), on(i + 1, 3.2, 19), on(i, 3.2, 19), c)]
  }).flat()
  // Laid on the bow: `along` runs forward, `high` runs up the side.
  const [aft, fore] = [rib(3, 1), rib(4, 1)]
  const onBow = (along, high) => {
    const [t, v] = [0.62 + along / 21, 0.5 + high / 13]
    const p = [0, 1, 2].map((k) => {
      const low = aft[2][k] + (fore[2][k] - aft[2][k]) * t
      const top = aft[3][k] + (fore[3][k] - aft[3][k]) * t
      return low + (top - low) * v
    })
    return [p[0] + 0.5, p[1], p[2] + 1.6]
  }
  const anchor = () => [
    [[0, 3.6], [0, -4]], [[-2, 2], [2, 2]], [[-3.6, -1.2], [-2.2, -3.4]], [[-2.2, -3.4], [0, -4.2]], [[0, -4.2], [2.2, -3.4]], [[2.2, -3.4], [3.6, -1.2]],
  ].map(([a, b]) => draw(put(bar(onBow(...a), onBow(...b), 0.6, C.yellow)))).join('')

  return draw(put(wake)) + draw(put(outward(hull, [0, 10, 0])))
    + draw(put(deck), { thin: true })
    + (fine ? rail(-1, bow, 6) + rail(-1, stern, 7) : '')
    + draw(put(cabin)) + draw(put([...pane(-19, -9), ...pane(-6, 4), ...pane(7, 15)]), { thin: true }) + draw(put(roof))
    + draw(put(bar([2, 33, 0], [2, 154, 0], 1.7, C.yellow)))
    + (fine ? '' : draw(put(PENNANT), { thin: true }))
    + draw(put(jib), { thin: true }) + draw(put(main), { thin: true })
    + draw(put(bar([2, 43.5, 0], [-54, 42.5, 9], 1.7, C.yellow)))
    + (fine ? rail(1, bow, 6) + rail(1, stern, 7) + draw(put(ring), { thin: true }) + anchor() : '')
    + draw(put(foam))
}

/** Open water running from a horizon to below the frame, for the round scenes. `chop` raises every other point. */
function water(wave, chop = 0) {
  const [cols, rows, far] = [6, 7, 22]
  const grid = Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: cols + 1 }, (_, j) =>
    [-66 + 22 * (j + (i % 2) / 2 - 0.25) + jitter(4), jitter(wave) + ((i + j) % 2 ? chop : -chop), far + i * 32 + (i ? jitter(8) : 0)]))
  const faces = []
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i][j + 1], grid[i + 1][j], grid[i + 1][j + 1]]
      for (const p of i % 2 ? [[a, d, b], [a, c, d]] : [[a, c, b], [b, c, d]]) faces.push({ p, c: waterTone(p, wave * 2 + chop) })
    }
  }
  return draw(faces, { thin: true })
}

/** A solid turned on a lathe. Each [radius, height, colour] runs up to the next one. */
function lathe(profile, sides = 8) {
  const ring = ([r, y]) => Array.from({ length: sides }, (_, j) => {
    const a = ((j + 0.5) * 2 * Math.PI) / sides
    return [r * Math.cos(a), y, r * Math.sin(a)]
  })
  return profile.slice(0, -1).flatMap((from, i) => {
    const [p, q] = [ring(from), ring(profile[i + 1])]
    return p.flatMap((_, j) => {
      const k = (j + 1) % sides
      return quad(p[k], p[j], q[j], q[k], from[2])
    })
  })
}

/** A small boat with few facets, for the round scenes. */
function dinghy(where) {
  const put = (f) => moved(f, where)
  const [w, h] = [6, 8]
  const rail = [[-17, h, 0], [-9, h, w], [9, h, w], [20, h + 2, 0], [9, h, -w], [-9, h, -w]]
  const keel = [[-12, 0, 0], [-7, 0, w / 2], [7, 0, w / 2], [14, 0, 0], [7, 0, -w / 2], [-7, 0, -w / 2]]
  const hull = rail.flatMap((_, i) => quad(keel[i], keel[(i + 1) % 6], rail[(i + 1) % 6], rail[i], C.hull))
  const deck = [1, 2, 3, 4].map((i) => ({ p: [rail[0], rail[i], rail[i + 1]], c: C.white }))
  const sails = [
    { p: [[-1, 44, 0], [-1, 12, 0], [-9, 22, 5]], c: C.pink }, { p: [[-1, 12, 0], [-19, 12, 3], [-9, 22, 5]], c: C.pink },
    { p: [[-1, 44, 0], [-9, 22, 5], [-19, 12, 3]], c: C.pink },
    { p: [[2, 40, 0], [8, 20, 5], [2, 13, 0]], c: C.yellow }, { p: [[2, 40, 0], [18, 13, 0], [8, 20, 5]], c: C.yellow },
    { p: [[2, 13, 0], [8, 20, 5], [18, 13, 0]], c: C.yellow },
  ]
  return draw(put(outward(hull, [0, 4, 0]))) + draw(put(deck), { thin: true })
    + draw(put(bar([0, 8, 0], [0, 46, 0], 1, C.yellow))) + draw(put(sails), { thin: true })
}

/** A mound of sand with a flag on top. */
function island(where) {
  const sides = 9
  const ring = (r, y) => Array.from({ length: sides }, (_, j) => {
    const a = (j * 2 * Math.PI) / sides
    return [r * Math.cos(a) * 1.25 + jitter(1.5), y ? y + jitter(1.5) : 0, r * Math.sin(a) + jitter(1.5)]
  })
  const [low, high, top] = [ring(24, 0), ring(14, 9), [0, 14, 0]]
  const mound = low.flatMap((_, j) => {
    const k = (j + 1) % sides
    return [...quad(low[j], low[k], high[k], high[j], C.sand), { p: [high[j], high[k], top], c: C.sand }]
  })
  const flag = [
    { p: [[1, 52, 0], [1, 34, 0], [12, 38, 5]], c: C.pink }, { p: [[1, 52, 0], [12, 38, 5], [13, 47, 4]], c: C.pink },
    { p: [[13, 47, 4], [12, 38, 5], [27, 42, 0]], c: C.pink },
  ]
  const put = (f) => moved(f, where)
  return draw(put(outward(mound))) + draw(put(bar([0, 12, 0], [0, 55, 0], 1.4, C.hull))) + draw(put(flag), { thin: true })
}

/** Flags on a sagging line between two posts. */
function bunting(x, height, sag, z) {
  const at = (t) => [-x + 2 * x * t, height - sag * 4 * t * (1 - t), z]
  const colors = [C.pink, C.yellow, C.white, C.hull, C.pink, C.yellow, C.white]
  const line = Array.from({ length: 14 }, (_, i) => draw(bar(at(i / 14), at((i + 1) / 14), 0.9, C.hull))).join('')
  const flags = colors.flatMap((c, i) => {
    const [a, b] = [at((i + 0.18) / 7), at((i + 0.82) / 7)]
    const tip = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 20, z + 5]
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 3]
    return [{ p: [a, tip, mid], c }, { p: [mid, tip, b], c }]
  })
  return line + draw(flags, { thin: true })
}

const post = (x, height, z) => draw(bar([x, -2, z], [x, height, z], 3, C.yellow)) + draw(moved(ball(5, C.pink, 0, true), { at: [x, height + 2, z] }))

function pier(where) {
  const planks = [0, 1, 2, 3, 4].map((i) => box([i * 13, 8, 0], [i * 13 + 11.5, 11, 24], C.sand))
  const legs = [3, 29, 55].map((x) => box([x, -1, 20], [x + 5, 15, 25], C.gold))
  return [...planks, ...legs].map((f) => draw(moved(f, where))).join('')
}

/** A message in a bottle: the glass is see-through, so the scroll is drawn first. */
function bottle(where) {
  // Cut off level with the water.
  const put = (f) => moved(f, where).map((g) => ({ ...g, p: g.p.map(([x, y, z]) => [x, Math.max(0, y), z]) }))
  const glass = lathe([[0, 0, C.glass], [11, 0, C.glass], [13, 4, C.glass], [13, 30, C.glass], [5, 42, C.glass], [5, 52, C.glass], [6.5, 52, C.glass], [6.5, 55, C.glass], [0, 55, C.glass]])
  return draw(put(lathe([[0, 5, C.sand], [6.5, 5, C.sand], [6.5, 32, C.sand], [0, 32, C.sand]], 7)))
    + draw(put(lathe([[6.9, 15, C.pink], [6.9, 21, C.pink]], 7)))
    + `<g opacity=".5">${draw(put(glass))}</g>`
    + draw(put(lathe([[0, 53, C.pink], [4.5, 53, C.pink], [5.5, 62, C.pink], [0, 62, C.pink]], 7)))
}

function lighthouse(where) {
  const put = (f) => draw(moved(f, where))
  const beam = (side) => `<g opacity=".75">${draw(moved([
    { p: [[side * 6, 75, 0], [side * 46, 88, 0], [side * 46, 76, 6]], c: C.yellow },
    { p: [[side * 6, 75, 0], [side * 46, 76, 6], [side * 46, 64, 0]], c: C.yellow },
  ], where), { thin: true })}</g>`
  const r = (y) => 14 - y * 0.09
  const bands = [4, 20, 36, 52, 66]
  return beam(-1) + beam(1)
    + put(ball(21, C.rock, 0.14, true).map((f) => ({ ...f, p: f.p.map(([x, y, z]) => [x * 1.15, Math.max(0, y * 0.5), z]) })))
    + put(lathe(bands.map((y, i) => [r(y), y, i % 2 ? C.pink : C.white])))
    + put(lathe([[r(66), 66, C.hull], [12, 68, C.hull], [12, 71, C.hull], [0, 71, C.hull]]))
    + put(lathe([[6.5, 71, C.yellow], [6.5, 81, C.yellow]]))
    + put(lathe([[0, 81, C.hull], [10, 81, C.hull], [0, 94, C.hull]]))
}

/**
 * The hero's sea. Waves grow towards the viewer, and the boat at the origin colours the water in front of it.
 * With `glint`, draws only a scattering of the same facets, as light catching them.
 */
function openSea({ left, right, horizon, bottom, glint }) {
  const rows = []
  for (let y = horizon, step = 2.6; y < bottom + 30; y += step, step *= 1.15) rows.push({ y, step })
  const cols = 110
  const grid = rows.map(({ y, step }, i) => Array.from({ length: cols + 1 }, (_, j) => {
    const x = (j - cols * 0.7 + (i % 2) / 2) * step * 1.9
    const nearBoat = Math.abs(x) < 75 && y > -16 && y < 14
    const wave = step * (nearBoat ? 0.25 : 0.85)
    return [x + jitter(step * 0.6), i ? ((i + j) % 3 ? jitter(wave) : wave * (0.6 + random() * 0.6)) : jitter(0.4), (y + (i ? jitter(step * 0.3) : 0)) / Math.sin(PITCH)]
  }))
  const faces = []
  for (let i = 0; i < rows.length - 1; i++) {
    const { y, step } = rows[i]
    for (let j = 0; j < cols; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i][j + 1], grid[i + 1][j], grid[i + 1][j + 1]]
      for (const p of i % 2 ? [[a, d, b], [a, c, d]] : [[a, c, b], [b, c, d]]) {
        const xs = p.map((q) => q[0])
        if (Math.max(...xs) < left || Math.min(...xs) > right) continue
        const hex = (v) => '#' + v.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')
        let c = rgb(waterTone(p, step * 1.7))
        // Paler with distance.
        c = mix(c, rgb('#6db4ee'), 0.5 * Math.max(0, 1 - (y - horizon) / 40))
        const x = (xs[0] + xs[1] + xs[2]) / 3
        if (y > 4 && Math.abs(x) < 52 - y * 0.4 && random() < 0.55) c = mix(c, rgb(x < 4 ? C.pink : '#ffd94a'), 0.75)
        faces.push({ p, c: hex(c) })
      }
    }
  }
  if (glint === undefined) return draw(faces, { thin: true })
  const lit = faces.filter((f, i) => i % 23 === glint && f.p[0][2] * Math.sin(PITCH) > horizon + 4)
  return draw(lit.map((f) => ({ ...f, c: C.foam })), { thin: true })
}

function gull(where) {
  const put = (f) => moved(f, where)
  const body = ball(3, C.white, 0, true).map((f) => ({ ...f, p: f.p.map(([x, y, z]) => [x * 2.1, y * 0.8, z * 0.8]) }))
  const wing = (side) => {
    const [root, back, bend, trail, tip] = [[2, 1, side], [-2.5, 1, side], [3 + side * 2, 7, side * 11], [-1.5 + side * 2, 6, side * 11], [-3 + side * 4, 4, side * 21]]
    return [...quad(root, bend, trail, back, C.cloud), { p: [bend, tip, trail], c: C.rock }]
  }
  return draw(put(wing(-1)), { thin: true }) + draw(put(body))
    + draw(put([{ p: [[6, 0.8, 0], [9, -0.3, 0], [6, -1, 0.8]], c: C.gold }]), { thin: true }) + draw(put(wing(1)), { thin: true })
}

/** Rocks gently at the waterline, unless the device asks for less motion. */
const rocking = (body) => `<style>@media (prefers-reduced-motion:no-preference){.b{transform-origin:0 0;animation:b 5s ease-in-out infinite}@keyframes b{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}}</style><g class="b">${body}</g>`

function save(name, viewBox, parts) {
  // Each picture starts from the same seed, so changing one leaves the others alone.
  seed = 7
  writeFileSync(
    new URL(`../src/assets/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" stroke-width=".5" stroke-linejoin="round">${parts().join('')}</svg>\n`,
  )
}

save('boat', '-140 -178 280 270', () => [
  sun({ at: [92, 128, -40] }),
  cloud({ at: [-88, 92, -40], scale: 0.95 }),
  sea(122),
  cloud({ at: [100, 48, -10], scale: 0.6 }),
  sailboat({ yaw: -0.45, at: [2, 1, 6], scale: 1.14 }),
])

// Shown in circles of 64 to 80px, so these use few, large facets.
const ROUND = '-50 -50 100 100'
save('weather-on', ROUND, () => [sun({ at: [0, 12, 0], scale: 1.05 }), water(3)])
save('weather-off', ROUND, () => [
  sun({ at: [20, 24, -20], scale: 0.7 }), cloud({ at: [-3, 0, 0], scale: 1.05 }), water(4, 7),
])
save('weather-done', ROUND, () => [
  water(2.5), island({ at: [12, 0, 50], scale: 1.05 }), dinghy({ yaw: -0.3, at: [-25, 0, 78], scale: 0.85 }),
])

save('harbor', '-130 -162 260 222', () => [
  sun({ at: [-66, 58, -60], scale: 0.95 }),
  cloud({ at: [66, 62, -60], scale: 0.8 }),
  sea(116, { rings: 5, around: 18, k: 0.8 }),
  pier({ at: [38, 0, -8] }),
  rocking(sailboat({ yaw: -0.3, at: [-8, 1, 16], scale: 0.78 })),
  post(-104, 152, 10), post(104, 152, 10), bunting(104, 152, 14, 10),
])

// Footer pictures, about 80px.
save('bottle', '-50 -66 100 100', () => [
  sea(46, { rings: 3, around: 11, k: 0.5 }), bottle({ roll: -0.42, yaw: 0.2, at: [-12, -11, 6], scale: 1.15 }),
  ...[[-27, 12, 2.5], [-21, 18, 3.2], [-13, 21, 2.6], [-5, 21, 3.4], [3, 18, 2.8], [8, 13, 2]].map(([x, z, r]) =>
    draw(ball(r, C.foam, 0.2, true).map((f) => ({ ...f, p: f.p.map((q) => [q[0] * 1.6 + x, Math.max(0, q[1] * 0.7), q[2] + z]) })))),
])
save('lighthouse', '-50 -72 100 106', () => [
  sea(46, { rings: 3, around: 11, k: 0.5 }), lighthouse({ at: [0, 0, 2], scale: 0.74 }),
])

// The page header, in layers that HeroImage.tsx stacks and moves. The boat's waterline is at 0,0, and the sky on the
// left is clear for text. The visible frame is x -345 to 103. The rest is spare, so no edge shows as layers move.
const heroLayer = (name, parts) => save(`hero/${name}`, '-385 -207 528 252', parts)
const SUN = { at: [62, 173.8, 0], scale: 0.84 }
const BOAT = { yaw: -0.45, at: [0, 1, 0], scale: 1.28 }
const SEA = { left: -390, right: 148, horizon: -28, bottom: 45 }

heroLayer('sky', () => [
  '<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#4497e8"/><stop offset="1" stop-color="#9fcffb"/></linearGradient>'
    + '<radialGradient id="g"><stop offset=".3" stop-color="#fff7c4" stop-opacity=".5"/><stop offset=".6" stop-color="#fff7c4" stop-opacity=".16"/><stop offset="1" stop-color="#fff7c4" stop-opacity="0"/></radialGradient></defs>'
    + '<path fill="url(#s)" d="M-385-207h528V-20h-528z"/><path fill="#5aa9ea" d="M-385-29h528V45h-528z"/><circle cx="62" cy="-166" r="46" fill="url(#g)"/>',
  sunParts(SUN).ball,
])
heroLayer('rays', () => [sunParts(SUN).rays])
heroLayer('clouds-far', () => [cloud({ at: [70, 58, 0], scale: 0.3 }), cloud({ at: [-64, 122, 0], scale: 0.5 })])
heroLayer('clouds-near', () => [cloud({ at: [88, 100, 0], scale: 0.72 })])
heroLayer('gull-near', () => [gull({ yaw: 0.5, at: [66, 130, 0], scale: 0.9 })])
heroLayer('gull-far', () => [gull({ yaw: -0.6, at: [-98, 92, 0], scale: 0.75 })])
heroLayer('sea', () => [openSea(SEA)])
heroLayer('glint-a', () => [openSea({ ...SEA, glint: 3 })])
heroLayer('glint-b', () => [openSea({ ...SEA, glint: 14 })])
heroLayer('boat', () => [sailboat(BOAT, true)])
heroLayer('pennant', () => [draw(moved(PENNANT, BOAT), { thin: true })])
