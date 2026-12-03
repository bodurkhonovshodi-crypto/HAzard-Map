// ============================================================
//  PLACE REPORT (home page, "Report" tab)
//  Click anywhere on the map (while the Report tab is open), search a place,
//  or use your own position: the app lists every mapped hazard near that point,
//  the current weather alert, past disasters and earthquakes, and what to do.
//  Link to a report: index.html?at=37.49,71.55
// ============================================================

const REPORT_RADII = [2, 5, 10];   // km
const report = { at: null, radius: 5, pin: null, ring: null, token: 0 };

// Practical advice per hazard (short, so it fits on a printout)
const ADVICE = {
  avalanche: "Do not build or stop in avalanche paths. In winter, after heavy snow or a warm spell, stay off the road below these slopes until it is cleared. Know the safe place in your village.",
  rockfall: "Keep away from the foot of cliffs and scree slopes, especially after heavy rain, snow melt or an earthquake. Do not park or let children play below rock walls. Report new cracks or falling stones to the jamoat.",
  mudflow: "Do not live or camp in dry stream beds and on alluvial fans. In hot weather or after heavy rain, listen for rumbling and move to higher ground at once, away from the channel.",
  earthquake: "The whole Pamir is a strong-earthquake zone. Fix heavy furniture and water tanks to walls, know how to switch off gas and power, and keep a bag with water, torch and documents. During shaking: drop, cover, hold on. After: get out and away from slopes.",
  landslide: "Watch for new cracks in the ground or in walls, tilted trees and poles, and springs that appear suddenly. These mean the slope is moving.",
  flood: "Keep valuables above the highest past flood mark. In summer, when glaciers melt fast, stay away from the river bank.",
};

const EXPOSURE_TEXT = { many: "Several mapped hazard sites close by", some: "Some mapped hazard sites nearby", none: "No mapped hazard sites nearby (this does not mean safe)" };
// Inventory proximity — NOT risk. 0 = none mapped within the circle, 1 = mapped within the circle, 2 = mapped within 1 km / inside a mapped zone.
const PROX_WORDS = ["None mapped nearby", "Mapped within the circle", "Mapped within 1 km"];

function pointInRing(lat, lon, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i], [yj, xj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function setupReport() {
  placeReportHome();
  desktopMQ.addEventListener?.("change", placeReportHome);
  $("pcClose").setAttribute("aria-label", t("Close"));
  $("pcClose").addEventListener("click", closePlaceCard);
  L.DomEvent.disableClickPropagation($("placeCard"));
  L.DomEvent.disableScrollPropagation($("placeCard"));
  $("rRadius").innerHTML = REPORT_RADII.map(r => `<button type="button" data-r="${r}" aria-pressed="${r === report.radius}">${r} km</button>`).join("");
  $("rRadius").addEventListener("click", e => {
    const r = Number(e.target.dataset.r); if (!r) return;
    report.radius = r;
    $("rRadius").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.r) === r));
    if (report.at) makeReport(report.at.lat, report.at.lon, report.at.name);
  });
  $("rLocate").addEventListener("click", () => {
    if (!navigator.geolocation) return;
    $("rLocate").textContent = t("Finding you…");
    navigator.geolocation.getCurrentPosition(
      p => { $("rLocate").textContent = t("Use my position"); openReport(p.coords.latitude, p.coords.longitude, t("Your position")); },
      () => { $("rLocate").textContent = t("Position not available"); }, { timeout: 10000 });
  });
  map.on("click", e => {
    if ($("tab-report").hidden) return;
    makeReport(e.latlng.lat, e.latlng.lng);
  });
  // "Place report here" links inside popups
  map.getContainer().addEventListener("click", e => {
    const a = e.target.closest("[data-report]"); if (!a) return;
    e.preventDefault();
    const [lat, lon] = a.dataset.report.split(",").map(Number);
    map.closePopup();
    openReport(lat, lon);
  });
  $("rBody").addEventListener("click", e => {
    const go = e.target.closest("[data-goto]");
    if (go) { e.preventDefault(); const [la, lo] = go.dataset.goto.split(",").map(Number); map.setView([la, lo], Math.max(map.getZoom(), 14)); }
    const row = e.target.closest("[data-site]");
    if (row) {
      const s = SITES.find(x => x.id === row.dataset.site);
      if (s) { map.setView([s.lat, s.lon], Math.max(map.getZoom(), 13)); setTimeout(() => markers.get(s.id)?.openPopup(), 300); }
    }
    if (e.target.id === "rPrint") { document.body.classList.add("printing-report"); window.print(); document.body.classList.remove("printing-report"); }
    if (e.target.id === "rCopy") {
      const url = location.href.split("?")[0] + `?at=${report.at.lat.toFixed(5)},${report.at.lon.toFixed(5)}`;
      navigator.clipboard?.writeText(url).then(() => { e.target.textContent = t("Link copied"); setTimeout(() => e.target.textContent = t("Copy link"), 1600); });
    }
  });
  const at = new URLSearchParams(location.search).get("at");
  if (at) { const [lat, lon] = at.split(",").map(Number); if (!isNaN(lat) && !isNaN(lon)) openReport(lat, lon); }
}

