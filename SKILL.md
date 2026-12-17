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
- Write one short design intention privately. Identify the first thing the eye should land on and the relation the art should express. Use an image of *the idea*. For instance, contrast six tangled paths with one direct path to communicate simplification. A decorative swirl cannot explain a causal claim.

## 2. Prepare one local project

Use Node 22 or 24 and npm. Resolve SKILL_DIR to the absolute folder containing this SKILL.md. Choose a fresh writable project path. Run the following from its parent, replacing the placeholder explicitly.

```sh
node "<SKILL_DIR>/scripts/init.mjs" prints
cd prints
npm ci --ignore-scripts --no-audit --no-fund
```

Reuse that project across revisions. No global install, paid model API, hosted service, or browser is needed for the renderer. The first install needs access to npm or a populated cache. If native loading fails, check the platform and ensure optional packages are enabled. Try npm ci --include=optional --ignore-scripts --no-audit --no-fund. Be honest about any execution blocker. Do not install dependencies inside the skill or overwrite the user's own package files.

Read [the brief format](references/brief.md) and [art direction](references/art.md) before writing JSON. To see worked examples run `node studies.mjs samples` from the initialized project. Inspect one of the resulting folders. The older examples.json fixtures exercise the layout engine. Do not pick a fixture and swap its text for a new brief. Use references/experiment.md for comparisons or public benchmark claims.

## 3. Make distinct candidates and inspect

For a new creative brief, render two genuinely different compositions behind the scenes. One should use the fewest elements that can carry the idea, often typography alone. Derive the other from one detail you can only find in this brief. Use a different reading order or focal point. A color swap is insufficient. For a strict layout, an approved series, an exact replay or an explicitly one-shot benchmark, preserve the specified design and trial count. For a series, design the hardest slide first and carry its margins, type sizes and colors through the set.

- Start with custom blocks. Make a single composition from image and type. For a concrete subject draw one precise detail or choose an authorized asset. Use a deliberate crop, asymmetric alignment or a visible reading path when it serves the idea. For abstract subjects turn the claim into a visual relationship. Use bars for quantitative comparisons, steps for a real sequence. Honor explicit style requests and the user's references.
- Delete every ornamental element with no function. Default to one ink, one ground, at most one accent, and zero grain. Skip automatic corner labels, borders, UI widgets, icon packs, generic neon gradients, stickers and illustration under a centered headline. Reserve stock motifs for explicit requests. A plate that would fit five unrelated topics needs replacing.
- Before rendering, verify that each text field is in the lock. A phrase spanning separate blocks can be locked in separate entries at a natural word break. Preserve the reading order.
- Protect one dominant read. Set line breaks by meaning, leave a visible gap around every hard edge, and make the top and bottom of the frame intentional. Use one display face with one supporting voice. Avoid a wall of identical rounded boxes, scattered pills, stock flourishes and tiny explanatory type.
- Write a separate brief per candidate. Keep the copy lock unchanged. Run each in the project with a fresh output name.

```sh
node studio.mjs a.json proof-a lock.json
node studio.mjs b.json proof-b lock.json
```

Check exit status. Repair every rejection at its source. Never reduce QA thresholds, drop required words, or bypass the renderer to hide a layout error. If overfull, rebreak at phrase boundaries, redistribute space, use a narrower face, or split into slides when permitted. Check the resulting report.json against the source. It records ink bounds, input strings, the pre-grain contrast at glyphs, dimensions and output hash. This is a layout check, not OCR or factual verification.

## 4. Apply the release test

Open each phone.png at 360 px wide with an image viewer. Read it in one glance. Then open the leading graphic.png at full size. If the viewer is unavailable say that the visual check remains incomplete. Do not claim a preview you did not see.

Reject a candidate for any wrong character, stray mark, unsupported glyph, ambiguous scale, unintended tangent, weak foreground, cut logo, brand conflict, illegible detail, or competing first reads. Read the smallest fact at phone size. Watch for a line that almost touches the illustration, false alignment, busy edges, bad italics, or gaps that split a phrase. Recheck text baked into imported assets separately. Inspect every slide.

Perform a subtraction pass. Remove one secondary device and keep it out unless comprehension or character suffers. Among valid candidates, prefer the one that best conveys the subject without a caption, then the strongest hierarchy, then the cleanest spacing. If neither is convincing, revise, rerender and reopen. Never promise universal superiority. Preserve a winning brief for exact replays.

Deliver the selected graphic.png at native size with a meaningful filename. Include concise alt text when helpful. Keep the editable brief, assets and report available. Offer multiple finals only when requested. Respect platform storage rules. Never publish automatically.
