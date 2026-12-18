---
name: takumi-studio
description: Design and actually render polished, text-led PNG graphics with Takumi. Use for social posts, X and LinkedIn graphics, launch visuals, posters, editorial covers, event flyers, quote cards, diagrams, comparison charts and carousel slides, especially when a user wants precise copy, repeatable branded artwork, a same-prompt test or a Takumi render. Supports local assets and custom vector illustrations. For photography itself use a suitable image tool.
---

# Takumi Studio

Work from this folder on any host that can read files and run Node and npm. If the host has no skill loader, follow this file directly. Deliver a finished PNG. Use the bundled renderer, inspect the results as images, and revise until the words and composition both work. Never substitute an HTML mockup, screenshot, prompt, or unexecuted code for a render. Keep the user out of routine art-direction decisions.

## 1. Freeze the brief before drawing

- Capture the requested pixels, use, audience, exact on-image words, brand colors, supplied assets and exclusions. Default to 1080×1350 for feed posters, 1080 square for checklists and 1600×900 for wide covers. Follow explicit dimensions. Do not stretch a finished image to change aspect.
- Extract exact lines, prices, proper names, dates, quotations and units from the source. Recheck them against the original. With exact copy, write a separate JSON array in lock.json **before** designing. Use one entry per text group. Preserve case, punctuation and duplicates. For example, ["Slow Light","12 MAY","Hall B"]. Never derive the lock from the rendered output or revise it to make a failed test pass.
- When asked to write the copy, choose one takeaway. Aim for a concrete 2–7 word headline and one supporting thought. Remove explanatory scaffolding, fake attribution, extra logos, engagement bait, invented issue numbers, filler dates, arbitrary percentages and default badges. Keep supporting detail in the caption when allowed. Lock your chosen words too. For data check labels, units, denominator, significance and date. If missing information is essential, ask only for that.
- Read [the art direction guide](references/direction.md). Decide what should do the work here. Type, space, a supplied photograph, a document, data and illustration are all legitimate. Use a drawing only if you can name what would be lost without it. Respect the user's aesthetic references and dislikes. Start an open brief by setting the words on a plain surface.

## 2. Prepare one local project

Use Node 22 or 24 and npm. Resolve SKILL_DIR to the absolute folder containing this SKILL.md. Choose a fresh writable project path. Run the following from its parent, replacing the placeholder explicitly.

```sh
node "<SKILL_DIR>/scripts/init.mjs" prints
cd prints
npm ci --ignore-scripts --no-audit --no-fund
```

Reuse that project across revisions. No global install, paid model API, hosted service, or browser is needed for the renderer. The first install needs access to npm or a populated cache. If native loading fails, check the platform and ensure optional packages are enabled. Try npm ci --include=optional --ignore-scripts --no-audit --no-fund. Be honest about any execution blocker. Do not install dependencies inside the skill or overwrite the user's own package files.

Read [the brief format](references/brief.md). Use [type and composition](references/art.md) for craft decisions. For a custom drawing or material effect, consult [the drawing tools](references/plates.md). Only open the examples for a relevant technique. Never reuse a design by swapping the copy. For a benchmark or ballot read [the experiment guide](references/experiment.md). Treat quality claims as hypotheses until measured.

## 3. Develop the work

For new open-ended creative briefs, try two genuinely different compositions. Unless the user calls for specific imagery, develop at least one direction that can stand on type and space alone. Both may be type-only. For a strict brand, an approved series, a replay or an explicit trial limit, follow those constraints. Never spend extra renders in a comparison.

1. Start in `custom` layout. An array of text blocks is a complete design. A plain paper color is enough. The older preset layouts have different requirements. Choose scale, line breaks, margins and alignment together. Preserve explicit line counts.
2. Give each candidate its own organizing idea. Change the reading order, scale, crop or visual structure. Make the smallest text feel as considered as the headline. Avoid a reflexive centered title, glowing scene and evenly spaced bottom row.
3. If using imagery, compose with an authorized asset or draw a specific visual that contributes information. Keep the source. Do not force a scene, character, metaphor, texture, symbol or gradient into a brief. Type may be the entire subject.
4. Inspect the full phrase, word spaces and actual ink edges. For an original feed poster set `"layout":"custom","quality":"feed"` with a separate lock. Keep text blocks in lock order. At 360 px wide aim for at least 24 px of visible headline height and 9 px for every line. Start supporting text around 45–56 px on a 1080-wide canvas. Standard mode remains available for exact replays, brand layouts and other formats.

Write one brief per candidate. Run from the initialized folder with fresh proof names.

```sh
node studio.mjs a.json --measure lock.json
node studio.mjs b.json --measure lock.json
node studio.mjs a.json proof-a lock.json
node studio.mjs b.json proof-b lock.json
```

The two measurement calls check only layout and copy. They print dimensions without exporting a candidate. Check exit status. Repair every rejection at its source. Never reduce QA thresholds, drop required words, or bypass the renderer to hide a layout error. If overfull, rebreak at phrase boundaries, redistribute space, use a narrower face, or split into slides when permitted. Check the resulting report.json against the source. It records ink bounds, input strings, the pre-grain contrast at glyphs, dimensions and output hash. This is a layout check, not OCR or factual verification.

## 4. Apply the release test

Review the **finished layout first**. For two same-size proofs with the same lock, run `node compare.mjs proof-a proof-b review.png`. Inspect color and grayscale thumbnails, then read the 360 px proofs. For text-led work keep type visible. Use `node compare.mjs proof-a proof-b study.png --type` to see both finished compositions in the small row even with a material or texture layer. For imagery, also inspect artwork-preview.png on its own. Discard a scene whose natural reading contradicts the message.

A design can pass every mechanical check and still be uninteresting. Compare how the two proposals make someone read or feel. Look for one deliberate decision specific to this brief. Remove expendable details. A missing illustration is never a reason to reject a design.

Open each phone.png at 360 px wide with an image viewer. Read it in one glance. Then open the leading graphic.png at full size. If the viewer is unavailable say that the visual check remains incomplete. Do not claim a preview you did not see.

Reject a candidate for any wrong character, stray mark, unsupported glyph, ambiguous scale, unintended tangent, weak foreground, cut logo, brand conflict, illegible detail, or competing first reads. Read the smallest fact at phone size. Watch for a line that almost touches the illustration, false alignment, busy edges, bad italics, or gaps that split a phrase. Recheck text baked into imported assets separately. Inspect every slide.

Choose by clarity, character and fitness for the audience. If neither is convincing, change the premise and recheck within the allowed budget. If the budget is exhausted, be candid about the limitation. Never promise universal superiority. Preserve the winning brief, plate generator, lock and source assets for exact replays.

Deliver the selected graphic.png at native size with a meaningful filename. Include concise alt text when helpful. Keep the editable brief, assets and report available. Offer multiple finals only when requested. Respect platform storage rules. Never publish automatically.
