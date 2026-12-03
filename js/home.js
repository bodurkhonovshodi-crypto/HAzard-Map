// ============================================================
//  HOME PAGE: the big map, live weather, alerts
// ============================================================

const REFRESH_HOURS = 3;
const STALE_HOURS = 6;   // a live forecast older than this is not used: statuses become Unknown
const state = {
  mode: "live",          // "live" or "manual" (simulation)
  days: {},              // live: section id -> [{ date, snow, rain, tmax }] (2 past days, today, 2 forecast days; null = missing)
  weather: {},           // simulation: section id -> { newSnow, snow3d, rain, tmax }
  results: {},           // section id -> assessForecast() / assessWeather() result
  updated: null,         // when the live forecast was fetched
  forecastError: null,
  notified: new Set(),
};
let map, markers, sectionLabels, datasetLayers, layerControl, baseLayers, overlayLayersAll, geoLayersAll;

DATA_READY.then(start);

function start() {
  initSites();
  const made = makeMap("map");
  map = made.map;
  const drawn = addSites(map, id => state.results[id]);
  markers = drawn.markers;
  datasetLayers = drawn.datasetLayers;
  map.createPane("quakes").style.zIndex = 620;   // above the site markers
  const overlayLayers = addOverlays(map);
  const geoLayers = addGeoLayers(map);
  sectionLabels = L.layerGroup().addTo(map);
  // Basemaps and layers are switched from the map toolbar and the Layers tab (js/map-extras.js)
  baseLayers = made.base; overlayLayersAll = overlayLayers; geoLayersAll = geoLayers;
  layerControl = null;
  map.zoomControl.setPosition("bottomright");
  fitAll(map);
  buildOverlayControls(overlayLayers);
  buildRules();
  buildPresets();
  setupTabs();
  setupUserFiles();
  setupNotifications();
  openSiteFromLink();
  if (TELEGRAM_CHANNEL) { $("tgLink").href = TELEGRAM_CHANNEL; $("tgLink").hidden = false; }
  setupQuakes();       // js/quake.js
  setupReport();       // js/report.js
  setupMapTools();     // js/map-tools.js
  setupMapExtras();    // js/map-extras.js

  $("modeLive").addEventListener("click", () => setMode("live"));
  $("modeManual").addEventListener("click", () => setMode("manual"));
  $("sections").addEventListener("change", e => {
    const t = e.target;
    if (t.tagName !== "INPUT") return;
    state.weather[t.dataset.sec][t.dataset.k] = Number(t.value) || 0;
    evaluate();
  });

  evaluate();
  setMode("live");
  setInterval(() => { if (state.mode === "live") setMode("live"); }, REFRESH_HOURS * 3600 * 1000);
}

// ---------- side panel ----------
function setupTabs() {
  document.querySelectorAll(".tabs [data-tab]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".tabs [data-tab]").forEach(x => x.setAttribute("aria-selected", x === b));
    document.querySelectorAll(".tab").forEach(t => t.hidden = t.id !== "tab-" + b.dataset.tab);
  }));
}

function buildOverlayControls(overlayLayers) {
  const box = $("overlayControls");
  if (!OVERLAYS.length) { box.innerHTML = '<p class="hint">No map images yet.</p>'; return; }
  const legend = new Map();
  for (const o of OVERLAYS) for (const l of o.legend || []) legend.set(l.label, l.color);
  box.innerHTML = OVERLAYS.map((o, i) => `
    <label class="opac"><span class="lg-check"><input type="checkbox" data-ov="${i}" ${o.show !== false ? "checked" : ""}>${esc(o.title)}</span>
      <input type="range" min="0" max="100" value="${Math.round((o.opacity ?? 0.85) * 100)}" data-i="${i}" aria-label="Opacity of ${esc(o.title)}">
    </label>`).join("") +
    `<div class="legend-list">${[...legend].map(([label, color]) => `<span><i class="sw" style="background:${esc(color)}"></i>${esc(label)}</span>`).join("")}</div>`;
  box.addEventListener("input", e => {
    const o = OVERLAYS[e.target.dataset.i];
    if (o) overlayLayers[o.title].setOpacity(e.target.value / 100);
  });
  box.addEventListener("change", e => {
    const o = OVERLAYS[e.target.dataset.ov];
    if (o) e.target.checked ? overlayLayers[o.title].addTo(map) : map.removeLayer(overlayLayers[o.title]);
  });
}

