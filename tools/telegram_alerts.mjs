#!/usr/bin/env node
// ============================================================
//  TELEGRAM ALERTS
//  Checks the weather forecast and the USGS earthquake catalogue with the SAME
//  rules as the website (js/rules.js, js/quake.js) and posts to a Telegram
//  channel or group when something changes. Runs every 30 minutes on GitHub
//  Actions (.github/workflows/telegram-alerts.yml), or on any computer:
//
//    node tools/telegram_alerts.mjs              check and send
//    node tools/telegram_alerts.mjs --dry-run    only print what would be sent
//    node tools/telegram_alerts.mjs --test       send a test message with the current status
//
//  Settings (environment variables):
//    TELEGRAM_BOT_TOKEN   from @BotFather (keep it secret)
//    TELEGRAM_CHAT_ID     channel (@pamir_alerts or -100…) or group id; several: comma-separated
//    ALERT_LANGS          languages, one message each, default "tg,ru"  (en, ru, tg)
//    SITE_URL             link to the published website, added under each message (optional)
//    ALERT_STATE          file that remembers what was sent, default .alert-state/state.json
//  Needs Node 18 or newer. No packages to install.
// ============================================================

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry-run") || !process.env.TELEGRAM_BOT_TOKEN;
const TEST = args.has("--test");
const LANGS_OUT = (process.env.ALERT_LANGS || "tg,ru").split(",").map(s => s.trim()).filter(Boolean);
const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");
const STATE_FILE = path.resolve(ROOT, process.env.ALERT_STATE || ".alert-state/state.json");
const REMIND_HOURS = 24;      // repeat an alert that is still in force once a day
const MAX_LEN = 3900;         // Telegram allows 4096 characters per message

// ---------- load the website's own code and data ----------
const ctx = vm.createContext({
  console, fetch, URLSearchParams, Intl, Date, Math, setTimeout,
  document: { querySelectorAll: () => [], getElementById: () => null },
  location: { pathname: "", search: "", href: "" },
});
const run = file => vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
for (const f of ["js/i18n.js", "js/registry.js", "js/data-files.js"]) run(f);
for (const f of vm.runInContext("DATA_FILES", ctx)) run(f);
for (const f of ["js/rules.js", "js/common.js", "js/quake.js"]) run(f);
vm.runInContext("initSites()", ctx);
const W = name => vm.runInContext(name, ctx);   // read a value from the website code

const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const tl = (lang, en, vars) => W("tl")(lang, en, vars);
const LOCALES = { en: "en-GB", ru: "ru-RU", tg: ["tg-TJ", "ru-RU"] };
const timeIn = (lang, ms) => new Date(ms).toLocaleString(LOCALES[lang] || "en-GB",
  { timeZone: "Asia/Dushanbe", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// ---------- weather (same as js/home.js loadForecast) ----------
async function loadWeather(sections) {
  const p = new URLSearchParams({
    latitude: sections.map(s => s.lat).join(","), longitude: sections.map(s => s.lon).join(","),
    elevation: sections.map(s => s.forecastAlt_m || "nan").join(","),
    daily: "snowfall_sum,rain_sum,temperature_2m_max", past_days: "2", forecast_days: "3", timezone: "Asia/Dushanbe",
  });
  const res = await fetch("https://api.open-meteo.com/v1/forecast?" + p);
  if (!res.ok) throw new Error("Open-Meteo answered " + res.status);
  let data = await res.json();
  if (!Array.isArray(data)) data = [data];
  // Missing values stay null; every day is evaluated on its own (assessForecast in js/rules.js), like the website.
  const num = v => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10) / 10 : null);
  return sections.map((sec, i) => {
    const d = data[i] && data[i].daily;
    if (!d) return null;
    const n = Math.max(d.snowfall_sum?.length || 0, d.rain_sum?.length || 0, d.temperature_2m_max?.length || 0);
    return Array.from({ length: n }, (_, j) => ({ date: d.time?.[j] || new Date(Date.now() + (j - 2) * 86400e3).toISOString().slice(0, 10),
      snow: num(d.snowfall_sum?.[j]), rain: num(d.rain_sum?.[j]), tmax: num(d.temperature_2m_max?.[j]) }));
  });
}

