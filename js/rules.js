// ============================================================
//  EXPERIMENTAL TRIGGER RULES (weather → hazard indicators)
//
//  What this is: simple weather thresholds that flag conditions which MAY favour
//  avalanches, rockfall or mudflows. They are DRAFTS taken from literature and
//  experience. They have NOT been calibrated or validated against local events.
//  Nothing here is an official warning. See methodology.html.
//
//  Levels:  -1 = Unknown (data missing)   0 = No threshold exceeded
//            1 = Elevated                 2 = High trigger conditions
//
//  How the forecast is evaluated (v7):
//  · every forecast day is evaluated on its own, with the snow of the two days
//    before it (antecedent snow) — never "max snow of one day + max rain of another day";
//  · every hazard gets its own level — rain that favours mudflows does not make an
//    avalanche site "high", and an avalanche site is coloured by the avalanche level only;
//  · missing values stay missing: if a hazard's inputs are missing and nothing was
//    triggered, its level is Unknown (grey), never "no threshold exceeded" (green).
// ============================================================

// Public Telegram channel that gets these outlooks (see tools/telegram_alerts.mjs). Leave "" to hide the link.
const TELEGRAM_CHANNEL = "https://t.me/pamir_hazard_watch";

// The values used for LIVE monitoring. The Rules tab (research lab) changes a copy that is used
// for simulations only, so experiments never change what the public sees.
const DEFAULT_THRESHOLDS = Object.freeze({
  newSnowWatch_cm: 15,     // new snow in one day
  newSnowWarning_cm: 30,
  snow3dWatch_cm: 25,      // snow over 3 days (this day and the 2 days before)
  snow3dWarning_cm: 50,
  warmAfterSnow_cm: 20,    // this much fresh snow ...
  warmDay_C: 5,            // ... then a day this warm = wet-snow avalanches
  rainOnSnow_mm: 5,        // rain on top of fresh snow (at least 10 cm in 3 days)
  rainWatch_mm: 15,        // rain in one day: mudflow and rockfall. Rain above 15–20 mm a day starts mudflows
                           // in dry mountains (Perov 2012, quoted in the OSCE report "Опасные природные явления в Таджикистане", 2018)
  rainWarning_mm: 30,
  meltSnow_cm: 10,         // snow on the slopes + warm day = meltwater loosens rock
  hotDay_C: 18,            // June–August: this warm at the forecast altitude = fast snow and glacier melt.
                           // Most big GBAO mudflows in the atlas (map 155) came from glacier melt in summer,
                           // and Barsem 2015 followed a very hot summer plus rain (OSCE 2018).
  hotRain_mm: 10,          // ... plus this much rain = high mudflow trigger conditions
});
const THRESHOLDS = { ...DEFAULT_THRESHOLDS };   // research-lab copy (simulations only)

const RULE_LABELS = {
  newSnowWatch_cm: "New snow in 1 day → Elevated (cm)",
  newSnowWarning_cm: "New snow in 1 day → High (cm)",
  snow3dWatch_cm: "Snow over 3 days → Elevated (cm)",
  snow3dWarning_cm: "Snow over 3 days → High (cm)",
  warmAfterSnow_cm: "Fresh snow before a warm day (cm)",
  warmDay_C: "Warm day temperature (°C)",
  rainOnSnow_mm: "Rain on fresh snow (mm)",
  rainWatch_mm: "Rain in 1 day → Elevated (mm)",
  rainWarning_mm: "Rain in 1 day → High (mm)",
  meltSnow_cm: "Snow that melts and loosens rock (cm)",
  hotDay_C: "Hot summer day at forecast altitude (°C)",
  hotRain_mm: "Rain on a hot summer day → High (mm)",
};

const ASSESSED_HAZARDS = ["avalanche", "rockfall", "mudflow"];
const LEVEL_KEYS = { "-1": "Unknown (no data)", 0: "No threshold exceeded", 1: "Elevated", 2: "High trigger conditions" };
const UNKNOWN_COLOR = "#8a8f8c";
const isNum = v => typeof v === "number" && Number.isFinite(v);

/**
 * One day (or one simulated scenario), every hazard on its own.
 * w = { newSnow, snow3d, rain, tmax, month }   cm, cm, mm, °C, 1–12 — any value may be null (missing)
 * hazards = Set of hazards mapped in the area. Mudflow is always assessed (it can happen in any side valley).
 * returns { avalanche: {level, reasons:[{l,key,vars}]}, rockfall: …, mudflow: … }  (only for the hazards assessed)
 */
