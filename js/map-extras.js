// ============================================================
//  MAP EXTRAS (home page) — ideas taken from the Floot version of the app
//  · toolbar on the map: basemap, check a place, my location, full screen
//  · right-click (long-press on a phone) anywhere → place report
//  · "New earthquake" banner after a strong quake
//  · Layers tab: a switch for every dataset, GeoJSON layer and the valley labels
//  · "Show on map" under each alert
// ============================================================

// One map tile over the Pamirs (zoom 7) as a preview picture for each basemap
const BASEMAP_THUMBS = {
  "Topographic": "https://a.tile.opentopomap.org/7/89/49.png",
  "Terrain": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/7/49/89",
  "Street map": "https://tile.openstreetmap.org/7/89/49.png",
  "Satellite": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/7/49/89",
};
const ICONS = {
  layers: '<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="m2 13 10 5 10-5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  locate: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
};
const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

let checkingPlace = false, meMarker = null, currentBase = "Topographic";

function setupMapExtras() {
  setupToolbar();
  setupLayerToggles();
  map.on("contextmenu", e => openReport(e.latlng.lat, e.latlng.lng));   // right-click, or long-press on a phone
  map.on("click", e => { if (checkingPlace) openReport(e.latlng.lat, e.latlng.lng); });
  $("alerts").addEventListener("click", e => {
    const b = e.target.closest("[data-zoom]"); if (!b) return;
    const pts = sitesIn(b.dataset.zoom).filter(s => s.hasLocation).map(s => [s.lat, s.lon]);
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.3));
    if (window.matchMedia("(max-width: 900px)").matches) $("map").scrollIntoView({ behavior: "smooth" });
  });
}

// ---------- toolbar ----------
function setupToolbar() {
  const bar = $("mapToolbar");
  bar.innerHTML = `
    <div class="tb-wrap">
      <button type="button" class="tool" id="tbBase" title="${t("Basemap")}" aria-label="${t("Basemap")}" aria-expanded="false">${svg("layers")}</button>
      <div class="basemaps" id="basemaps" hidden>
        <div class="lg-title">${t("Basemap")}</div>
        <div class="thumbs">${Object.keys(baseLayers).map(n => `
          <button type="button" data-base="${esc(n)}" aria-pressed="${n === currentBase}"><img src="${BASEMAP_THUMBS[n] || ""}" alt="" loading="lazy"><span>${esc(t(n))}</span></button>`).join("")}</div>
      </div>
    </div>
    <button type="button" class="tool" id="tbCheck" title="${t("Check a place: click the map")}" aria-label="${t("Check a place: click the map")}" aria-pressed="false">${svg("pin")}</button>
    <button type="button" class="tool" id="tbLocate" title="${t("My location")}" aria-label="${t("My location")}">${svg("locate")}</button>
    ${document.documentElement.requestFullscreen ? `<button type="button" class="tool" id="tbFull" title="${t("Full screen")}" aria-label="${t("Full screen")}">${svg("expand")}</button>` : ""}`;
  L.DomEvent.disableClickPropagation(bar);
  L.DomEvent.disableScrollPropagation(bar);

  $("tbBase").addEventListener("click", () => {
    const open = $("basemaps").hidden;
    $("basemaps").hidden = !open;
    $("tbBase").setAttribute("aria-expanded", open);
  });
  $("basemaps").addEventListener("click", e => {
    const b = e.target.closest("[data-base]"); if (!b) return;
    setBasemap(b.dataset.base);
    $("basemaps").hidden = true; $("tbBase").setAttribute("aria-expanded", "false");
  });
  document.addEventListener("click", e => { if (!e.target.closest(".tb-wrap")) { $("basemaps").hidden = true; $("tbBase").setAttribute("aria-expanded", "false"); } });

  $("tbCheck").addEventListener("click", () => {
    checkingPlace = !checkingPlace;
    $("tbCheck").setAttribute("aria-pressed", checkingPlace);
    map.getContainer().classList.toggle("checking", checkingPlace);
    showMapNote(checkingPlace ? t("Click anywhere on the map to check that place") : "");
  });
  $("tbLocate").addEventListener("click", locateMe);
  if ($("tbFull")) {
    $("tbFull").addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else document.documentElement.requestFullscreen?.().catch(() => showMapNote(t("Full screen is not allowed here."), true));
    });
    document.addEventListener("fullscreenchange", () => {
      const on = !!document.fullscreenElement;
      $("tbFull").innerHTML = svg(on ? "shrink" : "expand");
      $("tbFull").title = t(on ? "Exit full screen" : "Full screen");
      setTimeout(() => map.invalidateSize(), 200);
    });
  }
}

function setBasemap(name) {
  if (!baseLayers[name]) return;
  for (const [n, layer] of Object.entries(baseLayers)) n === name ? layer.addTo(map) : map.removeLayer(layer);
  currentBase = name;
  document.querySelectorAll("#basemaps [data-base]").forEach(b => b.setAttribute("aria-pressed", b.dataset.base === name));
}

function locateMe() {
  if (!navigator.geolocation) { showMapNote(t("This browser cannot share its location."), true); return; }
  $("tbLocate").classList.add("busy");
  navigator.geolocation.getCurrentPosition(p => {
    $("tbLocate").classList.remove("busy");
    const { latitude: lat, longitude: lon } = p.coords;
    if (meMarker) map.removeLayer(meMarker);
    meMarker = L.marker([lat, lon], { interactive: false, icon: L.divIcon({ className: "me-dot", iconSize: [18, 18], iconAnchor: [9, 9], html: "<span></span>" }) }).addTo(map);
    openReport(lat, lon, t("Your position"));
  }, () => {
    $("tbLocate").classList.remove("busy");
    showMapNote(t("Location not available. Allow location access in your browser, or search a place instead."), true);
  }, { enableHighAccuracy: true, timeout: 12000 });
}

