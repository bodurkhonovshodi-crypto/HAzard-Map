// ============================================================
//  SIMULATION PAGE: "what if a 1-in-25-year storm hits?"
//
//  1. Downloads 30 years of daily weather (ERA5, 1991–2020) for every valley.
//  2. Finds the biggest day of rain / snow in each year (annual maximum).
//  3. Fits a Gumbel distribution to those maxima, so we can say how big
//     a storm that comes "once in T years" is (the return level).
//  4. Runs the same warning rules as the Map page (js/rules.js) on that storm.
// ============================================================

const RETURN_PERIODS = [2, 5, 10, 25, 50, 100];
const CLIMATE_YEARS = [1991, 2020];
// The saved climate data is tied to each valley's position and altitude in data/sections.js,
// so changing a section there makes the page download fresh statistics.
const CACHE_PREFIX = "phw-climate-v3:";   // v3: missing days are no longer counted as 0
const cacheKey = () => CACHE_PREFIX + usedSections().map(s => `${s.id}@${s.lat},${s.lon},${s.forecastAlt_m}`).join("|");

const sim = {
  mode: "prob",          // "prob" (by how often) or "own" (my own numbers)
  event: "rain",         // "rain", "snow", "rainOnSnow"
  T: 25,                 // return period in years
  climate: null,         // section id -> { rain: [annual max…], snow1: […], snow3: […] }
  fits: {},              // section id -> { rain: {mu, beta}, snow1: …, snow3: … }
  results: {},           // section id -> assessWeather() result
  weather: {},           // section id -> storm used
};
let map, markers, valleyLayer;

DATA_READY.then(start);

function start() {
  initSites();
  const made = makeMap("map");
  map = made.map;
  const drawn = addSites(map, id => sim.results[id]);
  markers = drawn.markers;
  const overlays = addOverlays(map);
  for (const l of Object.values(overlays)) map.removeLayer(l);       // keep the map clean; switch them on in the layer list
  L.control.layers(made.base, { ...overlays, ...drawn.datasetLayers }, { collapsed: true }).addTo(map);
  fitAll(map);
  valleyLayer = L.layerGroup().addTo(map);

  for (const sec of usedSections()) $("area").add(new Option(sec.name, sec.id));
  $("rp").innerHTML = RETURN_PERIODS.map(t => `<button type="button" data-t="${t}" aria-pressed="${t === sim.T}">${t} yr</button>`).join("");

  $("rp").addEventListener("click", e => { const t = e.target.dataset.t; if (!t) return; sim.T = +t;
    $("rp").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t)); run(); });
  document.querySelectorAll("[data-ev]").forEach(b => b.addEventListener("click", () => {
    sim.event = b.dataset.ev;
    document.querySelectorAll("[data-ev]").forEach(x => x.setAttribute("aria-selected", x === b));
    setDefaultsForEvent(); run();
  }));
  $("modeProb").addEventListener("click", () => setMode("prob"));
  $("modeOwn").addEventListener("click", () => setMode("own"));
  ["sRain", "sSnow", "sSnow3", "sTemp"].forEach(id => $(id).addEventListener("input", run));
  $("month").addEventListener("change", run);
  $("area").addEventListener("change", () => {
    const id = $("area").value;
    const pts = (id ? sitesIn(id) : SITES).filter(s => s.hasLocation).map(s => [s.lat, s.lon]);
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.15));
    run();
  });

  setDefaultsForEvent();
  loadClimate();
}

function setDefaultsForEvent() {
  const d = { rain: { month: 7, temp: 14 }, snow: { month: 2, temp: -6 }, rainOnSnow: { month: 4, temp: 4 } }[sim.event];
  $("month").value = d.month; $("sTemp").value = d.temp;
  if (sim.mode === "own") {
    $("sRain").value = sim.event === "snow" ? 0 : 30;
    $("sSnow").value = sim.event === "rain" ? 0 : 30;
    $("sSnow3").value = sim.event === "rain" ? 0 : 50;
  }
}

function setMode(mode) {
  if (mode === "prob" && !sim.climate) { $("climStatus").textContent = "The 30-year weather could not be loaded, so only “My own numbers” works right now."; return; }
  sim.mode = mode;
  $("modeProb").setAttribute("aria-pressed", mode === "prob");
  $("modeOwn").setAttribute("aria-pressed", mode === "own");
  $("probBox").hidden = mode !== "prob";
  $("ownBox").hidden = mode !== "own";
  setDefaultsForEvent();
  run();
}

