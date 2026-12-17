// Original, seeded vector plates. Coordinates are local to each image.
const { sin, cos, PI, round, abs, pow, max, min } = Math,
  tau = PI * 2
export const rgb = (h) =>
  h
    .slice(1)
    .match(/../g)
    .map((n) => parseInt(n, 16))
const hex = (c) =>
  '#' +
  c
    .map((x) =>
      max(0, min(255, round(x)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
export function mix(a, b, t) {
  const y = rgb(b)
  return hex(rgb(a).map((x, i) => x + (y[i] - x) * t))
}
export function rng(seed) {
  let s = seed | 0
  return () => ((s = (Math.imul(1664525, s) + 1013904223) | 0) >>> 0) / 4294967296
}
const num = (x) => +x.toFixed(2),
  pt = (p) => p.map(num).join(',')
const poly = (points, c, edge = c, sw = 0.65) =>
  '<polygon points="' +
  points.map(pt).join(' ') +
  '" fill="' +
  c +
  '" stroke="' +
  edge +
  '" stroke-width="' +
  sw +
  '"/>'
const line = (points, c, sw = 1) =>
  '<polyline points="' +
  points.map(pt).join(' ') +
  '" fill="none" stroke="' +
  c +
  '" stroke-width="' +
  sw +
  '"/>'
const circle = (x, y, r, c) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
const group = (x, y, s, content, rot = 0) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') rotate(' +
  rot +
  ') scale(' +
  s +
  ')">' +
  content +
  '</g>'
// Model a corrugated torus as rings of folded cardstock with a twisting cross section.
function pleat(w, h, { ink, paper, accent, seed }) {
  const n = 96,
    pieces = [],
    light = '#fff9e8',
    dark = '#100f11'
  const phase = (seed % 47) * 0.04
  function vert(i, t, front) {
    const a = (i * tau) / n,
      b = t * tau + 1.5 * a + phase
    const r = 309 + (front ? 144 : 122) * cos(b),
      z = (front ? 153 : 125) * sin(b) + 64 * cos(3 * a + phase)
    return [r * cos(a), 0.84 * r * sin(a) - 0.54 * z, 0.54 * r * sin(a) + 0.84 * z]
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 6; j++) {
      const a = vert(i, j / 6, true),
        b = vert(i, (j + 1) / 6, true)
      const c = vert(i + 0.55, (j + 1) / 6, false),
        d = vert(i + 0.55, j / 6, false)
      const e = vert(i + 1, j / 6, true),
        f = vert(i + 1, (j + 1) / 6, true)
      const base = j === 2 || j === 5 ? accent : light
      for (const [pts, side] of [
        [[a, b, c, d], 0],
        [[d, c, f, e], 1],
      ]) {
        const [u, v, q] = pts,
          x = v.map((v, k) => v - u[k]),
          y = q.map((v, k) => v - u[k])
        const nx = x[1] * y[2] - x[2] * y[1],
          ny = x[2] * y[0] - x[0] * y[2],
          nz = x[0] * y[1] - x[1] * y[0]
        const l = ((-0.44 * nx - 0.67 * ny + 0.61 * nz) / Math.hypot(nx, ny, nz)) * Math.sign(nz)
        const value = 0.065 + 0.94 * max(0, l)
        const fill = mix(dark, base, value)
        pieces.push({
          z: pts.reduce((s, v) => s + v[2], 0),
          shape:
            poly(
              pts.map((p) => p.slice(0, 2)),
              fill,
              fill,
              1.1,
            ) + (side ? '' : line([a.slice(0, 2), b.slice(0, 2)], mix(fill, light, 0.36), 1.05)),
        })
      }
    }
  }
  return group(
    w / 2,
    h / 2,
    min(w / 936, h / 918),
    pieces
      .sort((a, b) => a.z - b.z)
      .map((p) => p.shape)
      .join(''),
    -17,
  )
}
// Exploded print layers. Project each sheet and its ink with one affine transform.
function press(w, h, { paper, ink, accent, seed }) {
  let content = ''
  const cream = '#fff9ea',
    deep = '#13161f'
  for (let i = 5; i >= 0; i--) {
    const a = 0.51 + 0.048 * (i - 2),
      x = cos(a),
      y = sin(a)
    const shift = (i - 2.5) * 99
    const base = i === 0 ? accent : i === 3 ? accent : mix(cream, ink, 0.045 * i)
    const polyline = (z, fill) =>
      '<rect x="-318" y="' +
      (-258 + z) +
      '" width="636" height="516" rx="8" fill="' +
      fill +
      '" stroke="' +
      deep +
      '" stroke-width="2"/>'
    let sheet = polyline(8, deep) + polyline(0, base)
    if (i === 0) {
      const black = deep
      for (let k = 0; k < 44; k++) {
        const t = (k * tau) / 44
        const p = (r, dt) => [r * cos(t + dt), r * sin(t + dt)]
        sheet += poly([p(67, 0), p(220, 0.58), p(220, 0.66), p(67, 0.108)], black)
      }
      sheet += circle(0, 0, 46, black) + circle(0, 0, 12, base)
      for (const dx of [-276, 276])
        for (const dy of [-215, 215]) {
          sheet +=
            line(
              [
                [dx - 13, dy],
                [dx + 13, dy],
              ],
              black,
              3,
            ) +
            line(
              [
                [dx, dy - 13],
                [dx, dy + 13],
              ],
              black,
              3,
            )
        }
    } else {
      for (let j = 0; j < 3; j++)
        sheet += line(
          [
            [-278, 160 + j * 26],
            [-97 + j * 27, 160 + j * 26],
          ],
          deep,
          10,
        )
      for (let j = 0; j < 13; j++)
        sheet += line(
          [
            [180 + j * 8, 147],
            [180 + j * 8, 213],
          ],
          deep,
          (j % 3) + 2,
        )
    }
    content +=
      '<g transform="matrix(' +
      [x, -y * 0.62, y, x * 0.62, 0, shift].join(' ') +
      ')">' +
      sheet +
      '</g>'
  }
  return group(w / 2, h / 2, min(w / 875, h / 1030), content)
}
// Landscape print with layered ridgelines, a solid solar disk and a hand-built tree line.
function horizon(w, h, { paper, ink, accent, seed }) {
  const r = rng(seed),
    sunX = w * 0.61,
    sunY = h * 0.6
  const sky = mix(paper, accent, 0.37)
  let s =
    '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="' +
    paper +
    '"/><stop offset=".47" stop-color="' +
    paper +
    '"/><stop offset=".8" stop-color="' +
    sky +
    '"/></linearGradient></defs><rect width="' +
    w +
    '" height="' +
    h +
    '" fill="url(#sky)"/>'
  s += circle(sunX, sunY, min(w * 0.136, h * 0.117), accent)
  for (let i = 0; i < 6; i++) {
    let pts = [],
      shade = mix(sky, ink, [0.22, 0.36, 0.51, 0.66, 0.84, 1][i])
    const a = r() * 6
    for (let k = 0; k <= 580; k++) {
      const t = k / 580,
        x = t * w
      const y =
        h *
        (0.63 +
          i * 0.064 +
          0.058 * cos(t * 5 + a) +
          0.027 * sin(t * 12 + a * 3) +
          0.012 * cos(t * 26 + a) +
          0.007 * sin(t * 67) +
          0.003 * r() +
          0.002 * sin(t * 174) -
          0.1 * abs(t - 0.5))
      pts.push([x, y])
      if (i > 2 && r() < 0.69) {
        const u = (h * (0.004 + r() ** 3 * 0.042) * (i - 2)) / 3
        for (let z = 0; z < 3; z++)
          s += poly(
            [
              [x - u * (0.073 + 0.03 * z), y - u * (0.48 - z * 0.26)],
              [x, y - u * (1 - z * 0.25)],
              [x + u * (0.08 + 0.03 * z), y - u * (0.48 - z * 0.26)],
            ],
            shade,
          )
      }
    }
    s += poly([...pts, [w, h], [0, h]], shade)
  }
  for (const [x, y, k] of [
    [0.29, 0.53, 1],
    [0.34, 0.51, 0.68],
    [0.26, 0.495, 0.5],
    [0.39, 0.546, 0.42],
  ]) {
    s += group(
      x * w,
      y * h,
      (k * min(w, h)) / 900,
      '<path d="M-19 -7 Q-6 -6 0 0 Q6 -9 22 -10 Q9 -5 0 4 Q-6 -2 -19 -7" fill="' + ink + '"/>',
      -9,
    )
  }
  return s
}
// Nested offset loops for signals, sound waves, motion or repetition.
function wave(w, h, { ink, paper, accent, seed }) {
  let s = ''
  for (let i = 0; i < 116; i++) {
    let t = i / 115,
      a = (seed % 6) * 0.13 + t * 3.7,
      pts = []
    for (let j = 0; j <= 160; j++) {
      const b = (tau * j) / 160,
        x = 258 * cos(b),
        y = 92 * sin(b)
      pts.push([
        x * cos(a) - y * sin(a) + 370 * (t - 0.5),
        x * sin(a) + y * cos(a) + 100 * sin(t * tau),
      ])
    }
    s += line(pts, mix(ink, accent, pow(sin(t * PI), 4)), 2.4)
  }
  return group(w / 2, h / 2, min(w / 940, h / 750), s)
}
export function artwork(kind, w, h, p) {
  const draw = { pleat, press, horizon, wave, vinyl }[kind]
  if (typeof draw !== 'function') throw Error('Unknown art ' + kind)
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '">' +
    draw(w, h, p) +
    '</svg>'
  )
}
// A pressed record with a foil-like reflection, runout band and split-color center label.
function vinyl(w, h, { paper, accent, seed }) {
  const random = rng(seed)
  let s = '<defs><linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="100%">'
  for (const [t, v] of [
    [0, 19],
    [0.13, 42],
    [0.31, 18],
    [0.48, 13],
    [0.57, 49],
    [0.64, 30],
    [0.93, 12],
    [1, 32],
  ]) {
    s += '<stop offset="' + t + '" stop-color="' + hex([v, v, v + 4]) + '"/>'
  }
  s += '</linearGradient></defs>' + circle(0, 0, 492, '#131314') + circle(0, 0, 485, 'url(#sheen)')
  for (let i = 200; i < 481; i += 2.85) {
    let c = random() > 0.58 ? '#ffffff' : '#000000'
    s +=
      '<circle r="' +
      i +
      '" fill="none" stroke="' +
      c +
      '" opacity="' +
      (c === '#ffffff' ? 0.075 : 0.5) +
      '" stroke-width="1.2"/>'
  }
  for (const r of [193, 257, 326, 399, 472, 486])
    s += '<circle r="' + r + '" fill="none" stroke="#09090a" stroke-width="3"/>'
  for (const offset of [0, PI]) {
    for (let j = 0; j < 114; j++) {
      const a = (j / 114) * 0.85 + offset - 1.18
      const p = (r, t) => [r * cos(t), r * sin(t)]
      s +=
        '<g opacity="' +
        0.18 * pow(sin((PI * j) / 114), 3) * (0.5 + random() * 0.5) +
        '">' +
        poly([p(200, a), p(481, a), p(481, a + 0.0076), p(200, a + 0.0076)], '#fffdf1') +
        '</g>'
    }
  }
  s += circle(0, 0, 159, accent)
  for (let j = 0; j < 14; j++) {
    const y = -145 + 11 * j,
      dx = Math.sqrt(155 ** 2 - y ** 2)
    s += line(
      [
        [-dx, y],
        [dx, y],
      ],
      '#19191a',
      1.5 + j * 0.5,
    )
  }
  s += circle(0, 0, 28, accent) + circle(0, 0, 11, paper)
  return group(w / 2, h / 2, min(w, h) / 1000, s, -14)
}
