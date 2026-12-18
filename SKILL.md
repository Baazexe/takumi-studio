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

Read [the brief format](references/brief.md), [art direction](references/art.md) and [drawing tools](references/plates.md) before writing JSON. For worked examples inspect `editions.mjs` for light and materials or `studies.mjs` for vector illustration. Run `node editions.mjs editions` or `node studies.mjs samples` in the initialized project to generate their art and briefs. The older examples.json fixtures exercise the layout engine. Do not pick a fixture and swap its text for a new brief. Use [the experiment guide](references/experiment.md) for comparisons, independent readback, anonymous ballots or public benchmark claims. Distinguish a target from a measured result. Never turn a text error count into a quality multiplier.

## 3. Make distinct candidates and inspect

For posters and open creative briefs **read [the concept selection guide](references/direction.md) before choosing imagery**. Explore six possibilities in words. Drop any that could illustrate the reverse claim. Build two genuinely different survivors. Respect the user’s render budget. Avoid repeated motifs from the supplied examples.

For an original creative feed poster use `"layout":"custom","quality":"feed"` with a separate lock. Use the approved standard mode for a replay, an explicitly constrained brand layout or other formats. In feed mode use text blocks in lock order, a clear headline with at least 24 px of actual letter height at 360 px, and at least 9 px of ink for every line. Aim for a 45–56 px supporting font on a 1080-wide canvas and at least 5:1 contrast. Check the measured boxes against the image before export. Keep text clear of bright or busy details.

For new creative work use two different visual ideas, keeping all words and required constraints fixed. For a strict layout, approved series, replay, or explicitly one-shot benchmark, preserve the requested trial count and style.

1. **Make an image that can stand alone.** Choose a visual event, with a physical cause and a consequence visible in one frame. Find a visual surprise the audience understands without the caption. Think like a cover illustrator. Work at the final pixel size with a new author-written `make-art.mjs` importing [plates.mjs](references/plates.md). Compose a full-bleed plate with custom geometry and one purposeful process from the guide. Use the tools to carry the meaning, not just to decorate. Build depth through scale, occlusion, edge quality, directed light and tiny subject-specific detail. Block out the text area while drawing. Use user assets when supplied. Skip this technique for pure data, exact brand layouts or plain typography requests.
2. **Change the premise.** Create an editorial alternative with different visual logic. Let a specific object, the negative space, or the letters themselves perform the transformation. Try cropping the subject dramatically, revealing a picture through editable title text with a texture, or arranging one small detail against a large empty field. Make the two drafts differ in subject, rendering technique and typography when the brief allows. Each one should make a different argument for the same message.
3. **Judge both as thumbnails.** Ask what happens in each picture in a single verb. Would this still be a distinctive poster with the words hidden? Is the headline a designed part of the picture? Would you remember its silhouette tomorrow? Prefer the one with the more precise visual idea, one decisive silhouette, controlled edges, clear copy and a deliberate relationship between scale and negative space. If the brief is for an image, a text block plus decorative filler fails this test. For restrained work, judge clarity of expression over ornament. Record the choice in one sentence. Respect any revision limit.

Never reach reflexively for a stock template, clip-art symbol, stack of unrelated effects, corner counters, scattered generic icons or default vector scenery. Keep recurring elements stable across a series. Leave room for a quiet margin against an active image. Explore the type library with poster for condensed impact, grotesk for spare contemporary titles, literary for editorial warmth and display for high-contrast curves. Confirm detail at 360 px.

- Start with custom blocks. Make a single composition from image and type. For a concrete subject draw one precise detail or choose an authorized asset. Use a deliberate crop, asymmetric alignment or a visible reading path when it serves the idea. For abstract subjects turn the claim into a visual relationship. Use bars for quantitative comparisons, steps for a real sequence. Honor explicit style requests and the user's references.
- Delete every ornamental element with no function. Default to one ink, one ground, at most one accent, and zero grain. Skip automatic corner labels, borders, UI widgets, icon packs, generic neon gradients, stickers and illustration under a centered headline. Reserve stock motifs for explicit requests. A plate that would fit five unrelated topics needs replacing.
- Before rendering, verify that each text field is in the lock. A phrase spanning separate blocks can be locked in separate entries at a natural word break. Preserve the reading order.
- Protect one dominant read. Set line breaks by meaning, leave a visible gap around every hard edge, and make the top and bottom of the frame intentional. Use one display face with one supporting voice. Avoid a wall of identical rounded boxes, scattered pills, stock flourishes and tiny explanatory type.
- Write a separate brief per candidate. Keep the copy lock unchanged. Run each in the project with a fresh output name.

```sh
node studio.mjs a.json --measure lock.json
node studio.mjs b.json --measure lock.json
node studio.mjs a.json proof-a lock.json
node studio.mjs b.json proof-b lock.json
```

The two measurement calls check only layout and copy. They print dimensions without exporting a candidate. Check exit status. Repair every rejection at its source. Never reduce QA thresholds, drop required words, or bypass the renderer to hide a layout error. If overfull, rebreak at phrase boundaries, redistribute space, use a narrower face, or split into slides when permitted. Check the resulting report.json against the source. It records ink bounds, input strings, the pre-grain contrast at glyphs, dimensions and output hash. This is a layout check, not OCR or factual verification.

## 4. Apply the release test

First view artwork-preview.png for each candidate without the text. Record what can actually be seen and what might be misread. For two distinct same-size proofs using the same lock, run `node compare.mjs proof-a proof-b review.png`. Open review.png. Start with the small pictures at the top, where the lettering is hidden. Each picture has a grayscale twin. Look for a recognizable subject, a focal point and the one detail that communicates the idea. For an illustration, if the core symbol disappears at that size, enlarge it or simplify the surroundings when the budget allows. Judge type-led work from the finished designs in the lower row. For a purely typographic layout the top row can be blank.

Reject an illustration whose most natural reading contradicts the brief, even if it is technically spectacular. Confirm that a reader can point to the visible evidence for the intended message. If both communicate clearly, prefer the one whose central idea is hardest to reuse for another topic. Do not let fine rendering outweigh a more original, legible idea. Keep the alternative available for review.

Open each phone.png at 360 px wide with an image viewer. Read it in one glance. Then open the leading graphic.png at full size. If the viewer is unavailable say that the visual check remains incomplete. Do not claim a preview you did not see.

Reject a candidate for any wrong character, stray mark, unsupported glyph, ambiguous scale, unintended tangent, weak foreground, cut logo, brand conflict, illegible detail, or competing first reads. Read the smallest fact at phone size. Watch for a line that almost touches the illustration, false alignment, busy edges, bad italics, or gaps that split a phrase. Recheck text baked into imported assets separately. Inspect every slide.

Perform a subtraction pass. Remove one secondary device and keep it out unless comprehension or character suffers. Among valid candidates, prefer the one that best conveys the subject without a caption, then the strongest hierarchy, then the cleanest spacing. If neither is convincing, revise, rerender and reopen. Never promise universal superiority. Preserve the winning brief, plate generator, lock and source assets for exact replays.

Deliver the selected graphic.png at native size with a meaningful filename. Include concise alt text when helpful. Keep the editable brief, assets and report available. Offer multiple finals only when requested. Respect platform storage rules. Never publish automatically.