// ---------- climate statistics ----------
async function loadClimate() {
  const used = usedSections();
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey()) || "null");
    if (cached && used.every(s => cached[s.id])) { sim.climate = cached; }
  } catch (_) { /* storage not available */ }

  if (!sim.climate) {
    try {
      const p = new URLSearchParams({
        latitude: used.map(s => s.lat).join(","), longitude: used.map(s => s.lon).join(","),
        elevation: used.map(s => s.forecastAlt_m || "nan").join(","),
        start_date: `${CLIMATE_YEARS[0]}-01-01`, end_date: `${CLIMATE_YEARS[1]}-12-31`,
        daily: "rain_sum,snowfall_sum", timezone: "Asia/Dushanbe",
      });
      const res = await fetch("https://archive-api.open-meteo.com/v1/archive?" + p);
      if (!res.ok) throw new Error("Open-Meteo answered " + res.status);
      let data = await res.json();
      if (!Array.isArray(data)) data = [data];
      sim.climate = {};
      used.forEach((sec, i) => { sim.climate[sec.id] = annualMaxima(data[i].daily); });
      try {
        for (let k = localStorage.length - 1; k >= 0; k--) {          // drop older copies
          const key = localStorage.key(k);
          if (key && key.startsWith("phw-climate-")) localStorage.removeItem(key);
        }
        localStorage.setItem(cacheKey(), JSON.stringify(sim.climate));
      } catch (_) { /* storage full or blocked: fine */ }
    } catch (err) {
      console.error(err);
      $("climStatus").textContent = "Could not load 30 years of weather (needs internet). Showing “My own numbers” instead.";
      setMode("own");
      $("climTable").innerHTML = '<p class="empty">No climate data loaded.</p>';
      return;
    }
  }
  for (const [id, c] of Object.entries(sim.climate)) {
    if (!c.rain || c.rain.length < 10) continue;   // old cache or too few complete years
    sim.fits[id] = { rain: gumbelFit(c.rain), snow1: gumbelFit(c.snow1), snow3: gumbelFit(c.snow3),
      gev: { rain: gevFit(c.rain), snow1: gevFit(c.snow1), snow3: gevFit(c.snow3) }, years: c.years };
  }
  $("climStatus").textContent = `Storm sizes come from ${CLIMATE_YEARS[0]}–${CLIMATE_YEARS[1]} daily weather (ERA5) for each valley.`;
  run();
}

/** Biggest 1-day rain, 1-day snow and 3-day snow of every year.
 *  Missing days stay missing (never 0). A year is used only if at least 90% of its days have data,
 *  so a gap cannot make a wet year look dry. */
function annualMaxima(d) {
  const years = {};
  const ok = v => typeof v === "number" && Number.isFinite(v);
  for (let i = 0; i < d.time.length; i++) {
    const y = d.time[i].slice(0, 4);
    const r = years[y] || (years[y] = { rain: null, snow1: null, snow3: null, days: 0, good: 0 });
    r.days++;
    const rain = d.rain_sum[i], snow = d.snowfall_sum[i];
    if (ok(rain) && ok(snow)) r.good++;
    if (ok(rain)) r.rain = Math.max(r.rain ?? 0, rain);
    if (ok(snow)) r.snow1 = Math.max(r.snow1 ?? 0, snow);
    const s3 = [snow, d.snowfall_sum[i - 1], d.snowfall_sum[i - 2]];
    if (s3.every(ok)) r.snow3 = Math.max(r.snow3 ?? 0, s3[0] + s3[1] + s3[2]);
  }
  const ys = Object.values(years).filter(y => y.days >= 360 && y.good / y.days >= 0.9);
  const col = k => ys.map(y => y[k]).filter(ok).map(round1);
  return { rain: col("rain"), snow1: col("snow1"), snow3: col("snow3"), years: ys.length };
}