// Research lab: changed thresholds are used for SIMULATIONS only. Live monitoring always uses
// DEFAULT_THRESHOLDS from js/rules.js, so experiments never change what the public sees.
const RULES_KEY = "phw-thresholds";
function buildRules() {
  try { Object.assign(THRESHOLDS, JSON.parse(localStorage.getItem(RULES_KEY) || "{}")); } catch (_) { /* nothing saved */ }
  const changed = () => Object.keys(THRESHOLDS).some(k => THRESHOLDS[k] !== DEFAULT_THRESHOLDS[k]);
  const status = () => { $("rulesStatus").textContent = t(changed() ? "Your changes are saved in this browser." : "Using the default thresholds from js/rules.js."); $("rulesReset").hidden = !changed(); };
  for (const [k, v] of Object.entries(THRESHOLDS)) {
    const l = document.createElement("label");
    l.innerHTML = `${esc(t(RULE_LABELS[k] || k))}<input type="number" step="1" value="${v}" data-k="${k}">`;
    $("rulegrid").appendChild(l);
  }
  $("rulegrid").addEventListener("change", e => {
    if (!e.target.dataset.k) return;
    THRESHOLDS[e.target.dataset.k] = Number(e.target.value) || 0;
    try { localStorage.setItem(RULES_KEY, JSON.stringify(THRESHOLDS)); } catch (_) { /* private window */ }
    status();
    if (state.mode === "live") setMode("manual"); else evaluate();   // lab thresholds only make sense in a simulation
  });
  $("rulesReset").addEventListener("click", () => {
    Object.assign(THRESHOLDS, DEFAULT_THRESHOLDS);
    try { localStorage.removeItem(RULES_KEY); } catch (_) { /* ignore */ }
    $("rulegrid").querySelectorAll("input").forEach(i => { i.value = THRESHOLDS[i.dataset.k]; });
    status(); evaluate();
  });
  status();
}

function setupUserFiles() {
  const colors = ["#d14d8b", "#2f8f9d", "#8d6e1f", "#5b4a8a", "#3f7d3a"];
  let n = 0;
  $("userFile").addEventListener("change", async e => {
    for (const file of e.target.files) {
      const li = document.createElement("li");
      try {
        const gj = await readUserFile(file);
        const color = colors[n++ % colors.length];
        const layer = geoLayer(gj, color, file.name).addTo(map);
        const count = (gj.features || [gj]).length;
        li.innerHTML = `<i class="sw" style="background:${color}"></i><span>${esc(file.name)} · ${count} features</span> <button type="button" class="small">Remove</button>`;
        li.querySelector("button").addEventListener("click", () => { map.removeLayer(layer); li.remove(); });
        try { map.fitBounds(layer.getBounds().pad(0.1)); } catch (_) { /* empty layer */ }
      } catch (err) {
        li.innerHTML = `<span class="lostnote">${esc(file.name)}: ${esc(err.message)}</span>`;
      }
      $("userFiles").appendChild(li);
    }
    e.target.value = "";
  });
}

// index.html?site=<id> (used by the Data page) opens that site
function openSiteFromLink() {
  const id = new URLSearchParams(location.search).get("site");
  const s = id && SITES.find(x => x.id === id);
  if (!s || !s.hasLocation) return;
  map.setView([s.lat, s.lon], 13);
  setTimeout(() => markers.get(s.id)?.openPopup(), 300);
}

