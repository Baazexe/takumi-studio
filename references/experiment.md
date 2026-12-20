# Try the same prompt with and without the skill

Use two fresh sessions. Give one agent Takumi directly and the other Takumi with Studio. Keep the skill and its examples out of the first session.

## Keep the setup the same

- Pick a new brief. Save the exact prompt, words, references and dimensions before either run. A familiar demo is useful for catching regressions. Use new subjects and independent runs to see how the workflow holds up.
- Match the model, permissions, fonts, Takumi version, time limit, number of designs and allowed revisions. Give both agents the same chance to do good work.
- Decide what you'll measure before you see the results. Record failed attempts, time, tool versions and any manual changes. Keep each agent's actual pick and all the alternatives, even if you prefer another one.
- If you also try an image model, report it separately and say which tools changed. Only claim a plan or account type you actually tested.

Here's a prompt to adapt before starting.

> Make a [size] PNG for [audience and subject]. Show [the main idea]. Use each of these phrases once with the exact spelling and punctuation. [Insert the phrases.] No other text, logos or watermarks.

Check the wording, dimensions, cropping and factual accuracy first. Keep those results separate from speed and viewer preference. Report what happened on the briefs you ran, including misses.

## Check the text with OCR

This optional check needs Tesseract with English language data on your PATH. Run it from the initialized project with the same Tesseract version and data for both posters.

```sh
node readback.mjs lock.json direct.png studio.png readback.json
```

Use the original JSON list of phrases and two opaque PNGs with matching dimensions. Use a single `-` in place of a missing export. A misspelled path stops the check. Choose a new output filename.

The script checks each phrase once at 270, 360 and 450 px wide. It doubles each preview with nearest-neighbor scaling and tries sparse text recognition in both polarities. It ignores case and punctuation when matching whole words. Repeated phrases need separate matches.

The report includes hashes, raw scans and results by phrase. Report the counts and widths. OCR can misread a perfectly legible price, so check numbers, punctuation and meaning by eye too.

## Run a private vote

Decide how many people to invite, which briefs to include and how you'll handle ties before collecting votes. Use the selected finals at matching sizes. Put the same audience brief in front of both images without naming either workflow.

Save one entry per brief in `pairs.json`. File paths are relative to that file.

```json
[{"brief":"Choose the clearest cover for this essay.","direct":"direct.png","studio":"studio.png"}]
```

```sh
node ballot.mjs pack pairs.json survey
```

Share only `survey/Poster-Study.html`. Keep `survey/Key.json` private. The page opens offline, picks a pair at random and shuffles the two posters. It displays them up to 360 px wide and allows a tie. Each person saves one JSON response and returns it to you. The page sends nothing and asks for no personal information.

Count the returned files, replacing these sample names.

```sh
node ballot.mjs count survey/Key.json vote1.json vote2.json
```

The counter rejects duplicate tokens, unrelated studies and invalid choices. Reopening the page generates a new token, so manage repeat participation separately. Count ties and nonresponses, keep every brief and finish the planned sample. Use real viewers. If you ask what they understood or remembered, record those answers separately from their vote.
