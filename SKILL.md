---
name: takumi-studio
description: Design and actually render polished, text-led PNG graphics with Takumi. Use for social posts, X and LinkedIn graphics, launch visuals, posters, editorial covers, event flyers, quote cards, diagrams, comparison charts and carousel slides, especially when a user wants precise copy, repeatable branded artwork, a same-prompt test or a Takumi render. Supports local assets and custom vector illustrations. For photography itself use a suitable image tool.
---

# Takumi Studio

Work from this folder on any host that can read files and run Node and npm. If the host has no skill loader, follow this file directly. Deliver a finished PNG. Use the bundled renderer, inspect the results as images, and revise until the words and composition both work. Never substitute an HTML mockup, screenshot, prompt, or unexecuted code for a render. Keep the user out of routine art-direction decisions.

## 1. Freeze the brief

- Capture the requested pixels, use, audience, exact on-image words, brand colors, supplied assets and exclusions. Default to 1080×1350 for feed posters, 1080 square for checklists and 1600×900 for wide covers. Follow explicit dimensions. Do not stretch a finished image to change aspect.
- Extract exact lines, prices, proper names, dates, quotations and units from the source. Recheck them against the original. With exact copy, write a separate JSON array in lock.json **before** designing. Use one entry per text group. Preserve case, punctuation and duplicates. For example, ["Slow Light","12 MAY","Hall B"]. Never derive the lock from the rendered output or revise it to make a failed test pass.
- When asked to write the copy, choose one takeaway. Aim for a concrete 2–7 word headline and one supporting thought. Remove explanatory scaffolding, fake attribution, extra logos, engagement bait, invented issue numbers, filler dates, arbitrary percentages and default badges. Keep supporting detail in the caption when allowed. Lock your chosen words too. For data check labels, units, denominator, significance and date. If missing information is essential, ask only for that.
- Read [the art direction guide](references/direction.md). Decide what should do the work here. Type, space, a supplied photograph, a document, data and illustration are all legitimate. Use a drawing only if you can name what would be lost without it. Respect the user's aesthetic references and dislikes. Before composing, identify what makes this particular brief different from a neighboring one. Use that difference to organize the design.

## 2. Prepare one local project

Use Node 22 or 24 and npm. Resolve SKILL_DIR to the absolute folder containing this SKILL.md. Choose a fresh writable project path. Run the following from its parent, replacing the placeholder explicitly.

```sh
node "<SKILL_DIR>/scripts/init.mjs" prints
cd prints
npm ci --ignore-scripts --no-audit --no-fund
```

Reuse that project across revisions. No global install, paid model API, hosted service, or browser is needed for the renderer. The first install needs access to npm or a populated cache. If native loading fails, check the platform and ensure optional packages are enabled. Try npm ci --include=optional --ignore-scripts --no-audit --no-fund. Be honest about any execution blocker. Do not install dependencies inside the skill or overwrite the user's own package files.

Read [the brief format](references/brief.md). Use [type and composition](references/art.md) for craft decisions. For a custom drawing or material effect, consult [the drawing tools](references/plates.md). Only open the examples for a relevant technique. Never reuse a design by swapping the copy. For a benchmark or ballot read [the experiment guide](references/experiment.md). Treat quality claims as hypotheses until measured.

## 3. Art-direct the page

For an original open brief, make two distinct proposals. Follow the user's budget, format and brand. For a series, replay, correction or single-output trial, work within that constraint. Keep the decision with the agent.

1. Choose two genuinely different ideas using [the direction guide](references/direction.md). Decide what the audience experiences and what concrete detail of this subject changes each composition. Try each idea with an unrelated title. Discard one that works equally well for anything. A stock picture of the noun, a decorative pattern or a familiar type treatment is rarely sufficient.
2. Before choosing the type, run `node studio.mjs lock.json --specimen 1 faces.png` and **open the image**. Substitute the 1-based index of the important phrase. This is a lettering sample, with no page design. Skip for a fixed identity, a phrase over 150 characters or a trial forbidding measurements. Select for the actual shapes, word spaces, number forms and voice. Decide how scale, cropping, line breaks, grounding and the placement of practical information form one composition. Use [the type guide](references/art.md).
3. Work in `custom` layout. A page of words is complete when it makes the point. Add imagery when it gives the audience something specific. Use the given assets or draw original artwork in code when appropriate. Preserve the source. The built-in motifs and demonstrations are for compatibility and studying technique. Do not reuse their visual solutions.
4. Use `"quality":"feed"` for new feed posters. Preserve the copy lock order and explicit line counts. For different sizes or placements inside one phrase, use [parts](references/brief.md#compose-a-phrase). Aim for at least 24 px of visible headline height and 9 px per line at 360 px wide. Start supporting text around 45–56 px on a 1080-wide canvas. Standard mode remains available for replays, brand layouts and other formats.

Measure, then export each candidate to a fresh folder. In an initialized project run

```sh
node studio.mjs a.json --measure lock.json
node studio.mjs b.json --measure lock.json
node studio.mjs a.json proof-a lock.json
node studio.mjs b.json proof-b lock.json
node compare.mjs proof-a proof-b edit.png --edit
```

The measurement calls check layout and words only. Repair failures at the source. Rebreak at phrase boundaries, reposition, increase space or use a narrower face. Preserve every required word. Never lower thresholds or bypass the renderer to hide a problem. Check report.json against the brief for copy, ink bounds, pre-grain contrast, dimensions and hash. Independently verify factual claims and text baked into imported images.

## 4. Decide what survives

**Open edit.png.** Each group of three miniatures shows the finished page, plain black type in place, and the surface without type. Below are both complete phone proofs. Judge the actual reading order before defending the concept. Look for one specific weakness in each, especially a plausible wrong reading or an interchangeable layout. Apply the [editing questions](references/direction.md#choose-from-the-rendered-evidence). Use a revision to correct the most consequential visible fault within the allowed budget. Keep the original if the revision loses its character. For older proofs use `--type` instead of `--edit`. For a single proof inspect the component PNGs.

Open each phone.png at 360 px wide with an image viewer. Read it in one glance. Then open the leading graphic.png at full size. If the viewer is unavailable say that the visual check remains incomplete. Do not claim a preview you did not see.

Reject a candidate for any wrong character, stray mark, unsupported glyph, ambiguous scale, unintended tangent, weak foreground, cut logo, brand conflict, illegible detail, or competing first reads. Read the smallest fact at phone size. Watch for a line that almost touches the illustration, false alignment, busy edges, bad italics, or gaps that split a phrase. Recheck text baked into imported assets separately. Inspect every slide.

Choose by clarity, character and fitness for the audience. If neither is convincing, change the premise and recheck within the allowed budget. If the budget is exhausted, be candid about the limitation. Never promise universal superiority. Preserve the winning brief, plate generator, lock and source assets for exact replays.

Deliver the selected graphic.png at native size with a meaningful filename. Include concise alt text when helpful. Keep the editable brief, assets and report available. Offer multiple finals only when requested. Respect platform storage rules. Never publish automatically.