// On a computer the report is a card on the map (like the Floot app); on a phone it is the Report tab.
const desktopMQ = window.matchMedia("(min-width: 901px)");
function placeReportHome() {
  const body = $("rBody");
  if (desktopMQ.matches) $("placeCard").appendChild(body);
  else { $("tab-report").appendChild(body); $("placeCard").hidden = true; $("mapLegend").classList.remove("behind"); }
}
function showPlaceCard() {
  if (!desktopMQ.matches) return;
  $("placeCard").hidden = false;
  $("mapLegend").classList.add("behind");
}
function closePlaceCard() {
  $("placeCard").hidden = true;
  $("mapLegend").classList.remove("behind");
  if (report.pin) { map.removeLayer(report.pin); map.removeLayer(report.ring); report.pin = report.ring = null; }
}

function openReport(lat, lon, name) {
  if (!desktopMQ.matches) document.querySelector('.tabs [data-tab="report"]').click();
  map.setView([lat, lon], Math.max(map.getZoom(), 11));
  makeReport(lat, lon, name);
  // On a phone the panel is under the map: bring the report into view
  if (window.matchMedia("(max-width: 900px)").matches) setTimeout(() => $("tab-report").scrollIntoView({ behavior: "smooth", block: "start" }), 150);
}

async function makeReport(lat, lon, name) {
  const token = ++report.token;
  showPlaceCard();
  report.at = { lat, lon, name };
  const km = report.radius;
  if (report.pin) { map.removeLayer(report.pin); map.removeLayer(report.ring); }
  report.ring = L.circle([lat, lon], { radius: km * 1000, color: "#2c5f6b", weight: 1.5, dashArray: "6 6", fill: true, fillOpacity: 0.04, interactive: false }).addTo(map);
  report.pin = L.marker([lat, lon], { icon: L.divIcon({ className: "report-pin", iconSize: [26, 26], iconAnchor: [13, 13], html: "<span></span>" }) }).addTo(map);

  // --- hazard sites near the point ---
  const near = SITES.filter(s => s.hasLocation).map(s => ({ s, d: distanceKm(lat, lon, s.lat, s.lon) }))
    .filter(x => x.d <= km).sort((a, b) => a.d - b.d);
  const insideZones = SITES.filter(s => s.shape && s.shape[0] && pointInRing(lat, lon, s.shape[0]));
  const byHazard = {};
  for (const x of near) (byHazard[x.s.hazard] ||= []).push(x);
  // count households once per place: skip a site whose likely duplicate (other inventory, < 150 m) was already counted
  const counted = new Set();
  const households = near.reduce((a, x) => { if ((x.s.duplicates || []).some(d => counted.has(d))) return a; counted.add(x.s); return a + (Number(x.s.households) || 0); }, 0);
  const damaged = near.reduce((a, x) => a + (Number(x.s.damagedHouses) || 0), 0);

  // Proximity to MAPPED sites only. Distance is not risk: terrain, flow direction, runout and protection are not considered.
  const prox = h => {
    if (h === "avalanche" && insideZones.length) return 2;
    const list = byHazard[h]; if (!list) return 0;
    return list[0].d <= 1 ? 2 : 1;
  };
  const kinds = ["avalanche", "rockfall", "mudflow"];
  const secId = nearestSection(lat, lon);
  const sec = secId && sectionById(secId);
  const wr = secId && state.results[secId];
  const events = EVENTS.filter(e => typeof e.lat === "number" && distanceKm(lat, lon, e.lat, e.lon) <= 30)
    .map(e => ({ e, d: distanceKm(lat, lon, e.lat, e.lon) })).sort((a, b) => a.d - b.d);

  // People living within the circle (Kontur 400 m hexagons) and the nearest village, school and clinic (OpenStreetMap)
  const POP = POPULATION[0];
  const people = POP ? POP.cells.reduce((a, [la, lo, n]) => (distanceKm(lat, lon, la, lo) <= km ? a + n : a), 0) : null;
  const nearestIn = id => {
    const g = GEOLAYERS.find(x => x.id === id); if (!g) return null;
    let best = null;
    for (const f of g.geojson.features) { const [lo, la] = f.geometry.coordinates; const d = distanceKm(lat, lon, la, lo); if (!best || d < best.d) best = { f, d, la, lo }; }
    return best;
  };
  const services = [["villages", "Nearest village"], ["schools", "Nearest school"], ["health", "Nearest health facility"]]
    .map(([id, label]) => ({ label, n: nearestIn(id) })).filter(x => x.n);
  const fmtD = d => (d < 1 ? Math.round(d * 1000) + " m" : round1(d) + " km");

  // One-line summary (idea from the Floot version of the app)
  const within1km = near.filter(x => x.d <= 1).length;
  const exposure = within1km || insideZones.length || Object.keys(byHazard).length >= 2 ? "many" : near.length || events.length ? "some" : "none";
  // Is there an inventory of this hazard for this valley at all? "None mapped" in an unsurveyed area means "no data", not "no hazard".
  const covered = h => !!secId && sitesIn(secId).some(x => x.hazard === h);
  const hazardRow = (h, p, text) => `<tr><th>${esc(HAZARD_NAMES[h] || h)}</th><td><span class="inv" data-p="${p}">${t(p === "q" ? "High seismic zone" : p === "u" ? "Not surveyed" : PROX_WORDS[p])}</span></td><td>${text}</td></tr>`;
  const rows = kinds.map(h => {
    const list = byHazard[h];
    let text;
    if (h === "avalanche" && insideZones.length) text = `<b>${t("Inside a mapped avalanche zone")}</b> (${esc(insideZones[0].name)}${insideZones[0].attrs?.Intensity ? ", " + t("intensity") + " " + esc(insideZones[0].attrs.Intensity.toLowerCase()) : ""}).`;
    else if (list) text = esc(t("{n} mapped within {km} km, nearest {d} ({name}).", { n: list.length, km,
      d: list[0].d < 1 ? Math.round(list[0].d * 1000) + " m" : round1(list[0].d) + " km", name: list[0].s.name }));
    else if (covered(h)) text = esc(t("None mapped within {km} km. This valley has a {hazard} inventory, but it may be incomplete.", { km, hazard: t(h) }));
    else text = esc(t("No {hazard} inventory covers this area. This means no data, not no hazard.", { hazard: t(h) }));
    return hazardRow(h, !list && !(h === "avalanche" && insideZones.length) && !covered(h) ? "u" : prox(h), text);
  }).join("") + hazardRow("earthquake", "q", `${t("The whole Pamir is a high earthquake zone.")} <span id="rQuakes">${t("Checking the USGS catalogue…")}</span>`);

  $("rBody").innerHTML = `
    <div class="report-head">
      <div><div class="eyebrow">${t("Local hazard inventory")}</div>
      <h2 id="rName">${esc(name || t("Selected point"))}</h2>
      <div class="sec-sub">${lat.toFixed(5)}°N, ${lon.toFixed(5)}°E · <span id="rElev">${t("elevation …")}</span></div></div>
      <div class="dl-actions noprint"><button type="button" class="small" id="rPrint">${t("Print / PDF")}</button><button type="button" class="small" id="rCopy">${t("Copy link")}</button></div>
    </div>
    <div class="exposure" data-x="${exposure}">${t(EXPOSURE_TEXT[exposure])}</div>
    ${wr && sec ? `<div class="msg" data-l="${wr.level}" style="${wr.level === 0 ? "border-left-color:var(--ok)" : ""}"><div class="from"><span>${t("Experimental weather triggers")} · ${esc(nameIn(LANG, sec))}</span><span class="${state.mode === "live" ? "" : "sim-tag"}">${t(state.mode === "live" ? "live" : "SIMULATION")}</span></div>
      <div class="hz-status">${Object.entries(wr.byHazard).map(([h, x]) => `<span data-l="${x.level}"><i></i>${esc(HAZARD_NAMES[h] || h)}: ${levelName(x.level)}${x.level > 0 && x.day && state.mode === "live" ? " · " + esc(dayLabel(x.day)) : ""}</span>`).join("")}</div>
      <div>${wr.reasons.length ? esc(wr.reasons.join("; ")) + "." : wr.level === -1 ? t("Forecast unavailable: status unknown, not safe.") : t("No weather rule is triggered for this valley.")}</div></div>`
      : `<p class="hint">${t("This point is more than {km} km from any valley in the weather check, so there is no forecast alert for it.", { km: SECTION_MAX_KM })}</p>`}
    <table class="report-table"><tbody>${rows}</tbody></table>
    <div class="facts mini">
      <div class="fact"><b>${near.length}</b><span>${t("mapped hazard places within {km} km", { km })}</span></div>
      ${people !== null ? `<div class="fact"><b>${people ? "≈ " + fmtNum(Math.round(people / 10) * 10) : "–"}</b><span>${t("people live within {km} km (Kontur 2023)", { km })}</span></div>` : ""}
      <div class="fact"><b>${households || "–"}</b><span>${t("households listed at mapped sites (inventories may overlap)")}</span></div>
      <div class="fact"><b>${damaged || "–"}</b><span>${t("houses damaged in past events")}</span></div>
    </div>
    ${near.length ? `<h3>${t("Nearest places")}</h3><ol class="rank">${near.slice(0, 12).map(x => `
      <li data-site="${esc(x.s.id)}"><i class="dot" style="background:${HAZARD_COLORS[x.s.hazard] || "#555"}"></i><span>${esc(x.s.name)}${x.s.place && x.s.place !== x.s.name ? " · " + esc(x.s.place) : ""} <small>${esc(datasetLabel(x.s.dataset))}${x.s.approxLocation ? " · " + t("approx. position") : ""}</small></span><small>${x.d < 1 ? Math.round(x.d * 1000) + " m" : round1(x.d) + " km"}</small></li>`).join("")}</ol>
      ${near.length > 12 ? `<p class="hint">${t("And {n} more. Make the circle smaller to see only the closest.", { n: near.length - 12 })}</p>` : ""}` : ""}
    ${services.length ? `<h3>${t("Nearest villages and services")}</h3><ul class="plain">${services.map(({ label, n }) => {
      const p = n.f.properties;
      return `<li><a href="#" data-goto="${n.la},${n.lo}">${esc(p.Name || p["Name (Latin)"] || t(p.Type))}</a>${p["Name (Latin)"] && p.Name ? ` <small style="display:inline">${esc(p["Name (Latin)"])}</small>` : ""} <small>${t(label)} · ${t(p.Type || "")} · ${fmtD(n.d)}</small></li>`;
    }).join("")}</ul>` : ""}
    ${events.length ? `<h3>${t("Past disasters within 30 km")}</h3><ul class="plain">${events.map(({ e, d }) =>
      `<li><a href="events.html#ev-${esc(e.id)}">${esc(e.title)}</a> <small>${esc(e.dateText || e.date || "")} · ${round1(d)} km</small></li>`).join("")}</ul>` : ""}
    <h3>${t("Strongest earthquakes within 50 km (M4+, last 30 years)")}</h3>
    <ul class="plain" id="rQuakeList"><li class="hint">${t("Loading…")}</li></ul>
    <h3>${t("What to do")}</h3>
    <ul class="advice">${[...kinds.filter(h => prox(h) > 0), "earthquake"].map(h => `<li><b>${esc(HAZARD_NAMES[h])}.</b> ${esc(t(ADVICE[h]))}</li>`).join("")}</ul>
    <p class="hint">${t("This is an inventory of mapped hazard sites near the point, not a risk assessment. Distance alone does not show danger: terrain, flow paths, runout, catchments and protective works are not considered, and many areas are not surveyed. Not an official hazard assessment. See the Methodology page.")}</p>`;

  // --- slow parts: elevation, place name, earthquakes ---
  fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`).then(r => r.json()).then(j => {
    if (token === report.token && j.elevation) $("rElev").textContent = t("elevation ≈ {n} m", { n: Math.round(j.elevation[0]) });
  }).catch(() => { if (token === report.token) $("rElev").textContent = t("elevation unknown"); });

  if (!name) fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&accept-language=${LANG},en&lat=${lat}&lon=${lon}`)
    .then(r => r.json()).then(j => {
      if (token !== report.token) return;
      const a = j.address || {};
      const n = a.village || a.hamlet || a.town || a.city || a.suburb || a.county || a.state;
      if (n) { report.at.name = t("Near {place}", { place: n }); $("rName").textContent = report.at.name; }
    }).catch(() => {});

  try {
    const qs = await quakesNear(lat, lon, 50);
    if (token !== report.token) return;
    const big = qs.filter(q => q.mag >= 5).length;
    $("rQuakes").textContent = t("{n} earthquakes of M4+ within 50 km in the last 30 years", { n: qs.length }) + (big ? t(", {n} of them M5 or stronger", { n: big }) : "") + ".";
    $("rQuakeList").innerHTML = qs.length ? qs.slice(0, 5).map(q =>
      `<li><b>M ${q.mag.toFixed(1)}</b> · ${esc(q.place)} <small>${fmtTime(q.time)} · ${t("{d} km away", { d: round1(distanceKm(lat, lon, q.lat, q.lon)) })} · ${t("{d} km deep", { d: round1(q.depth) })}</small></li>`).join("")
      : `<li class="hint">${t("None in the USGS catalogue.")}</li>`;
  } catch (_) {
    if (token !== report.token) return;
    $("rQuakes").textContent = "";
    $("rQuakeList").innerHTML = `<li class="hint">${t("Could not reach the USGS catalogue.")}</li>`;
  }
}
