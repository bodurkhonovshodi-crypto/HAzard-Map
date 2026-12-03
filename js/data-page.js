// ============================================================
//  DATA PAGE: downloads, site register, links to more data
// ============================================================

// Open data for GBAO and Tajikistan. Each item: [name, link, what it is, in this app?]
// "map" = already a layer or live feed in this app. Links to home or project pages, which change less often.
const SOURCES = [
  { cat: "Boundaries", title: "Borders and place names", items: [
    ["geoBoundaries: Tajikistan regions and districts", "https://www.geoboundaries.org/", "Open borders for ADM1 (regions) and ADM2 (districts), from OpenStreetMap. Licence ODbL.", "map"],
    ["HDX: Tajikistan administrative boundaries (COD-AB)", "https://data.humdata.org/dataset/cod-ab-tjk", "The UN common operational boundaries used by humanitarian agencies, with official codes."],
    ["GADM: Tajikistan", "https://gadm.org/download_country.html", "Borders down to jamoat level for many areas. Free for non-commercial use only."],
    ["HDX: all Tajikistan datasets", "https://data.humdata.org/group/tjk", "Every dataset on the UN Humanitarian Data Exchange for Tajikistan: roads, health sites, population, floods and more."],
  ], how: "Clip to GBAO in QGIS, save as GeoJSON (EPSG:4326), then tools/geojson_to_js.py." },
  { cat: "Population", title: "People and settlements", items: [
    ["WorldPop: population counts, 100 m", "https://hub.worldpop.org/project/categories?id=3", "Estimated people per 100 m cell for many years, also by age and sex."],
    ["Kontur Population (HDX)", "https://data.humdata.org/dataset/kontur-population-tajikistan", "Population in 400 m hexagons (2023). On the map as a layer, and the place report counts people within the circle. Licence CC BY 4.0.", "map"],
    ["Meta high-resolution population (HDX)", "https://data.humdata.org/organization/meta", "Population density maps at about 30 m, with children, elderly and women of reproductive age."],
    ["GHSL: built-up areas and settlements", "https://human-settlement.emergency.copernicus.eu/download.php", "Built-up surface and settlement classes from satellite images (EU JRC)."],
    ["Microsoft building footprints", "https://github.com/microsoft/GlobalMLBuildingFootprints", "Building outlines detected by machine learning from satellite images, worldwide."],
    ["Overture Maps: buildings and places", "https://overturemaps.org/download/", "Open buildings, places and roads, combined from OpenStreetMap and other sources."],
    ["Agency on Statistics of Tajikistan", "https://www.stat.tj/", "Official census and yearly statistics by region and district (Tajik, Russian, English)."],
  ], how: "Rasters: export a PNG and use tools/image_bounds.py. Hexagons or buildings: GeoJSON → tools/geojson_to_js.py." },
  { cat: "OSM", title: "Roads, rivers, schools, clinics (OpenStreetMap)", items: [
    ["Geofabrik: Tajikistan OpenStreetMap", "https://download.geofabrik.de/asia/tajikistan.html", "Roads, rivers, buildings and places as shapefiles or GeoPackage, updated every day."],
    ["HOT Export Tool", "https://export.hotosm.org/", "Draw a box around a valley and download only the OpenStreetMap layers you choose (schools, bridges …)."],
    ["HOT OpenStreetMap exports (HDX): villages, roads, schools, health", "https://data.humdata.org/organization/hot", "Updated monthly. GBAO villages, main roads, schools and health facilities are on the map; the place report names the nearest ones. Licence ODbL.", "map"],
    ["healthsites.io", "https://healthsites.io/", "Hospitals, clinics and pharmacies from OpenStreetMap, ready to download."],
    ["Travel time to schools and hospitals (HeiGIT, HDX)", "https://data.humdata.org/dataset/tajikistan-accessibility-indicators", "How long people need to reach the nearest school or hospital, by area."],
    ["Road surface and passability (HDX)", "https://data.humdata.org/dataset/tajikistan-planet-road-surface-data", "Paved or unpaved, width and passability of roads from satellite images."],
    ["GRIP global roads", "https://www.globio.info/download-grip-dataset", "Road network with road types, for distance and access studies."],
  ], how: "Clip to your valley first; whole-country layers are too big for a web page." },
  { cat: "Elevation", title: "Elevation and slopes (DEM)", items: [
    ["Copernicus DEM GLO-30", "https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM", "The best free 30 m elevation model for the Pamirs."],
    ["OpenTopography: global DEMs", "https://opentopography.org/node/3557", "Download Copernicus, SRTM or ALOS DEMs for a box you draw, as GeoTIFF."],
    ["ALOS World 3D 30 m (JAXA)", "https://www.eorc.jaxa.jp/ALOS/en/aw3d30/", "Another free 30 m DEM; good to compare in steep terrain."],
    ["NASA SRTM", "https://www.earthdata.nasa.gov/data/instruments/srtm", "The classic 30 m DEM from 2000 (free NASA Earthdata account)."],
  ], how: "Save as .asc in QGIS (Raster → Conversion → Translate) and run tools/dem_to_slope.py." },
  { cat: "Land cover", title: "Land cover, vegetation and satellite images", items: [
    ["ESA WorldCover 10 m", "https://esa-worldcover.org/en", "Trees, grass, bare rock, snow and ice, water and built-up land at 10 m (2020 and 2021)."],
    ["Dynamic World", "https://dynamicworld.app/", "Land cover at 10 m for every Sentinel-2 image: see changes month by month."],
    ["MODIS NDVI, 250 m every 16 days", "https://www.earthdata.nasa.gov/data/catalog/lpcloud-mod13q1-061", "Vegetation greenness since 2000: dry years, overgrazing, recovery after mudflows."],
    ["NASA AppEEARS", "https://appeears.earthdatacloud.nasa.gov/", "Draw a box around GBAO and download only that part of MODIS or Landsat data."],
    ["Copernicus Browser (Sentinel-2)", "https://browser.dataspace.copernicus.eu/", "10 m satellite images every few days; compare a slope before and after an event."],
  ], how: "Export a coloured PNG of your area and add it with tools/image_bounds.py." },
  { cat: "Climate", title: "Weather and climate", items: [
    ["Open-Meteo forecast and history (ERA5)", "https://open-meteo.com/", "Daily rain, snow and temperature since 1940 and a 16-day forecast for any point. Used by the warnings.", "map"],
    ["Agency for Hydrometeorology of Tajikistan", "http://www.meteo.tj/", "Official forecasts, warnings and station data for Tajikistan."],
    ["CHIRPS daily rainfall", "https://www.chc.ucsb.edu/data/chirps", "Rainfall from satellites and stations, 0.05°, 1981 to now, public domain."],
    ["ERA5 (Copernicus Climate Data Store)", "https://cds.climate.copernicus.eu/", "Hourly weather since 1940 on a 30 km grid: snow depth, rain, temperature, wind."],
    ["WorldClim", "https://www.worldclim.org/data/index.html", "Average monthly climate at 1 km, plus future climate scenarios."],
    ["CHELSA climate", "https://chelsa-climate.org/", "High-resolution climate (1 km) that handles mountains better than many models."],
    ["World Bank Climate Change Knowledge Portal", "https://climateknowledgeportal.worldbank.org/country/tajikistan", "Past and future temperature and rainfall for Tajikistan, with charts."],
  ], how: "Use for thresholds: compare rain and snow before past avalanches and mudflows with normal years." },
  { cat: "Snow & ice", title: "Snow, glaciers and lakes", items: [
    ["Natural Earth: glaciated areas, rivers, lakes", "https://www.naturalearthdata.com/", "Simple public-domain layers for overview maps.", "map"],
    ["Randolph Glacier Inventory 7 (NSIDC)", "https://nsidc.org/data/nsidc-0770/versions/7", "Outline of every glacier (around 2000). Many GBAO mudflows start at glaciers."],
    ["GLIMS glacier database", "https://www.glims.org/maps/glims", "Glacier outlines from many years: see how glaciers shrink."],
    ["MODIS snow cover, daily (NSIDC)", "https://nsidc.org/data/mod10a1/versions/61", "Where there is snow each day since 2000, 500 m. Useful to check avalanche winters."],
    ["JRC Global Surface Water", "https://global-surface-water.appspot.com/", "Where water was seen since 1984: new glacier lakes, river changes, Lake Sarez."],
  ], how: "Clip to GBAO, save as GeoJSON → tools/geojson_to_js.py. Watch new or growing lakes below glaciers (outburst risk)." },
  { cat: "Earthquakes", title: "Earthquakes and faults", items: [
    ["USGS earthquake catalogue", "https://earthquake.usgs.gov/earthquakes/search/", "Every recorded earthquake with magnitude and depth, as GeoJSON or KML. Live in this app.", "map"],
    ["GEM Global Active Faults", "https://github.com/GEMScienceTools/gem-global-active-faults", "Faults that moved in recent geological time, with type and slip rate. Licence CC BY-SA 4.0.", "map"],
    ["GEM global seismic hazard map", "https://www.globalquakemodel.org/product/global-seismic-hazard-map", "How strongly the ground is likely to shake: the whole of GBAO is high."],
    ["EMSC earthquakes", "https://www.emsc-csem.org/", "Fast earthquake reports and 'felt' reports from people, often before other agencies."],
    ["ISC bulletin", "http://www.isc.ac.uk/iscbulletin/search/", "The most complete catalogue of past earthquakes, including small ones, back to 1904."],
  ], how: "GeoJSON → open it on the Map page, or keep it with tools/geojson_to_js.py." },
  { cat: "Landslides", title: "Landslides, mudflows and floods", items: [
    ["NASA Global Landslide Catalog", "https://data.nasa.gov/dataset/global-landslide-catalog-export", "Landslides reported in news and reports worldwide, with dates and deaths."],
    ["NASA landslide nowcast (LHASA)", "https://gpm.nasa.gov/landslides/", "Where heavy rain may cause landslides right now, updated every day."],
    ["GloFAS flood forecasts", "https://global-flood.emergency.copernicus.eu/", "River flood forecasts up to 30 days ahead for large rivers like the Panj."],
    ["Copernicus Emergency Management (rapid mapping)", "https://emergency.copernicus.eu/", "Damage maps made after big disasters, including past floods in Tajikistan."],
    ["ThinkHazard!", "https://thinkhazard.org/", "Search Tajikistan or a district: level of each natural hazard and what to do about it."],
    ["GLIDE disaster events for Tajikistan (HDX)", "https://data.humdata.org/dataset/tjk-glide-events", "77 recorded disasters since 1998 with deaths and people affected. Shown as a table on the Past disasters page.", "map"],
    ["EM-DAT: Tajikistan disaster profile (HDX)", "https://data.humdata.org/dataset/emdat-country-profiles-tjk", "Disaster counts, deaths and losses per year from the international disaster database."],
    ["Satellite damage map, April 2025 earthquake (EOS, HDX)", "https://data.humdata.org/dataset/eos-rs-tajikistan-afghanistan-earthquakes-apr-2025", "Where the ground surface changed after the April 2025 earthquakes (damage proxy map)."],
  ], how: "Add past events to data/events.js, or points with tools/geojson_to_js.py." },
  { cat: "Risk", title: "Disaster risk and response", items: [
    ["ReliefWeb: Tajikistan", "https://reliefweb.int/country/tjk", "Reports, maps and updates on disasters in Tajikistan from UN agencies and NGOs."],
    ["INFORM Risk Index", "https://drmkc.jrc.ec.europa.eu/inform-index", "Country risk scores for hazards, vulnerability and coping capacity (EU JRC)."],
    ["INFORM subnational risk 2021, Central Asia (HDX)", "https://data.humdata.org/dataset/inform-subnational-risk-index-for-caucasus-and-central-asia", "Risk scores for each region of Tajikistan. In the popups of the Tajikistan regions layer: GBAO has landslide hazard 10/10 and overall risk High.", "map"],
    ["Protected areas (UNEP-WCMC, HDX)", "https://data.humdata.org/dataset/unep_wdpca_tjk", "Tajik National Park and other protected areas."],
    ["GFDRR: Tajikistan", "https://www.gfdrr.org/en/tajikistan", "World Bank disaster risk projects and studies for Tajikistan."],
    ["UNOSAT maps", "https://unosat.org/products/", "Satellite damage and flood maps made by the UN after disasters."],
    ["Aga Khan Agency for Habitat (AKAH)", "https://the.akdn/en/how-we-work/our-agencies/aga-khan-agency-habitat", "Hazard and vulnerability assessments for GBAO villages; source of the Khorog rockfall data in this app."],
  ], how: "Use for context and to find studies for your valley." },
  { cat: "Statistics", title: "Statistics and indicators", items: [
    ["World Bank Open Data: Tajikistan", "https://data.worldbank.org/country/tajikistan", "Population, poverty, health and economy indicators over time."],
    ["OCHA population statistics 2019 (HDX)", "https://data.humdata.org/dataset/cod-ps-tjk", "Official population by region, sex and age. In the popups of the Tajikistan regions layer.", "map"],
    ["HDX HAPI / subnational data", "https://data.humdata.org/group/tjk", "Subnational indicators where available (food security, population by district)."],
  ], how: "Join numbers to districts by name, then show them with the GBAO districts layer." },
];