function assessHazards(w, hazards, T = DEFAULT_THRESHOLDS) {
  const out = {};
  const use = new Set([...hazards].filter(h => ASSESSED_HAZARDS.includes(h)).concat("mudflow"));
  for (const h of use) out[h] = { level: 0, reasons: [], missing: false };
  const add = (h, l, key, vars) => { if (!out[h]) return; out[h].reasons.push({ l, key, vars }); out[h].level = Math.max(out[h].level, l); };
  const need = (h, ...vals) => { if (out[h] && vals.some(v => !isNum(v))) out[h].missing = true; return vals.every(isNum); };

  if (out.avalanche) {
    if (need("avalanche", w.newSnow)) {
      if (w.newSnow >= T.newSnowWarning_cm) add("avalanche", 2, "{n} cm new snow in one day", { n: w.newSnow });
      else if (w.newSnow >= T.newSnowWatch_cm) add("avalanche", 1, "{n} cm new snow in one day", { n: w.newSnow });
    }
    if (need("avalanche", w.snow3d)) {
      if (w.snow3d >= T.snow3dWarning_cm) add("avalanche", 2, "{n} cm snow over 3 days", { n: w.snow3d });
      else if (w.snow3d >= T.snow3dWatch_cm) add("avalanche", 1, "{n} cm snow over 3 days", { n: w.snow3d });
    }
    if (need("avalanche", w.snow3d, w.tmax) && w.snow3d >= T.warmAfterSnow_cm && w.tmax >= T.warmDay_C)
      add("avalanche", 2, "warm day ({t} °C) after {n} cm fresh snow: wet-snow avalanches", { t: w.tmax, n: w.snow3d });
    if (need("avalanche", w.rain, w.snow3d) && w.rain >= T.rainOnSnow_mm && w.snow3d >= 10)
      add("avalanche", 2, "rain ({r} mm) on fresh snow", { r: w.rain });
  }
  // Rockfall: heavy rain and snowmelt water get into cracks and loosen blocks.
  // (Earthquakes also trigger rockfall; they are handled by the earthquake alerts.)
  if (out.rockfall) {
    if (need("rockfall", w.rain)) {
      if (w.rain >= T.rainWarning_mm) add("rockfall", 2, "{r} mm rain in one day: high rockfall risk", { r: w.rain });
      else if (w.rain >= T.rainWatch_mm) add("rockfall", 1, "{r} mm rain in one day: rockfall risk", { r: w.rain });
    }
    if (need("rockfall", w.snow3d, w.tmax) && w.snow3d >= T.meltSnow_cm && w.tmax >= T.warmDay_C)
      add("rockfall", 1, "snow melting on the slopes ({t} °C): rockfall risk", { t: w.tmax });
  }
  if (need("mudflow", w.rain)) {
    if (w.rain >= T.rainWarning_mm) add("mudflow", 2, "{r} mm rain in one day: mudflow and flood risk", { r: w.rain });
    else if (w.rain >= T.rainWatch_mm) add("mudflow", 1, "{r} mm rain in one day: mudflow risk", { r: w.rain });
  }
  // Summer heat: fast glacier and snow melt fills streams and glacier lakes
  if (w.month >= 6 && w.month <= 8 && need("mudflow", w.tmax) && w.tmax >= T.hotDay_C) {
    if (isNum(w.rain) && w.rain >= T.hotRain_mm) add("mudflow", 2, "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk", { t: w.tmax, r: w.rain });
    else add("mudflow", 1, "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys", { t: w.tmax });
  }
  for (const h of Object.keys(out)) {
    out[h].reasons.sort((a, b) => b.l - a.l);
    if (out[h].level === 0 && out[h].missing) out[h].level = -1;   // nothing triggered, but inputs missing → unknown
  }
  return out;
}

/** Turns per-hazard results into the summary used by the pages, alerts and Telegram. */
function summarise(byHazard, lang = LANG) {
  const hs = Object.keys(byHazard);
  const levels = hs.map(h => byHazard[h].level);
  let level = levels.length ? Math.max(...levels) : -1;
  if (level === 0 && levels.includes(-1)) level = -1;    // cannot say "nothing exceeded" when part is unknown
  const reasonKeys = [];
  for (const h of hs) for (const r of byHazard[h].reasons) reasonKeys.push({ ...r, hazard: h, day: r.day || byHazard[h].day });
  reasonKeys.sort((a, b) => b.l - a.l);
  // The same reason on several days is written once with its dates: "34 cm snow over 3 days (Thu 3 Dec – Sat 5 Dec)"
  const groups = new Map();
  for (const r of reasonKeys) {
    const id = r.key + "|" + JSON.stringify(r.vars);
    const g = groups.get(id) || groups.set(id, { ...r, days: [] }).get(id);
    if (r.day && !g.days.includes(r.day)) g.days.push(r.day);
  }
  const when = days => (!days.length ? "" : days.length === 1 ? " (" + dayLabel(days[0], lang) + ")" : " (" + dayLabel(days[0], lang) + " – " + dayLabel(days[days.length - 1], lang) + ")");
  return {
    level, byHazard,
    reasons: [...groups.values()].map(g => tl(lang, g.key, g.vars) + when(g.days.sort())), reasonKeys,
    kinds: new Set(hs.filter(h => byHazard[h].level > 0)),
    unknown: hs.filter(h => byHazard[h].level === -1),
  };
}

/** A single scenario (simulation, test presets, research lab). */
function assessWeather(w, hazards = new Set(["avalanche"]), T = DEFAULT_THRESHOLDS) {
  return summarise(assessHazards(w, hazards, T));
}

