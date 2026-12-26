<p align="center">
  <img src="docs/assets/banner.svg" alt="TRACK: Traffic Route optimization using A* search, Clustering and KNN" width="100%">
</p>

<p align="center">
  <b>A data-driven approach to congestion-aware traffic optimization in Dhaka.</b><br>
  TRACK built a two-week traffic dataset of Dhaka from Google's traffic layer, then forecasts it, routes on it and plans with it.
</p>

<p align="center">
  <a href="https://cord1ess.github.io/TRACK/"><img src="https://img.shields.io/badge/live_map-cord1ess.github.io%2FTRACK-0a84ff?style=flat-square&logo=githubpages&logoColor=white" alt="Live map"></a>
  <img src="https://img.shields.io/badge/Python-3.12-1d1d1f?style=flat-square&logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/NumPy-from_scratch-1d1d1f?style=flat-square&logo=numpy&logoColor=white" alt="NumPy">
  <img src="https://img.shields.io/badge/OpenStreetMap-road_graph-1d1d1f?style=flat-square&logo=openstreetmap&logoColor=white" alt="OpenStreetMap">
  <img src="https://img.shields.io/badge/data-16_Sep_to_1_Oct_2026-1d1d1f?style=flat-square" alt="Data from 16 September to 1 October 2026">
  <img src="https://img.shields.io/badge/Hugging_Face-archive-1d1d1f?style=flat-square&logo=huggingface&logoColor=white" alt="Hugging Face">
  <img src="https://img.shields.io/badge/tests-35_passing-16a34a?style=flat-square" alt="35 tests passing">
  <img src="https://img.shields.io/badge/status-complete-16a34a?style=flat-square" alt="Status: complete">
</p>

<p align="center">
  <a href="#about">About</a> ·
  <a href="#at-a-glance">At a glance</a> ·
  <a href="#results">Results</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#the-algorithms">Algorithms</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="docs/algorithms.md">Algorithm guide</a>
</p>

---

## About

Dhaka has no open traffic feed. Google Maps shows the city's traffic as coloured roads but offers no download, so TRACK read the colours itself: every 8 minutes for two weeks it captured the whole metro area, checked every map tile, and turned the picture into a traffic level for each of 110,382 directed roads.

On that dataset it asks three questions. Can every road be forecast a week ahead? Does routing vehicles in batches beat sending everyone down the fastest road? Would changing a few streets, or steering traffic around jams, clear the evening peak? Every algorithm that answers them is written from scratch on NumPy, and each one can be watched on the map.