// ---------- extreme-value statistics (L-moments, Hosking 1990) ----------
function lmoments(xs) {
  const x = [...xs].sort((a, b) => a - b), n = x.length;
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) { b0 += x[i]; b1 += x[i] * i / (n - 1); b2 += x[i] * i * (i - 1) / ((n - 1) * (n - 2)); }
  b0 /= n; b1 /= n; b2 /= n;
  const l1 = b0, l2 = 2 * b1 - b0, l3 = 6 * b2 - 6 * b1 + b0;
  return { l1, l2, t3: l2 ? l3 / l2 : 0 };
}
function gammaFn(z) {   // Lanczos approximation
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  z -= 1; let a = c[0]; const t = z + g + 0.5;
  for (let i = 1; i < 9; i++) a += c[i] / (z + i);
  return Math.sqrt(2 * Math.PI) * t ** (z + 0.5) * Math.exp(-t) * a;
}
/** Gumbel (EV1) fitted by L-moments */
function gumbelFit(xs) {
  const { l1, l2 } = lmoments(xs), beta = l2 / Math.LN2;
  return { kind: "gumbel", mu: l1 - 0.5772 * beta, beta, n: xs.length, max: Math.max(...xs), xs };
}
/** Generalized extreme value (GEV) fitted by L-moments; k > 0 = bounded tail, k < 0 = heavy tail */
function gevFit(xs) {
  const { l1, l2, t3 } = lmoments(xs);
  const z = 2 / (3 + t3) - Math.LN2 / Math.log(3), k = 7.8590 * z + 2.9554 * z * z;
  if (Math.abs(k) < 1e-6) return { ...gumbelFit(xs), kind: "gev", k: 0 };
  const alpha = l2 * k / ((1 - 2 ** -k) * gammaFn(1 + k)), xi = l1 - alpha * (1 - gammaFn(1 + k)) / k;
  return { kind: "gev", xi, alpha, k, n: xs.length };
}
/** The value reached on average once every T years (annual exceedance probability 1/T) */
function returnLevel(fit, T) {
  const F = 1 - 1 / T;
  if (fit.kind === "gev" && fit.k) return Math.max(0, fit.xi + fit.alpha / fit.k * (1 - (-Math.log(F)) ** fit.k));
  return Math.max(0, fit.mu - fit.beta * Math.log(-Math.log(F)));
}
/** 90% bootstrap range of the Gumbel return level: resample the annual maxima 1000 times */
function bootstrapRange(fit, T, B = 1000) {
  const xs = fit.xs, n = xs.length, out = [];
  let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);   // fixed seed: same table every time
  for (let b = 0; b < B; b++) { const s = Array.from({ length: n }, () => xs[Math.floor(rnd() * n)]); out.push(returnLevel(gumbelFit(s), T)); }
  out.sort((a, b) => a - b);
  return [out[Math.floor(0.05 * B)], out[Math.floor(0.95 * B)]];
}
const pct = p => (p * 100 < 1 ? (p * 100).toFixed(1) : Math.round(p * 100)) + "%";

// ---------- run the scenario ----------
function stormFor(secId) {
  const temp = +$("sTemp").value;
  if (sim.mode === "own") return { rain: +$("sRain").value, newSnow: +$("sSnow").value, snow3d: +$("sSnow3").value, tmax: temp };
  const f = sim.fits[secId];
  if (!f) return null;
  const T = sim.T;
  if (sim.event === "rain") return { rain: round1(returnLevel(f.rain, T)), newSnow: 0, snow3d: 0, tmax: temp };
  if (sim.event === "snow") return { rain: 0, newSnow: round1(returnLevel(f.snow1, T)), snow3d: round1(returnLevel(f.snow3, T)), tmax: temp };
  // rain of this return period falling on an ordinary winter snowpack (the 2-year 3-day snowfall)
  return { rain: round1(returnLevel(f.rain, T)), newSnow: 0, snow3d: round1(returnLevel(f.snow3, 2)), tmax: temp };
}

function siteLevel(s) {   // each site by ITS OWN hazard's level
  const r = sim.results[s.section];
  if (!r || !showsWeather(s)) return 0;
  return Math.max(0, r.byHazard[s.hazard]?.level ?? 0);
}

function siteScore(s) {
  const l = siteLevel(s);
  if (!l) return 0;
  const hh = typeof s.households === "number" ? s.households : 0;
  const vol = typeof s.volume_m3 === "number" ? s.volume_m3 : 0;
  return l * 10 + 3 * Math.log10(1 + hh) + (vol ? Math.log10(vol) / 2 : 0) + (/high/i.test(s.attrs?.Intensity || "") ? 2 : 0);
}