let rows = [];

DATA_READY.then(() => {
  initSites();
  const onMap = SITES.filter(s => s.hasLocation).length;
  $("totals").innerHTML = `
    <span class="chip"><b>${DATASETS.length}</b> hazard datasets</span>
    <span class="chip"><b>${SITES.length}</b> sites, <b>${onMap}</b> with GPS</span>
    <span class="chip"><b>${OVERLAYS.length}</b> map images</span>
    <span class="chip"><b>${EVENTS.length}</b> past disasters</span>`;
  buildDownloads();
  buildRegister();
  buildSources();
});

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

function buildDownloads() {
  $("dsRows").innerHTML = DATASETS.map((ds, i) => {
    const sites = SITES.filter(s => s.dataset === ds);
    const gps = sites.filter(s => s.hasLocation).length;
    return `<tr><td><b>${esc(ds.title)}</b></td><td>${esc(HAZARD_NAMES[ds.hazard] || ds.hazard)}</td>
      <td class="num">${sites.length}</td><td class="num">${gps}</td><td class="details">${esc(ds.source)}</td>
      <td><div class="dl-actions"><button type="button" class="small" data-geo="${i}">GeoJSON</button><button type="button" class="small" data-csv="${i}">CSV</button></div></td></tr>`;
  }).join("");
  $("dsRows").addEventListener("click", e => {
    const g = e.target.dataset.geo, c = e.target.dataset.csv;
    if (g !== undefined) { const ds = DATASETS[g]; download(slug(ds.title) + ".geojson", JSON.stringify(sitesToGeoJSON(SITES.filter(s => s.dataset === ds)))); }
    if (c !== undefined) { const ds = DATASETS[c]; download(slug(ds.title) + ".csv", sitesToCSV(SITES.filter(s => s.dataset === ds)), "text/csv"); }
  });
  $("dlAllGeo").addEventListener("click", () => download("pamir_hazard_watch_all_sites.geojson", JSON.stringify(sitesToGeoJSON(SITES))));
  $("dlAllCsv").addEventListener("click", () => download("pamir_hazard_watch_all_sites.csv", sitesToCSV(SITES), "text/csv"));

  const other = [
    ...OVERLAYS.map(o => ({ name: o.title, what: `Image placed between ${o.bounds[0].join(", ")} and ${o.bounds[1].join(", ")} (south-west, north-east). ${o.attribution || ""}`,
      href: o.image, file: o.image.split("/").pop() })),
    ...GEOLAYERS.map((g, i) => ({ name: g.title, what: g.source || "GeoJSON layer", geo: i })),
    { name: "Weather sections", what: `${SECTIONS.length} valleys with the point and altitude used for forecasts`, sections: true },
    { name: "Past disasters", what: `${EVENTS.length} events with dates, damage and sources`, events: true },
  ];
  $("otherRows").innerHTML = other.map((o, i) => `<tr><td><b>${esc(o.name)}</b></td><td class="details">${esc(o.what)}</td><td>
    ${o.href ? `<a class="small" href="${esc(o.href)}" download="${esc(o.file)}">Image</a>` : `<button type="button" class="small" data-other="${i}">GeoJSON</button>`}</td></tr>`).join("");
  $("otherRows").addEventListener("click", e => {
    const o = other[e.target.dataset.other];
    if (!o) return;
    if (o.sections) download("weather_sections.geojson", JSON.stringify({ type: "FeatureCollection", features: SECTIONS.map(s => ({
      type: "Feature", properties: { id: s.id, name: s.name, forecastAlt_m: s.forecastAlt_m, sites: sitesIn(s.id).length },
      geometry: { type: "Point", coordinates: [s.lon, s.lat] } })) }));
    if (o.events) download("past_disasters.geojson", JSON.stringify({ type: "FeatureCollection", features: EVENTS.map(ev => ({
      type: "Feature", properties: { id: ev.id, title: ev.title, date: ev.dateText, type: ev.type, cause: ev.trigger, place: ev.place,
        approximate: !!ev.approx, facts: ev.facts.map(f => f.join(" ")).join("; "), sources: ev.sources.map(s => s[0]).join("; ") },
      geometry: { type: "Point", coordinates: [ev.lon, ev.lat] } })) }));
    if (o.geo !== undefined) download(slug(o.name) + ".geojson", JSON.stringify(GEOLAYERS[o.geo].geojson));
  });
}

