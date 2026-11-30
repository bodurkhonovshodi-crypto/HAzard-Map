// ============================================================
//  LIVE EARTHQUAKES (home page, "Earthquakes" tab)
//  Data: USGS earthquake catalogue (FDSN web service, free, no key).
//  Circles are sized by magnitude and coloured by depth. Quakes from
//  the last 24 hours pulse. A strong quake close to mapped rockfall or
//  avalanche sites creates an alert, because shaking loosens rock.
// ============================================================

const QUAKE_BOX = { minlatitude: 36.0, maxlatitude: 40.2, minlongitude: 66.5, maxlongitude: 76.5 };   // GBAO + neighbours
const QUAKE_PERIODS = {
  day:   { label: "24 h",   days: 1 },
  week:  { label: "7 days", days: 7 },
  month: { label: "30 days", days: 30 },
  year:  { label: "1 year", days: 365 },
  hist:  { label: "Since 1900, M6+", days: null },
};
const QUAKE_DEPTHS = [   // km, colour, label
  [35,  "#b8432c", "Shallow, 0–35 km"],
  [100, "#c98a2b", "Intermediate, 35–100 km"],
  [999, "#4b3f72", "Deep, over 100 km"],
];
// A quake this strong, this close, this recent → alert for rockfall and aftershocks
const QUAKE_ALERT = { minMag: 4.5, maxKm: 60, hours: 72, strongMag: 5.5 };
const QUAKE_REFRESH_MIN = 10;
const TZ = "Asia/Dushanbe";

const quake = { list: [], layer: null, period: "week", minMag: 2.5, loaded: null, alerts: [], markers: new Map() };

const quakeColor = depth => QUAKE_DEPTHS.find(d => depth <= d[0])[1];
const quakeRadius = mag => Math.max(3, 3.2 * (mag - 1.5));
const fmtTime = ms => new Date(ms).toLocaleString(LOCALE, { timeZone: TZ, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
function ago(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 60) return t("{n} min ago", { n: m });
  if (m < 48 * 60) return t("{n} h ago", { n: Math.round(m / 60) });
  const d = Math.round(m / 1440);
  return d < 60 ? t("{n} days ago", { n: d }) : t("{n} months ago", { n: Math.round(d / 30.4) });
}

function quakeUrl(extra) {
  const p = new URLSearchParams({ format: "geojson", orderby: "time", limit: "2000", ...extra });
  return "https://earthquake.usgs.gov/fdsnws/event/1/query?" + p;
}

async function fetchQuakes(params) {
  const res = await fetch(quakeUrl(params));
  if (!res.ok) throw new Error("USGS answered " + res.status);
  const gj = await res.json();
  return (gj.features || []).map(f => ({
    id: f.id,
    mag: f.properties.mag ?? 0,
    place: f.properties.place || "",
    time: f.properties.time,
    url: f.properties.url,
    felt: f.properties.felt,
    tsunami: f.properties.tsunami,
    lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], depth: f.geometry.coordinates[2] ?? 0,
  }));
}

function setupQuakes() {
  quake.layer = L.layerGroup().addTo(map);
  layerControl?.addOverlay(quake.layer, t("Earthquakes (USGS, live)"));
  $("qPeriod").innerHTML = Object.entries(QUAKE_PERIODS).map(([k, p]) =>
    `<button type="button" data-p="${k}" aria-pressed="${k === quake.period}">${t(p.label)}</button>`).join("");
  $("qPeriod").addEventListener("click", e => {
    const k = e.target.dataset.p; if (!k) return;
    quake.period = k;
    $("qPeriod").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.p === k));
    loadQuakes();
  });
  $("qMag").addEventListener("change", e => { quake.minMag = Number(e.target.value); loadQuakes(); });
  $("qList").addEventListener("click", e => {
    const li = e.target.closest("[data-q]"); if (!li) return;
    const q = quake.list.find(x => x.id === li.dataset.q);
    if (q) { map.flyTo([q.lat, q.lon], 9, { duration: 0.8 }); setTimeout(() => quake.markers.get(q.id)?.openPopup(), 850); }
  });
  $("qLegend").innerHTML = `<span class="qmags">${[3, 4, 5, 6].map(m => `<span><i style="width:${quakeRadius(m) * 2}px;height:${quakeRadius(m) * 2}px"></i>M${m}</span>`).join("")}</span>` +
    QUAKE_DEPTHS.map(d => `<span><i class="sw round" style="background:${d[1]}"></i>${t(d[2])}</span>`).join("") +
    `<span><i class="sw round pulse-sw"></i>${t("Last 24 hours")}</span>`;
  loadQuakes();
  setInterval(() => { if (quake.period !== "hist") loadQuakes(true); }, QUAKE_REFRESH_MIN * 60000);
}

