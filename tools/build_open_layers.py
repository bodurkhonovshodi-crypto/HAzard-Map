# Rebuilds the open-data map layers (borders, faults, rivers, lakes, glaciated areas) clipped to Tajikistan.
# 1. Download into one folder (e.g. downloads/):
#    gb/  geoBoundaries-TJK-ADM1_simplified.geojson, geoBoundaries-TJK-ADM2_simplified.geojson
#         https://github.com/wmgeolab/geoBoundaries  (releaseData/gbOpen/TJK)
#    gem/faults.geojson   https://github.com/GEMScienceTools/gem-global-active-faults (geojson/gem_active_faults_harmonized.geojson)
#    ne/  ne_10m_rivers_lake_centerlines, ne_10m_lakes, ne_10m_glaciated_areas (.geojson)  https://github.com/nvkelso/natural-earth-vector
# 2. python tools/build_open_layers.py downloads data
# Clips downloaded open datasets to Tajikistan and writes map layers for the app (data/layer_*.js).
import json, sys, os, re
D, OUT = sys.argv[1], sys.argv[2]
B = (66.3, 36.4, 75.4, 41.1)          # Tajikistan + a margin
GBAO = {"Darvoz District","Vanj District","Rushon District","Shughnon District","Roshtqal'a District","Ishkoshim District","Murghob District"}

def walk(c):
    if not c: return
    if isinstance(c[0], (int, float)): yield c
    else:
        for x in c: yield from walk(x)
def inb(g): return any(B[0] <= p[0] <= B[2] and B[1] <= p[1] <= B[3] for p in walk(g["coordinates"]))
def rnd(c):
    if not c: return c
    if isinstance(c[0], (int, float)): return [round(c[0], 4), round(c[1], 4)]
    return [rnd(x) for x in c]
def load(p): return json.load(open(os.path.join(D, p), encoding="utf-8"))["features"]
def tri(v):   # "(3.0,2.0,4.0)" -> "3.0 (2.0–4.0)"
    m = re.findall(r"-?\d+(?:\.\d+)?", v or "")
    return "" if not m else m[0] if len(m) == 1 else f"{m[0]} ({m[1]}–{m[2]})"

def write(name, title, feats, color, show, source, style=None):
    gj = {"type": "FeatureCollection", "features": [{"type": "Feature", "properties": p, "geometry": {"type": g["type"], "coordinates": rnd(g["coordinates"])}} for p, g in feats]}
    layer = {"id": name, "title": title, "color": color, "show": show, "source": source, "geojson": gj}
    if style: layer["style"] = style
    path = os.path.join(OUT, f"layer_{name}.js")
    with open(path, "w", encoding="utf-8") as f:
        f.write("// Made by Claude from open data (see 'source'). Clipped to Tajikistan, coordinates rounded to ~10 m.\n")
        f.write("registerGeoLayer(" + json.dumps(layer, ensure_ascii=False, separators=(",", ":")) + ");\n")
    print(f"{path}: {len(feats)} features, {os.path.getsize(path)//1024} KB")

# 1-2. Boundaries (geoBoundaries gbOpen, from OpenStreetMap, ODbL)
adm2 = load("gb/geoBoundaries-TJK-ADM2_simplified.geojson")
write("gbao_districts", "GBAO districts", [({"District": f["properties"]["shapeName"].replace(" District", "")}, f["geometry"]) for f in adm2 if f["properties"]["shapeName"] in GBAO],
      "#5b4a8a", True, "geoBoundaries gbOpen TJK ADM2 (OpenStreetMap, ODbL 1.0)", {"weight": 1.6, "fillOpacity": 0, "dashArray": "6 4"})
adm1 = load("gb/geoBoundaries-TJK-ADM1_simplified.geojson")
write("tajikistan_regions", "Tajikistan regions", [({"Region": f["properties"]["shapeName"]}, f["geometry"]) for f in adm1],
      "#1e2a2c", False, "geoBoundaries gbOpen TJK ADM1 (OpenStreetMap, ODbL 1.0)", {"weight": 1.2, "fillOpacity": 0})

# 3. Active faults (GEM Global Active Faults, CC BY-SA 4.0)
fl = [f for f in load("gem/faults.geojson") if f.get("geometry") and inb(f["geometry"])]
write("active_faults", "Active faults (GEM)", [({"Fault type": p.get("slip_type") or "", "Slip rate, mm/year": tri(p.get("net_slip_rate")),
      "Dip, degrees": tri(p.get("average_dip")), "Catalogue": p.get("catalog_name") or ""}, f["geometry"]) for f in fl for p in [f["properties"]]],
      "#b8432c", False, "GEM Global Active Faults Database (Styron & Pagani 2020), CC BY-SA 4.0", {"weight": 2, "fillOpacity": 0})

# 4-6. Natural Earth 10 m (public domain)
def ne(fname, keep):
    out = []
    for f in load(f"ne/{fname}.geojson"):
        g = f.get("geometry")
        if not g or not g.get("coordinates") or not inb(g): continue
        p = {k2: f["properties"].get(k) for k, k2 in keep if f["properties"].get(k)}
        out.append((p, g))
    return out
write("rivers", "Rivers (Natural Earth)", ne("ne_10m_rivers_lake_centerlines", [("name", "Name"), ("name_ru", "Название")]),
      "#2b7a8a", False, "Natural Earth 10 m rivers (public domain)", {"weight": 1.5, "fillOpacity": 0})
write("lakes", "Lakes (Natural Earth)", ne("ne_10m_lakes", [("name", "Name"), ("name_ru", "Название")]),
      "#2b7a8a", False, "Natural Earth 10 m lakes (public domain)", {"weight": 1, "fillOpacity": 0.45})
write("glaciated_areas", "Glaciated areas (Natural Earth)", ne("ne_10m_glaciated_areas", [("name", "Name")]),
      "#7fb3c8", False, "Natural Earth 10 m glaciated areas (public domain). For glacier outlines use RGI 7.", {"weight": 0.8, "fillOpacity": 0.35})
