# Type and composition

## Try a page made of words

Use the custom layout. Start with one line at its intended size, then decide how much silence it needs. For a lecture, the entire argument might be the space between two words. For a club flyer, the date might carry more visual weight than the name. A publisher's cover can depend entirely on a surprising crop of a supplied image.

Test the same headline in contrasting voices with `node studio.mjs brief.json --measure lock.json`. Read the visible height, line width and bearing of each version. The most efficient fit may not be the most expressive. If the title feels like a default, move the entire group to another part of the page or change its scale relative to the information. Never add a graphic merely to occupy the gap.

## When type determines the artwork

Use `node studio.mjs brief.json --stencil lock.json 1 title-mask.png` for a transparent stencil of the first text group in a custom brief. The index counts text blocks in input order from 1 and includes all the lines of the selected block. It uses the actual fitted Takumi glyphs at final coordinates. This is a working mask, not a candidate. It requires a fresh PNG path. It does not load the background or text textures.

Use the alpha channel in a local drawing script only when the idea depends on the letters. For instance, derive the shape of an unprinted area, the spacing of adjacent rules or a directional trail. Keep the text itself in an editable text block. Reserve clear space under its strokes for contrast. Never stamp extra copies of a protected phrase. Regenerate the stencil if the layout, wording, font or canvas changes. Save the script for revisions.

## When imagery earns its place

For a concrete object, choose an identifying detail. For a relationship, show the physical consequence. If a diagram represents values, compute every mark from the supplied data and label the units. In a photograph, consider what the crop excludes and whether the subject is still represented fairly. Keep important edges clear of text.

## Building a new plate

For example, a brief about many paths meeting can use a new local path drawing instead of a stock motif. Adapt the geometry to the message. Generate this with Node in the project, then use converge.svg as art. This drawing is conceptual, not measured data.

```js
import {writeFileSync} from 'node:fs'
const strokes = Array.from({length:17},(_,i)=>{
  const y = 48 + 31*i
  const end = 272 + i*3
  return '<path d="M24 '+y+' C300 '+y+' 320 '+end+' 528 '+end+' L680 '+end+'" stroke="'+(i===8?'#fc5e36':'#132b30')+'" stroke-width="2.6" fill="none"/>'
})
writeFileSync('converge.svg','<svg xmlns="http://www.w3.org/2000/svg" width="720" height="592" viewBox="0 0 720 592">'+strokes.join('')+'</svg>')
```

Match stroke weight to final output. Thin hairlines can disappear at phone size. Keep the most important detail in a quiet part of the frame. For imported art with unintended internal whitespace adjust its viewBox or the surrounding field. Never crop a supplied mark without checking its safe area.

For carousel slides, choose a stable navigation cue only when useful. Preserve title size, grid and the horizontal position of recurring information. Alternate dense and quiet slides. Finish on a concrete takeaway, without manufactured engagement prompts.
