# Brief format

Write JSON in the initialized project. Literal newlines inside JSON strings must be escaped as \n. Use line breaks deliberately. There is no automatic rewriting or line truncation.

```json
{
  "layout":"cover", "width":1600, "height":900, "palette":"night",
  "title":"One brief.\nSix prints.", "art":"press",
  "note":"A design system for\nAI agents."
}
```

The corresponding lock is `["One brief. Six prints.","A design system for AI agents."]`. The CLI compares the multiset of groups, converting each newline to one space. It checks duplicate counts and allows groups to move. Use exactly one group per field or text block, including optional labels. Verify reading order by sight. Locking does not read words inside an image.

For a page built from type alone, see [the poetry reading example](../scripts/type-only.json) and its [copy lock](../scripts/type-only.lock.json). Use a custom layout with text blocks only. Adjust line breaks and `gap` together. The example uses two lines in one title block, so the lock still contains one phrase. From the initialized project you can measure it, export a mask of both title lines if needed, or render it directly.

```sh
node studio.mjs type-only.json --measure type-only.lock.json
node studio.mjs type-only.json --stencil type-only.lock.json 1 letters.png
node studio.mjs type-only.json reading type-only.lock.json
```

The optional stencil uses white lettering on a transparent canvas and skips all artwork. Count only text blocks, starting at 1. A stencil cannot establish contrast or replace the final PNG. See [the type guide](art.md) for uses and limits.

## Common fields

- width and height are integers, 480–3000 px per side and 0.55–2.0 width/height. Defaults are 1080 and 1350. grain is 0–22, default 0. Use 0 for flat brand colors. seed is an integer from 0 through 2147483647, default 7. Keep it fixed except for intended variation.
- palette defaults to carbon and accepts linen (warm and dark green), signal (vermilion and near black), carbon (off-white and blue), night (navy and lime), acid (lime and black), marine (blue and gold), or plum (aubergine and peach). Override paper, ink and accent with six-digit hex strings. Some drawings also use fixed light and shadow colors. Use custom art for a strict palette.
- Typeface choices are poster (Anton), grotesk (Space Grotesk), literary (Fraunces), display (DM Serif Display), bold, medium, body (Inter), mono (IBM Plex Mono), tall (Barlow Condensed), serif and italic (Bodoni Moda). Use face to change the title. Additional settings use the same installed families. Choose black (Inter 900), light (Inter 300), narrow (Barlow Condensed 400), racing (Barlow Condensed 900 italic), book (Fraunces 400), heavy (Fraunces 900), cursive (Fraunces 600 italic) or slanted (DM Serif Display italic). Supported type is printable ASCII, most Latin-1, curly English quotes, en/em dashes, ellipsis, bullet and euro sign. No emoji, CJK or complex scripts. Preserve unsupported copy and explain the font requirement. Never silently transliterate.
- The CLI rejects unknown fields. Omit unused fields. Keep groups under 480 characters, lines under 150, six lines or fewer. No double spaces. Never use leading/trailing spaces to align text.
- On presets supply title. Optional kicker and tag appear above it, note is secondary copy, footer and credit sit at bottom left and right. Omit footer and credit for vista. Optional fields are real content, never excuses to invent text.

## Feed poster checks

Add `"quality":"feed"` to a custom layout and provide a nonempty lock. Put text blocks in that exact order. A feed poster needs font sizes at least 3.7% of canvas width and measured line ink at least 9 pixels high when viewed at 360 pixels wide. One line must reach 24 pixels of visible height. Contrast must reach 4.5 for all measured lettering, including headlines. Use 46 px or more for body type on a 1080-wide canvas. Leave enough room for the fitted size.

Run `node studio.mjs a.json --measure lock.json` before rendering to inspect ink coordinates and phone-size heights. This only measures copy and layout. It deliberately skips art and texture loading. Save art files before the real export. Check report.json for the 360 px proof results. Each text line needs at least four visibly strong pixels, and 20% of pixels changed by at least 1.3:1 must reach a 3:1 difference from the corresponding art-only thumbnail. This checks loss of strokes after resizing. These are project thresholds. Read the proof yourself for meaning, odd spacing, missing details and optical weight.

## Choose by story

