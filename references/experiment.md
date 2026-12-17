# A fair same-prompt comparison

Freeze a previously unseen brief and the evaluation criteria before generating. Keep the copy, canvas, references, agent model, permissions, time limit and number of attempts fixed for the two code workflows. Give both access to the same fonts and Takumi version. Use new contexts and keep the skill invisible to the baseline. Never instruct the baseline to make a weaker design. Do not use a bundled example to claim generalization.

1. Optionally run native image generation as a separate reference. Disclose any model or tool difference. This measures a workflow difference, not the isolated skill effect.
2. Use a clean code agent with Takumi and no skill.
3. Use the same code agent with Takumi Studio enabled through the environment. Keep the brief verbatim.

Predeclare a one-render limit for both, or the same number of candidate renders and revisions for both. Count rejections. Do not silently pick the best of several for only one workflow. Keep outputs, elapsed time, model names, prompts and any manual fixes. For a repeatability claim try multiple unseen subjects and independent sessions. Disclose any cherry-picking.

Suggested held-out prompt pattern, replacing all brackets with new content before the trial

> Create one [dimensions] PNG for [specific audience and subject]. Use exactly these phrases, each once, preserving case and punctuation. [quoted phrases]. Communicate [one relationship] visually. No other words, logos or watermarks.

Show unlabeled images at 360 px wide in randomized order. Record exact text, dimensions, clipping and factual accuracy first. Ask independent readers which message they understood, which supporting detail they recall, and which image they would publish. Report preferences separately from objective errors. Keep failures in the record. For a single result say what happened on that brief. Never claim an inevitable win or a free account test that was not run.
