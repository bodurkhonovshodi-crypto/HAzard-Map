// Runs tools/telegram_alerts.mjs with fake services: an outage must never produce "no longer exceeded" messages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT } from "./load.mjs";

const state = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "phw-")), "state.json");
const run = scen => spawnSync(process.execPath, ["--import", path.join(ROOT, "tests/mock-fetch.mjs"), path.join(ROOT, "tools/telegram_alerts.mjs")], {
  env: { ...process.env, MOCK_SCENARIO: scen, ALERT_STATE: state, TELEGRAM_BOT_TOKEN: "test", TELEGRAM_CHAT_ID: "@test", ALERT_LANGS: "en" }, encoding: "utf8" });

test("storm → experimental outlooks are sent", () => {
  const r = run("storm");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /SENT .*Experimental outlook/);
});
test("forecast outage → nothing sent, run fails, last state kept", () => {
  const r = run("down");
  assert.notEqual(r.status, 0, "the GitHub run must fail so the owner is told");
  assert.doesNotMatch(r.stdout, /SENT/);
  assert.equal(JSON.parse(fs.readFileSync(state, "utf8")).sections.khg.level, 2);
});
test("all values missing → unknown, no 'no longer exceeded' message", () => {
  const r = run("nulls");
  assert.doesNotMatch(r.stdout, /no longer exceeded/i);
  assert.match(r.stdout, /khg=-1/);
});
test("real calm weather after the storm → 'no longer exceeded', which says it does not mean safe", () => {
  const r = run("calm");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /SENT .*Thresholds no longer exceeded/);
});