// ---------- weather ----------
async function loadForecast() {
  const used = usedSections();
  const p = new URLSearchParams({
    latitude: used.map(s => s.lat).join(","),
    longitude: used.map(s => s.lon).join(","),
    elevation: used.map(s => s.forecastAlt_m || "nan").join(","),
    daily: "snowfall_sum,rain_sum,temperature_2m_max",
    past_days: "2", forecast_days: "3", timezone: "Asia/Dushanbe",
  });
  const res = await fetch("https://api.open-meteo.com/v1/forecast?" + p);
  if (!res.ok) throw new Error("Open-Meteo answered " + res.status);
  let data = await res.json();
  if (!Array.isArray(data)) data = [data];
  // daily index: 0 = 2 days ago, 1 = yesterday, 2 = today, 3 = tomorrow, 4 = day after.
  // We look at today and the next 2 days. The 3-day snow total is checked for every 3-day window
  // that ends in those days, so a storm forecast for tomorrow also counts in the 3-day total.
  // Missing values stay null (unknown) — they are never turned into 0 mm or −99 °C.
  // Each day is evaluated on its own in js/rules.js (assessForecast), with the snow of the 2 days before it.
  const num = v => (typeof v === "number" && Number.isFinite(v) ? round1(v) : null);
  const dayOf = j => new Date(Date.now() + (j - 2) * 86400e3).toISOString().slice(0, 10);
  used.forEach((sec, i) => {
    const d = data[i] && data[i].daily;
    if (!d) { delete state.days[sec.id]; return; }
    const n = Math.max(d.snowfall_sum?.length || 0, d.rain_sum?.length || 0, d.temperature_2m_max?.length || 0);
    state.days[sec.id] = Array.from({ length: n }, (_, j) => ({
      date: d.time?.[j] || dayOf(j), snow: num(d.snowfall_sum?.[j]), rain: num(d.rain_sum?.[j]), tmax: num(d.temperature_2m_max?.[j]) }));
  });
  state.updated = new Date();
  state.forecastError = null;
}

const PRESETS = {
  storm: { label: "Snowstorm", w: { newSnow: 35, snow3d: 55, rain: 0, tmax: -6 } },
  warm:  { label: "Spring warm-up", w: { newSnow: 0, snow3d: 25, rain: 0, tmax: 8 } },
  rain:  { label: "Heavy rain", w: { newSnow: 0, snow3d: 0, rain: 32, tmax: 14 } },
  calm:  { label: "Calm day", w: { newSnow: 0, snow3d: 0, rain: 0, tmax: 6 } },
};
function buildPresets() {
  for (const [k, p] of Object.entries(PRESETS)) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "preset"; b.textContent = t(p.label);
    b.addEventListener("click", () => applyPreset(k));
    $("presets").appendChild(b);
  }
}
function applyPreset(key) {
  for (const sec of SECTIONS) state.weather[sec.id] = { ...PRESETS[key].w };
  evaluate();
}

async function setMode(mode) {
  state.mode = mode;
  $("modeLive").setAttribute("aria-pressed", mode === "live");
  $("modeManual").setAttribute("aria-pressed", mode === "manual");
  $("presets").hidden = mode !== "manual";
  $("simBanner").hidden = mode !== "manual";
  if (mode === "manual") {
    $("status").textContent = t("Simulation: type any values or pick a preset. This is NOT real weather and NOT a forecast. Research-lab thresholds (Rules tab) apply here only.");
    if (!Object.keys(state.weather).length) applyPreset("storm"); else evaluate();
    return;
  }
  $("status").textContent = t("Loading forecast from Open-Meteo…");
  const hhmm = d => d.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" });
  try {
    await loadForecast();
    $("status").textContent = t("Live forecast from Open-Meteo, checked day by day for today and the next 2 days (fetched {time}). Temperature is corrected to the altitude where avalanches start; rain and snow come from the model grid and are not. Experimental thresholds — not an official warning.",
      { time: hhmm(state.updated) });
  } catch (err) {
    console.error(err);
    // Never fall back to a simulation that looks live. Keep a recent forecast if we have one; otherwise everything is Unknown.
    state.forecastError = err.message || String(err);
    const fresh = state.updated && Date.now() - state.updated < STALE_HOURS * 3600e3;
    $("status").textContent = fresh
      ? t("Could not refresh the forecast. Still showing the forecast fetched at {time}; it becomes Unknown after {h} hours.", { time: hhmm(state.updated), h: STALE_HOURS })
      : t("Live forecast unavailable (no internet, or the weather service is busy). All weather statuses are Unknown (grey) — this does NOT mean safe. Press “Live forecast” to try again.");
  }
  evaluate();
}

