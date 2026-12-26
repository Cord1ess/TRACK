# Final results

What `simulate.py` produced over all 2,542 captures, kept so the published map
can show it. `build_site.py` uses these files when `output/simulation/` has none.

| File | What it holds |
|---|---|
| `history.json` | The captures the results cover |
| `forecast.json` | K-means scenarios and the forecast test |
| `city.json` | City simulation, Tuesday 7 pm, KNN forecast. The route lists are left out to keep it small |
| `changes-farmgate.json`, `changes-mohakhali.json` | Street changes, on the Tuesday 5 pm forecast |