// ---------- Telegram ----------
async function send(text) {
  const chats = (process.env.TELEGRAM_CHAT_ID || "").split(",").map(s => s.trim()).filter(Boolean);
  if (DRY) { console.log("\n----- would send -----\n" + text.replace(/<[^>]+>/g, "")); return; }
  if (!chats.length) throw new Error("TELEGRAM_CHAT_ID is not set");
  for (const chat_id of chats) {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id, text, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    const j = await res.json().catch(() => ({}));
    if (!j.ok) throw new Error(`Telegram refused the message for ${chat_id}: ${j.description || res.status}`);
  }
}

/** One message per language; long ones are split between blocks */
async function sendBlocks(blocksFor) {
  for (const lang of LANGS_OUT) {
    const blocks = blocksFor(lang);
    if (!blocks.length) continue;
    const foot = "\n\n<i>" + esc(tl(lang, "Automatic alert from the weather forecast and the USGS earthquake catalogue. Thresholds are drafts: always follow instructions from local authorities and the Committee of Emergency Situations (KChS).")) + "</i>" +
      (SITE_URL ? "\n" + esc(tl(lang, "Map and details: {url}", { url: `${SITE_URL}/?lang=${lang}` })) : "");
    let msg = "";
    for (const b of blocks) {
      if (msg && (msg + "\n\n" + b + foot).length > MAX_LEN) { await send(msg + foot); msg = ""; }
      msg = msg ? msg + "\n\n" + b : b;
    }
    if (msg) await send(msg + foot);
  }
}

const ICON = ["🟢", "🟠", "🔴"];
function sectionBlock(lang, sec, result, reminder) {
  const counts = W("countsIn")(sec.id);
  const m = W("alertMessage")(sec, result, counts, lang);
  return `${ICON[result.level]} <b>${esc(m.title)}</b>${reminder ? ` <i>(${esc(tl(lang, "Still in force"))})</i>` : ""}\n` +
    `${esc(W("levelName")(result.level, lang))}: ${esc(m.reasons.join("; "))}.\n${esc(m.body)}`;
}
function clearBlock(lang, sec) {
  return `${ICON[0]} <b>${esc(tl(lang, "Thresholds no longer exceeded: {place}", { place: W("nameIn")(lang, sec) }))}</b>\n` +
    esc(tl(lang, "The experimental thresholds are no longer exceeded in the forecast. This does NOT mean it is safe: slopes can still fail, and damaged roads stay dangerous. Follow official instructions."));
}
function quakeBlock(lang, a) {
  const m = W("quakeAlertText")(a.q, a.affected, a.level, lang, timeIn(lang, a.q.time));
  return `${ICON[a.level]} <b>${esc(m.title)}</b>\n${esc(m.body)}`;
}

