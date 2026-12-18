# Takumi Studio

Give a coding agent a brief. It designs two posters with Takumi, compares them at phone size, and delivers its pick as a full-resolution PNG with editable source.

| After hours | Drift |
|:---:|:---:|
| ![After and hours are separated by a long pause, interrupted by a small line in red.](gallery/type-only.png) | ![A luminous jellyfish rises through deep water.](gallery/drift.png) |

In *After hours*, the pause between two words makes room for a whispered invitation. The [entire poster](scripts/type-only.json) is four editable text blocks. In *Drift*, hundreds of thousands of light samples describe the translucent bell and trailing filaments of a jellyfish. [Takumi](https://github.com/kane50613/takumi) sets the lettering and composites the page in both cases.

[The skill](SKILL.md) asks an agent to make a choice about what the viewer needs to see. A supplied photograph, a few words, a chart or a custom illustration can each carry a brief.

## Try it in one command

With Node.js 22 or 24 and npm, open a terminal in the downloaded folder and run

```sh
node scripts/init.mjs demo --demo
```

This creates a new folder, installs pinned dependencies there with npm lifecycle scripts disabled, and renders five examples. Open `graphic.png` inside `demo/type-only`, `demo/drift`, `demo/continuum`, `demo/attention` or `demo/repair`. Choose an unused folder name for another run. The initial install needs registry access or a populated npm cache. Rendering uses local files and needs no API key.

## Give it to an agent

1. Download or clone the repository. Keep its files together in a folder named `takumi-studio`.
2. For agents that load skills, place that folder in the agent's skills directory. For other coding agents, open the folder and ask the agent to read `SKILL.md`. The agent needs a terminal with Node and npm. Image viewing is needed to judge the proofs.
3. Supply an actual brief. For example, paste the following into your coding agent.

> Read SKILL.md and use Takumi Studio. Make a 1080 × 1350 poster for a night train reading club. Use exactly “Night Letters”, “Friday · 9 PM” and “Carriage 4”. No additional words. Make two compositions, inspect them at phone size and give me the stronger PNG with its editable brief.

A chat window that only reads links can help write the brief. The PNG requires a machine that can execute the renderer. If you already use Takumi, keep this project separate from your app. The skill pins its own compatible version.

## Work with the actual words

The [art direction guide](references/direction.md) asks what would still work if you swapped in an unrelated title. A direction that could advertise anything needs a more specific idea. The agent tries two distinct compositions, chooses the medium for each, then evaluates the visible result. Both designs can be entirely typographic.

Try a type specimen from inside the demo folder.

```sh
node studio.mjs type-only.lock.json --specimen 1 faces.png
```

Open `faces.png` to see the same phrase in 19 settings from eight font families. Change the number to choose another entry in the copy lock. For unusual arrangements, [parts](references/brief.md#compose-a-phrase) lets each word or group occupy a different position and size while preserving the phrase for copy checks and stencils.

## Measure before rendering

For original feed posters, use a custom brief with `"quality":"feed"` and the approved copy lock. Measure type before creating the finished artwork.

```sh
node studio.mjs a.json --measure lock.json
node studio.mjs a.json proof-a lock.json
```

The first command prints the actual ink bounds without exporting a poster. The second renders the PNG. Feed mode checks copy order, a minimum 9 px of visible ink per line at phone size, a headline of at least 24 px, a 4.5 to 1 contrast floor and enough surviving strokes after downsampling. Existing briefs can still run in standard mode.

## Compare two ideas

For an original brief the agent develops two concepts with the same approved text. Each run checks the words, margins, collisions and contrast against the actual artwork behind the letters. A texture with poor contrast fails the same check as a solid color.

From the initialized project, compare two proof directories that share a canvas size and copy lock.

```sh
node compare.mjs proof-a proof-b review.png --edit
```

Read each set of three thumbnails from left to right. The first shows the complete page. The second shows just the lettering in black on white. The third shows the background without the lettering. Check how each part contributes, then read the full 360 px proofs below. The command checks matching locks, altered PNGs and duplicate submissions. It leaves the choice to the person or agent inspecting the designs.

Omit `--edit` for the original color and grayscale comparison. Use `--type` for color and grayscale views of both finished posters, including older proofs without a type preview.

## Use the actual shape of a word

The optional stencil command exports one text group as white letters on a transparent canvas. It uses the same fitted glyphs and positions as the poster. Try it on the poetry example in the initialized folder.

```sh
node studio.mjs type-only.json --stencil type-only.lock.json 1 letters.png
```

The number selects a text block, counting from 1. Here it selects both lines of the title. A local script can read the alpha channel to make a cutout or extend a stroke. Keep the words editable in the brief and regenerate the mask if the type changes.

## Test against direct Takumi

Run the same prompt in separate sessions. Give both agents the same fonts and attempt budget. Keep each selected final, even when its alternative looks more interesting. The [experiment guide](references/experiment.md) includes two independent checks.

- `readback.mjs` measures how often English text can be recovered from the finished posters at three display sizes. This optional check uses a local Tesseract installation.
- `ballot.mjs` builds an offline randomized ballot for human preference. It creates a separate answer key and counts returned responses, including ties.

Both tools work locally. No preference rating or visual quality multiplier is assumed.

## Other approaches

![A silver loop reflects copper light beneath a foil headline.](gallery/continuum.png)

In *Continuum*, a [drawing script](scripts/editions.mjs) uses the shape of a curved surface to place reflections. A second texture sits inside the editable title.

![Attention is finite. A field of mouse pointers competes for a single red target.](gallery/attention.png)


<img width="510" src="gallery/repair.png" alt="Fix a flat workshop poster with a halftone bicycle tube and valve">

A single valve and the curve of an inner tube identify the bike workshop. In the wide illustration, hundreds of pointers compete for one target.

The [second script](scripts/studies.mjs) generates these last two studies. All five examples are fictional. For a new subject, start from the new brief.

## Edit and reproduce a design

After running the demo, edit `demo/type-only.json` to change the spacing, size or colors. The file `demo/type-only.lock.json` holds the expected words. Update it only when the approved wording changes.

```sh
cd demo
node studio.mjs type-only.json my-poster type-only.lock.json
npm test
```

Each run writes a full-size PNG, a 360-pixel-wide preview, separate artwork and type previews, a copy of the brief, local artwork, the lock if supplied, and a JSON report. Re-render the same saved inputs with the same dependencies and platform to reproduce a design. Fresh model responses to the same prose can vary.

## Limits

- Designed for English and common Latin characters. Unsupported scripts need appropriate fonts and shaping checks.
- Supported canvases have sides of 480–3000 pixels and a width-to-height ratio of 0.55–2.
- The copy check compares each text group, including punctuation and duplicates. It cannot read words embedded in a photo or establish factual accuracy. Check reading order and imported artwork by eye.
- Use trusted local artwork. PNG, JPEG and self-contained SVG shapes are supported. Keep text in the editable type layer.
- Tested on Linux x64 with Node 24. Native packages must be available for the target system.

[Brief format](references/brief.md) · [Art direction](references/art.md) · [Drawing with light and materials](references/plates.md) · [How to compare workflows](references/experiment.md)

## Credits

Independent skill built with [Takumi](https://github.com/kane50613/takumi), [pngjs](https://github.com/pngjs/pngjs) and fonts distributed by [Fontsource](https://fontsource.org/). The fonts are Inter, Barlow Condensed, IBM Plex Mono, Bodoni Moda, Anton, DM Serif Display, Fraunces and Space Grotesk. Dependencies are installed from npm and retain their respective licenses.
