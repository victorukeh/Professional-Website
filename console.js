/* =============================================================================
   The diagnostic bay — behaviour for the AI-codebase rescue pages.
   Loaded INSTEAD of script.js / i18n.js. No dependencies.
   ============================================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------------
     CONFIG — the two things you will want to change.

     BOOKING_URL: your PUBLIC Calendly link, e.g.
       "https://calendly.com/victorukeh/triage"
     Get it in Calendly by opening the event type and pressing "Copy link".
     Do NOT paste the calendly.com/app/scheduling/... URL from the address bar:
     that is the admin editor and visitors hit a login wall.
     Leave it as "" and every booking button falls back to email.
     --------------------------------------------------------------------------- */
  var BOOKING_URL = "https://calendly.com/victorukeh1/30min";
  var EMAIL = "victor@victorukeh.com";

  var THEME_KEY = "ukeh-portfolio-theme";
  var root = document.documentElement;
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  };

  /* ---- theme --------------------------------------------------------------- */

  $$(".theme-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  });

  /* ---- nav drawer ---------------------------------------------------------- */

  var navToggle = $(".nav-toggle");
  var nav = $("#primary-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", open ? "false" : "true");
      navToggle.setAttribute("aria-expanded", open ? "false" : "true");
      navToggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.setAttribute("data-open", "false");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- year ---------------------------------------------------------------- */

  $$("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---- reveals ------------------------------------------------------------- */

  var revealables = $$(".rv");
  if (!revealables.length) {
    /* nothing to do */
  } else if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---- booking CTAs -------------------------------------------------------- */

  function mailto(subject, body) {
    return (
      "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body)
    );
  }

  var DEFAULT_BRIEF = [
    "What I built it with (Lovable / Cursor / Replit / v0 / Bolt / other):",
    "",
    "What is broken or worrying me:",
    "",
    "Is it live, and are real people using it:",
    "",
    "Repo or deployed URL (if you can share it):",
    ""
  ].join("\n");

  $$("[data-booking]").forEach(function (el) {
    if (BOOKING_URL) {
      el.setAttribute("href", BOOKING_URL);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else {
      el.setAttribute("href", mailto("Triage call", DEFAULT_BRIEF));
    }
  });

  /* With no scheduling link set, the buttons open email instead of a calendar.
     Say so next to them rather than letting the label imply a booking page. */
  $$("[data-booking-fallback]").forEach(function (el) {
    el.hidden = Boolean(BOOKING_URL);
  });

  $$("[data-email-brief]").forEach(function (el) {
    var subject = el.getAttribute("data-email-brief") || "Code Health Check";
    el.setAttribute("href", mailto(subject, DEFAULT_BRIEF));
  });

  /* ---- 1. failure-mode tablist (panels are authored in the HTML) ----------- */

  var tablist = $('[role="tablist"]');
  if (tablist) {
    var tabs = $$('[role="tab"]', tablist);

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });

    select(tabs[0], false);
  }

  /* ---- 2. currency toggle -------------------------------------------------- */

  var ccy = $(".ccy");
  if (ccy) {
    var buttons = $$("button", ccy);

    function setCurrency(code) {
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-ccy") === code ? "true" : "false");
      });
      $$("[data-usd]").forEach(function (el) {
        el.textContent = el.getAttribute(code === "GBP" ? "data-gbp" : "data-usd");
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        setCurrency(b.getAttribute("data-ccy"));
      });
    });

    setCurrency("USD");
  }

  var form = $("#intake");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var body = $("#brief").value.trim();
      if (!body) {
        $("#brief").focus();
        return;
      }
      window.location.href = mailto("Project brief", body);
    });
  }

  /* ---- work list hover preview ---------------------------------------------- */

  var workWrap = $(".work-list-wrap");
  if (workWrap && window.matchMedia("(hover: hover)").matches) {
    var preview = document.createElement("div");
    preview.className = "work-preview";
    preview.setAttribute("aria-hidden", "true");
    var layerA = document.createElement("img");
    var layerB = document.createElement("img");
    layerA.className = "work-preview__img";
    layerB.className = "work-preview__img";
    layerA.alt = "";
    layerB.alt = "";
    preview.appendChild(layerA);
    preview.appendChild(layerB);
    workWrap.appendChild(preview);

    var activeRow = null;
    var cycleTimer = null;
    var layers = [layerA, layerB];
    var shown = 0; // index into layers of the currently visible one

    function showImage(src) {
      var next = layers[1 - shown];
      var current = layers[shown];
      next.src = src;
      next.classList.add("is-active");
      current.classList.remove("is-active");
      shown = 1 - shown;
    }

    function startCycle(row, images) {
      var i = 0;
      showImage(images[0]);
      if (images.length < 2) return;
      cycleTimer = window.setInterval(function () {
        i = (i + 1) % images.length;
        showImage(images[i]);
      }, 1800);
    }

    function stopCycle() {
      if (cycleTimer) {
        window.clearInterval(cycleTimer);
        cycleTimer = null;
      }
    }

    $$(".work-row", workWrap).forEach(function (row) {
      var raw = row.getAttribute("data-images");
      if (!raw) return;
      var images = raw.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      if (!images.length) return;
      var contain = row.getAttribute("data-fit") === "contain";

      row.addEventListener("mouseenter", function () {
        preview.classList.toggle("is-contain", contain);
        preview.classList.add("is-visible");
        activeRow = row;
        startCycle(row, images);
      });
      row.addEventListener("mouseleave", function () {
        preview.classList.remove("is-visible");
        activeRow = null;
        stopCycle();
      });
    });

    workWrap.addEventListener("mousemove", function (e) {
      if (!activeRow) return;
      var rect = workWrap.getBoundingClientRect();
      preview.style.left = (e.clientX - rect.left) + "px";
      preview.style.top = (e.clientY - rect.top) + "px";
    });
  }
})();
