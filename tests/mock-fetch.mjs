// Fake Open-Meteo / USGS / Telegram for tests. MOCK_SCENARIO = storm | calm | down | nulls
const scen = process.env.MOCK_SCENARIO || "storm";
globalThis.__sent = [];
globalThis.fetch = async (url, opts) => {
  url = String(url);
  const json = o => ({ ok: true, status: 200, json: async () => o });
  if (url.includes("open-meteo")) {
    if (scen === "down") return { ok: false, status: 503, json: async () => ({}) };
    const n = new URL(url).searchParams.get("latitude").split(",").length;
    const day = scen === "storm" ? { snowfall_sum: [0, 2, 34, 12, 0], rain_sum: [0, 0, 0, 6, 0], temperature_2m_max: [-6, -5, -3, -2, 0] }
      : scen === "nulls" ? { snowfall_sum: [null, null, null, null, null], rain_sum: [null, null, null, null, null], temperature_2m_max: [null, null, null, null, null] }
      : { snowfall_sum: [0, 0, 0, 0, 0], rain_sum: [0, 0, 0, 0, 0], temperature_2m_max: [-6, -5, -3, -2, 0] };
    return json(Array.from({ length: n }, () => ({ daily: day })));
  }
  if (url.includes("usgs")) return json({ features: [] });
  if (url.includes("api.telegram.org")) { const b = JSON.parse(opts.body); console.log("SENT " + b.text.split("\n")[0]); return json({ ok: true }); }
  throw new Error("unexpected fetch " + url);
};