async function loadQuakes(quiet = false) {
  const p = QUAKE_PERIODS[quake.period];
  const params = { ...QUAKE_BOX, minmagnitude: String(quake.period === "hist" ? Math.max(6, quake.minMag) : quake.minMag) };
  params.starttime = p.days ? new Date(Date.now() - p.days * 86400e3).toISOString().slice(0, 19) : "1900-01-01";
  if (!quiet) $("qStatus").textContent = t("Loading earthquakes from USGS…");
  try {
    quake.list = await fetchQuakes(params);
    quake.loaded = new Date();
    $("qStatus").textContent = t("USGS earthquake catalogue, {period}, magnitude {m}+ · updated {time}",
      { period: t(p.label).toLowerCase(), m: params.minmagnitude, time: quake.loaded.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }) }) +
      (p.days ? t(" · refreshes every {n} min.", { n: QUAKE_REFRESH_MIN }) : ".");
  } catch (err) {
    console.error(err);
    quake.list = [];
    $("qStatus").textContent = t("Could not load earthquakes from USGS (no internet, or the service is busy). Try again in a minute.");
  }
  drawQuakes();
  renderQuakeList();
  if (typeof showQuakeBanner === "function") showQuakeBanner();   // js/map-extras.js
  checkQuakeAlerts();
}

function nearbyHazardCount(lat, lon, km) {
  const c = {};
  for (const s of SITES) if (s.hasLocation && distanceKm(lat, lon, s.lat, s.lon) <= km) c[s.hazard] = (c[s.hazard] || 0) + 1;
  return c;
}

function quakePopup(q) {
  const near = nearbyHazardCount(q.lat, q.lon, 30);
  const nearTxt = Object.entries(near).map(([h, n]) => `${n} ${(HAZARD_NAMES[h] || h).toLowerCase()}`).join(", ");
  return `<div class="pop">
    <div class="pop-title">M ${q.mag.toFixed(1)} · ${esc(q.place || t("Pamir region"))}</div>
    <table>
      <tr><th>${t("Time (Dushanbe)")}</th><td>${fmtTime(q.time)} · ${ago(q.time)}</td></tr>
      <tr><th>${t("Depth")}</th><td>${round1(q.depth)} km</td></tr>
      <tr><th>${t("Position")}</th><td>${q.lat.toFixed(3)}, ${q.lon.toFixed(3)}</td></tr>
      ${q.felt ? `<tr><th>${t("Felt reports")}</th><td>${q.felt}</td></tr>` : ""}
      ${nearTxt ? `<tr><th>${t("Mapped sites within 30 km")}</th><td>${esc(nearTxt)}</td></tr>` : ""}
    </table>
    ${q.mag >= 4.5 && nearTxt ? `<div class="warn-note">${t("Strong shaking can loosen rock and snow. Check slopes and roads near the epicentre.")}</div>` : ""}
    <div class="pop-src">${t("Source")}: USGS${q.url ? ` · <a href="${esc(q.url)}" target="_blank" rel="noopener">${t("event page")}</a>` : ""} · <a href="#" data-report="${q.lat},${q.lon}">${t("Place report here")}</a></div>
  </div>`;
}

function drawQuakes() {
  quake.layer.clearLayers();
  quake.markers.clear();
  const now = Date.now();
  // Draw small and old first so big and new ones sit on top
  const order = [...quake.list].sort((a, b) => a.mag - b.mag || a.time - b.time);
  for (const q of order) {
    const recent = now - q.time < 86400e3;
    const color = quakeColor(q.depth);
    const m = L.circleMarker([q.lat, q.lon], { pane: "quakes", radius: quakeRadius(q.mag), color: "#faf7f0", weight: 1.2,
      fillColor: color, fillOpacity: recent ? 0.95 : 0.6, className: recent ? "quake-recent" : "" });
    m.bindPopup(() => quakePopup(q), { maxWidth: 340 });
    m.bindTooltip(`M ${q.mag.toFixed(1)} · ${ago(q.time)}`, { direction: "top" });
    if (recent) L.marker([q.lat, q.lon], { pane: "quakes", interactive: false,
      icon: L.divIcon({ className: "quake-pulse", iconSize: [0, 0], html: `<span style="--c:${color}"></span>` }) }).addTo(quake.layer);
    m.addTo(quake.layer);
    quake.markers.set(q.id, m);
  }
}

