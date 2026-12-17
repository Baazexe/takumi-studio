// Pixel tools for drawing a full-resolution art layer behind Takumi's type.
// RGB channels use 0..255. Float accumulation preserves faint highlights.
import { Renderer } from '@takumi-rs/core'
import pngjs from 'pngjs'
import fs from 'node:fs'
import { rgb, rng } from './art.mjs'
const { PNG } = pngjs
const { min, max, floor, ceil, round, sin, cos, PI, exp, sqrt, abs } = Math
const tau = 2 * PI
export const clamp = (v, lo = 0, hi = 1) => min(hi, max(lo, v))
const lerp = (a, b, t) => a + t * (b - a)
export const smooth = (a, b, t) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const color = (c) => {
  if (Array.isArray(c) && c.length >= 3) return c
  if (typeof c !== 'string' || !/^#[a-f0-9]{6}$/i.test(c)) throw Error('Use #rrggbb or an RGB array')
  return rgb(c)
}
export const blend = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
export const ramp = (...colors) => {
  if (colors.length < 2) throw Error('A ramp needs at least two colors')
  const palette = colors.map(color),
    n = palette.length - 1
  return (t) => {
    const k = clamp(t) * n,
      i = min(floor(k), n - 1)
    return blend(palette[i], palette[i + 1], k - i)
  }
}
export function noise(seed = 27) {
  const random = rng(seed),
    table = Float32Array.from({ length: 65536 }, () => random())
  function value(x, y) {
    const i = floor(x),
      j = floor(y),
      u = smooth(0, 1, x - i),
      v = smooth(0, 1, y - j),
      a = i & 255,
      b = (i + 1) & 255,
      c = (j & 255) << 8,
      d = ((j + 1) & 255) << 8
    return lerp(lerp(table[c + a], table[c + b], u), lerp(table[d + a], table[d + b], u), v)
  }
  return (x, y, octaves = 4) => {
    let sum = 0,
      norm = 0,
      gain = 1
    for (let n = 0; n < octaves; n++) {
      sum += value(x, y) * gain
      norm += gain
      gain *= 0.52
      const a = x
      x = 1.67 * x + 1.18 * y + 151.73
      y = -1.18 * a + 1.67 * y - 44.96
    }
    return sum / norm
  }
}
// Approximate Gaussian convolution. Three separable passes with clamped edges.
function blur(channel, w, h, radius) {
  const r = clamp(round(radius), 1, max(w, h)),
    tmp = new Float32Array(w * h),
    a = channel.slice()
  const pass = (src, dst, rows, len, step, stride) => {
    for (let j = 0; j < rows; j++) {
      const base = stride * j
      let sum = src[base] * (r + 1)
      for (let k = 1; k <= r; k++) sum += src[base + min(k, len - 1) * step]
      for (let k = 0; k < len; k++) {
        dst[base + k * step] = sum / (2 * r + 1)
        sum += src[base + min(len - 1, k + r + 1) * step] - src[base + max(0, k - r) * step]
      }
    }
  }
  for (let n = 0; n < 3; n++) {
    pass(a, tmp, h, w, 1, w)
    pass(tmp, a, w, h, w, 1)
  }
  return a
}
const luma = (a, k) => a[k] * 0.2126 + a[k + 1] * 0.7152 + a[k + 2] * 0.0722
const all = () => 1
export class Plate {
  constructor(w, h, paper = '#000000', seed = 7) {
    if (![w, h].every((n) => Number.isInteger(n) && n > 0 && n <= 3000))
      throw Error('Plate must be 1–3000 px on each side')
    this.w = w
    this.h = h
    this.random = rng(seed)
    this.noise = noise(seed)
    const c = color(paper),
      a = (this.data = new Float32Array(w * h * 3))
    for (let i = 0; i < a.length; i += 3) {
      a[i] = c[0]
      a[i + 1] = c[1]
      a[i + 2] = c[2]
    }
  }
  paint(fn) {
    const { data: a, w, h } = this
    for (let y = 0, k = 0; y < h; y++)
      for (let x = 0; x < w; x++, k += 3) {
        const c = fn(x, y, a[k], a[k + 1], a[k + 2])
        if (c == null) continue
        const d = color(c),
          t = clamp(d[3] ?? 1)
        for (let j = 0; j < 3; j++) a[k + j] = lerp(a[k + j], d[j], t)
      }
    return this
  }
  // Composite an authored SVG plate or a local bitmap through Takumi itself.
  async raster(input) {
    const { w, h } = this
    const svg = typeof input === 'string' && input.trimStart().startsWith('<svg')
    if (
      !svg &&
      (!/^[\w.-]+\.(svg|jpe?g|png)$/i.test(input) ||
        !fs.statSync(input).isFile() ||
        fs.statSync(input).size > 12000000)
    )
      throw Error('Use a trusted image in the project directory under 12 MB')
    const bytes = svg ? Buffer.from(input) : fs.readFileSync(input)
    const mime = svg || /\.svg$/i.test(input) ? 'svg+xml' : /\.png$/i.test(input) ? 'png' : 'jpeg'
    if (
      mime === 'svg+xml' &&
      /<(?:script|text|image|use|foreignObject|style|!|\?)|\bhref\s*=|url\(\s*[^#]|@import/i.test(
        bytes.toString(),
      )
    )
      throw Error('Use a self-contained SVG containing shapes only')
    const src = 'data:image/' + mime + ';base64,' + bytes.toString('base64')
    const r = new Renderer({ loadDefaultFonts: false })
    const pixels = await r.render(
      { type: 'image', src, style: { width: w, height: h, objectFit: 'contain' } },
      { width: w, height: h, format: 'raw' },
    )
    let valid = false
    for (let k = 3; k < pixels.length; k += 4)
      if (pixels[k]) {
        valid = true
        break
      }
    if (!valid) throw Error('Artwork was empty after decoding')
    return pixels
  }
  async place(input, opacity = 1) {
    const rgba = await this.raster(input)
    for (let k = 0, p = 0; k < this.data.length; k += 3, p += 4)
      for (let j = 0; j < 3; j++)
        this.data[k + j] = lerp(this.data[k + j], rgba[p + j], (clamp(opacity) * rgba[p + 3]) / 255)
    return this
  }
  // A luminous elliptical exposure, in pixel coordinates. Widths are standard deviations.
  light(cx, cy, rx, ry, c, gain = 1, angle = 0) {
    if (!(rx > 0 && ry > 0)) throw Error('Light radii must be positive')
    const { data: a, w, h } = this,
      C = color(c),
      u = cos(angle),
      v = sin(angle)
    const dx = 3.8 * (abs(rx * u) + abs(ry * v)),
      dy = 3.8 * (abs(rx * v) + abs(ry * u))
    for (let y = max(0, floor(cy - dy)); y < min(h, ceil(cy + dy)); y++)
      for (let x = max(0, floor(cx - dx)); x < min(w, ceil(cx + dx)); x++) {
        const X = (u * (x - cx) + v * (y - cy)) / rx,
          Y = (u * (y - cy) - v * (x - cx)) / ry
        const t = gain * exp(-0.5 * (X * X + Y * Y)),
          k = (y * w + x) * 3
        for (let j = 0; j < 3; j++) a[k + j] = clamp(a[k + j] + t * C[j], 0, 255)
      }
    return this
  }
  // Variable-density point field. The callback may return a color array to shade each point.
  scatter(count, { mask = all, ink = '#ffffff', size = 1.25, halo = 0, opacity = 1 } = {}) {
    const { w, h, data: a, random: r } = this
    for (let n = 0; n < count; n++) {
      const cx = r() * w,
        cy = r() * h
      if (r() >= clamp(mask(cx, cy))) continue
      const power = r() ** 4,
        R = size * (0.15 + 0.85 * power),
        C = color(typeof ink === 'function' ? ink(cx, cy, power) : ink)
      const strength = clamp(opacity * (0.42 + 0.58 * power))
      if (halo > 0 && power > 0.48) this.light(cx, cy, R * halo, R * halo, C, 0.16 * power * strength)
      for (let y = max(0, floor(cy - R - 1)); y < min(h, ceil(cy + R + 1)); y++)
        for (let x = max(0, floor(cx - R - 1)); x < min(w, ceil(cx + R + 1)); x++) {
          const k = (y * w + x) * 3,
            t = strength * clamp(R + 0.5 - sqrt((cx - x) ** 2 + (cy - y) ** 2))
          for (let j = 0; j < 3; j++) a[k + j] = lerp(a[k + j], C[j], t)
        }
    }
    return this
  }
  bloom(radius = 16, threshold = 150, gain = 0.65) {
    const { w, h, data: a } = this,
      m = new Float32Array(w * h)
    const brightness = new Float32Array(w * h)
    for (let i = 0; i < m.length; i++) brightness[i] = smooth(threshold, 255, luma(a, i * 3))
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < m.length; i++) m[i] = a[3 * i + j] * brightness[i]
      const b = blur(m, w, h, radius)
      for (let i = 0; i < m.length; i++) a[3 * i + j] = min(255, a[3 * i + j] + gain * b[i])
    }
    return this
  }
  // Clustered-dot print screen with an optional local mask. Preserve tone near solid fills.
  screen({ pitch = 7, angle = 0.32, dark = '#13151a', light = '#fff7db', mask = all } = {}) {
    if (!(pitch >= 2)) throw Error('Use at least two pixels per screen cell')
    const { data: a, w, h } = this,
      lo = color(dark),
      hi = color(light),
      u = (cos(angle) * tau) / pitch,
      v = (sin(angle) * tau) / pitch
    for (let y = 0, k = 0; y < h; y++)
      for (let x = 0; x < w; x++, k += 3) {
        const t = clamp(mask(x, y))
        if (!t) continue
        const d = 0.5 + 0.25 * (cos(x * u + y * v) + cos(y * u - x * v)),
          L = clamp(luma(a, k) / 255)
        const level = smooth(d - 0.48 / pitch, d + 0.48 / pitch, L * 1.12 - 0.06)
        for (let j = 0; j < 3; j++) a[k + j] = lerp(a[k + j], lerp(lo[j], hi[j], level), t)
      }
    return this
  }
  // Refract the previous layer along a user-defined vector field. Offset RGB taps independently.
  refract(field, dispersion = 0.025) {
    const { data: a, w, h } = this,
      src = a.slice()
    for (let y = 0, k = 0; y < h; y++)
      for (let x = 0; x < w; x++, k += 3) {
        const vec = field(x, y)
        if (!vec) continue
        for (let j = 0; j < 3; j++) {
          const d = 1 + (j - 1) * dispersion,
            sx = clamp(x + d * vec[0], 0, w - 1),
            sy = clamp(y + d * vec[1], 0, h - 1)
          const ix = floor(sx),
            iy = floor(sy),
            p = (iy * w + ix) * 3 + j,
            q = p + (ix < w - 1 ? 3 : 0),
            l = iy < h - 1 ? w * 3 : 0
          a[k + j] = lerp(
            lerp(src[p], src[q], sx - ix),
            lerp(src[p + l], src[q + l], sx - ix),
            sy - iy,
          )
        }
      }
    return this
  }
  // Turn the alpha of a transparent shape into a rounded surface. Reflect a strip light
  // environment in the normal map, with a sharp horizon and adjustable, colored bounce.
  async metal(input, { bevel = 34, tint = '#769bff', bend = 0.7 } = {}) {
    const { w, h, data: a } = this,
      rgba = await this.raster(input),
      c = color(tint)
    const m = new Float32Array(w * h)
    for (let i = 0; i < m.length; i++) m[i] = rgba[i * 4 + 3] / 255
    if (m.every((v) => v > 0.99)) throw Error('Metal needs transparency outside the shape')
    const inner = blur(m, w, h, bevel),
      outer = blur(m, w, h, max(1, bevel * 0.16)),
      body = blur(m, w, h, bevel * 2)
    const env = ramp(
      '#101117',
      '#f1f3ff',
      '#111319',
      '#38393c',
      '#080808',
      '#b0b1bb',
      '#ffffff',
      '#25262e',
      '#040406',
      '#e3e6f2',
      '#ffffff',
    )
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i++) {
        if (m[i] === 0) continue
        function derivative(step) {
          const l = max(0, i - step),
            r = min(m.length - 1, i + step)
          return (
            bevel *
            (1.4 * (inner[l] - inner[r]) + 0.18 * (outer[l] - outer[r]) + 1.25 * (body[l] - body[r]))
          )
        }
        const nx = x > 0 && x < w - 1 ? derivative(1) : 0,
          ny = y > 0 && y < h - 1 ? derivative(w) : 0
        const z = 2 / (1 + nx * nx + ny * ny),
          X = nx * z,
          Y = ny * z,
          Z = z - 1
        const p =
          0.45 +
          0.44 * Y +
          0.1 * X +
          0.08 * Z +
          bend * (0.09 * sin(7 * X + 4 * Z + (6 * x) / w) + 0.055 * sin((7 * y) / h + 3 * Y))
        const base = env(p),
          edge = clamp((1 - outer[i]) * 2)
        const glint = exp(-((p - 0.511) ** 2) / 0.00019) + exp(-((p - 0.257) ** 2) / 0.00012)
        const hot = clamp(0.6 * exp(-((X + 0.7) ** 2) / 0.12) + 0.25 * Y + 0.2 * edge)
        for (let j = 0; j < 3; j++) {
          const value = base[j] * (1 - hot * 0.8) + hot * c[j] + glint * 265 + edge * 94
          a[i * 3 + j] = lerp(a[i * 3 + j], min(255, value), m[i])
        }
      }
    return this
  }
  // Soft roll-off leaves midtones alone and recovers detail from bright filaments.
  develop(knee = 140) {
    if (!(knee >= 0 && knee < 255)) throw Error('Use a highlight knee in [0,255)')
    const { data: a } = this
    const room = 255 - knee
    for (let i = 0; i < a.length; i++) if (a[i] > knee) a[i] = 255 - room * exp(-(a[i] - knee) / room)
    return this
  }
  grain(strength = 8) {
    const { data: a, random: r } = this
    for (let k = 0; k < a.length; k += 3) {
      const d = (r() + r() + r() - 1.5) * strength
      for (let j = 0; j < 3; j++) a[k + j] += d
    }
    return this
  }
  save(path) {
    const { w: width, h: height, data: a } = this,
      data = Buffer.alloc(width * height * 4)
    for (let k = 0, i = 0; k < a.length; k += 3, i += 4) {
      for (let j = 0; j < 3; j++) {
        if (!Number.isFinite(a[k + j])) throw Error('Non-finite channel in plate')
        data[i + j] = round(clamp(a[k + j], 0, 255))
      }
      data[i + 3] = 255
    }
    fs.writeFileSync(path, PNG.sync.write({ width, height, data }))
  }
}
