// Tests for js/rules.js — the problems named in the V6 critical review, section 2 and 7.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadRules } from "./load.mjs";

const W = loadRules();
const assessForecast = W("assessForecast"), assessWeather = W("assessWeather"), alertMessage = W("alertMessage");
const AV = new Set(["avalanche"]), AVRF = new Set(["avalanche", "rockfall"]);
const day = (date, snow, rain, tmax) => ({ date, snow, rain, tmax });
const dates = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"];

test("missing data is Unknown (-1), never 'no threshold exceeded' (0)", () => {
  const r = assessForecast(dates.map(d => day(d, null, null, null)), AV);
  assert.equal(r.level, -1);
  assert.equal(r.byHazard.avalanche.level, -1);
  assert.equal(r.byHazard.mudflow.level, -1);
});

test("a gap in one input still lets other rules trigger, but nothing reads as safe", () => {
  const r = assessForecast([day(dates[0], 0, 0, -5), day(dates[1], 0, 0, -5), day(dates[2], 40, null, -5), day(dates[3], 0, null, -5), day(dates[4], 0, null, -5)], AV);
  assert.equal(r.byHazard.avalanche.level, 2, "40 cm new snow still triggers");
  assert.equal(r.byHazard.mudflow.level, -1, "rain unknown → mudflow unknown, not 0");
});

test("days are evaluated separately: a warm day 3+ days after the snow does not create a wet-snow trigger", () => {
  // 50 cm two days ago, then dry; the warm day (8 °C) is the day after tomorrow, when the 3-day snow is 0.
  const r = assessForecast([day(dates[0], 50, 0, -8), day(dates[1], 0, 0, -6), day(dates[2], 0, 0, -4), day(dates[3], 0, 0, 2), day(dates[4], 0, 0, 8)], AV);
  const keys = r.reasonKeys.map(x => x.key);
  assert.ok(!keys.some(k => k.startsWith("warm day")), "old code combined max snow and max temperature from different days");
  assert.equal(r.byHazard.avalanche.level, 2, "50 cm over the 3 days ending today is still high");
  assert.equal(r.byHazard.avalanche.day, "2026-12-03");
});

test("antecedent snow is kept: rain on snow that fell 2 days earlier still triggers", () => {
  const r = assessForecast([day(dates[0], 0, 0, -8), day(dates[1], 0, 0, -8), day(dates[2], 35, 0, -8), day(dates[3], 0, 0, -4), day(dates[4], 0, 10, 6)], AV);
  assert.ok(r.reasonKeys.some(x => x.key === "rain ({r} mm) on fresh snow" && x.day === "2026-12-05"));
});

test("each hazard has its own level: heavy rain without snow does not raise avalanche", () => {
  const r = assessWeather({ newSnow: 0, snow3d: 0, rain: 35, tmax: 10, month: 4 }, AVRF);
  assert.equal(r.byHazard.avalanche.level, 0);
  assert.equal(r.byHazard.rockfall.level, 2);
  assert.equal(r.byHazard.mudflow.level, 2);
  assert.ok(!r.kinds.has("avalanche"));
});

test("outlook text is marked experimental and not official", () => {
  const r = assessWeather({ newSnow: 40, snow3d: 60, rain: 0, tmax: -5, month: 1 }, AV);
  const m = alertMessage({ name: "Test valley" }, r, { avalanche: 3 }, "en");
  assert.match(m.title, /Experimental outlook/);
  assert.match(m.body, /not an official warning/i);
});

test("live thresholds cannot be changed by the research lab copy", () => {
  const T = W("THRESHOLDS"), D = W("DEFAULT_THRESHOLDS");
  T.newSnowWarning_cm = 1;
  assert.equal(D.newSnowWarning_cm, 30);
  assert.equal(assessWeather({ newSnow: 5, snow3d: 5, rain: 0, tmax: -5, month: 1 }, AV).byHazard.avalanche.level, 0, "default thresholds are used unless T is passed");
  assert.ok(Object.isFrozen(D));
});

test("translations exist for the new status names", () => {
  const tl = W("tl");
  for (const k of ["No threshold exceeded", "Elevated", "High trigger conditions", "Unknown (no data)"]) {
    assert.notEqual(tl("ru", k), k, "ru: " + k);
    assert.notEqual(tl("tg", k), k, "tg: " + k);
  }
});