// ---------- main ----------
async function main() {
  let state = { sections: {}, quakes: {} };
  try { state = { ...state, ...JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) }; } catch (_) { /* first run */ }
  const now = Date.now(), month = new Date().getMonth() + 1;

  // Weather → level per section
  const sections = W("usedSections()");
  const results = new Map();
  let weatherOk = true;
  try {
    const days = await loadWeather(sections);
    sections.forEach((sec, i) => { if (days[i]) results.set(sec.id, W("assessForecast")(days[i], W("hazardsIn")(sec.id))); });
  } catch (err) { weatherOk = false; console.error("Weather forecast unavailable:", err.message); }
  // A valley without usable data is Unknown (-1): it never sends "thresholds no longer exceeded" and never raises an outlook.
  for (const sec of sections) if (!results.has(sec.id)) results.set(sec.id, W("assessWeather")({ newSnow: null, snow3d: null, rain: null, tmax: null, month }, W("hazardsIn")(sec.id)));

  // Earthquakes in the last QUAKE_ALERT.hours
  const QA = W("QUAKE_ALERT");
  let quakeAlerts = [];
  try {
    const quakes = await W("fetchQuakes")({ ...W("QUAKE_BOX"), minmagnitude: String(QA.minMag),
      starttime: new Date(now - QA.hours * 3600e3).toISOString().slice(0, 19) });
    const SITES = W("SITES");
    for (const q of quakes) {
      const affected = sections.filter(sec => SITES.some(s => s.section === sec.id && s.hasLocation && (s.hazard === "rockfall" || s.hazard === "avalanche")
        && W("distanceKm")(q.lat, q.lon, s.lat, s.lon) <= QA.maxKm));
      if (affected.length) quakeAlerts.push({ q, affected, level: q.mag >= QA.strongMag ? 2 : 1 });
    }
  } catch (err) { console.error("USGS:", err.message); }

  if (TEST) {
    await sendBlocks(lang => {
      const active = sections.filter(s => results.get(s.id).level > 0);
      return [`✅ <b>${esc(tl(lang, "Test message: Pamir Hazard Watch alerts are working."))}</b>\n${esc(tl(lang, "Now:"))} ` +
        (active.length ? active.map(s => `${ICON[results.get(s.id).level]} ${esc(W("nameIn")(lang, s))}`).join(", ") : esc(tl(lang, "all sections are normal")))];
    });
    console.log("Test message sent" + (DRY ? " (dry run)" : ""));
    return;
  }

  // What changed since the last run?
  const raised = [], cleared = [], reminders = [];
  for (const sec of sections) {
    const r = results.get(sec.id), old = state.sections[sec.id] || { level: 0, sent: 0 };
    if (r.level === -1) continue;                              // unknown: send nothing, keep the old state
    if (r.level > old.level) raised.push(sec);
    else if (r.level === 0 && old.level > 0) cleared.push(sec);
    else if (r.level > 0 && now - (old.sent || 0) > REMIND_HOURS * 3600e3) reminders.push(sec);
  }
  const newQuakes = quakeAlerts.filter(a => !state.quakes[a.q.id]);

  const total = raised.length + cleared.length + reminders.length + newQuakes.length;
  console.log(`Sections: ${sections.map(s => `${s.id}=${results.get(s.id).level}`).join(" ")}${weatherOk ? "" : "  (forecast unavailable: all unknown)"}`);
  console.log(`To send: ${raised.length} raised, ${cleared.length} all clear, ${reminders.length} reminders, ${newQuakes.length} earthquakes`);
  if (total) await sendBlocks(lang => [
    ...newQuakes.map(a => quakeBlock(lang, a)),
    ...raised.map(sec => sectionBlock(lang, sec, results.get(sec.id), false)),
    ...reminders.map(sec => sectionBlock(lang, sec, results.get(sec.id), true)),
    ...cleared.map(sec => clearBlock(lang, sec)),
  ]);

  // Remember what was sent (only after sending worked)
  for (const sec of sections) {
    const r = results.get(sec.id), old = state.sections[sec.id] || {};
    if (r.level === -1) continue;                              // unknown: remember the last known state
    const sentNow = raised.includes(sec) || reminders.includes(sec);
    state.sections[sec.id] = { level: r.level, sent: sentNow ? now : r.level > 0 ? (old.sent || now) : 0 };
  }
  for (const a of newQuakes) state.quakes[a.q.id] = a.q.time;
  for (const [id, time] of Object.entries(state.quakes)) if (now - time > 7 * 86400e3) delete state.quakes[id];
  if (!DRY) {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 1));
  }
  // Make the GitHub run fail (red, with an e-mail to the owner) when the forecast could not be checked.
  if (!weatherOk) throw new Error("Weather forecast unavailable: valley statuses are unknown and no outlooks were checked.");
}

main().catch(err => { console.error(err.message); process.exit(1); });
