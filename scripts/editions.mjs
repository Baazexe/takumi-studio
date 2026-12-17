// Two original worked examples of making a new plate for a specific idea.
import { Plate, ramp, smooth } from './plates.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const { sin, cos, PI, hypot, exp } = Math,
  tau = 2 * PI
const root = process.argv[2] ?? 'editions'
mkdirSync(root)
const W = 1080,
  H = 1350
const txt = (text, face, cap, box, rest = {}) => ({ text, face, cap, box, ...rest })
function save(name, p, words, style, blocks) {
  const dir = join(root, name)
  mkdirSync(dir)
  p.save(join(dir, 'art.png'))
  const b = {
    layout: 'custom',
    width: W,
    height: H,
    ...style,
    blocks: [{ art: 'art.png', box: [0, 0, W, H] }, ...blocks],
  }
  for (const [file, object] of [
    ['brief', b],
    ['lock', words],
  ])
    writeFileSync(join(dir, file + '.json'), JSON.stringify(object, null, 2) + '\n')
  return dir
}
// A single reflective metal strip pulled into a continuous loop.
async function sculpture() {
  const p = new Plate(W, H, '#151214')
  p.light(555, 660, 405, 320, '#4e2830', 0.8)
  const loop =
    '<path d="M160 725 C130 350 535 390 550 690 C569 1010 920 952 916 660 C913 382 629 402 557 666 C474 979 162 1025 160 725Z" fill="none" stroke="#fff" stroke-width="158" stroke-linecap="round"/>'
  await p.metal(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">' +
      loop +
      '</svg>',
    { bevel: 48, tint: '#ff5828', bend: 0.8 },
  )
  p.bloom(9, 214, 0.28).grain(7)
  const words = ['Continuum', 'An exhibition of kinetic sculpture', '28 June', 'Gallery Six']
  const dir = save('continuum', p, words, { paper: '#151214', ink: '#fff3e5' }, [
    txt(words[0], 'grotesk', 204, [60, 62, 960, 200], { texture: 'foil.png' }),
    txt(words[1], 'grotesk', 44, [65, 262, 957, 65]),
    txt(words[2], 'grotesk', 54, [65, 1187, 425, 94]),
    txt(words[3], 'grotesk', 54, [568, 1187, 447, 94], { align: 'right' }),
  ])
  const foil = ramp('#fbb397', '#fffde8', '#fba893')
  new Plate(W, H)
    .paint((x, y) => foil(x / W + 0.1 * sin(y / 60)))
    .grain(13)
    .save(join(dir, 'foil.png'))
}
// Photophores, muscle bands and tentacles as luminous curves in moving water.
function drift() {
  const p = new Plate(W, H, '#03141b', 348)
  const n = p.noise,
    r = p.random
  const water = ramp('#020c18', '#062435', '#095363', '#5ba392')
  p.paint((x, y) => {
    const v = n(x / 260, y / 230, 5) - 0.5,
      shaft = n((x + y * 0.33) / 140, y / 670, 4)
    return water(0.04 + 0.47 * exp(-y / 690) + (0.32 * v + 0.22 * shaft) * smooth(1170, 0, y))
  })
  p.light(790, 210, 310, 180, '#0f6664', 0.52, -0.6)
  p.scatter(5600, {
    size: 1.36,
    halo: 3,
    ink: '#7cd9cc',
    mask: (x, y) => smooth(980, 0, y) * (0.32 + 0.65 * n(x / 170, y / 290, 2)),
  })
  const pos = (x, y) => [610 + 0.87 * x + 0.493 * y, 436 - 0.493 * x + 0.87 * y]
  const warm = [255, 119, 56],
    lit = [255, 212, 152],
    ice = [41, 209, 230]
  function trace(x, y, R, c, power) {
    const [X, Y] = pos(x, y)
    p.light(X, Y, R, R, c, power)
  }
  // Flow into a diagonal current which leaves a quiet pocket at the lower left.
  for (let j = 0; j < 146; j++) {
    const a = r() * tau,
      u = cos(a),
      len = 305 + 570 * r(),
      speed = 3.5 + r() * 4,
      phi = r() * tau
    const thin = j % 5 !== 0
    const c = j % 5 === 0 ? ice : j % 3 ? warm : lit
    for (let i = 0; i < len; i++) {
      const t = i / len
      let x =
        202 * u * (1 - 0.47 * sin(3.9 * t)) + 42 * sin(5 * t + phi) * t + 60 * sin(t * 7) + 92 * t
      let y = 52 + 65 * sin(a) + i * 0.94 + 17 * sin(7 * t + phi) * t
      if (!thin) {
        x += 25 * sin(t * speed * 4 + phi)
        y += 13 * cos(t * speed * 4 + phi)
      }
      trace(x, y, thin ? 0.74 : 1.7, c, (0.112 + 0.202 * r()) * (1 - t) ** 0.83)
    }
  }
  // Dense rippled oral arms.
  for (let j = 0; j < 5; j++) {
    const phi = j * 1.61,
      L = 304 + 138 * r()
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * tau
      for (let i = 0; i < L; i += 1.6) {
        const t = i / L,
          w = (12 + 18 * sin(t * 7 + phi) ** 2) * (1 - t) ** 0.36
        const x =
          68 * cos(phi) +
          65 * sin(t * 5 + phi) * t +
          90 * t +
          w * sin(a + 19 * t + sin(t * 33)) +
          11 * sin(66 * t + a)
        const y = 14 + i + 18 * sin(phi) + w * 0.41 * cos(a + 19 * t)
        trace(x, y, 0.85, k % 8 === 0 ? lit : warm, 0.023 * (1 - t * 0.82))
      }
    }
  }
  // Sample the translucent bell as a hemisphere modulated by radial ribs.
  for (let j = 0; j < 720; j++) {
    const a = (tau * j) / 720,
      rib = cos(24 * a),
      vein = cos(16 * a),
      c = j % 9 === 0 ? lit : warm
    for (let i = 0; i <= 274; i++) {
      const t = i / 274,
        theta = t * 1.64
      const radius = (275 + 7 * rib * t * t + 5 * sin(9 * a)) * sin(theta)
      const x = radius * cos(a),
        y = -235 * cos(theta) + radius * 0.26 * sin(a) + 13 * cos(12 * a) * t ** 6
      const band = 0.05 * vein ** 32 + 0.09 * (0.5 + 0.5 * rib) ** 12 + 0.22 * t ** 22
      trace(
        x,
        y,
        0.93,
        c,
        (0.016 + band + 0.013 * r()) * sin(theta) * (0.43 + 0.57 * (sin(a) + 1) * 0.5),
      )
      if (i === 274) trace(x, y, 1.3, lit, 0.7)
    }
  }
  for (let i = 0; i < 14000; i++) {
    const a = r() * tau,
      t = r() * 1.575
    const s = 270 * sin(t)
    trace(s * cos(a), -234 * cos(t) + s * 0.26 * sin(a), 0.38 + r() ** 5, lit, r() ** 7 * 0.72)
  }
  p.light(...pos(-98, -80), 117, 70, '#f35326', 0.49, -0.55)
  p.light(...pos(42, 10), 104, 113, '#f55a26', 0.61, -0.55)
  p.bloom(11, 105, 0.56).bloom(51, 97, 0.36).develop(178)
  p.refract((x, y) => [5 * (n(x / 103, y / 45, 3) - 0.5), 11 * (n(x / 147, y / 134, 4) - 0.5)], 0.17)
  p.paint((x, y) => [2, 13, 26, 0.96 * smooth(860, 1240, y) * smooth(1130, 360, x)]).grain(11)
  const words = ['Drift', 'Life in the open ocean']
  save('drift', p, words, { paper: '#020c18', ink: '#fff2cd' }, [
    txt(words[0], 'literary', 342, [58, 887, 705, 277], { tracking: -0.022, valign: 'bottom' }),
    txt(words[1], 'grotesk', 53, [71, 1201, 850, 79]),
  ])
}
await sculpture()
drift()
