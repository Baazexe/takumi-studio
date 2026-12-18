# A fair same-prompt comparison

Freeze a previously unseen brief and the evaluation criteria before generating. Keep the copy, canvas, references, agent model, permissions, time limit and number of attempts fixed for the two code workflows. Give both access to the same fonts and Takumi version. Use new contexts and keep the skill invisible to the baseline. Never instruct the baseline to make a weaker design. Do not use a bundled example to claim generalization.

1. Optionally run native image generation as a separate reference. Disclose any model or tool difference. This measures a workflow difference, not the isolated skill effect.
2. Use a clean code agent with Takumi and no skill.
3. Use the same code agent with Takumi Studio enabled through the environment. Keep the brief verbatim.

Predeclare a one-render limit for both, or the same number of candidate renders and revisions for both. Count rejections. Do not silently pick the best of several for only one workflow. Keep outputs, elapsed time, model names, prompts and any manual fixes. For a repeatability claim try multiple unseen subjects and independent sessions. Disclose any cherry-picking.

Suggested held-out prompt pattern, replacing all brackets with new content before the trial

> Create one [dimensions] PNG for [specific audience and subject]. Use exactly these phrases, each once, preserving case and punctuation. [quoted phrases]. Communicate [one relationship] visually. No other words, logos or watermarks.

Show unlabeled images at 360 px wide in randomized order. Record exact text, dimensions, clipping and factual accuracy first. Ask independent readers which message they understood, which supporting detail they recall, and which image they would publish. Report preferences separately from objective errors. Keep failures in the record. For a single result say what happened on that brief. Never claim an inevitable win or a free account test that was not run.

## What would count as a tenfold result

**Goal, no standing performance claim.** Predeclare the measure before seeing outputs. Keep accuracy, preference and speed separate. Never substitute a metric after viewing the results. Use the selected finals. Retain failures and the full set of briefs. A trial on a familiar prompt is a regression check. A claim about new work needs unseen subjects.

For an objective English text test, use the fraction of required lines a fixed OCR reader fails to recover at 270, 360 and 450 pixels wide. Freeze the source lines in a JSON list before running. Each line at each size counts once. Use identical PNG dimensions, opaque originals, 2× nearest enlargement of the reduced proofs for OCR, sparse English text detection on both polarities, then match whole words after case, punctuation and whitespace normalization. Each expected phrase needs a distinct occurrence in a single reading. An absent final counts as every line missed. Publish raw scans, all sizes and both counts. If both rates are positive, the relative error reduction factor is the direct workflow's miss rate divided by the assisted workflow's. If either rate is zero, give the actual counts and no finite multiplier. OCR is a probe of text recovery, sensitive to font, layout and the OCR build. It cannot assess meaning, exact punctuation or aesthetic quality. Verify those separately.

For a preference test, freeze a set of unrelated briefs, participant count and tie handling up front. Give each independent viewer one randomly assigned pair with a randomized left-right order, no labels or filenames. Ask which they would publish for that brief and allow a tie. Keep ties and nonresponses visible. Ten votes for one workflow per one for the other can describe a 10 to 1 preference in that sample. That ratio is a preference and never a design quality multiplier. No early stopping, discarding briefs, simulated humans or public performance claims from a tiny pilot.

## Run the optional checks

The commands below run from an initialized project. The render workflow needs no OCR software. The optional readback test needs Tesseract with English language data on PATH. Keep the same Tesseract binary and English trained data across both workflows. The script writes an unused JSON report with source hashes, raw readings and per-line results. Use a single dash for a workflow that failed to export. A typo in a filename stops the test.

```sh
node readback.mjs lock.json direct.png studio.png readback.json
```

For an offline ballot, create pairs.json with one entry per brief. Image paths are relative to pairs.json. Each pair must have the same dimensions and the same audience brief. Use the final selected PNGs only. Omit method names from the voter-facing prompt.

```json
[{"brief":"Choose the clearest cover for this essay.","direct":"direct.png","studio":"studio.png"}]
```

```sh
node ballot.mjs pack pairs.json survey
node ballot.mjs count survey/Key.json vote1.json vote2.json
```

Share only Poster-Study.html. Each opening selects one pair and shuffles its order. Keep Key.json private. The ballot works locally. It sends nothing and requests no personal data. Each participant saves one JSON response and returns it to the organizer. Replace the two example filenames with actual responses. The counter rejects duplicate response tokens, unrelated studies and invalid selections. Reopening the file can create another token. Prevent repeat participation through recruitment and record the number of invitations and nonresponses separately. This tool does not authenticate voters or create a representative sample.