/**
 * Live forecast, day by day.
 * days = [{ date: "2026-12-03", snow, rain, tmax }, …] in order: 2 past days, today, then forecast days.
 * Each day from index `first` is evaluated with its own snow, rain and temperature, and the snow of the
 * two days before it. For each hazard the day with the highest level is kept (its "peak day").
 */
function assessForecast(days, hazards, T = DEFAULT_THRESHOLDS, first = 2) {
  const best = {}, active = {};   // active[h] = the days on which hazard h is elevated or high, with their reasons
  for (let j = first; j < days.length; j++) {
    const d = days[j], s3 = [days[j], days[j - 1], days[j - 2]].map(x => x && x.snow);
    const w = { newSnow: d.snow, rain: d.rain, tmax: d.tmax, month: Number(String(d.date).slice(5, 7)) || new Date().getMonth() + 1,
      snow3d: s3.every(isNum) ? Math.round((s3[0] + s3[1] + s3[2]) * 10) / 10 : null };
    const r = assessHazards(w, hazards, T);
    for (const [h, v] of Object.entries(r)) {
      const prev = best[h];
      // keep the highest level; an unknown day only "wins" if every day so far was unknown or clear-but-uncertain
      if (!prev || v.level > prev.level || (prev.level === 0 && v.level === -1)) best[h] = { ...v, day: d.date };
      if (v.level > 0) (active[h] ||= []).push({ date: d.date, level: v.level, reasons: v.reasons });
    }
  }
  // Every triggering day is kept (not only the peak), so the outlook can show the whole period.
  for (const [h, list] of Object.entries(active)) {
    best[h].reasons = list.flatMap(x => x.reasons.map(r => ({ ...r, day: x.date })));
    best[h].period = [list[0].date, list[list.length - 1].date];
  }
  return summarise(best);
}

function levelName(l, lang = LANG) { return tl(lang, LEVEL_KEYS[l] ?? LEVEL_KEYS[-1]); }
function dayLabel(date, lang = LANG) {
  if (!date) return "";
  const loc = { en: "en-GB", ru: "ru-RU", tg: ["tg-TJ", "ru-RU"] }[lang] || "en-GB";
  try { return new Date(date + "T12:00:00").toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" }); } catch (_) { return date; }
}

const ACTIONS = {
  avalanche: ["Avoid travel on this road. If you must go, do not stop under slopes and follow road service instructions.",
              "Travel with care and check for updates before leaving."],
  rockfall:  ["Stay away from the foot of steep rocky slopes in the marked zones. Do not stand, park or play below cliffs. Be ready to leave if local authorities say so.",
              "Watch for falling stones below rocky slopes and keep children away from the zones on the map."],
  mudflow:   ["Stay away from riverbeds and side gullies. Do not cross fast, muddy streams.",
              "Watch side gullies and rivers. Be ready to move to higher ground."],
};

/** The outlook text people would receive. counts = { avalanche: n, rockfall: n }. lang = "en", "ru" or "tg" */
function alertMessage(section, result, counts, lang = LANG) {
  const kinds = ASSESSED_HAZARDS.filter(k => result.kinds.has(k));
  const names = kinds.map(k => tl(lang, k));
  if (lang === "en" && names.length) names[0] = names[0][0].toUpperCase() + names[0].slice(1);
  const what = names.length > 1 ? names.slice(0, -1).join(", ") + tl(lang, " and ") + names[names.length - 1] : names[0];
  const known = [];
  if (counts.avalanche) known.push(tl(lang, "{n} known avalanche sites", { n: counts.avalanche }));
  if (counts.rockfall) known.push(tl(lang, "{n} rockfall zones", { n: counts.rockfall }));
  const actions = kinds.slice(0, 2).map(k => tl(lang, ACTIONS[k][result.byHazard?.[k]?.level === 2 ? 0 : 1]));
  const from = kinds.map(k => result.byHazard?.[k]?.period?.[0]).filter(Boolean).sort()[0];
  const to = kinds.map(k => result.byHazard?.[k]?.period?.[1]).filter(Boolean).sort().pop();
  return {
    title: tl(lang, result.level === 2 ? "Experimental outlook: high trigger conditions for {what} — {place}" : "Experimental outlook: elevated conditions for {what} — {place}",
      { what, place: nameIn(lang, section) }),
    body: (from ? (from === to ? tl(lang, "Expected on {day}.", { day: dayLabel(from, lang) }) : tl(lang, "Expected from {from} to {to}.", { from: dayLabel(from, lang), to: dayLabel(to, lang) })) + " " : "") +
      (known.length ? tl(lang, "In this area: {known}.", { known: known.join(tl(lang, " and ")) }) + " " : "") + actions.join(" ") + " " +
      tl(lang, "Experimental thresholds, not yet validated against local events. Not an official warning: follow official road and emergency instructions."),
    reasons: lang === LANG ? result.reasons : summarise(result.byHazard, lang).reasons,
  };
}

if (typeof module !== "undefined") module.exports = { assessHazards, assessForecast, assessWeather, summarise, DEFAULT_THRESHOLDS };
