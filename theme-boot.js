(function () {
  /* Marks that JS is running, before first paint. console.css only hides
     reveal elements under :root.js, so a no-JS visitor (or a crawler, or a
     failed script) sees the full page instead of a blank one. */
  try { document.documentElement.classList.add("js"); } catch (e) {}

  var k = "ukeh-portfolio-theme";
  try {
    var t = localStorage.getItem(k);
    if (t === "light" || t === "dark") {
      document.documentElement.setAttribute("data-theme", t);
      return;
    }
  } catch (e) {}
  try {
    document.documentElement.setAttribute("data-theme", "dark");
  } catch (e2) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