function renderQuakeList() {
  const L_ = quake.list;
  const strongest = L_.reduce((a, q) => (!a || q.mag > a.mag ? q : a), null);
  $("qChips").innerHTML = `
    <span class="chip"><b>${L_.length}</b> ${t("earthquakes")}</span>
    ${strongest ? `<span class="chip"><b>M ${strongest.mag.toFixed(1)}</b> ${t("strongest")}</span>` : ""}
    ${L_[0] ? `<span class="chip"><b>${ago(L_[0].time)}</b> ${t("latest")}</span>` : ""}`;
  if (!L_.length) { $("qList").innerHTML = `<li class="empty">${t("No earthquakes in this period at this magnitude.")}</li>`; return; }
  $("qList").innerHTML = L_.slice(0, 200).map(q => `
    <li data-q="${esc(q.id)}" tabindex="0">
      <span class="qmag" style="background:${quakeColor(q.depth)}">${q.mag.toFixed(1)}</span>
      <span class="qplace"><b>${esc(q.place || t("Pamir region"))}</b><small>${fmtTime(q.time)} · ${t("{d} km deep", { d: round1(q.depth) })}</small></span>
      <span class="qago">${ago(q.time)}</span>
    </li>`).join("") + (L_.length > 200 ? `<li class="hint">${t("Showing the latest 200 of {n}.", { n: L_.length })}</li>` : "");
}

// Earthquake → rockfall / avalanche alert
function checkQuakeAlerts() {
  quake.alerts = [];
  const now = Date.now();
  for (const q of quake.list) {
    if (q.mag < QUAKE_ALERT.minMag || now - q.time > QUAKE_ALERT.hours * 3600e3) continue;
    const affected = SECTIONS.filter(sec => sitesIn(sec.id).some(s => s.hasLocation && (s.hazard === "rockfall" || s.hazard === "avalanche")
      && distanceKm(q.lat, q.lon, s.lat, s.lon) <= QUAKE_ALERT.maxKm));
    if (affected.length) quake.alerts.push({ q, affected, level: q.mag >= QUAKE_ALERT.strongMag ? 2 : 1 });
  }
  const box = $("quakeAlerts");
  if (box) box.innerHTML = quake.alerts.map(({ q, affected, level }) => `
    <div class="msg" data-l="${level}"><div class="from"><span>${t("Pamir Hazard Watch")} · ${t("earthquake")}</span><span>${ago(q.time)}</span></div>
      <div class="t">${esc(quakeAlertText(q, affected, level, LANG).title)}</div>
      <div>${esc(quakeAlertText(q, affected, level, LANG).body)}</div></div>`).join("");
  if (typeof renderAlertCount === "function") renderAlertCount();
}

// Alert text for an earthquake, in any language (also used by tools/telegram_alerts.mjs)
function quakeAlertText(q, affected, level, lang, timeText) {
  const m = q.mag.toFixed(1);
  return {
    title: tl(lang, level === 2 ? "M {m} earthquake: danger of rockfall and aftershocks" : "M {m} earthquake: check slopes for loose rock", { m }),
    body: tl(lang, "{place}, {time}. Within {km} km of: {list}.", { place: q.place, time: timeText || fmtTime(q.time), km: QUAKE_ALERT.maxKm,
      list: affected.map(s => nameIn(lang, s)).join("; ") }) + " " +
      tl(lang, "Stay away from steep slopes and cliffs for the next days, do not stop under rock walls on the road, and expect aftershocks."),
  };
}

// Quakes within radius of a point, for the place report (whole catalogue, M4+, last 30 years)
async function quakesNear(lat, lon, km = 50) {
  const start = new Date(Date.now() - 30 * 365.25 * 86400e3).toISOString().slice(0, 10);
  return fetchQuakes({ latitude: lat, longitude: lon, maxradiuskm: km, minmagnitude: 4, starttime: start, orderby: "magnitude" });
}