function buildRegister() {
  for (const ds of DATASETS) $("fDataset").add(new Option(ds.title, ds.id));
  for (const sec of usedSections()) $("fSection").add(new Option(sec.name, sec.id));
  $("fSection").add(new Option("No section (no GPS)", "none"));
  ["q", "fDataset", "fSection", "fCheck"].forEach(id => $(id).addEventListener("input", renderTable));
  $("dlFiltered").addEventListener("click", () => download("sites_selection.csv", sitesToCSV(rows), "text/csv"));
  renderTable();
}

function renderTable() {
  const q = $("q").value.trim().toLowerCase();
  const fd = $("fDataset").value, fs = $("fSection").value, fc = $("fCheck").checked;
  rows = SITES.filter(s => {
    if (fd && s.dataset.id !== fd) return false;
    if (fs === "none" ? s.section : fs && s.section !== fs) return false;
    if (fc && s.hasLocation) return false;
    if (q && ![s.name, s.place, s.place_ru, s.district, s.jamoat, s.note].join(" ").toLowerCase().includes(q)) return false;
    return true;
  });
  $("regCount").textContent = `${rows.length} sites`;
  const shownRows = rows.slice(0, 600);
  $("tbody").innerHTML = (shownRows.length ? shownRows.map(s => {
    const sec = sectionById(s.section);
    const where = s.hasLocation ? `${s.lat.toFixed(4)}, ${s.lon.toFixed(4)}`
      : `<span class="tag" title="${esc(s.check || s.noGps)}">${s.check ? "Check GPS" : "No GPS"}</span>`;
    const name = s.hasLocation ? `<a class="rowlink" href="index.html?site=${encodeURIComponent(s.id)}">${esc(s.name)}</a>` : esc(s.name);
    return `<tr><td class="mono">${name}</td><td>${esc(datasetLabel(s.dataset))}</td><td>${esc(s.district || "")}</td><td>${esc(s.place || "")}</td>
      <td>${esc(sec ? sec.name : "—")}</td>
      <td class="details">${esc(siteSummary(s))}${s.noteLost ? ' <span class="lostnote">note lost</span>' : ""}${s.check ? `<div class="lostnote">${esc(s.check)}</div>` : ""}</td>
      <td class="mono">${where}</td></tr>`;
  }).join("") : '<tr><td colspan="7" class="muted">No sites match.</td></tr>')
    + (rows.length > shownRows.length ? `<tr><td colspan="7" class="muted">Showing the first ${shownRows.length}. Search or filter to see others, or download them all.</td></tr>` : "");
}

