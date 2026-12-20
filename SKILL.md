---
name: takumi-studio
description: Design and actually render polished, text-led PNG graphics with Takumi. Use for social posts, X and LinkedIn graphics, launch visuals, posters, editorial covers, event flyers, quote cards, diagrams, comparison charts and carousel slides, especially when a user wants precise copy, repeatable branded artwork, a same-prompt test or a Takumi render. Supports local assets and custom vector illustrations. For photography itself use a suitable image tool.
---

# Takumi Studio

Make the design, render it with Takumi and open the PNG before you send it. Pick the design yourself unless the user asks to choose. A prompt, mockup, screenshot or script alone won't do.

## Get the words right

Start with the audience, where the graphic will appear, the size and anything the user wants included or left out. Use their brand colors, references and assets. If they haven't picked a size, use 1080 × 1350 for a feed poster, 1080 × 1080 for a checklist or 1600 × 900 for a wide cover. Rework the layout when the shape changes. Don't stretch the image.

Before designing, save the approved words in `lock.json`, one string per text group. For example, `["Slow Light","12 MAY","Hall B"]`. Check the spelling, case, punctuation, line breaks, repeated words, prices, dates and units against the original. Never build the lock from the result or change it to get a pass.

If you're writing the copy, use a short headline (usually 2–7 words) and one supporting thought. Put extra detail in the caption when possible. Skip filler, badges, extra logos and engagement bait. Don't invent quotes, credits, dates, issue numbers or figures. For data, check labels, units, dates, denominators and what the figures mean. Ask only for missing details you need to finish. Lock the words you choose too.

## Set up once

Use Node 22 or 24 and npm. Replace `<SKILL_DIR>` with the absolute path to the folder holding this file. From a writable location, choose a new project folder and run

```sh
node "<SKILL_DIR>/scripts/init.mjs" prints
cd prints
npm ci --ignore-scripts --no-audit --no-fund
```

Reuse that project for revisions. Keep dependencies out of the skill folder and leave the user's package files alone. If the host doesn't load skills, follow this file directly.

The first install needs npm access or a populated cache. Rendering runs locally without a browser, API key or global install. If Takumi won't load, check platform support and try `npm ci --include=optional --ignore-scripts --no-audit --no-fund`. If you're blocked, explain what failed.

## Make two designs

Read [how to choose a direction](references/direction.md), [the brief format](references/brief.md) and [the type guide](references/art.md). For original artwork or texture, see [the drawing tools](references/plates.md). For a comparison or ballot, follow [the test guide](references/experiment.md).

For a new open brief, make two different designs. Follow any limits on attempts, revisions, brand, format or series. Stick to the requested scope for a replay, correction or single-render trial.

1. Decide what someone should notice first in each version. Swap in an unrelated title in your head. If the layout still works just as well, change the idea. A color swap doesn't count as a second design.
2. Run `node studio.mjs lock.json --specimen 1 faces.png` and open the sheet. The number picks a phrase, starting at 1. Look at the actual letters, spaces and numbers. Skip this step for fixed typography, phrases over 150 characters or trials that rule out measurements.
3. Use a `custom` layout. Type alone can carry either or both posters. If a picture adds something, use an approved asset or draw it in code. Keep the source. Look at examples only for a technique. Don't reskin a demo or reuse its motifs for a new brief.
4. For new feed posters, set `"quality":"feed"`. Keep the text groups in lock order and respect required line counts. Use [parts](references/brief.md#compose-a-phrase) to size or place words separately. At 360 px wide, aim for at least 24 px of visible headline height and 9 px on every line. Start supporting text around 45–56 px on a 1080-wide canvas. Use standard mode for replays, brand layouts and other formats as needed.

## Render and check

Write one brief per design. Measure both, then export to fresh folders.

```sh
node studio.mjs a.json --measure lock.json
node studio.mjs b.json --measure lock.json
node studio.mjs a.json proof-a lock.json
node studio.mjs b.json proof-b lock.json
node compare.mjs proof-a proof-b edit.png --edit
```

Measurement checks the words and layout. The full render checks the artwork too. If a line doesn't fit, try a better break, a wider box or a narrower face. Fix the cause of every failure. Keep all required words, the renderer and the thresholds intact.

Open `edit.png`. Each set of thumbnails shows the poster, its lettering and its background. The full phone previews sit below. For older proofs use `--type` instead of `--edit`. For one design, check its separate PNGs.

- Open each `phone.png` at 360 px wide. Read the smallest detail. Check the reading order, spacing, edges and contrast. Reject designs with copy errors, missing glyphs, touching letters, split phrases, competing headlines, cut logos, unreadable details or stray marks.
- Open the leading `graphic.png` at full size. Check every slide in a carousel. Check the brand, facts, chart scales and words inside imported images separately. Rule out any design that gets them wrong. Review `report.json` for the copy, ink bounds, contrast before grain, dimensions and file hash. If you can't view the images, say which checks you couldn't do.
- Find the biggest problem in each design. Use the [selection checks](references/direction.md#choose-the-final) to pick one. Within the allowed attempts, fix the biggest issue, then compare the revision with the original. If both miss the brief, change direction while there's time. If you're out of attempts, say what still needs work.

Send the chosen PNG at its original size with a useful filename. Include alt text where helpful. Keep the editable brief, lock, artwork, drawing code and report for reruns. Send multiple finals only when asked. Follow the host's storage rules and never publish automatically.
