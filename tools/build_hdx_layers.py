# Rebuilds the HDX data for GBAO: population (Kontur), villages, schools, health facilities, roads (HOT OpenStreetMap),
# district populations, region risk scores (INFORM) and population (COD-PS), and the GLIDE disaster list.
# Needs: pip install geopandas pyogrio h3 openpyxl
# 1. Download from https://data.humdata.org into one folder (e.g. hdx/), names as below:
#    kontur_pop.gpkg            dataset kontur-population-tajikistan (unzip the .gpkg.gz)
#    populated_places/*.geojson, education_facilities/*.geojson, health_facilities/*.geojson   datasets hotosm_tjk_* (unzip)
#    roads/*.gpkg               dataset hotosm_tjk_roads (unzip)
#    inform.xlsx                dataset inform-subnational-risk-index-for-caucasus-and-central-asia (INFORM_CCA_2021_..._ENG.xlsx)
#    cod_ps.xlsx                dataset cod-ps-tjk (tjk_admpop_2019.xlsx)
#    glide.geojson              dataset tjk-glide-events
# 2. python tools/build_hdx_layers.py hdx <folder with the geoBoundaries files> data
# Builds app data files for GBAO from HDX downloads (Kontur, HOT OSM, INFORM, COD-PS, GLIDE).
import sys, os, json, glob, html, pandas as pd, geopandas as gpd, h3
from shapely.geometry import mapping
D, GB, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
adm1 = gpd.read_file(GB + "/geoBoundaries-TJK-ADM1_simplified.geojson")
adm2 = gpd.read_file(GB + "/geoBoundaries-TJK-ADM2_simplified.geojson")
GBAO_N = ["Darvoz District","Vanj District","Rushon District","Shughnon District","Roshtqal'a District","Ishkoshim District","Murghob District"]
dist = adm2[adm2.shapeName.isin(GBAO_N)].reset_index(drop=True)
gbao = dist.union_all()

def rnd(c):
    if isinstance(c, (list, tuple)) and c and isinstance(c[0], (int, float)): return [round(c[0], 4), round(c[1], 4)]
    return [rnd(x) for x in c]
def feat(props, geom):
    g = mapping(geom); return {"type": "Feature", "properties": {k: v for k, v in props.items() if v not in (None, "") and v == v}, "geometry": {"type": g["type"], "coordinates": rnd(g["coordinates"])}}
def write_layer(name, title, feats, color, show, source, style):
    layer = {"id": name, "title": title, "color": color, "show": show, "source": source, "style": style, "geojson": {"type": "FeatureCollection", "features": feats}}
    p = f"{OUT}/layer_{name}.js"
    with open(p, "w", encoding="utf-8") as f:
        f.write(f"// Made by Claude from open data: {source}. Clipped to GBAO, coordinates rounded to ~10 m.\n")
        f.write("registerGeoLayer(" + json.dumps(layer, ensure_ascii=False, separators=(",", ":")) + ");\n")
    print(f"{p}: {len(feats)} features, {os.path.getsize(p)//1024} KB")

# ---------- population: Kontur 400 m hexagons ----------
pop = gpd.read_file(D + "/kontur_pop.gpkg")
cells = []
for hid, n in zip(pop.h3, pop.population):
    lat, lon = h3.cell_to_latlng(hid)
    cells.append((lat, lon, int(round(n))))
cdf = gpd.GeoDataFrame(cells, columns=["lat", "lon", "pop"], geometry=gpd.points_from_xy([c[1] for c in cells], [c[0] for c in cells]), crs=4326)
cdf = gpd.sjoin(cdf, dist[["shapeName", "geometry"]], predicate="within", how="inner")
by_d = cdf.groupby("shapeName")["pop"].sum().to_dict()
print("GBAO population (Kontur 2023):", int(cdf["pop"].sum()), by_d)
P = {"id": "kontur2023", "title": "Population (Kontur, 400 m hexagons)", "source": "Kontur Population: Global Population Density for 400m H3 Hexagons, 2023-11-01 (CC BY 4.0), via HDX",
     "cellKm": 0.4, "cells": [[round(a, 4), round(b, 4), c] for a, b, c in zip(cdf.lat, cdf.lon, cdf["pop"])]}
with open(f"{OUT}/population_gbao.js", "w", encoding="utf-8") as f:
    f.write("// Made by Claude: people per 400 m hexagon (centre lat, lon, people) inside GBAO. Source in 'source'.\n")
    f.write("registerPopulation(" + json.dumps(P, ensure_ascii=False, separators=(",", ":")) + ");\n")