function buildSources() {
  renderSources();
  $("srcSearch").addEventListener("input", renderSources);
  $("srcCats").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    srcCat = b.dataset.cat;
    $("srcCats").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x.dataset.cat === srcCat));
    renderSources();
  });
}

// ---------- downloads go through a free account (the Floot app at ACCOUNT_URL) ----------
// Every download button on this page leads to the sign-in page; after signing in, people
// land on the account site's Data page and download there.
document.querySelectorAll(".signin-link").forEach(a => { a.href = SIGN_IN_URL; });
document.addEventListener("click", e => {
  const el = e.target.closest("#downloads button, #downloads a[download], #dlFiltered");
  if (!el) return;
  e.preventDefault(); e.stopImmediatePropagation();
  location.href = SIGN_IN_URL;
}, true);

// ---------- the data catalogue: search and filter ----------
let srcCat = "";
function renderSources() {
  if (!$("srcCats").children.length) {
    const n = SOURCES.reduce((a, s) => a + s.items.length, 0), onMap = SOURCES.flatMap(s => s.items).filter(i => i[3]).length;
    $("srcCount").textContent = t("{n} sources · {m} already in this app", { n, m: onMap });
    $("srcCats").innerHTML = `<button type="button" class="preset" data-cat="" aria-pressed="true">${t("All")}</button>` +
      `<button type="button" class="preset" data-cat="map" aria-pressed="false">✓ ${t("In this app")}</button>` +
      SOURCES.map(s => `<button type="button" class="preset" data-cat="${esc(s.cat)}" aria-pressed="false">${esc(t(s.cat))}</button>`).join("");
  }
  const q = $("srcSearch").value.trim().toLowerCase();
  const html = SOURCES.map(s => {
    const items = s.items.filter(it => (srcCat === "map" ? it[3] : !srcCat || srcCat === s.cat) && (!q || (it[0] + " " + it[2] + " " + s.title).toLowerCase().includes(q)));
    if (!items.length) return "";
    return `<div class="src">
      <h3><span class="cat">${esc(t(s.cat))}</span>${esc(s.title)}</h3>
      <ul>${items.map(([ti, u, d, inApp]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(ti)}</a>${inApp ? `<em class="inapp">✓ ${t("In this app")}</em>` : ""}<span>${esc(d)}</span></li>`).join("")}</ul>
      <p class="how"><b>${t("Add it:")}</b> ${esc(s.how)}</p>
    </div>`;
  }).join("");
  $("sources").innerHTML = html || `<p class="empty">${t("Nothing found. Try another word.")}</p>`;
}

// ---------- dataset metadata and quality ----------
DATA_READY.then(() => {
  const rows = [];
  for (const ds of DATASETS) {
    const m = metaFor(ds) || {};
    const sites = SITES.filter(s => s.dataset === ds), mapped = sites.filter(s => s.hasLocation).length;
    const dups = sites.filter(s => s.duplicates && s.duplicates.length).length;
    rows.push({ title: ds.title, m, n: `${mapped} / ${sites.length}`, notes: [m.notes, mapped < sites.length ? t("{n} rows have no position", { n: sites.length - mapped }) : "", dups ? t("{n} likely duplicates in another inventory (< 150 m)", { n: dups }) : ""].filter(Boolean).join(" · ") });
  }
  for (const g of GEOLAYERS) rows.push({ title: t(g.title), m: metaFor(g) || {}, n: String(g.geojson.features.length), notes: "" });
  const nd = v => (!v || /not documented/.test(v) ? `<span class="na">${t("not documented")}</span>` : esc(t(v)));
  $("metaRows").innerHTML = rows.map(r => `<tr><td><b>${esc(r.title)}</b></td><td class="details">${esc(r.m.provider || "")}${r.m.year && !/not documented|see source/.test(r.m.year) ? " · " + esc(r.m.year) : ""}</td>
    <td class="details">${nd(r.m.method)}</td><td class="mono">${r.m.uncertainty_m ? `± ${r.m.uncertainty_m[0]}–${r.m.uncertainty_m[1]} m` : `<span class="na">${t("not documented")}</span>`}</td>
    <td>${nd(r.m.verified)}</td><td class="details">${nd(r.m.licence)}</td><td class="num">${esc(r.n)}</td><td class="details">${esc(r.notes)}</td></tr>`).join("");
  const dupSites = SITES.filter(s => s.duplicates && s.duplicates.length).length;
  const noPos = SITES.filter(s => !s.hasLocation).length;
  const noLic = DATASETS.filter(d => /not documented/.test((metaFor(d) || {}).licence || "")).length;
  $("qualityChips").innerHTML = `<span class="chip"><b>${dupSites}</b> ${t("sites with a likely duplicate")}</span>
    <span class="chip"><b>${noPos}</b> ${t("rows without a position")}</span>
    <span class="chip"><b>${noLic}</b> ${t("datasets without a documented licence")}</span>`;
});