function run() {
  ["sRain", "sSnow", "sSnow3", "sTemp"].forEach(id => { const o = document.querySelector(`output[for="${id}"]`); if (o) o.textContent = $(id).value; });
  const month = +$("month").value, area = $("area").value;
  sim.results = {}; sim.weather = {};
  for (const sec of usedSections()) {
    if (area && sec.id !== area) continue;
    const w = stormFor(sec.id);
    if (!w) continue;
    sim.weather[sec.id] = w;
    sim.results[sec.id] = assessWeather({ ...w, month }, hazardsIn(sec.id));
  }
  colorSites(markers, siteLevel);
  drawValleys();
  renderChance();
  renderSummary();
  renderSections();
  renderRank();
  renderClimateTable();
}

// Each valley as a soft coloured circle with its name: shows mudflow and flood risk for the whole valley
function drawValleys() {
  valleyLayer.clearLayers();
  for (const [id, r] of Object.entries(sim.results)) {
    const sec = sectionById(id), c = levelColor(r.level);
    L.circle([sec.lat, sec.lon], { pane: "vectors", radius: 12000, color: c, weight: r.level ? 2 : 1, dashArray: r.level ? null : "4 4",
      fillColor: c, fillOpacity: r.level ? 0.18 : 0.04, interactive: false }).addTo(valleyLayer);
    L.marker([sec.lat, sec.lon], { interactive: false,
      icon: L.divIcon({ className: "sec-label", html: `<span data-l="${r.level}">${esc(sec.name)}</span>`, iconSize: null }) }).addTo(valleyLayer);
  }
}

function renderChance() {
  if (sim.mode !== "prob") return;
  const p = 1 / sim.T;
  const inN = n => 1 - (1 - p) ** n;
  const what = { rain: "rainstorm", snow: "snowstorm", rainOnSnow: "rainstorm on a normal winter snowpack" }[sim.event];
  const id = $("area").value || (sim.fits.khg ? "khg" : Object.keys(sim.fits)[0]), f = sim.fits[id];
  const key = sim.event === "snow" ? "snow1" : "rain", unit = key === "rain" ? "mm" : "cm";
  const range = f ? bootstrapRange(f[key], sim.T) : null;
  $("chance").innerHTML = `A <b>1-in-${sim.T}-year</b> ${what} has a <b>${pct(p)}</b> chance of happening in any one year,
    <b>${pct(inN(10))}</b> in the next 10 years and <b>${pct(inN(30))}</b> in 30 years (if the climate does not change).
    ${f ? `<br>In ${esc(sectionById(id).name)} that is about <b>${Math.round(returnLevel(f[key], sim.T))} ${unit}</b> in one day
    (90% range ${Math.round(range[0])}–${Math.round(range[1])} ${unit}; GEV gives ${Math.round(returnLevel(f.gev[key], sim.T))} ${unit}).` : ""}
    <br><small>This is the chance of the <b>storm</b>, not of a disaster: whether a mudflow or avalanche happens also depends on the ground, snowpack and slopes.
    ${f ? `Based on ${f.years} complete years: rare return levels (50–100 years) from 30 years of data are very uncertain.` : ""}</small>`;
}

function renderSummary() {
  const res = Object.values(sim.results);
  $("nWarn").textContent = res.filter(r => r.level === 2).length;
  $("nWatch").textContent = res.filter(r => r.level === 1).length;
  const active = SITES.filter(s => siteLevel(s) > 0);
  $("nSites").textContent = active.length;
  const hh = active.reduce((a, s) => a + (typeof s.households === "number" ? s.households : 0), 0);
  const zones = active.filter(s => s.hazard === "rockfall").length;
  const parts = [];
  if (hh) parts.push(`About ${fmtNum(hh)} households live in the danger zones of these sites (from the households columns in your data; some may be counted twice).`);
  if (zones) parts.push(`${zones} of the active sites are Khorog rockfall zones.`);
  const valleys = Object.values(sim.results).filter(r => r.level > 0 && r.kinds.has("mudflow")).length;
  if (valleys) parts.push(`${valleys} ${valleys === 1 ? "valley gets" : "valleys get"} mudflow risk: villages on stream fans are in danger there.`);
  $("exposure").textContent = active.length || valleys ? parts.join(" ") || `${active.length} hazard sites are set off by this storm.` : "No hazard site is triggered by this storm.";
}