// A small note at the bottom of the map. Click to close.
function showMapNote(text, isError = false, onClick = null) {
  const n = $("mapNote");
  n.hidden = !text;
  n.textContent = text ? text + (isError ? " ✕" : "") : "";
  n.classList.toggle("error", isError);
  n.classList.toggle("quake", !!onClick);
  n.onclick = () => { if (onClick) onClick(); if (isError || onClick) n.hidden = true; };
}

// ---------- strong earthquake in the last 24 hours ----------
function showQuakeBanner() {
  const latest = quake.list.reduce((m, q) => (!m || q.time > m.time ? q : m), null);
  if (!latest || Date.now() - latest.time > 24 * 3600e3 || latest.mag < 4.5 || checkingPlace) return;
  showMapNote(`${t("New earthquake")}: M ${latest.mag.toFixed(1)} · ${latest.place} · ${ago(latest.time)}`, false, () => {
    if (!map.hasLayer(quake.layer)) quake.layer.addTo(map);
    map.flyTo([latest.lat, latest.lon], 9, { duration: 0.8 });
    setTimeout(() => quake.markers.get(latest.id)?.openPopup(), 850);
  });
}

// ---------- Layers tab: one switch per dataset ----------
function setupLayerToggles() {
  const groups = new Map();   // hazard -> [{title, n}]
  for (const ds of DATASETS) {
    const n = ds.sites.filter(s => typeof s.lat === "number" && typeof s.lon === "number").length;
    if (!n) continue;
    const key = ds.kind === "history" ? "history" : ds.hazard || "avalanche";
    (groups.get(key) || groups.set(key, []).get(key)).push({ title: ds.title, n });
  }
  const order = ["avalanche", "rockfall", "mudflow", "earthquake", "landslide", "flood", "history"];
  const name = k => k === "history" ? t("Past disasters") : k === "earthquake" ? t("Earthquake damage") : HAZARD_NAMES[k] || k;
  $("datasetToggles").innerHTML = [...groups].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, sets]) => `
    <div class="ds-group"><div class="ds-title"><i class="dot" style="background:${HAZARD_COLORS[k === "history" ? "mudflow" : k] || "#555"}"></i>${esc(name(k))}</div>
      ${sets.map(s => `<label class="lg-check"><input type="checkbox" data-ds="${esc(s.title)}" checked><span>${esc(s.title)}</span><small>${s.n}</small></label>`).join("")}
    </div>`).join("") +
    (GEOLAYERS.length ? `<div class="ds-group"><div class="ds-title">${t("Other layers")}</div>${GEOLAYERS.map(g =>
      `<label class="lg-check"><input type="checkbox" data-geo="${esc(g.title)}" ${g.show !== false ? "checked" : ""}><span>${esc(t(g.title))}</span></label>`).join("")}</div>` : "") +
    (POPULATION.length ? `<div class="ds-group"><div class="ds-title">${t("People")}</div>
      <label class="lg-check"><input type="checkbox" data-pop><span>${t("Population (Kontur, 400 m hexagons)")}</span></label>
      <div class="pop-legend">${POP_CLASSES.map(([lo, c]) => `<span><i style="background:${c}"></i>${lo}+</span>`).join("")} <small>${t("people per hexagon")}</small></div></div>` : "") +
    `<div class="ds-group"><div class="ds-title">${t("Monitoring")}</div>
      <label class="lg-check"><input type="checkbox" data-quakes checked><span>${t("Earthquakes (USGS, live)")}</span></label>
      <label class="lg-check"><input type="checkbox" data-labels checked><span>${t("Valley alert labels")}</span></label></div>`;
  $("datasetToggles").addEventListener("change", e => {
    const el = e.target, on = el.checked;
    const set = layer => layer && (on ? layer.addTo(map) : map.removeLayer(layer));
    if (el.dataset.ds) set(datasetLayers[el.dataset.ds]);
    else if (el.dataset.geo) set(geoLayersAll[el.dataset.geo]);
    else if ("quakes" in el.dataset) { set(quake.layer); const lg = document.querySelector('#mapLegend [data-h="quakes"]'); if (lg) lg.checked = on; }
    else if ("labels" in el.dataset) set(sectionLabels);
    else if ("pop" in el.dataset) set(populationLayer());
  });
}

// ---------- population: one soft circle per 400 m hexagon (Kontur), drawn on a canvas so 10 000 cells stay fast ----------
const POP_CLASSES = [[1, "#f3e4b0"], [20, "#e9b86a"], [100, "#d98a3d"], [400, "#b8432c"], [1500, "#6e1f1a"]];
let popLayer = null;
function populationLayer() {
  if (popLayer || !POPULATION.length) return popLayer;
  const P = POPULATION[0], renderer = L.canvas({ padding: 0.3 });
  const color = n => POP_CLASSES.reduce((c, [lo, col]) => (n >= lo ? col : c), POP_CLASSES[0][1]);
  popLayer = L.layerGroup(P.cells.filter(c => c[2] > 0).map(([la, lo, n]) =>
    L.circle([la, lo], { renderer, radius: P.cellKm * 1150, stroke: false, fillColor: color(n), fillOpacity: 0.6, interactive: false })));
  return popLayer;
}

