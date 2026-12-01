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
  var EMAIL = "victorukeh1@gmail.com";

  var THEME_KEY = "ukeh-portfolio-theme";
  var DIAGNOSIS_KEY = "ukeh-triage-diagnosis";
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

  /* ---- 1. triage console --------------------------------------------------- */

  var SYMPTOMS = [
    {
      id: "slow",
      label: "pages take 5s+ to load",
      sev: "warn",
      cause: "Unindexed queries and one database round-trip per row. Generated list views fetch in a loop by default."
    },
    {
      id: "auth",
      label: "login broke after a prompt",
      sev: "crit",
      cause: "Auth or middleware was rewritten. Session handling and route protection usually break together, so unprotected routes are likely too."
    },
    {
      id: "webhook",
      label: "payment webhook fires twice",
      sev: "crit",
      cause: "No idempotency key on the handler, so provider retries double-charge or double-grant. This one costs real money per occurrence."
    },
    {
      id: "rewrite",
      label: "AI rewrote code that worked",
      sev: "warn",
      cause: "No tests and no review gate, so regressions ship silently. The fix is a safety net, not more prompting."
    },
    {
      id: "opaque",
      label: "nobody knows what the code does",
      sev: "warn",
      cause: "Generated code with no structure and no docs. You need a map of the system before you need more features."
    },
    {
      id: "keys",
      label: "API keys in the frontend",
      sev: "crit",
      cause: "Secrets shipped to the browser and readable in devtools. Rotate the keys first, then move those calls server-side."
    },
    {
      id: "data",
      label: "data vanished after a deploy",
      sev: "crit",
      cause: "No migrations, so the schema is recreated rather than altered. Backups and a real migration history come before anything else."
    },
    {
      id: "down",
      label: "it goes down and I find out from users",
      sev: "crit",
      cause: "No error tracking and no uptime monitoring. Visibility is the cheapest item on this entire list."
    }
  ];

  var RUNGS = {
    check: {
      name: "Code Health Check",
      price: "$249",
      note: "48 hours. Written, prioritised, credited against whatever you do next."
    },
    sprint: {
      name: "Rescue Sprint",
      price: "from $2,500",
      note: "1 to 2 weeks, fixed scope. Something here is losing you money or data right now."
    },
    care: {
      name: "On-call plan",
      price: "from $499/mo",
      note: "Ongoing. These are upkeep problems, not a one-off fix."
    }
  };

  var SEV_LABEL = { ok: "stable", warn: "degraded", crit: "urgent" };

  var consoleEl = $("#triage");
  if (consoleEl) {
    var chipWrap = $(".chips", consoleEl);
    var readout = $(".readout", consoleEl);
    var selected = [];

    SYMPTOMS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("data-id", s.id);
      b.textContent = s.label;
      b.addEventListener("click", function () {
        var i = selected.indexOf(s.id);
        if (i === -1) { selected.push(s.id); } else { selected.splice(i, 1); }
        b.setAttribute("aria-pressed", i === -1 ? "true" : "false");
        render();
      });
      chipWrap.appendChild(b);
    });

    function pickRung(chosen) {
      if (chosen.some(function (s) { return s.sev === "crit"; })) return RUNGS.sprint;
      if (chosen.length >= 3) return RUNGS.care;
      return RUNGS.check;
    }

    function render() {
      if (!selected.length) {
        readout.innerHTML =
          '<p class="readout__empty">Nothing selected. Pick what is actually happening and this reads back what it usually means.</p>';
        try { sessionStorage.removeItem(DIAGNOSIS_KEY); } catch (e) {}
        return;
      }

      var chosen = SYMPTOMS.filter(function (s) {
        return selected.indexOf(s.id) !== -1;
      });
      var worst = chosen.some(function (s) { return s.sev === "crit"; })
        ? "crit"
        : "warn";
      var rung = pickRung(chosen);

      var causes = chosen
        .map(function (s) { return "<li>" + s.cause + "</li>"; })
        .join("");

      var brief =
        "Symptoms I picked on your site:\n" +
        chosen.map(function (s) { return "- " + s.label; }).join("\n") +
        "\n\nYour console suggested: " + rung.name + " (" + rung.price + ")" +
        "\n\n" + DEFAULT_BRIEF;

      try { sessionStorage.setItem(DIAGNOSIS_KEY, brief); } catch (e) {}

      readout.innerHTML =
        '<div class="readout__line">' +
          '<span class="readout__k">Severity</span>' +
          '<p class="readout__v"><span class="sev sev--' + worst + '">' +
            SEV_LABEL[worst] +
          "</span></p>" +
        "</div>" +
        '<div class="readout__line">' +
          '<span class="readout__k">Usually</span>' +
          '<div class="readout__v"><ul>' + causes + "</ul></div>" +
        "</div>" +
        '<div class="readout__line">' +
          '<span class="readout__k">Start with</span>' +
          '<p class="readout__v"><strong>' + rung.name + "</strong> &middot; " +
            rung.price + "<br />" + rung.note +
          "</p>" +
        "</div>" +
        '<p class="readout__cta">' +
          '<a class="btn btn--signal" href="' + mailto("Triage: " + rung.name, brief) + '">' +
            "Send this diagnosis" +
          "</a>" +
        "</p>";
    }

    render();
  }

  /* ---- 2. AI spend meter --------------------------------------------------- */

  /* Published list prices at time of writing. The page says so, and says to
     check your own invoices: these move constantly. */
  var TOOLS = [
    ["Cursor Pro", 20],
    ["Cursor Ultra", 200],
    ["Claude Max", 100],
    ["ChatGPT Plus", 20],
    ["ChatGPT Pro", 200],
    ["Google AI Ultra", 250],
    ["GitHub Copilot", 10],
    ["Windsurf Pro", 15],
    ["Perplexity Pro", 20],
    ["Lovable", 25],
    ["v0", 20],
    ["Replit Core", 25],
    ["Bolt", 20],
    ["Vercel Pro", 20],
    ["Supabase Pro", 25]
  ];
  var PLAN_PRICE = 499;

  var meter = $("#meter");
  if (meter) {
    var list = $(".meter__tools", meter);
    var numEl = $(".meter__num", meter);
    var toolsFill = $(".bar__fill--tools", meter);
    var toolsVal = $("[data-bar-tools]", meter);
    var planFill = $(".bar__fill--plan", meter);
    var verdict = $(".meter__verdict", meter);

    TOOLS.forEach(function (t, i) {
      var li = document.createElement("li");
      var id = "tool-" + i;
      li.innerHTML =
        '<label class="tool" for="' + id + '">' +
          '<input type="checkbox" id="' + id + '" data-price="' + t[1] + '" />' +
          '<span class="tool__name">' + t[0] + "</span>" +
          '<span class="tool__price">$' + t[1] + "</span>" +
        "</label>";
      list.appendChild(li);
    });

    /* The ten listed tools only reach $475, so without this the comparison
       could never honestly come out above the plan price. Seats, team tiers and
       everything I have not listed go here. */
    var otherLi = document.createElement("li");
    otherLi.innerHTML =
      '<label class="tool tool--other" for="tool-other">' +
        '<span class="tool__name">Anything else, per month</span>' +
        '<span class="tool__price">$' +
          '<input type="number" id="tool-other" min="0" step="1" value="0" ' +
            'inputmode="numeric" aria-label="Other monthly AI spend in dollars" />' +
        "</span>" +
      "</label>";
    list.appendChild(otherLi);
    var otherInput = otherLi.querySelector("input");

    function fmt(n) { return "$" + n.toLocaleString("en-US"); }

    function tally() {
      var total = 0;
      $$('input[type="checkbox"]', list).forEach(function (cb) {
        if (cb.checked) total += Number(cb.getAttribute("data-price"));
      });
      var other = Math.max(0, Math.floor(Number(otherInput.value) || 0));
      total += other;

      numEl.textContent = fmt(total);
      toolsVal.textContent = fmt(total);

      var scale = Math.max(total, PLAN_PRICE);
      toolsFill.style.width = (total / scale) * 100 + "%";
      planFill.style.width = (PLAN_PRICE / scale) * 100 + "%";

      if (total === 0) {
        verdict.textContent =
          "Tick what you actually pay for. The comparison only means anything with your own numbers in it.";
      } else if (total >= PLAN_PRICE) {
        verdict.textContent =
          "You spend " + fmt(total) + " a month on tools that write the code. " +
          "For $499 you add one engineer who keeps what they wrote running.";
      } else {
        verdict.textContent =
          fmt(total) + " a month on the tools, $499 for the on-call plan. " +
          "The " + fmt(PLAN_PRICE - total) + " difference buys a 48-hour response and " +
          "five hours of fixes a month, instead of you being the one debugging at midnight.";
      }
    }

    list.addEventListener("change", tally);
    list.addEventListener("input", tally);
    tally();
  }

  /* ---- 3. failure-mode tablist (panels are authored in the HTML) ----------- */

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

  /* ---- 4. currency toggle -------------------------------------------------- */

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

  /* ---- contact form: carry the diagnosis across pages ---------------------- */

  var brief = $("#brief");
  if (brief) {
    var carried = null;
    try { carried = sessionStorage.getItem(DIAGNOSIS_KEY); } catch (e) {}
    if (carried && !brief.value) {
      brief.value = carried;
      var flag = $("#brief-carried");
      if (flag) flag.hidden = false;
    }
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
})();