function renderSections() {
  const fields = [["rain", "Rain, 1 day", "mm"], ["newSnow", "New snow", "cm"], ["snow3d", "Snow, 3 days", "cm"], ["tmax", "Max temp", "°C"]];
  const ids = Object.keys(sim.results).sort((a, b) => sim.results[b].level - sim.results[a].level);
  $("sections").innerHTML = ids.map(id => {
    const sec = sectionById(id), r = sim.results[id], w = sim.weather[id];
    return `<div class="sec" data-l="${r.level}">
      <div class="sec-row"><div><button type="button" class="sec-name" data-zoom="${id}">${esc(sec.name)}</button><div class="sec-sub">${countText(id)}</div></div>
        <span class="pill" data-l="${r.level}">${levelName(r.level)}</span></div>
      <div class="vals">${fields.map(([k, l, u]) => `<div><span>${l}</span><b>${w[k]} ${u}</b></div>`).join("")}</div>
      <p class="why">${r.reasons.length ? "<b>Why:</b> " + r.reasons.map(esc).join("; ") + "." : "No rule triggered."}</p>
    </div>`;
  }).join("") || '<p class="empty">Waiting for the weather statistics…</p>';
  $("sections").querySelectorAll("[data-zoom]").forEach(b => b.addEventListener("click", () => {
    const pts = sitesIn(b.dataset.zoom).filter(s => s.hasLocation).map(s => [s.lat, s.lon]);
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.3));
  }));
}

function renderRank() {
  const top = SITES.filter(s => s.hasLocation && siteScore(s) > 0).sort((a, b) => siteScore(b) - siteScore(a)).slice(0, 12);
  $("rank").innerHTML = top.map(s => {
    const l = siteLevel(s);
    const extra = [s.households ? s.households + " households" : "", s.volume_m3 ? fmtNum(s.volume_m3) + " m³" : "", s.attrs?.Intensity ? s.attrs.Intensity.toLowerCase() + " intensity" : ""].filter(Boolean).join(" · ");
    return `<li data-id="${esc(s.id)}"><span class="dot" style="background:${levelColor(l)}"></span>
      <span>${esc(s.name)}${s.place && !s.name.includes(s.place) ? " · " + esc(s.place) : ""}<br><small>${esc(datasetLabel(s.dataset))}${extra ? " · " + esc(extra) : ""}</small></span>
      <span class="pill" data-l="${l}">${levelName(l)}</span></li>`;
  }).join("") || '<li class="empty">Nothing is triggered.</li>';
  $("rank").querySelectorAll("li[data-id]").forEach(li => li.addEventListener("click", () => {
    const s = SITES.find(x => x.id === li.dataset.id);
    map.setView([s.lat, s.lon], 13);
    markers.get(s.id)?.openPopup();
  }));
}

function renderClimateTable() {
  const id = $("area").value || (sim.fits.khg ? "khg" : Object.keys(sim.fits)[0]);
  const f = sim.fits[id];
  if (!f) return;
  $("climTitle").textContent = `How big storms get: ${sectionById(id).name}`;
  // Gumbel value with its 90% bootstrap range, and the GEV value for comparison: large differences = large uncertainty
  const row = (label, k) => `<tr><td>${label}<br><small>Gumbel · 90% range · GEV</small></td>${RETURN_PERIODS.map(T => { const r = bootstrapRange(f[k], T);
    return `<td class="num"><b>${Math.round(returnLevel(f[k], T))}</b><br><small>${Math.round(r[0])}–${Math.round(r[1])}</small><br><small>${Math.round(returnLevel(f.gev[k], T))}</small></td>`; }).join("")}<td class="num">${Math.round(f[k].max)}</td></tr>`;
  $("climTable").innerHTML = `<table class="rl-table"><thead><tr><th>Once in …</th>${RETURN_PERIODS.map(T => `<th>${T} yr</th>`).join("")}<th>Max seen</th></tr></thead><tbody>
    ${row("Rain, 1 day (mm)", "rain")}${row("New snow, 1 day (cm)", "snow1")}${row("Snow, 3 days (cm)", "snow3")}</tbody></table>
    <p class="hint">${f.years} complete years (${CLIMATE_YEARS[0]}–${CLIMATE_YEARS[1]}), ERA5 grid (25–30 km): real local extremes are larger. Fitted with L-moments.
    The 90% range comes from 1000 bootstrap resamples. If Gumbel and GEV differ a lot, the value is very uncertain. Assumes the climate does not change.</p>`;
}