// ---------- decide levels and redraw ----------
function evaluate() {
  const month = new Date().getMonth() + 1;
  const live = state.mode === "live";
  const stale = live && (!state.updated || Date.now() - state.updated > STALE_HOURS * 3600e3);
  for (const sec of SECTIONS) {
    const hz = hazardsIn(sec.id);
    if (live) state.results[sec.id] = !stale && state.days[sec.id] ? assessForecast(state.days[sec.id], hz) : unknownResult(hz);
    else {
      const w = state.weather[sec.id];
      state.results[sec.id] = w ? assessWeather({ ...w, month }, hz, THRESHOLDS) : unknownResult(hz);
    }
  }
  colorSites(markers, siteLevel);
  drawSectionLabels();
  renderSections();
  renderAlerts();
  renderChips();
}

const unknownResult = hz => assessWeather({ newSnow: null, snow3d: null, rain: null, tmax: null, month: new Date().getMonth() + 1 }, hz);
/** A site is coloured by ITS OWN hazard's level, not the valley's highest level. No forecast = unknown (grey). */
function siteLevel(s) {
  const r = state.results[s.section];
  return r && r.byHazard[s.hazard] ? r.byHazard[s.hazard].level : -1;
}

function drawSectionLabels() {
  sectionLabels.clearLayers();
  for (const sec of usedSections()) {
    const l = state.results[sec.id]?.level ?? -1;
    L.marker([sec.lat, sec.lon], { interactive: false,
      icon: L.divIcon({ className: "sec-label", html: `<span data-l="${l}">${esc(nameIn(LANG, sec))}</span>`, iconSize: null }) }).addTo(sectionLabels);
  }
}

function renderSections() {
  const box = $("sections");
  box.innerHTML = "";
  const manual = state.mode === "manual";
  const fields = [["newSnow", t("New snow, 1 day"), t("cm")], ["snow3d", t("Snow, 3 days"), t("cm")], ["rain", t("Rain, 1 day"), t("mm")], ["tmax", t("Max temp"), "°C"]];
  const list = usedSections().sort((a, b) => (state.results[b.id]?.level ?? -1) - (state.results[a.id]?.level ?? -1));
  const v = (x, unit) => (x == null ? `<span class="na">${t("no data")}</span>` : `${x} ${unit}`);
  for (const sec of list) {
    const r = state.results[sec.id], w = state.weather[sec.id] || {};
    const l = r ? r.level : -1;
    const div = document.createElement("div");
    div.className = "sec"; div.dataset.l = l;
    // one row per forecast day (live) or the 4 scenario inputs (simulation)
    let body;
    if (manual) body = `<div class="vals">${fields.map(([k, label, unit]) =>
      `<label>${label} (${unit})<input type="number" step="1" id="in-${sec.id}-${k}" data-sec="${sec.id}" data-k="${k}" value="${w[k] ?? 0}"></label>`).join("")}</div>`;
    else {
      const days = (state.days[sec.id] || []).slice(2);
      body = days.length ? `<table class="daytab"><thead><tr><th></th><th>${t("New snow, 1 day")}</th><th>${t("Snow, 3 days")}</th><th>${t("Rain, 1 day")}</th><th>${t("Max temp")}</th></tr></thead><tbody>${
        days.map((d, i) => { const all = state.days[sec.id], j = i + 2, s3 = [all[j], all[j - 1], all[j - 2]].map(x => x && x.snow);
          const snow3 = s3.every(x => x != null) ? round1(s3[0] + s3[1] + s3[2]) : null;
          return `<tr><th>${esc(dayLabel(d.date))}</th><td>${v(d.snow, t("cm"))}</td><td>${v(snow3, t("cm"))}</td><td>${v(d.rain, t("mm"))}</td><td>${v(d.tmax, "°C")}</td></tr>`; }).join("")}</tbody></table>`
        : `<p class="why na">${t("No forecast data for this valley.")}</p>`;
    }
    const hz = r ? Object.entries(r.byHazard) : [];
    div.innerHTML = `
      <div class="sec-row">
        <div><button type="button" class="sec-name">${esc(nameIn(LANG, sec))}</button><div class="sec-sub">${countText(sec.id)} · ${t("forecast at {n} m", { n: sec.forecastAlt_m })}</div></div>
        <span class="pill" data-l="${l}">${levelName(l)}</span>
      </div>
      ${body}
      <div class="hz-status">${hz.map(([h, x]) => `<span data-l="${x.level}"><i></i>${esc(HAZARD_NAMES[h] || h)}: ${levelName(x.level)}${x.level > 0 && x.day && !manual ? " · " + esc(dayLabel(x.day)) : ""}</span>`).join("")}</div>
      <p class="why">${r && r.reasons.length ? `<b>${t("Why:")}</b> ` + r.reasons.map(esc).join("; ") + "." : l === -1 ? t("Not enough data to check the rules.") : t("No rule triggered.")}</p>`;
    div.querySelector(".sec-name").addEventListener("click", () => {
      const pts = sitesIn(sec.id).filter(s => s.hasLocation).map(s => [s.lat, s.lon]);
      if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.3));
    });
    box.appendChild(div);
  }
}

