// ============================================================
//  DATASET METADATA — who made each dataset, how, how precise, and under which licence.
//  Shown in map popups and on the Data page. Fill in the "not documented" fields when you
//  know them (ask the data owner); never guess.
//  uncertainty_m: [low, high] positional uncertainty in metres, or null if not documented.
// ============================================================
const ND = "not documented — ask the data owner";
const DATASET_META = {
  "road2022": {
    provider: "Road avalanche survey (NHD shapefile), Rushan–Shugnan road", year: ND,
    method: "Points from the survey shapefile (WGS 84)", geometry: "Point per avalanche path crossing the road",
    uncertainty_m: null, verified: "Not checked by this project", licence: ND,
    notes: "Some Russian notes were saved as ???? in the shapefile (encoding).",
  },
  "db2017": {
    provider: "Avalanche inventory 2017, GBAO (Rushan, Vanj, Darvoz)", year: "2017",
    method: "GPS coordinates typed into the Excel table", geometry: "Point per avalanche site",
    uncertainty_m: null, verified: "Not checked by this project", licence: ND,
    notes: "Rows 1–36 have a placeholder GPS point and are not mapped; rows 37 and 80 are flagged ‘check GPS’.",
  },
  "shug2017": {
    provider: "Avalanche inventory 2017, Shugnan", year: "2017",
    method: "Coordinates from the Excel table", geometry: "Point per avalanche site",
    uncertainty_m: null, verified: "Not checked by this project", licence: ND,
    notes: "97 rows have no coordinates and are not mapped.",
  },
  "avz07": {
    provider: "Avalanche zones 2017, Panj valley Khorog–Ishkashim (KML)", year: "2017",
    method: "Zone polygons drawn in GIS (KML export)", geometry: "Polygon (release-to-runout zone as drawn)",
    uncertainty_m: null, verified: "Not checked by this project", licence: ND,
    notes: "Only 25 of 145 polygons have attributes (return period, intensity).",
  },
  "rockfall-khorog-2020": {
    provider: "Aga Khan Agency for Habitat (AKAH), Khorog rockfall study, table 3.2", year: "2020",
    method: "Positions digitised from the numbered circles on the AKAH map", geometry: "Representative point; the real zone is the hatched area on the AKAH map layer",
    uncertainty_m: [100, 200], verified: "No (not field-verified)", licence: ND,
  },
  "damaged-houses": {
    provider: "Lists of damaged houses + HVRA reports after the 7 Dec 2015 earthquake", year: "2015–2016",
    method: "Village positions from HVRA reports (UTM coordinates, some with typos, corrected by hand)", geometry: "Point per village",
    uncertainty_m: [200, 1000], verified: "No", licence: ND,
    notes: "Only 11 of 30 villages have a position. Residents' names are never included.",
  },
  "atlas155": {
    provider: "Atlas of Tajikistan, map 155 «Селевые явления» (1:3 000 000)", year: "historical (various)",
    method: "Read from a photo of the printed map", geometry: "Approximate circle",
    uncertainty_m: [5000, 10000], verified: "No", licence: ND,
  },
};

/** Metadata for a dataset object (hazard dataset or GeoJSON layer). */
function metaFor(ds) {
  if (!ds) return null;
  const m = DATASET_META[ds.id];
  if (m) return m;
  if (ds.source) return { provider: ds.source, year: "see source", method: "Open data, clipped for this app", geometry: "as published", uncertainty_m: null, verified: "No", licence: "see source" };
  return null;
}
const uncertaintyText = m => (m && m.uncertainty_m ? `± ${m.uncertainty_m[0]}–${m.uncertainty_m[1]} m` : t("not documented"));
