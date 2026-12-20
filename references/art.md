# Type and composition

## Try the actual headline

From the project folder, run

```sh
node studio.mjs lock.json --specimen 1 faces.png
```

Open `faces.png`. It shows the first phrase in 19 settings, each fitted to the same area. The labels give the face name and size. Change `1` to try another group and use a new filename each time.

Check the letters that repeat, the spaces after punctuation and the shape of the numbers. A face that works for the title can still make the price hard to read. Try the chosen face at its real size on the page. The sheet uses the default spacing.

Use [parts](brief.md#compose-a-phrase) to move or resize a word within a phrase. Keep the reading order intact. Check the ink edges with `--measure` and make sure the letters don't touch. When two labels sit side by side, watch for a descender pulling one label off the baseline.

Run `node compare.mjs proof-a proof-b edit.png --edit` to see the lettering alone and in place. Check which word you read first in both views.

## Draw from the letters

```sh
node studio.mjs brief.json --stencil lock.json 1 title-mask.png
```

This gives you the first text group in white on a transparent canvas, right where Takumi will print it. The number counts text blocks from 1 and includes all the lines in that block. Use a custom brief and an unused PNG path. The stencil skips the background and text textures.

Read the alpha channel in a local drawing script to cut a word out of a shape or extend a stroke. Keep the original text editable and give the letters enough contrast against the artwork. Don't duplicate the phrase. Save the script and rebuild the mask if the font, wording, layout or canvas changes.

## Working with images

Pick the detail that identifies the object or shows what happened. For a photograph, check what the crop leaves out. Keep the meaning intact and leave important edges clear of text. For diagrams, calculate the marks from the source data and label the units.

## Draw a local SVG

To show paths meeting, save this as a Node script in your project and run it. Use `converge.svg` as the artwork. The curves are illustrative. Change their shape to suit the brief.

```js
import {writeFileSync} from 'node:fs'
const strokes = Array.from({length:17},(_,i)=>{
  const y = 48 + 31*i
  const end = 272 + i*3
  return '<path d="M24 '+y+' C300 '+y+' 320 '+end+' 528 '+end+' L680 '+end+'" stroke="'+(i===8?'#fc5e36':'#132b30')+'" stroke-width="2.6" fill="none"/>'
})
writeFileSync('converge.svg','<svg xmlns="http://www.w3.org/2000/svg" width="720" height="592" viewBox="0 0 720 592">'+strokes.join('')+'</svg>')
```

Check fine strokes at phone size. If an imported SVG has too much space around it, check its `viewBox`. Respect the clear space around supplied marks.

For a carousel, keep the headline size, grid and placement of recurring details consistent. Vary the density between slides. Add navigation only if it helps. End with the point you want people to remember.