function renderAlerts() {
  const box = $("alerts");
  const live = state.mode === "live";
  const list = SECTIONS.filter(s => state.results[s.id]?.level > 0)
    .sort((a, b) => state.results[b.id].level - state.results[a.id].level);
  const unknown = usedSections().filter(s => (state.results[s.id]?.level ?? -1) === -1).length;
  renderAlertCount();
  const note = live && unknown ? `<p class="empty na-note">${t("{n} valleys have no usable forecast: their status is Unknown, not safe.", { n: unknown })}</p>` : "";
  if (!list.length) { box.innerHTML = note + `<p class="empty">${t("No experimental thresholds exceeded. This does not mean it is safe: always follow official warnings.")}</p>`; return; }
  box.innerHTML = note + list.map(sec => {
    const r = state.results[sec.id];
    const msg = alertMessage(sec, r, countsIn(sec.id));
    return `<div class="msg" data-l="${r.level}"><div class="from"><span>${t("Pamir Hazard Watch")} · ${t("experimental")}</span><span class="${live ? "" : "sim-tag"}">${t(live ? "live" : "SIMULATION")}</span></div><div class="t">${esc(msg.title)}</div><div>${esc(msg.body)}</div><button type="button" class="linkbtn" data-zoom="${sec.id}">⌖ ${t("Show on map")}</button></div>`;
  }).join("");
  if (live && "Notification" in window && Notification.permission === "granted") {
    // A valley that drops below High can notify again the next time it reaches High.
    for (const sec of SECTIONS) if ((state.results[sec.id]?.level ?? 0) < 2) state.notified.delete(sec.id);
    for (const sec of list) {
      const r = state.results[sec.id];
      if (r.level < 2 || state.notified.has(sec.id)) continue;
      const msg = alertMessage(sec, r, countsIn(sec.id));
      new Notification(msg.title, { body: msg.body });
      state.notified.add(sec.id);
    }
  }
}

// Weather outlooks + earthquake alerts (js/quake.js)
function renderAlertCount() {
  const n = SECTIONS.filter(s => state.results[s.id]?.level > 0).length + (typeof quake !== "undefined" ? quake.alerts.length : 0);
  $("alertCount").textContent = n || "";
}

function renderChips() {
  const onMap = SITES.filter(s => s.hasLocation).length;
  const used = usedSections();
  const nOf = l => used.filter(s => (state.results[s.id]?.level ?? -1) === l).length;
  $("chips").innerHTML = `
    <span class="chip"><b>${onMap}</b> ${t("places on the map")}</span>
    <span class="chip lvl2"><b>${nOf(2)}</b> ${t("valleys: high")}</span>
    <span class="chip lvl1"><b>${nOf(1)}</b> ${t("valleys: elevated")}</span>
    ${nOf(-1) ? `<span class="chip lvlu"><b>${nOf(-1)}</b> ${t("valleys: unknown")}</span>` : ""}`;
}

function setupNotifications() {
  const nb = $("notifyBtn");
  if (!("Notification" in window)) { nb.hidden = true; return; }
  const label = () => nb.textContent = t(Notification.permission === "granted" ? "Desktop alerts on" : Notification.permission === "denied" ? "Desktop alerts blocked" : "Turn on desktop alerts");
  label();
  nb.addEventListener("click", async () => { await Notification.requestPermission(); label(); state.notified.clear(); renderAlerts(); });
}
