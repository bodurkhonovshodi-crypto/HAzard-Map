// ============================================================
//  WARNING RULES
//  Change the numbers here to tune when the app says Watch or Warning.
//  Levels: 0 = Normal, 1 = Watch, 2 = Warning
// ============================================================

// Public Telegram channel that gets these alerts (see tools/telegram_alerts.mjs). Leave "" to hide the link.
const TELEGRAM_CHANNEL = "";   // e.g. "https://t.me/pamir_hazard_watch"

const THRESHOLDS = {
  newSnowWatch_cm: 15,     // new snow in one day
  newSnowWarning_cm: 30,
  snow3dWatch_cm: 25,      // snow over the last 3 days
  snow3dWarning_cm: 50,
  warmAfterSnow_cm: 20,    // this much fresh snow ...
  warmDay_C: 5,            // ... then a day this warm = wet-snow avalanches
  rainOnSnow_mm: 5,        // rain on top of fresh snow (at least 10 cm in 3 days)
  rainWatch_mm: 15,        // rain in one day: mudflow and rockfall risk. Rain above 15–20 mm a day starts mudflows
                           // in dry mountains (Perov 2012, quoted in the OSCE report "Опасные природные явления в Таджикистане", 2018)
  rainWarning_mm: 30,
  meltSnow_cm: 10,         // snow on the slopes + warm day = meltwater loosens rock
  hotDay_C: 18,            // June–August: this warm at the forecast altitude = fast snow and glacier melt.
                           // Most big GBAO mudflows in the atlas (map 155) came from glacier melt in summer,
                           // and Barsem 2015 followed a very hot summer plus rain (OSCE 2018).
  hotRain_mm: 10,          // ... plus this much rain = mudflow warning
};

const RULE_LABELS = {
  newSnowWatch_cm: "New snow in 1 day for Watch (cm)",
  newSnowWarning_cm: "New snow in 1 day for Warning (cm)",
  snow3dWatch_cm: "Snow over 3 days for Watch (cm)",
  snow3dWarning_cm: "Snow over 3 days for Warning (cm)",
  warmAfterSnow_cm: "Fresh snow before a warm day (cm)",
  warmDay_C: "Warm day temperature (°C)",
  rainOnSnow_mm: "Rain on fresh snow (mm)",
  rainWatch_mm: "Rain in 1 day for Watch (mm)",
  rainWarning_mm: "Rain in 1 day for Warning (mm)",
  meltSnow_cm: "Snow that melts and loosens rock (cm)",
  hotDay_C: "Hot summer day at forecast altitude (°C)",
  hotRain_mm: "Rain on a hot summer day for Warning (mm)",
};

/**
 * w       = { newSnow, snow3d, rain, tmax, month }  (cm, cm, mm, °C, 1–12)
 * hazards = Set of hazard types that exist in this area, e.g. {"avalanche", "rockfall"}
 * returns { level, reasons: [text], kinds: Set("avalanche" | "rockfall" | "mudflow") }
 */
