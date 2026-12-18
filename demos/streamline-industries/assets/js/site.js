/* Streamline Industries — nav, scroll tour, gallery lightbox,
   testimonial hover-play, plan availability and forms.
   Nothing here sends or stores anything. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------- nav */
  var toggle = $(".nav-toggle");
  var nav = $(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* --------------------------------- screen stacks that cycle (if any) */
  $$("[data-cycle]").forEach(function (stack) {
    var shots = $$(".scr", stack);
    if (shots.length < 2) return;
    var i = 0, timer = null;
    var delay = parseInt(stack.getAttribute("data-cycle"), 10) || 4200;

    function show(n) {
      shots[i].classList.remove("on");
      i = (n + shots.length) % shots.length;
      shots[i].classList.add("on");
    }
    function start() {
      if (reduce.matches || timer) return;
      timer = setInterval(function () { show(i + 1); }, delay);
    }
    function stop() { clearInterval(timer); timer = null; }

    show(0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
      }, { threshold: 0.2 }).observe(stack);
    } else { start(); }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : start();
    });
  });

  /* ------------------------------------------------- scroll tour */
  $$("[data-tour]").forEach(function (tour) {
    var steps = $$(".tour-step", tour);
    var stages = $$("[data-tour-stage]", tour);
    if (!steps.length || !stages.length) return;
    var frames = $$("[data-frame]", tour);
    var shots = [];
    stages.forEach(function (st) { shots = shots.concat($$(".scr", st)); });
    var byKey = {};
    shots.forEach(function (s) { byKey[s.getAttribute("data-key")] = s; });

    function activate(step) {
      steps.forEach(function (s) { s.classList.toggle("is-active", s === step); });
      var key = step.getAttribute("data-key");
      var shot = byKey[key];
      shots.forEach(function (s) { s.classList.toggle("on", s === shot); });
      // a phone screen belongs in the phone frame, not the laptop
      frames.forEach(function (f) { f.classList.toggle("frame-on", !!shot && f.contains(shot)); });
      var cap = $("[data-tour-cap]", tour);
      if (cap && shot) cap.textContent = shot.getAttribute("data-name") || "";
    }

    var current = steps[0];
    activate(current);

    // whichever step sits closest to the middle of the viewport wins
    function pick() {
      if (window.innerWidth < 980) return;
      var mid = window.innerHeight * 0.48;
      var best = null, bestD = Infinity;
      for (var i = 0; i < steps.length; i++) {
        var r = steps[i].getBoundingClientRect();
        var d = Math.abs((r.top + r.bottom) / 2 - mid);
        if (d < bestD) { bestD = d; best = steps[i]; }
      }
      if (best && best !== current) { current = best; activate(best); }
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; pick(); });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    pick();

    steps.forEach(function (s) {
      function go() { if (window.innerWidth >= 980) { current = s; activate(s); } }
      s.addEventListener("focusin", go);
      s.addEventListener("mouseenter", go);
    });
  });

  /* ------------------------------------------------- lightbox */
  var lb = $("#lightbox");
  if (lb) {
    var lbImg = $("img", lb), lbCap = $(".lb-cap", lb), lastFocus = null;
    function openLb(src, cap, alt) {
      lastFocus = document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || cap || "";
      lbCap.textContent = cap || "";
      // a landscape dashboard screen shrunk to phone width is unreadable,
      // so let it render wider and pan instead
      lb.classList.toggle("wide", /\.(png|webp)(\?|$)/.test(src));
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
      $(".lb-close", lb).focus();
    }
    function closeLb() {
      lb.classList.remove("open");
      lbImg.removeAttribute("src");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    $$("[data-zoom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLb(btn.getAttribute("data-zoom"), btn.getAttribute("data-cap"),
               btn.getAttribute("data-alt"));
      });
    });
    // any inline screen can be tapped to read it full size — matters on a
    // phone, where a dashboard screen is otherwise too small to read
    document.addEventListener("click", function (e) {
      var img = e.target.closest ? e.target.closest(".tour-shot img, .fr-shot img, .split-shot img") : null;
      if (!img) return;
      openLb(img.getAttribute("src"), img.getAttribute("data-name") || "",
             img.getAttribute("alt"));
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest(".lb-close")) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lb.classList.contains("open")) closeLb();
    });
  }

  /* --------------------------------- testimonial hover/tap to play */
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  $$(".vcard").forEach(function (card) {
    var vid = $("video", card);
    function play() {
      card.classList.add("playing");
      if (vid) { vid.muted = true; var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    }
    function stop() {
      card.classList.remove("playing");
      if (vid) { vid.pause(); vid.currentTime = 0; }
    }
    if (fine.matches) {
      card.addEventListener("mouseenter", play);
      card.addEventListener("mouseleave", stop);
      card.addEventListener("focusin", play);
      card.addEventListener("focusout", stop);
    }
    card.addEventListener("click", function () {
      if (card.classList.contains("playing") && vid) {
        vid.muted = !vid.muted;
        card.classList.toggle("sound", !vid.muted);
      } else if (card.classList.contains("playing")) {
        stop();
      } else {
        play();
      }
    });
  });

  /* --------------------------------------- plan availability + waitlist */
  var wl = $("#waitlist");
  var planCfg = {};
  (window.STREAMLINE_PLANS || []).forEach(function (p) { planCfg[p.id] = p; });

  function openWaitlist(id) {
    if (!wl) return;
    var p = planCfg[id];
    wl.hidden = false;
    var label = $("[data-wl-plan]", wl);
    var input = $("[data-wl-input]", wl);
    if (label) label.textContent = p ? p.name : "";
    if (input) input.value = p ? p.name : id;
    wl.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
    var first = $("input:not([type=hidden])", wl);
    if (first) setTimeout(function () { first.focus(); }, reduce.matches ? 0 : 320);
  }

  function spotText(p) {
    if (p.open <= 0) return "Full";
    return p.open + (p.open === 1 ? " spot open" : " spots open");
  }

  // the HTML is already rendered from the same numbers; this re-applies
  // them so editing assets/js/plans.js alone flips a row
  $$("[data-plan]").forEach(function (row) {
    var p = planCfg[row.getAttribute("data-plan")];
    if (!p) return;
    var compact = row.parentNode.getAttribute("data-plans") === "compact";
    var full = p.open <= 0;
    row.classList.toggle("is-full", full);

    var tab = $("[data-spot]", row);
    if (tab) {
      tab.textContent = spotText(p);
      tab.classList.toggle("full", full);
    }

    var act = $("[data-act]", row);
    if (!act) return;
    var btn, fine2;
    if (full) {
      if (compact) {
        btn = '<a class="btn btn-purple" href="pricing.html#waitlist">Join the waitlist</a>';
      } else {
        btn = '<button class="btn btn-purple" type="button" data-waitlist="' +
              p.id + '">Join the waitlist</button>';
      }
      fine2 = '<p class="fine">No spots right now.</p>';
    } else {
      btn = '<a class="btn btn-orange" href="book.html">Book a call with Ryan</a>';
      fine2 = '<p class="fine">Sold on a call.</p>';
    }
    act.innerHTML = btn + fine2;
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-waitlist]") : null;
    if (!b) return;
    e.preventDefault();
    openWaitlist(b.getAttribute("data-waitlist"));
  });

  if (wl && window.location.hash === "#waitlist") {
    var firstFull = (window.STREAMLINE_PLANS || []).filter(function (p) { return p.open <= 0; })[0];
    openWaitlist(firstFull ? firstFull.id : "");
  }

  /* ------------------------------------------------------------- forms */
  var rules = {
    name: function (v) { return v.trim().length > 1 || "Please enter your name."; },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address.";
    },
    phone: function (v) {
      var d = v.replace(/\D/g, "");
      return (d.length >= 10 && d.length <= 15) || "Please enter a phone number with at least 10 digits.";
    },
    company: function (v) { return v.trim().length > 1 || "Please enter your company."; },
    message: function (v) { return v.trim().length > 4 || "Tell us a little about what you need."; }
  };

  function check(input) {
    var field = input.closest(".field");
    if (!field) return true;
    var msg = $(".msg[role=alert]", field);
    var rule = rules[input.name];
    var res = rule ? rule(input.value) : (input.value.trim().length > 0 || "This one is required.");
    if (res === true) {
      field.classList.remove("err");
      input.removeAttribute("aria-invalid");
      return true;
    }
    field.classList.add("err");
    input.setAttribute("aria-invalid", "true");
    if (msg) msg.textContent = res;
    return false;
  }

  function checkGroup(field) {
    var boxes = $$("input[type=checkbox]", field);
    var ok = boxes.some(function (b) { return b.checked; });
    var msg = $(".msg[role=alert]", field);
    field.classList.toggle("err", !ok);
    if (msg) msg.textContent = ok ? "" : "Pick at least one.";
    return ok;
  }

  function checkSingle(field) {
    var box = $("input[type=checkbox]", field);
    var ok = !!(box && box.checked);
    var msg = $(".msg[role=alert]", field);
    field.classList.toggle("err", !ok);
    if (msg) msg.textContent = ok ? "" : "Please confirm this to continue.";
    return ok;
  }

  $$("form[data-form]").forEach(function (form) {
    var card = form.closest(".form-card") || form.closest(".waitlist");

    $$("input, textarea", form).forEach(function (input) {
      if (input.type === "checkbox" || input.type === "hidden" || input.type === "file") return;
      input.addEventListener("blur", function () { if (input.value) check(input); });
      input.addEventListener("input", function () {
        var f = input.closest(".field");
        if (f && f.classList.contains("err")) check(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();                                               // posted by fetch below
      if (form.elements.website && form.elements.website.value) return; // honeypot
      var started = parseInt(form.getAttribute("data-t") || "0", 10);
      if (started && Date.now() - started < 2000) return;               // too fast to be human

      var ok = true, first = null;
      $$("input[required], textarea[required]", form).forEach(function (input) {
        if (input.type === "checkbox") return;
        if (!check(input)) { ok = false; first = first || input; }
      });
      $$("[data-required-group]", form).forEach(function (field) {
        if (!checkGroup(field)) { ok = false; first = first || $("input", field); }
      });
      $$("[data-required-check]", form).forEach(function (field) {
        if (!checkSingle(field)) { ok = false; first = first || $("input", field); }
      });
      if (!ok) {
        if (first) {
          first.focus();
          first.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
        }
        return;
      }

      // The success panel, shown whether or not anything was really sent.
      function showSent() {
        if (!card) return;
        card.classList.add("sent");
        var body = $(".form-body", card);
        if (body) body.style.display = "none";
        var thanks = $(".thanks", card);
        if (thanks) {
          thanks.classList.add("show");
          thanks.setAttribute("tabindex", "-1");
          thanks.focus();
          thanks.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
        }
      }

      // No endpoint configured: validate, show the panel, send nothing.
      // See FORM_ENDPOINT in build/build.py.
      var endpoint = form.getAttribute("data-endpoint");
      if (!endpoint) { showSent(); return; }

      // Errors need somewhere to go. Without this a failed send would show
      // the thank-you panel anyway, and the visitor would walk away believing
      // Ryan had their message.
      var err = $(".form-error", form);
      if (!err) {
        err = document.createElement("p");
        err.className = "form-error";
        err.setAttribute("role", "alert");
        form.appendChild(err);
      }
      err.textContent = "";
      err.classList.remove("show");

      var btn = $("[type=submit]", form);
      var label = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }

      var data = new URLSearchParams();
      $$("input, textarea, select", form).forEach(function (el) {
        if (!el.name || el.disabled) return;
        if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
        data.append(el.name, el.value);
      });

      fetch(endpoint, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: data.toString()
      }).then(function (res) {
        // FormSubmit does not document its response body, so the status is
        // the only thing here worth trusting.
        if (!res.ok) throw new Error("HTTP " + res.status);
        showSent();
      })["catch"](function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
        err.textContent =
          "That did not send. Please try again, or email Ryan directly.";
        err.classList.add("show");
      });
    });
    form.setAttribute("data-t", String(Date.now()));
  });

  /* ---------------------------------------------------------- year */
  var y = $("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