| layout | Fields and behavior |
| --- | --- |
| poster | Short bold title and oversized art. Supply an explicit art field. Works well in portrait. |
| cover | Title and note with an explicit art field. Above 1.06 width/height, both cover and poster place art at right. Allow short line breaks on the left. |
| vista | Centered serif title over a landscape. Keep it short. Use a light sky. |
| steps | items is an array of 2–6 single-line strings. Automatically adds a separate two-digit index per row. Include "01", "02" etc. as separate lock entries. For exact unnumbered copy use custom. |
| bars | data is an ordered array of 2–6 objects like {"label":"Email","value":42}. unit is a shared suffix such as "%". Lock each label and formatted value separately. Use nonnegative decimals in the same units, with at least one positive. Supply decimal strings to preserve trailing zeros. The longest bar sets the scale. Keep a zero baseline. Above 1.36 width/height, both bars and steps move the title into a separate left column. Use custom for a fixed maximum, signed numbers or a different chart type. |
| custom | Use blocks and common color, size, seed and grain options only. Set all words in text blocks. |

A custom page may contain only text. No image or art field is needed. For custom images prefer a suitable local file. Legacy motifs are available for specific requests and old briefs. They include pleat (paper ring), wave (wire loops), vinyl (record), press (six projected sheets) and horizon (mountains). Use PNG, JPEG or self-contained SVG shapes in the same folder as the JSON. Give them simple filenames like mark.svg. Use trusted images up to 12 MB. Use viewBox and explicit SVG dimensions, inline attributes and paths. Avoid stylesheets, text, use, external references, scripts or embedded images. Keep text editable in the type layer. Images fit inside their boxes, preserving ratio. Visually confirm all assets are present.

## Custom control

All boxes are [left,top,width,height] in final pixels. Paint shapes and art in array order behind all type. A fill without text is a rectangle. Named colors ink, paper and accent or hex work in fill. Text uses cap as maximum size in pixels. Default align is left and valign is center. Options are left/center/right and top/center/bottom. gap scales extra interline spacing in em, default 0.15. Optional tracking overrides letter spacing in em between -0.06 and 0.25. Open it slightly when two letters touch. For picture-filled type, texture takes an opaque full-canvas PNG filename. See [the plate guide](plates.md). The engine fits each group at one size and measures actual ink. Align using ink edges, not estimated baselines. Set consistent caps for equal roles and compare actual sizes in the report.

```json
{
  "layout":"custom","width":1200,"height":630,"palette":"marine",
  "blocks":[
    {"fill":"accent","box":[68,60,72,8]},
    {"text":"Echo","face":"serif","cap":260,"box":[64,165,550,250]},
    {"text":"A listening guide","face":"body","cap":47,"box":[70,488,485,64]},
    {"art":"wave","box":[648,40,525,545]}
  ]
}
```

Start with 6% horizontal margins. Prefer a main title above 8% of width and supporting text above 3.3%. Leave at least 2% between unrelated elements. Aim for 4.5 or better contrast. Standard mode checks 3 for large type and 4.5 for other text before grain. Feed mode checks at least 4.5 for every line. Keep captions readable even if a lower value passes.

## Compose a phrase

For a text group with several placements, use a single block containing `parts` instead of a single `text`. Each part has its own text, box and optional text settings in absolute canvas coordinates. Order the pieces as the phrase is read. They join with one ordinary space for copy checks and share a single stencil index. Use 2–6 parts, at most six lines combined and 480 characters. Do not divide a word. Keep a required single line intact. A normal multiline block is preferable for equally sized lines.

For a lock entry of `"Open late"`, this is one block.

```json
{"parts":[
  {"text":"Open","box":[60,66,960,360],"face":"black","cap":380,"valign":"top"},
  {"text":"late","box":[350,464,670,360],"face":"slanted","cap":375,"align":"right"}
]}
```

## Reproduce

Run `node studio.mjs proof-a/brief.json replay proof-a/lock.json` from the project. The output includes local artwork files. To recreate the same pixels keep the project version, lockfile, platform, Node version, seed and inputs fixed. Compare report hashes. A natural-language prompt alone cannot fix the model's choices. Run `npm test` in a fresh project to exercise the renderer and expected failures.

The engine reserves graphic.png, phone.png, type-preview.png and artwork-preview.png for its own outputs. Use different names for artwork and textures. The artwork preview omits all editable text and final grain. Compare two locked same-size proofs with `node compare.mjs proof-a proof-b review.png`. The command needs a fresh output path. When either layout has no image layer, both thumbnails retain the lettering. Append `--type` to keep it visible over imagery too. For current proofs use `--edit` to compare the full composition, isolated lettering and underlying surface together. The separate type preview shows the outlines in black on white, ignoring any applied texture or color.
