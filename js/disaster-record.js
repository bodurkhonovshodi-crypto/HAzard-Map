// ============================================================
//  PAST DISASTERS PAGE: table of every recorded disaster in Tajikistan (GLIDE, from HDX)
//  Data: data/disasters_glide_tjk.js (registerDisasterRecords)
// ============================================================
DATA_READY.then(() => {
  const R = DISASTER_RECORDS[0];
  if (!R) { $("record").hidden = true; return; }
  const all = R.events;
  const types = [...new Set(all.map(e => e.type))].sort();
  $("gType").innerHTML = `<option value="">${t("All types")}</option>` + types.map(x => `<option value="${esc(x)}">${esc(t(x))} (${all.filter(e => e.type === x).length})</option>`).join("");
  $("gSource").textContent = t("Source") + ": " + R.source;
  const num = n => (n ? fmtNum(n) : "–");
  function render() {
    const q = $("gSearch").value.trim().toLowerCase(), ty = $("gType").value;
    const rows = all.filter(e => (!ty || e.type === ty) && (!q || (e.place + " " + e.note + " " + e.glide).toLowerCase().includes(q)));
    $("gCount").textContent = t("{n} of {m} events", { n: rows.length, m: all.length });
    $("gRows").innerHTML = rows.map(e => `<tr>
      <td class="mono">${esc(e.date)}</td><td><span class="tag">${esc(t(e.type))}</span></td><td>${esc(e.place)}</td>
      <td class="num">${num(e.killed)}</td><td class="num">${num(e.affected)}</td>
      <td class="details">${esc(e.note)}${e.glide ? `<br><small class="mono">${esc(e.glide)}</small>` : ""}</td></tr>`).join("")
      || `<tr><td colspan="6" class="muted">${t("Nothing found. Try another word.")}</td></tr>`;
  }
  $("gSearch").addEventListener("input", render);
  $("gType").addEventListener("change", render);
  render();
});
