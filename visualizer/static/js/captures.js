/* The list of captures, which one is showing, and what the data is.

   A capture that arrives while the page is open is picked up by the poll in
   boot.js: it is listed, marked on the timeline, and shown, unless an older
   one was chosen on purpose, in which case the choice is left alone. */

import { $, clock12, dayLabel, escapeHtml, state } from "./core.js";
import { STATIC, apiJson, getManifest } from "./api.js";
import { ensureLayers, hasSource } from "./mapkit.js";
import { fitCapture, syncTrafficTiles } from "./basemap.js";
import { loadFrameIndex, renderModelInfo, showFrame } from "./frames.js";

export const newestCapture = (list) => list.reduce((a, b) =>
  (Date.parse(b.captured_utc) || 0) > (Date.parse(a.captured_utc) || 0) ? b : a);

/* The newest capture, or nothing if there are none. The timeline shows every
   capture now: splitting them into scheduled and hand-taken series meant a
   capture could exist and still be invisible, which was more confusing than
   the distinction was worth. */
export function newestInSeries() {
  return state.captures.length ? newestCapture(state.captures) : null;
}

/* The timeline owns the track; it hands us a rebuild function rather than us
   importing it, so captures.js and timeline.js do not depend on each other. */
let onCapturesChanged = () => {};
export function setCapturesChangedHook(fn) { onCapturesChanged = fn; }

/* The picker lists every capture, newest first, named by time rather than by
   folder, so it always agrees with the marks on the track. */
export function fillCaptureSelect() {
  const sel = $("capture");
  const current = sel.value;
  const mine = state.captures
    .slice()
    .sort((a, b) => Date.parse(b.captured_utc) - Date.parse(a.captured_utc));
  sel.innerHTML = "";
  if (!mine.length) {
    const o = document.createElement("option");
    o.value = "";
    o.textContent = "no captures yet";
    o.disabled = o.selected = true;
    sel.appendChild(o);
    return;
  }
  for (const c of mine) {
    const o = document.createElement("option");
    o.value = c.name;
    // Dhaka local, 12-hour, to match the track and the readout. The raw UTC
    // 24-hour stamp was a different clock from the one on the timeline.
    const ms = Date.parse(c.captured_utc);
    o.textContent = isNaN(ms) ? c.name : `${dayLabel(ms)} · ${clock12(ms)}`;
    sel.appendChild(o);
  }
  if (mine.some((c) => c.name === current)) sel.value = current;
}

export function selectCapture(name, fit) {
  const next = state.captures.find((c) => c.name === name) || null;
  const changed = !state.capture || !next || state.capture.name !== next.name;
  state.capture = next;
  if (!next) { $("capInfo").textContent = "no captures found"; return Promise.resolve(false); }
  if (changed) {
    if (hasSource("traffic")) syncTrafficTiles();
    else ensureLayers();
  }
  const at = Date.parse(next.captured_utc);
  const when = isNaN(at) ? "" : `${dayLabel(at)} · ${clock12(at)}`;
  const tiles = next.tiles_nonempty != null && next.expected_tiles != null
    ? `${Number(next.tiles_nonempty).toLocaleString()} of ${Number(next.expected_tiles).toLocaleString()} tiles carry traffic`
    : "tile count unknown";
  const html = `<b>${escapeHtml(when)}</b><br>${tiles} · ${escapeHtml(String(next.coverage_pct ?? "?"))}% coverage` +
    (next.status && next.status !== "ok" ? ` · <span class="warn">${escapeHtml(next.status)}</span>` : "");
  if ($("capInfo").innerHTML !== html) $("capInfo").innerHTML = html;
  if ($("capture").value !== name) $("capture").value = name;
  if (fit) fitCapture();
  // the model follows the capture: its own colours, or none if not processed
  return showFrame(next.name);
}

export async function loadCaptures() {
  try { state.captures = await apiJson("/api/captures"); } catch { state.captures = []; }
  if (!Array.isArray(state.captures)) state.captures = [];
  await loadFrameIndex();
  fillCaptureSelect();
  // the published site opens on the capture its algorithm layers were built
  // from, so everything on the first screen is the same moment
  const base = STATIC && state.captures.find((c) => c.name === ((getManifest() || {}).frames || {}).base);
  const newest = base || newestInSeries();
  if (newest) {
    $("capture").value = newest.name;
    selectCapture(newest.name, true);
  } else if (state.captures.length) {
    // nothing in the timeline showing, but there is data: show it rather than
    // an empty map, and the timeline switch will say where it lives
    selectCapture(newestCapture(state.captures).name, true);
  }
  renderCollection();
}

export async function refreshCaptures() {
  let list;
  try { list = await apiJson("/api/captures"); } catch { return; }
  if (!Array.isArray(list)) return;
  // a capture being processed changes what the timeline and the model show,
  // so it counts as a change just like a new capture arriving
  const names = (l) => l.map((c) => `${c.name}${c.processed ? "+" : ""}${c.stale ? "~" : ""}`).join("|");
  if (names(list) === names(state.captures)) { renderCollection(); return; }
  const was = newestInSeries();
  const onNewest = !state.capture || !was || state.capture.name === was.name;
  state.captures = list;
  await loadFrameIndex();
  fillCaptureSelect();
  onCapturesChanged();
  // the capture on show may have just been processed: show its model now
  if (state.capture && !onNewest) showFrame(state.capture.name);
  renderModelInfo();
  const newest = newestInSeries();
  if (newest && onNewest) {
    $("capture").value = newest.name;
    selectCapture(newest.name, false);
  }
  renderCollection();
}

/* ═════════════════════════ what the data is ═════════════════════════ */

export const ageText = (ms) => {
  const m = Math.round(ms / 60000);
  return m < 1 ? "under a minute ago" : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
};

/* The line under the capture controls: what the data is. The published site
   holds a fixed selection; the dev server lists whatever is on disk. */
export function renderCollection() {
  const el = $("collectInfo");
  if (!el) return;
  let html;
  if (!state.captures.length) {
    html = "No capture yet. The map shows the road graph until there is one";
  } else if (STATIC) {
    html = `${state.captures.length} captures from the last day of collection, out of 2,542 taken over two weeks`;
  } else {
    const t = Date.parse(newestCapture(state.captures).captured_utc);
    html = (isNaN(t) ? "" : `Latest capture ${escapeHtml(clock12(t))}, ${ageText(Date.now() - t)} · `)
      + "the dev server checks for new data every 5 s";
  }
  if (el.innerHTML !== html) el.innerHTML = html;
}
