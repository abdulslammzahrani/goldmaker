# gold-data

This branch holds only the output of the gold model. It is written by the GitHub
Actions workflows in the main branch (`.github/workflows/gold-*.yml`). Do not edit by hand.

| File | What it is |
|---|---|
| `prediction.json` | Latest forecast: direction probability (day, week), 80% price range (day, week, month), top reasons, status |
| `history.csv` | Every forecast ever made, with its outcome once the horizon has passed |
| `evaluation.json` | Walk-forward results vs the three baselines, significance tests, the launch gate |
| `model.json` | Current model coefficients and version |
| `data_health.json` | Last update of every data source and whether the forecast is valid |
| `features_recent.csv` | The last 500 days of model features, exactly as the model saw them |
| `llm_opinions.jsonl` | Weekly opinions of Claude / ChatGPT / Gemini, append-only |
| `llm_opinion_scores.csv` | Those opinions with their outcomes |
| `raw/` | Downloaded source data |
