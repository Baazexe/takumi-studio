# Art direction in practice

Identify one noun or relationship to draw. Translate it into a silhouette with a visible change. A launch about compression could show 12 loose sheets becoming one tightly bound stack. A calendar reminder could show one huge torn paper edge and the date typed over it. An explainer about bottlenecks can send parallel tracks through a narrow throat. If a diagram represents values, compute every mark from the supplied data and label the units. Keep decorative geometry separate from quantitative claims.

## Work from the idea

Ask what the viewer knows after seeing the image alone. If a viewer only gets "tech", "music" or "an event", make the concept more specific. Look for a verb, physical mechanism or visual exception. Use a small number of elements with large differences in scale. Do not automatically scale every headline to fill its column. Look at adjacent letters, word spaces and the shape of the rag.

- **An ordinary object.** For a puncture workshop, the small threaded valve on an inner tube is enough. Enlarge it. A cropped circle and a few changes in the pitch of the thread can be more convincing than a complete cartoon bicycle with sparks and stickers. Keep the valve's distinctive tip inside the frame.
- **A relationship.** For scarce attention, aim hundreds of pointers at one point. Leave an area of the pattern empty for the sentence. Removing the pointers or the target should break the argument.

To study the implementation, run `node studies.mjs studies` in the project. Render either repair or attention as shown below. These examples explain the process. Make new art for a different brief.

```sh
node studio.mjs studies/repair/brief.json proof studies/repair/lock.json
```

## Three useful approaches

- **Object study.** Build the recognizable contour first. Add a consistent light direction, one occlusion shadow and a material cue like a crease, groove or cut edge. Let the object occupy about half the picture. Place the title on the strongest shared axis. Use actual product photography when accuracy matters.
- **Editorial contrast.** Pair one broad quiet color field with one detailed area. In portrait, try a headline in the upper quarter, a full-width image in the middle and an intentional rhythm of short details at the foot. Try the inversion as the alternative. For data, let the largest gap between values be the focal point.
- **Type as picture.** Make a short verb, date, number or phrase dominant. Counterweight it with a smaller explanation. Use custom boxes to repeat one visual rhythm. Preserve meaningful word groups. Never distort a logo, fake a quote attribution or make a miniature poster inside a poster.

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
