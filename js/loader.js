// Loads every file in DATA_FILES, one after another.
// Pages wait for DATA_READY before they start: DATA_READY.then(start)
// A file that fails to load is listed in DATA_ERRORS and shown in a red bar at the top of the page,
// so a missing dataset is never silently treated as "no hazards here".
const DATA_ERRORS = [];
const DATA_READY = DATA_FILES.reduce((chain, src) => chain.then(() => new Promise(resolve => {
  const s = document.createElement("script");
  s.src = src;
  s.onload = resolve;
  s.onerror = () => { console.error("Could not load " + src + " — check the name in js/data-files.js"); DATA_ERRORS.push(src); resolve(); };
  document.head.appendChild(s);
})), Promise.resolve()).then(() => {
  if (!DATA_ERRORS.length) return;
  const bar = document.createElement("div");
  bar.className = "load-error"; bar.setAttribute("role", "alert");
  bar.textContent = (typeof t === "function" ? t("Some data could not be loaded, so the map is incomplete:") : "Some data could not be loaded, so the map is incomplete:") + " " + DATA_ERRORS.join(", ");
  document.body.prepend(bar);
});
