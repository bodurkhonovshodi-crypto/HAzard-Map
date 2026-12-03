// ============================================================
//  THE LIST OF DATA FILES
//  Every page loads these files in this order.
//  When you make a new data file with one of the tools, add one line here.
// ============================================================
const DATA_FILES = [
  "data/sections.js",

  // Hazard sites
  "data/road_survey_rushan_shugnan.js",
  "data/village_database_2017.js",
  "data/avalanche_db_shugnan_2017.js",
  "data/avalanche_zones_shugnan_ishkashim.js",
  "data/rockfall_khorog_2020.js",
  "data/damaged_houses.js",
  "data/mudflows_atlas_155.js",

  // Map images
  "data/overlay_khorog_rockfall_map.js",
  "data/overlay_slope_dem_A.js",
  "data/overlay_slope_dem_B.js",
  "data/overlay_slope_dem_C.js",
  "data/overlay_slope_dem_D.js",

  // GeoJSON layers (boundaries, faults, rivers …). Switch them on in the Map page's Layers tab.
  "data/layer_gbao_districts.js",        // geoBoundaries (OpenStreetMap), shown by default
  "data/layer_tajikistan_regions.js",    // geoBoundaries (OpenStreetMap)
  "data/layer_active_faults.js",         // GEM Global Active Faults
  "data/layer_rivers.js",                // Natural Earth
  "data/layer_lakes.js",                 // Natural Earth
  "data/layer_glaciated_areas.js",       // Natural Earth
  "data/layer_villages.js",              // HOT OpenStreetMap (HDX)
  "data/layer_schools.js",               // HOT OpenStreetMap (HDX)
  "data/layer_health.js",                // HOT OpenStreetMap (HDX)
  "data/layer_roads.js",                 // HOT OpenStreetMap (HDX)

  // People per 400 m hexagon in GBAO (Kontur, HDX): population layer and "people within X km" in the place report
  "data/population_gbao.js",

  // Every recorded disaster in Tajikistan since 1998 (GLIDE, HDX), for the Past disasters page
  "data/disasters_glide_tjk.js",

  // Past disasters for the "Past disasters" page
  "data/events.js",
];
