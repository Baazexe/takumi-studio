// Two examples of designing around a subject. These plates are built for
// specific briefs. They are deliberately kept out of the default art menu.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const { cos, sin, PI, sqrt, hypot, round, abs, exp } = Math
const svg = (w, h, s) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 ' +
  w +
  ' ' +
  h +
  '">' +
  s +
  '</svg>'
const f = (n) => +n.toFixed(2)
const dot = (x, y, r, c) =>
  '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + c + '"/>'
const rect = (x, y, w, h, c, r = 0) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" fill="' +
  c +
  '" rx="' +
  r +
  '"/>'
const rule = (x1, y1, x2, y2, c, d = 1) =>
  '<path d="M' +
  [x1, y1].join(' ') +
  ' L' +
  [x2, y2].join(' ') +
  '" stroke="' +
  c +
  '" stroke-width="' +
  d +
  '"/>'
const boxtext = (text, face, cap, box, rest = {}) => ({ text, face, cap, box, ...rest })
// Macro view of an inner tube. Compute surface lighting at each halftone cell.
// The valve's ribs, lock nut, threads, flats and cap are separate shapes.
function tube(paper, ink) {
  let s = ''
  const X = 950,
    Y = 1260,
    R = 784,
    T = 149
  for (let y = 285; y < 1090; y += 5.4) {
    for (let x = (round(y / 5.4) % 2) * 3.15; x < 1090; x += 6.3) {
      const u = (hypot(x - X, y - Y) - R) / T
      if (abs(u) > 1) continue
      const phi = Math.atan2(y - Y, x - X)
      const light =
        0.045 +
        0.63 * exp(-((u - 0.45) ** 2) / 0.062) +
        0.3 * exp(-((u - 0.93) ** 2) / 0.001) +
        0.24 * exp(-((u + 0.77) ** 2) / 0.003)
      const shade = 1 - light * (0.8 + 0.2 * cos(phi * 4))
      const radius = 3.98 * sqrt(shade)
      s += dot(x, y, radius, ink)
    }
  }
  for (const r of [R - T + 3, R + T - 3, R - 81, R + 105])
    s +=
      '<circle cx="' +
      X +
      '" cy="' +
      Y +
      '" r="' +
      r +
      '" fill="none" stroke="' +
      ink +
      '" stroke-width="4"/>'
  let v = rect(-88, -32, 176, 42, ink, 14) + rect(-60, -4, 120, 50, ink, 9)
  v += rect(-36, 0, 72, 340, ink, 4)
  for (let y = 25; y < 336; y += 9) {
    v += rule(-35, y + 5, 35, y - 5, paper, 2.6)
    v += rule(-24, y + 3, -7, y + 1, paper, 5)
  }
  v += rect(-74, 25, 148, 43, ink, 6)
  for (let x = -66; x < 68; x += 4) v += rule(x, 30, x, 62, paper, x < -11 && x > -40 ? 3 : 1.1)
  v += rect(-52, 72, 104, 17, ink, 2) + rule(-43, 77, 43, 77, paper, 2)
  v += rect(-38, 290, 76, 28, ink) + rect(-31, 294, 22, 22, paper) + rect(22, 294, 6, 22, paper)
  v += rect(-24, 331, 48, 48, ink, 3) + rect(-16, 333, 9, 42, paper) + rect(14, 333, 4, 42, paper)
  v += rect(-32, 365, 64, 40, ink, 6) + rect(-16, 400, 32, 20, ink, 4)
  for (let x = -26; x < 30; x += 5) v += rule(x, 369, x, 400, paper, x < -8 ? 3 : 1.3)
  const a = 4.28
  s +=
    '<g transform="translate(' +
    f(X + cos(a) * (R - T)) +
    ' ' +
    f(Y + sin(a) * (R - T)) +
    ') rotate(' +
    f((a * 180) / PI + 90) +
    ') scale(.86)">' +
    v +
    '</g>'
  return svg(1080, 1080, s)
}
const root = process.argv[2] ?? 'studies'
mkdirSync(root)
function save(name, brief, copy, art) {
  const folder = join(root, name)
  mkdirSync(folder)
  writeFileSync(join(folder, 'plate.svg'), art)
  writeFileSync(join(folder, 'brief.json'), JSON.stringify(brief, null, 2) + '\n')
  writeFileSync(join(folder, 'lock.json'), JSON.stringify(copy, null, 2) + '\n')
}
const paper = '#f4f0e4',
  ink = '#131412',
  red = '#cf381f'
save(
  'repair',
  {
    layout: 'custom',
    width: 1080,
    height: 1080,
    paper,
    ink,
    accent: red,
    grain: 0,
    blocks: [
      { art: 'plate.svg', box: [0, 0, 1080, 1080] },
      boxtext('Fix a flat', 'serif', 271, [52, 38, 982, 242], { fill: 'accent' }),
      boxtext('Bike repair workshop', 'medium', 48, [65, 297, 800, 65]),
      boxtext('Sunday · 10 AM', 'medium', 46, [66, 409, 520, 58]),
      boxtext('East Yard', 'medium', 46, [66, 462, 378, 58]),
    ],
  },
  ['Fix a flat', 'Bike repair workshop', 'Sunday · 10 AM', 'East Yard'],
  tube(paper, ink),
)
// A field of competing mouse pointers. Pack the arrowheads on a jittered grid,
// rotate them toward a single point, then carve out the title's negative space.
function pointers() {
  let s = ''
  const goal = [1160, 421]
  let seed = 735
  function rand() {
    seed = (16807 * seed) % 2147483647
    return seed / 2147483647
  }
  for (let j = -1; j < 15; j++) {
    for (let i = -1; i < 24; i++) {
      const x = i * 71 + 39 + rand() * 20,
        y = j * 71 + 14 + rand() * 16
      if (x < 770 && y < 690) continue
      const dist = hypot(goal[0] - x, goal[1] - y)
      if (dist < 108) continue

      const theta = (Math.atan2(y - goal[1], x - goal[0]) * 180) / PI - 67.5
      const sc = 0.7 + 0.26 * rand()
      s +=
        '<g transform="translate(' +
        f(x) +
        ' ' +
        f(y) +
        ') rotate(' +
        f(theta) +
        ') scale(' +
        f(sc) +
        ')"><path d="M0 0V54L14 42L23 64L34 59L24 38L44 37Z" fill="#1b1b1b" transform="translate(-12 -27)"/></g>'
    }
  }
  return svg(1600, 900, s + dot(...goal, 48, '#ef3f22'))
}
save(
  'attention',
  {
    layout: 'custom',
    width: 1600,
    height: 900,
    paper: '#f3f2ec',
    ink: '#1b1b1b',
    grain: 0,
    blocks: [
      { art: 'plate.svg', box: [0, 0, 1600, 900] },
      boxtext('Attention\nis finite.', 'serif', 178, [80, 190, 644, 417], {
        gap: 0.11,
        tracking: -0.02,
        valign: 'top',
      }),
    ],
  },
  ['Attention is finite.'],
  pointers(),
)
