/* Daniel Brown Plumbing concept: progressive enhancement only. No network calls, no storage, no logging of input. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.hidden = false;
    var close = function (focusBtn) {
      nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
      if (focusBtn) btn.focus();
    };
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      if (open) { close(false); } else { nav.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") close(true);
    });
  }

  /* Demo dialog for call / text actions. Links point at /contact/ so they still work without JS. */
  var dlg = document.getElementById("demo-dialog");
  var lastTrigger = null;
  function openDemo(kind, trigger) {
    if (!dlg || typeof dlg.showModal !== "function") return false;
    var t = dlg.querySelector("[data-demo-title]"), b = dlg.querySelector("[data-demo-body]");
    if (kind === "text") {
      t.textContent = "Texting is not set up in this concept";
      b.textContent = "Whether the business takes texts has not been confirmed. Nothing was sent.";
    } else {
      t.textContent = "Concept preview: no call was placed";
      b.textContent = "On a live site this button would dial " + dlg.getAttribute("data-phone") +
        ", the number shown on the current website (still to be confirmed by the business). Nothing was dialled.";
    }
    lastTrigger = trigger;
    dlg.showModal();
    return true;
  }
  if (dlg) {
    dlg.addEventListener("close", function () { if (lastTrigger) lastTrigger.focus(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("[data-demo]") : null;
    if (!a) return;
    if (openDemo(a.getAttribute("data-demo"), a)) e.preventDefault();
  });

  /* Symptom index filter: inserted by JS so the no-JS page never shows a control that does nothing. */
  var list = document.querySelector("[data-filterable]");
  if (list) {
    var wrap = document.createElement("div");
    wrap.className = "filter";
    wrap.innerHTML = '<label for="sym-filter" class="field-label"><b>Filter the list</b></label>' +
      '<input id="sym-filter" type="search" autocomplete="off" spellcheck="false" aria-describedby="sym-status">' +
      '<p id="sym-status" class="filter-status small muted" role="status" aria-live="polite"></p>';
    list.parentNode.insertBefore(wrap, list);
    var input = wrap.querySelector("input"), status = wrap.querySelector("#sym-status");
    var items = Array.prototype.slice.call(list.querySelectorAll("li"));
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase(), shown = 0;
      items.forEach(function (li) {
        var keep = li.classList.contains("alert") || !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        li.hidden = !keep; if (keep && !li.classList.contains("alert")) shown++;
      });
      status.textContent = q ? (shown ? shown + " matching problems" : "No match. Try the full services list, or call.") : "";
    });
  }

  /* Demo contact form: validates, never transmits. Inputs have no name attributes, so nothing can serialise. */
  var form = document.querySelector("form[data-demo-form]");
  if (form) {
    form.setAttribute("novalidate", "");
    var summary = form.querySelector(".summary"), ok = document.getElementById("form-ok");
    var rules = [
      { id: "f-name", msg: "Enter your name." },
      { id: "f-phone", msg: "Enter a phone number we could call back.", test: function (v) { return v.replace(/\D/g, "").length >= 10; }, bad: "Enter a 10-digit phone number." },
      { id: "f-town", msg: "Choose your town or area." },
      { id: "f-problem", msg: "Choose what's happening." }
    ];
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [];
      rules.forEach(function (r) {
        var el = document.getElementById(r.id), err = document.getElementById(r.id + "-err");
        var v = (el.value || "").trim(), msg = "";
        if (!v) msg = r.msg; else if (r.test && !r.test(v)) msg = r.bad;
        err.textContent = msg;
        if (msg) { el.setAttribute("aria-invalid", "true"); errors.push({ id: r.id, msg: msg }); }
        else el.removeAttribute("aria-invalid");
      });
      ok.hidden = true;
      if (errors.length) {
        var ul = summary.querySelector("ul"); ul.innerHTML = "";
        errors.forEach(function (er) {
          var li = document.createElement("li"), a = document.createElement("a");
          a.href = "#" + er.id; a.textContent = er.msg;
          a.addEventListener("click", function (ev) { ev.preventDefault(); document.getElementById(er.id).focus(); });
          li.appendChild(a); ul.appendChild(li);
        });
        summary.hidden = false; summary.focus();
        return;
      }
      summary.hidden = true;
      form.reset();
      ok.hidden = false; ok.focus();
    });
  }
})();
