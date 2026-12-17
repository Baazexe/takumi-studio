# Draw a custom image with plates.mjs

Use a short local .mjs file in the initialized project. Run it with node. The output is an opaque PNG for an art block or a type texture. Use the same pixel dimensions as your final design for a full-bleed plate. All coordinates and light radii are in pixels. All colors accept #rrggbb or [r,g,b] in 0–255. Use a seed to make the result repeatable.

## Pick a process that carries the idea

- For a scene with depth, build a dark ground, a distant plane with atmospheric falloff, an occluding near silhouette and a single motivated light source. Vary detail by distance. Combine low-frequency value noise for matter, sharp edges for focus, and very sparse bright detail. Use light to reveal or erase a shape. Keep a clean region for lettering.
- For an object, find a distinctive contour. Draw it on a transparent canvas in SVG, then shape its highlights with metal(). Use a small radius for narrow strokes, a large one for an inflated form. Negative space inside the silhouette is a design surface. Give the object something to do to the rest of the layout.
- For an argument or a relationship, use a spatial transformation. Compress, refract, disperse, split or concentrate one material. Define a transition with a function of position. Repeating the same stock object weakens a series.
- For a print treatment, choose a real local image or a detailed generated plate. Apply screen() selectively. Limit contrast in secondary areas and leave type out of the screen. Inspect at actual display size for moiré.
- For a headline that should become the illustration, align one texture with an adjacent shape. Offer real contrast in every letter. Only one text block needs to carry the idea.

## Working code

The following small study demonstrates control of surface, light and a localized refractive region. Replace the geometry, color, scale, mood and behavior to fit each brief.

```js
import {Plate, ramp, smooth, blend, clamp} from './plates.mjs'
const W=1080, H=1350
const p=new Plate(W,H,'#10111b',34)
const tone=ramp('#0d111a','#532238','#fd512e','#ffda93','#fff7cc')
const grain=p.noise
p.paint((x,y)=>{
  const a=x/W,b=y/H
  const n=grain(x/90,y/108,5)-.5
  const d=Math.abs(b-.53-.14*Math.sin(5*a+n*.34))
  return tone(Math.exp(-12*d)*(.8+.38*n))
})
p.light(571,750,147,27,'#ff9471',.7,-.6)
p.refract((x,y)=> x>640 ? [((x%28)-14)*1.7, 0] : null,.07)
p.bloom(21,172,.45).grain(7).save('surface.png')
```

Use `{"art":"surface.png","box":[0,0,1080,1350]}` as the first custom block. Keep a separate lock file. If a bright detail intersects copy, move it, darken it smoothly in the painting function or relocate the type. Never lower the readability check.

## API

- `new Plate(width,height,ground,seed)`. The default seed is 7. Use `p.random()` for a repeatable value in [0,1) and `p.noise(x,y,octaves=4)` for smooth value noise near 0–1. Divide coordinates by a feature size, not the entire image, for detail. Exported noise(seed) makes an independent function.
- `p.paint((x,y,r,g,b)=>[R,G,B,alpha])` blends a color over every pixel. Return null for unchanged, omit alpha for solid. Alpha is 0–1. Existing channels are floats. Avoid constructing a ramp or parsing hex per pixel.
- `ramp(...colors)` returns a function mapping 0–1 to an RGB triple. `blend(a,b,t)` blends two RGB arrays. `clamp(t)` limits to 0–1. `smooth(lo,hi,t)` is a soft threshold and works in reverse with hi below lo.
- `await p.place(svgOrFilename,opacity=1)` renders SVG shapes or a trusted project-local PNG/JPEG/SVG through Takumi. Only simple filenames. Embed no text in SVG. Use a matching aspect ratio.
- `await p.metal(svgOrFilename,{bevel:40,tint:'#ff7733',bend:.6})` builds relief and reflections from the alpha channel. Supply a transparent PNG or SVG with an explicit size, viewBox and filled or stroked shapes. The background outside the shape must be transparent. Bevel is typically a third of the stroke width. Place shadows before the metal. Small highlights bloom nicely.
- `p.light(x,y,rx,ry,color,gain=1,angle=0)` adds luminous exposure around a point. Angle in radians. Layer a tight, bright core and a much broader low-gain spill for natural illumination. Use a negative gain for subtraction.
- `p.scatter(count,{mask:(x,y)=>density,ink:'#fff6bc',size:1.5,halo:3,opacity:.8})`. Density is the probability in 0–1 of keeping each point. Size controls the approximate maximum radius. Ink can be a function (x,y,power)=>[r,g,b]. Group the points into a shape using noise or a signed distance function. Keep bright points away from type.
- `p.refract((x,y)=>[dx,dy],dispersion=.025)` samples the earlier plate with a pixel offset and optional RGB separation. Return null outside a lens. Use dispersion 0 for clear material.
- `p.screen({pitch:7,angle:.32,dark:'#231343',light:'#f3ebce',mask:(x,y)=>1})` turns tones into a print screen. The mask blends from untouched to fully screened. Use pitch 5–12 at 1080 px.
- `p.bloom(radius=16,threshold=150,gain=.65)` diffuses highlights. After adding lights, use `p.develop(140)` to compress bright channels smoothly above 140 and preserve highlight detail. Apply this before grain. `p.grain(7)` adds a subtle paper finish. Effects are destructive to the in-memory plate. Save the source for revisions. `p.save('plate.png')` writes a local PNG.
- To print an image inside real editable type, supply a second opaque full-canvas PNG and use `{"text":"Fold","face":"poster","texture":"ink.png","box":[56,60,968,408],"cap":425}`. The texture is sampled in absolute canvas coordinates through the actual glyph mask. Use a light texture on a dark field or vice versa. All glyphs retain contrast checks. Maximum four textures, each under 12 MB. The lock still covers all words.