> **Status: complete.** Collection ran from 16 September to 1 October 2026 and the dataset is final at 2,542 captures. All GitHub workflows are switched off. The [live map](https://cord1ess.github.io/TRACK/) stays up with the last full day, one capture every two hours, and the final forecast, city simulation and street-change results. A machine learning follow-up is planned in [ML Divert](ML%20Divert.md).

## At a glance

<table align="center">
  <tr>
    <td align="center"><h3>2,542</h3><sub>city-wide captures</sub></td>
    <td align="center"><h3>12.5 M</h3><sub>map tiles fetched and checked</sub></td>
    <td align="center"><h3>14.5 days</h3><sub>16 Sep – 1 Oct 2026</sub></td>
    <td align="center"><h3>100 %</h3><sub>tile coverage, every capture</sub></td>
  </tr>
  <tr>
    <td align="center"><h3>110,382</h3><sub>directed roads modelled</sub></td>
    <td align="center"><h3>8,302 km</h3><sub>of road, 48,413 junctions</sub></td>
    <td align="center"><h3>281 M</h3><sub>road-level values</sub></td>
    <td align="center"><h3>10.1 B</h3><sub>traffic pixels classified</sub></td>
  </tr>
  <tr>
    <td align="center"><h3>84.0 %</h3><sub>KNN, a week ahead</sub></td>
    <td align="center"><h3>−34 %</h3><sub>added delay, batched routing</sub></td>
    <td align="center"><h3>2,503</h3><sub>A* searches per city run</sub></td>
    <td align="center"><h3>4.6 M</h3><sub>real readings the forecast is tested on</sub></td>
  </tr>
</table>

<sub>Every figure covers both weeks: 1,190 captures in week 1, 1,352 in week 2, all processed.</sub>

## Results

**Dhaka's traffic, measured.** All of Dhaka was captured every 8 minutes (median) for two weeks, and no gap was longer than 20 minutes. At 7 pm on a weekday, **29 %** of the roads Google paints are red or dark red; at 6 am, **10 %**. When a road in Dhaka is slow it is usually stopped: dark red outnumbers red three to one.

**Forecasting every road a week ahead.** Learn from week 1, forecast week 2, scored on 4,573,495 real readings Google painted in the week the models never saw.

| Forecaster | Right level | Too green ¹ |
|---|---:|---:|
| Always clear | 65.8 % | 34.2 % |
| Logistic regression | 79.0 % | 14.6 % |
| Same time last week | 81.7 % | 9.2 % |
| **KNN** | **84.0 %** | **7.8 %** |

<sub>¹ Forecast milder than reality: the error that sends drivers into a jam.</sub>

**Routing 20,000 vehicles across the city.** Tuesday 7 pm, the evening peak, KNN forecast from both weeks, 2,000 trips × 10 vehicles.

| | Vehicle-hours | Roads over capacity | Mean trip |
|---|---:|---:|---:|
| Before the trips | 175,153 | 9,616 | – |
| All at once: everyone takes the fastest road | 208,015 | 10,209 | 63.9 min |
| **In batches: route, add load, re-cost, repeat** | **196,975** | **9,949** | **37.5 min** |

Feedback between batches cuts the delay the new trips add by **34 %** and shortens the average trip by **41 %**. An earlier check under three different colour scales gave 30–36 % less added delay. Rerouting spreads new traffic instead of moving the jam.

**Planning street changes.** A constraint search over one-ways, closures and U-turn gaps checked 698 valid layouts around Farmgate and Mohakhali and simulated each one. In Mohakhali, closing the U-turn gap on Bir Uttam Ziaur Rahman Road saves **1.1 %** of vehicle-hours. In Farmgate no layout does measurably better on the two-week forecast (−7.1 % on week 1's): a street plan is a lead to study, not a recommendation.

**Could the evening peak be rerouted away?** The diversion replays the real traffic from Tuesday 7 pm to 8:30 pm twice: as recorded, and steered around jams by a coordinator. Only the routes differ. About 6,000 vehicles an hour move, 400–530 roads change colour, and total time falls just **0.03–0.04 %**: the way around one jammed main road almost always runs along another. Dhaka's evening congestion is a capacity problem, not a routing one.

## How it works

```mermaid
flowchart LR
  G[Google traffic tiles<br/>4,928 per capture] --> C[Collector]
  C --> D[Decoder<br/>colour per road]
  O[OpenStreetMap] --> R[Road graph<br/>110,382 edges]
  R --> D
  D --> S[Spread<br/>every road gets a level]
  S --> H[History<br/>all captures]
  H --> K[K-means<br/>scenarios]
  H --> F[KNN forecast]
  F --> A[City simulation<br/>A* in batches]
  A --> P[CSP<br/>street changes]
  H --> V[Diversion<br/>actual vs with TRACK]
  S & K & F & A & P & V --> M[Map, live]
  C -.-> HF[(Hugging Face<br/>archive)]
```

1. **Capture.** 4,928 tiles at zoom 17 cover the metro area: about one minute at 96 requests a second, no API key, every tile validated.
2. **Decode.** Every road is sampled every 5 m, 4 px to the left of travel (Bangladesh drives on the left). It takes the colour painted on most of it: green 25, yellow 55, red 85, dark red 105.
3. **Spread.** Google paints about 9 % of the roads. Every other road takes the level of the nearest painted road along the network, one level milder per junction.
4. **Learn and simulate.** Every capture becomes one table. On it TRACK runs K-means, KNN, logistic regression, the gravity model, A* assignment, the CSP and the diversion, each drawn live on the map while it runs.
5. **Publish.** During collection, GitHub Actions repeated capture → pipeline → site around the clock and archived every capture to a private Hugging Face dataset.

## The algorithms

Each is one short file under [`algorithms/track_algos/`](algorithms/track_algos/), written from scratch on NumPy. The [algorithm guide](docs/algorithms.md) walks through each one.

| Algorithm | Role | File |
|---|---|---|
| **A\*** | Fastest route on congestion-aware costs | `search/astar.py` |
| **Dijkstra** | Minutes from one place to everywhere | `search/dijkstra.py` |
| **K-means** | Finds the city's traffic scenarios from the traffic alone | `forecast/scenarios.py` |
| **KNN** | Forecasts every road for any day and time | `forecast/predict.py` |
| **Logistic regression** | The comparison forecaster | `forecast/predict.py` |
| **BPR** | Turns load into travel time, calibrated so dark red is 4× slower | `traffic/bpr.py` |
| **Gravity model** | Who travels where, between 36 zones | `simulation/demand.py` |
| **Assignment** | Thousands of A* routes, all at once vs in batches | `simulation/assignment.py` |
| **CSP** | Backtracking with forward checking over street changes | `planning/csp.py` |
| **Diversion** | The real traffic over time, steered around jams by A* detours | `simulation/diversion.py` |

## Repository

| Folder | What it does |
|---|---|
| [`data-collection/`](data-collection/) | Captures Google's traffic tiles, checks them, archives them |
| [`algorithms/`](algorithms/) | Road graph, decoder, spread, every algorithm, `pipeline.py` and `simulate.py`; final results in [`results/`](algorithms/results/) |
| [`visualizer/`](visualizer/) | The map: dev server, Simulate tab, and the static site for GitHub Pages |
| [`docs/`](docs/) | Algorithm guide, data collection, project plan, talking points |

## Run it

```bash
# tests
cd algorithms && pip install -r requirements.txt && python -m pytest tests -q

# one capture, then the pipeline on it
cd ../data-collection && pip install -r requirements.txt && python collector/capture.py --name my-capture
cd ../algorithms && python pipeline.py --capture ../data-collection/captures/my-capture

# over many processed captures: history -> forecast -> city -> street changes
python simulate.py history && python simulate.py forecast
python simulate.py city --trips 2000 --day tuesday --time 19:00
python simulate.py changes --area farmgate
python simulate.py diversion --capture dhaka-2026-09-29T1305Z --minutes 90

# the map over both weeks, at http://127.0.0.1:8765
cd ../visualizer && pip install -r requirements.txt
python server.py --captures ../week1/captures ../week2/captures
```

The road graph ships as `algorithms/output/graph/dhaka.json.gz`, so nothing queries OpenStreetMap unless you ask. Captures and working outputs are not committed, and the archive is private: the `simulate.py` commands and the two-week map need processed captures in `week1/` and `week2/`, which you can build from your own captures with `batch.py`.

<details>
<summary><b>Workflows (all switched off)</b></summary>

<br>

Every workflow is disabled on GitHub and none has an automatic trigger: no schedule, no run on push, no run that starts the next.

| Workflow | What it did |
|---|---|
| `collect.yml` | Capture → pipeline → site → deploy, around the clock for two weeks |
| `deploy.yml` | Published the site when the app or the algorithms changed |
| `health.yml` | Reported each morning on the previous day's captures |
| `backfill.yml` | Turned archived captures into road weights |
| `card.yml` | Refreshed the archive's index and status |

To run one by hand, enable it first, for example `gh workflow enable deploy.yml`, then `gh workflow run deploy.yml`. In a fork, set Pages' source to GitHub Actions; the archive steps need the `HF_TOKEN` and `HF_REPO` secrets.

</details>

## Docs

- [Algorithm guide](docs/algorithms.md): what each algorithm does, where it lives, when it runs
- [Final results](algorithms/results/): the forecast, city and street-change numbers behind the map's Simulate tab
- [Data collection](docs/data-collection.md): how a capture works
- [Keeping collection alive](docs/keeping-collection-alive.md): how two weeks ran with no gap over 20 minutes
- [Project plan](docs/project-plan.md): decisions, layout, status
- [Talking points](docs/presentation.md): the project in twelve short sections
- [ML Divert](ML%20Divert.md): the plan for the machine learning follow-up

---

<p align="center">
  <img src="docs/assets/logo-dark.svg#gh-light-mode-only" width="28" alt="">
  <img src="docs/assets/logo.svg#gh-dark-mode-only" width="28" alt=""><br>
  <sub>Roads from OpenStreetMap © OpenStreetMap contributors. Traffic from Google's public traffic layer; Google's terms do not allow storing its tiles, a risk the project owner accepted for academic use.</sub>
</p>
