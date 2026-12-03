// ============================================================
//  ON-MAP TOOLS (home page): search box and floating legend with
//  hazard switches.
//  Search finds: mapped sites, villages, valleys, past disasters,
//  coordinates ("37.49, 71.55") and any place name (OpenStreetMap).
// ============================================================

function setupMapTools() {
  setupSearch();
  setupLegend();
}

// ---------- search ----------
function searchIndex() {
  const items = [];
  for (const s of SITES) if (s.hasLocation) items.push({ kind: HAZARD_NAMES[s.hazard] || t("Site"), label: s.name + (s.place && s.place !== s.name ? " · " + s.place : ""),
    text: [s.name, s.place, s.place_ru, s.district, s.jamoat].filter(Boolean).join(" ").toLowerCase(), lat: s.lat, lon: s.lon, site: s.id });
  const vil = GEOLAYERS.find(g => g.id === "villages");
  if (vil) for (const f of vil.geojson.features) {
    const p = f.properties, [lo, la] = f.geometry.coordinates;
    items.push({ kind: t(p.Type || "Village"), label: p.Name + (p["Name (Latin)"] ? " · " + p["Name (Latin)"] : ""), text: [p.Name, p["Name (Latin)"], p.District].filter(Boolean).join(" ").toLowerCase(), lat: la, lon: lo });
  }
  for (const sec of SECTIONS) items.push({ kind: t("Valley"), label: nameIn(LANG, sec), text: [sec.name, sec.name_ru, sec.name_tg].filter(Boolean).join(" ").toLowerCase(), lat: sec.lat, lon: sec.lon });
  for (const e of EVENTS) if (typeof e.lat === "number") items.push({ kind: t("Past disaster"), label: e.title, text: [e.title, e.place].join(" ").toLowerCase(), lat: e.lat, lon: e.lon });
  return items;
}

function setupSearch() {
  const input = $("mapSearch"), list = $("searchResults");
  const index = searchIndex();
  let results = [], active = -1, timer = null, osmToken = 0;

  const show = () => {
    list.hidden = !results.length;
    list.innerHTML = results.map((r, i) => `<li role="option" data-i="${i}" aria-selected="${i === active}"><span>${esc(r.label)}</span><small>${esc(r.kind)}</small></li>`).join("");
  };
  const choose = r => {
    if (!r) return;
    input.value = r.label; results = []; show();
    if (r.site) { map.setView([r.lat, r.lon], 13); setTimeout(() => markers.get(r.site)?.openPopup(), 300); }
    else openReport(r.lat, r.lon, r.coords ? undefined : r.label);
  };

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    active = -1;
    if (q.length < 2) { results = []; show(); return; }
    const coord = q.match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);
    if (coord) { results = [{ kind: t("Coordinates"), coords: true, label: `${coord[1]}, ${coord[2]}`, lat: +coord[1], lon: +coord[2] }]; show(); return; }
    const words = q.split(/\s+/);
    const score = it => it.label.toLowerCase().startsWith(q) ? 0 : (" " + it.text).includes(" " + words[0]) ? 1 : 2;
    results = index.filter(it => words.every(w => it.text.includes(w))).sort((a, b) => score(a) - score(b)).slice(0, 8);
    show();
    clearTimeout(timer);
    const token = ++osmToken;
    timer = setTimeout(async () => {   // also ask OpenStreetMap for village names that are not in our data
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=${LANG},en&countrycodes=tj,af&viewbox=66.5,40.2,76.5,36&q=${encodeURIComponent(q)}`);
        const j = await res.json();
        if (token !== osmToken) return;
        results = results.concat(j.map(p => ({ kind: t("Place (OSM)"), label: p.display_name.split(",").slice(0, 3).join(","), lat: +p.lat, lon: +p.lon }))).slice(0, 12);
        show();
      } catch (_) { /* offline: local results only */ }
    }, 450);
  });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { active = Math.min(active + 1, results.length - 1); show(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); show(); e.preventDefault(); }
    else if (e.key === "Enter") choose(results[Math.max(active, 0)]);
    else if (e.key === "Escape") { results = []; show(); }
  });
  list.addEventListener("mousedown", e => { const li = e.target.closest("[data-i]"); if (li) { e.preventDefault(); choose(results[li.dataset.i]); } });
  input.addEventListener("blur", () => setTimeout(() => { results = []; show(); }, 150));
  L.DomEvent.disableClickPropagation($("mapTools"));
  L.DomEvent.disableScrollPropagation($("mapTools"));
}

// ---------- floating legend + hazard switches ----------
const hiddenHazards = new Set();

function setupLegend() {
  const box = $("mapLegend");
  const counts = {};
  for (const s of SITES) if (s.hasLocation) counts[s.hazard] = (counts[s.hazard] || 0) + 1;
  const label = { earthquake: t("Earthquake damage") };
  box.querySelector(".lg-body").innerHTML = `
    <div class="lg-title">${t("Experimental weather triggers")}</div>
    <div class="lg-row"><span><i class="sw" style="background:var(--ok)"></i>${LEVEL_NAMES[0]}</span><span><i class="sw" style="background:var(--warn)"></i>${LEVEL_NAMES[1]}</span><span><i class="sw" style="background:var(--crit)"></i>${LEVEL_NAMES[2]}</span><span><i class="sw" style="background:var(--unk)"></i>${levelName(-1)}</span></div>
    <div class="lg-title">${t("Show on map")}</div>
    ${Object.entries(counts).map(([h, n]) => `<label class="lg-check"><input type="checkbox" data-h="${h}" checked><i class="dot" style="background:${HAZARD_COLORS[h] || "#555"}"></i>${esc(label[h] || HAZARD_NAMES[h] || h)} <small>${n}</small></label>`).join("")}
    <label class="lg-check"><input type="checkbox" data-h="quakes" checked><i class="dot" style="background:#b8432c"></i>${t("Earthquakes (live)")}</label>
    <div class="lg-title">${t("Earthquake depth")}</div>
    <div class="lg-row">${QUAKE_DEPTHS.map(d => `<span><i class="sw round" style="background:${d[1]}"></i>${t(d[2]).split(",")[0]}</span>`).join("")}</div>`;
  box.addEventListener("change", e => {
    const h = e.target.dataset.h; if (!h) return;
    if (h === "quakes") { e.target.checked ? quake.layer.addTo(map) : map.removeLayer(quake.layer); return; }
    e.target.checked ? hiddenHazards.delete(h) : hiddenHazards.add(h);
    for (const s of SITES) {
      if (s.hazard !== h) continue;
      const m = markers.get(s.id), g = datasetLayers[s.dataset.title];
      if (!m || !g) continue;
      e.target.checked ? g.addLayer(m) : g.removeLayer(m);
    }
  });
  box.querySelector(".lg-toggle").addEventListener("click", () => {
    const open = box.classList.toggle("open");
    box.querySelector(".lg-toggle").setAttribute("aria-expanded", open);
  });
  if (window.matchMedia("(min-width: 901px)").matches) { box.classList.add("open"); box.querySelector(".lg-toggle").setAttribute("aria-expanded", "true"); }
  L.DomEvent.disableClickPropagation(box);
  L.DomEvent.disableScrollPropagation(box);
}