function assessWeather(w, hazards = new Set(["avalanche"])) {
  const T = THRESHOLDS;
  let level = 0;
  const reasons = [];
  const kinds = new Set();
  function add(l, key, vars, kind) {
    reasons.push({ l, key, vars });
    kinds.add(kind);
    level = Math.max(level, l);
  }

  if (hazards.has("avalanche")) {
    if (w.newSnow >= T.newSnowWarning_cm) add(2, "{n} cm new snow in one day", { n: w.newSnow }, "avalanche");
    else if (w.newSnow >= T.newSnowWatch_cm) add(1, "{n} cm new snow in one day", { n: w.newSnow }, "avalanche");

    if (w.snow3d >= T.snow3dWarning_cm) add(2, "{n} cm snow over 3 days", { n: w.snow3d }, "avalanche");
    else if (w.snow3d >= T.snow3dWatch_cm) add(1, "{n} cm snow over 3 days", { n: w.snow3d }, "avalanche");

    if (w.snow3d >= T.warmAfterSnow_cm && w.tmax >= T.warmDay_C)
      add(2, "warm day ({t} °C) after {n} cm fresh snow: wet-snow avalanches", { t: w.tmax, n: w.snow3d }, "avalanche");

    if (w.rain >= T.rainOnSnow_mm && w.snow3d >= 10)
      add(2, "rain ({r} mm) on fresh snow", { r: w.rain }, "avalanche");
  }

  // Rockfall: heavy rain and snowmelt water get into cracks and loosen blocks.
  // (Earthquakes also trigger rockfall, but they cannot be forecast.)
  if (hazards.has("rockfall")) {
    if (w.rain >= T.rainWarning_mm) add(2, "{r} mm rain in one day: high rockfall risk", { r: w.rain }, "rockfall");
    else if (w.rain >= T.rainWatch_mm) add(1, "{r} mm rain in one day: rockfall risk", { r: w.rain }, "rockfall");
    if (w.snow3d >= T.meltSnow_cm && w.tmax >= T.warmDay_C)
      add(1, "snow melting on the slopes ({t} °C): rockfall risk", { t: w.tmax }, "rockfall");
  }

  if (w.rain >= T.rainWarning_mm) add(2, "{r} mm rain in one day: mudflow and flood risk", { r: w.rain }, "mudflow");
  else if (w.rain >= T.rainWatch_mm) add(1, "{r} mm rain in one day: mudflow risk", { r: w.rain }, "mudflow");

  // Summer heat: fast glacier and snow melt fills streams and glacier lakes
  if (w.month >= 6 && w.month <= 8 && w.tmax >= T.hotDay_C) {
    if (w.rain >= T.hotRain_mm) add(2, "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk", { t: w.tmax, r: w.rain }, "mudflow");
    else add(1, "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys", { t: w.tmax }, "mudflow");
  }

  reasons.sort((a, b) => b.l - a.l);
  // reasons = texts in the page language; reasonKeys = the same, to show in any language (Telegram)
  return { level, reasons: reasons.map(r => t(r.key, r.vars)), reasonKeys: reasons.map(r => ({ key: r.key, vars: r.vars })), kinds };
}

const ACTIONS = {
  avalanche: ["Avoid travel on this road. If you must go, do not stop under slopes and follow road service instructions.",
              "Travel with care and check for updates before leaving."],
  rockfall:  ["Stay away from the foot of steep rocky slopes in the marked zones. Do not stand, park or play below cliffs. Be ready to leave if local authorities say so.",
              "Watch for falling stones below rocky slopes and keep children away from the zones on the map."],
  mudflow:   ["Stay away from riverbeds and side gullies. Do not cross fast, muddy streams.",
              "Watch side gullies and rivers. Be ready to move to higher ground."],
};
/** The text people would receive on their phone. counts = { avalanche: n, rockfall: n }. lang = "en", "ru" or "tg" */
function alertMessage(section, result, counts, lang = LANG) {
  const kinds = ["avalanche", "rockfall", "mudflow"].filter(k => result.kinds.has(k));
  const names = kinds.map(k => tl(lang, k));
  if (lang === "en" && names.length) names[0] = names[0][0].toUpperCase() + names[0].slice(1);
  const what = names.length > 1 ? names.slice(0, -1).join(", ") + tl(lang, " and ") + names[names.length - 1] : names[0];
  const known = [];
  if (counts.avalanche) known.push(tl(lang, "{n} known avalanche sites", { n: counts.avalanche }));
  if (counts.rockfall) known.push(tl(lang, "{n} rockfall zones", { n: counts.rockfall }));
  const actions = kinds.slice(0, 2).map(k => tl(lang, ACTIONS[k][result.level === 2 ? 0 : 1]));
  return {
    title: tl(lang, result.level === 2 ? "{what} warning: {place}" : "{what} watch: {place}", { what, place: nameIn(lang, section) }),
    body: (known.length ? tl(lang, "In this area: {known}.", { known: known.join(tl(lang, " and ")) }) + " " : "") + actions.join(" "),
    reasons: (result.reasonKeys || []).map(r => tl(lang, r.key, r.vars)),
  };
}