print("population_gbao.js:", len(P["cells"]), "cells,", os.path.getsize(f"{OUT}/population_gbao.js")//1024, "KB")

# ---------- districts with population; regions with INFORM risk and 2019 population ----------
write_layer("gbao_districts", "GBAO districts", [feat({"District": r.shapeName.replace(" District", ""), "Population (Kontur 2023)": f"{int(by_d.get(r.shapeName, 0)):,}".replace(",", " ")}, r.geometry) for r in dist.itertuples()],
            "#5b4a8a", True, "geoBoundaries gbOpen TJK ADM2 (OpenStreetMap, ODbL 1.0); population from Kontur 2023 (CC BY 4.0)", {"weight": 1.6, "fillOpacity": 0, "dashArray": "6 4"})
inf = pd.read_excel(D + "/inform.xlsx", sheet_name="INFORM CCA 2021 results", header=None)
inf = inf[inf[0].astype(str).str.contains("Tajik")]
def inform_for(name):
    key = {"Gorno": "Mountain", "Districts": "Districts", "Dushanbe": "Dushanbe", "Khatlon": "Khatlon", "Sughd": "Sughd"}
    for k, v in key.items():
        if name.startswith(k):
            r = inf[inf[1].astype(str).str.startswith(v)]
            return r.iloc[0] if len(r) else None
cps = pd.read_excel(D + "/cod_ps.xlsx", sheet_name="tjk_admpop_adm1_2019")
def pop2019(name):
    key = {"Gorno": "GBAO", "Districts": "DISTRICT", "Dushanbe": "DUSHANBE", "Khatlon": "KHATLON", "Sughd": "SUGHD"}
    for k, v in key.items():
        if name.startswith(k):
            r = cps[cps.ADM1_EN.str.upper().str.startswith(v)]
            return int(r.T_TL.iloc[0]) if len(r) else None
reg = []
for r in adm1.itertuples():
    i = inform_for(r.shapeName); p = pop2019(r.shapeName)
    props = {"Region": r.shapeName, "Population 2019 (official)": f"{p:,}".replace(",", " ") if p else ""}
    if i is not None:
        props.update({"INFORM risk (0–10)": f"{i[33]} · {i[34]}", "Earthquake hazard": i[3], "Flood hazard": i[4], "Landslide hazard": i[5], "Drought hazard": i[6],
                      "Vulnerability": i[22], "Lack of coping capacity": i[32]})
    reg.append(feat(props, r.geometry))
write_layer("tajikistan_regions", "Tajikistan regions", reg, "#1e2a2c", False,
            "geoBoundaries gbOpen TJK ADM1 (ODbL 1.0); INFORM Subnational Risk Index Central Asia & Caucasus 2021 (CC BY-IGO); OCHA COD-PS 2019 (CC BY-IGO)", {"weight": 1.2, "fillOpacity": 0})

# ---------- OpenStreetMap (HOT exports): villages, schools, health, main roads ----------
def hot(folder):
    f = glob.glob(f"{D}/{folder}/*.geojson") or glob.glob(f"{D}/{folder}/*.gpkg")
    g = gpd.read_file(f[0]); g = g[g.adm1_name.fillna("").str.contains("Badakhshan")]
    return g[~g.geometry.is_empty & g.geometry.notna()]
def s_(x): return x if isinstance(x, str) else ""
def pt(geom): return geom if geom.geom_type == "Point" else geom.representative_point()
def names(r):
    return {"Name": r.name if isinstance(r.name, str) else "", "Name (Latin)": r.name_latin if isinstance(r.name_latin, str) and r.name_latin != r.name else ""}
v = hot("populated_places"); v = v[v.place.isin(["city", "town", "village", "hamlet"]) & v.name.notna()]
v = v.assign(geometry=v.geometry.apply(pt)).drop_duplicates(subset=["name", "place"])
PLACE = {"city": "City", "town": "Town", "village": "Village", "hamlet": "Hamlet"}
write_layer("villages", "Villages and towns (OpenStreetMap)", [feat({**names(r), "Type": PLACE[r.place], "District": s_(r.adm2_name).replace(" District", ""),
            "Population (OSM)": r.population if isinstance(r.population, str) else ""}, r.geometry) for r in v.itertuples()],
            "#3d3a33", False, "HOT OSM Populated Places of Tajikistan, Nov 2026 (ODbL), via HDX", {"radius": 3, "weight": 1, "fillOpacity": 0.9})
sch = hot("education_facilities"); sch = sch.assign(geometry=sch.geometry.apply(pt))
AM = {"school": "School", "kindergarten": "Kindergarten", "college": "College", "university": "University"}
write_layer("schools", "Schools and kindergartens (OpenStreetMap)", [feat({**names(r), "Type": AM.get(s_(r.amenity), s_(r.amenity).title()),
            "District": s_(r.adm2_name).replace(" District", "")}, r.geometry) for r in sch.itertuples()],
            "#2f6fb0", False, "HOT OSM Education Facilities of Tajikistan, Nov 2026 (ODbL), via HDX", {"radius": 4, "weight": 1, "fillOpacity": 0.9})
hl = hot("health_facilities"); hl = hl.assign(geometry=hl.geometry.apply(pt))
HM = {"hospital": "Hospital", "clinic": "Clinic", "doctors": "Medical post", "pharmacy": "Pharmacy", "dentist": "Dentist"}
write_layer("health", "Health facilities (OpenStreetMap)", [feat({**names(r), "Type": HM.get(s_(r.amenity), (s_(r.amenity) or s_(r.healthcare)).title()),
            "District": s_(r.adm2_name).replace(" District", "")}, r.geometry) for r in hl.itertuples()],
            "#c0392b", False, "HOT OSM Health Facilities of Tajikistan, Nov 2026 (ODbL), via HDX", {"radius": 4, "weight": 1, "fillOpacity": 0.9})
rd = gpd.read_file(glob.glob(f"{D}/roads/*.gpkg")[0]); rd = rd[rd.adm1_name.fillna("").str.contains("Badakhshan") & rd.highway.isin(["trunk", "primary", "secondary", "tertiary", "unclassified"])]
rd = rd[rd.geom_type == "LineString"]
rd = rd.assign(geometry=rd.geometry.simplify(0.0004))
RM = {"trunk": "Main road (M41 Pamir highway)", "primary": "Main road", "secondary": "Regional road", "tertiary": "Local road", "unclassified": "Minor road"}
write_layer("roads", "Main roads (OpenStreetMap)", [feat({"Name": r.name if isinstance(r.name, str) else "", "Type": RM[r.highway], "Surface": r.surface if isinstance(r.surface, str) else "",
            "Bridge": "yes" if r.bridge == "yes" else ""}, r.geometry) for r in rd.itertuples()],
            "#6b4f2a", False, "HOT OSM Roads of Tajikistan, Nov 2026 (ODbL), via HDX", {"weight": 1.8, "fillOpacity": 0})

# ---------- disaster record: GLIDE events for Tajikistan ----------
gl = json.load(open(D + "/glide.geojson", encoding="utf-8"))["features"]
TYPES = {"FL": "Flood", "FF": "Flash flood", "LS": "Landslide", "MS": "Mudflow", "EQ": "Earthquake", "AV": "Avalanche", "DR": "Drought", "CW": "Cold wave",
         "HT": "Heat wave", "ST": "Storm", "EP": "Epidemic", "SS": "Storm surge", "OT": "Other", "WF": "Wildfire", "FR": "Fire", "SL": "Slide", "EC": "Extratropical cyclone", "VW": "Violent wind", "TO": "Tornado", "CE": "Complex emergency", "AC": "Accident"}
rec = []
for f in gl:
    p = f["properties"]
    rec.append({"glide": p.get("glidenumber"), "date": f"{p['year']}-{int(p.get('month') or 1):02d}-{int(p.get('day') or 1):02d}", "type": TYPES.get(p.get("event"), p.get("event")),
                "place": html.unescape(p.get("location") or "").strip(), "killed": p.get("killed") or 0, "affected": p.get("affected") or 0, "homeless": p.get("homeless") or 0,
                "note": html.unescape(html.unescape(p.get("comments") or "")).strip().replace("\r", " ").replace("\n", " ")[:400], "source": p.get("source") or ""})
rec.sort(key=lambda r: r["date"], reverse=True)
with open(f"{OUT}/disasters_glide_tjk.js", "w", encoding="utf-8") as f:
    f.write("// Made by Claude: every Tajikistan event in the GLIDE disaster numbering system (1998 to now), from HDX (CC BY-IGO).\n")
    f.write("registerDisasterRecords(" + json.dumps({"source": "GLIDE disaster events for Tajikistan, via HDX (CC BY-IGO)", "events": rec}, ensure_ascii=False, separators=(",", ":")) + ");\n")
print("disasters_glide_tjk.js:", len(rec), "events, types:", pd.Series([r["type"] for r in rec]).value_counts().to_dict())
