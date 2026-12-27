/* main.js — theme toggle, particles, wordmark scroll, vinyl player, contact form */

/* ── Particles ───────────────────────────────────────────── */
function initParticles(color) {
  if (typeof particlesJS === "undefined") return;
  if (window.pJSDom && window.pJSDom.length > 0) {
    try { window.pJSDom[0].pJS.fn.vendors.destroypJS(); window.pJSDom = []; } catch(e) {}
  }
  particlesJS("particles-js", {
    particles: {
      number:   { value: 50, density: { enable: true, value_area: 900 } },
      color:    { value: color },
      shape:    { type: "circle" },
      opacity:  { value: 0.22, random: true },
      size:     { value: 2.5, random: true },
      line_linked: { enable: true, distance: 140, color: color, opacity: 0.08, width: 0.6 },
      move:     { enable: true, speed: 0.6, direction: "none", random: true, out_mode: "out" }
    },
    interactivity: {
      detect_on: "window",
      events: { onhover: { enable: true, mode: "repulse" }, onclick: { enable: true }, resize: true },
      modes:  { repulse: { distance: 160, duration: 0.4 } }
    },
    retina_detect: true
  });
}

/* ── Theme toggle ────────────────────────────────────────── */
(function () {
  var DARK  = "editorial-dark";
  var LIGHT = "editorial-light";
  var KEY   = "pf-theme";

  var html  = document.documentElement;
  var btn   = document.getElementById("theme-toggle");
  var label = document.getElementById("toggle-label");

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (label) label.textContent = theme === DARK ? "Light" : "Dark";
    try { localStorage.setItem(KEY, theme); } catch(e) {}
    initParticles(theme === DARK ? "#ffffff" : "#000000");
  }

  function toggle() {
    applyTheme(html.getAttribute("data-theme") === DARK ? LIGHT : DARK);
  }

  var saved;
  try { saved = localStorage.getItem(KEY); } catch(e) {}
  if (saved !== DARK && saved !== LIGHT) saved = null;
  applyTheme(saved || html.getAttribute("data-theme") || DARK);

  if (btn) btn.addEventListener("click", toggle);
})();

/* ── Mobile menu ─────────────────────────────────────────── */
(function () {
  var btn = document.getElementById("menu-btn");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  function setOpen(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }

  btn.addEventListener("click", function () {
    setOpen(!nav.classList.contains("open"));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".site-header")) setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); btn.focus(); }
  });
})();

/* ── Wordmark scroll reveal ──────────────────────────────── */
(function () {
  var hero     = document.getElementById("hero");
  var wordmark = document.querySelector(".wordmark");
  if (!hero || !wordmark) return;

  new IntersectionObserver(function (entries) {
    wordmark.classList.toggle("visible", !entries[0].isIntersecting);
  }, { threshold: 0 }).observe(hero);
})();

/* ── Sliders ─────────────────────────────────────────────── */
document.querySelectorAll(".slider").forEach(function (slider) {
  var arrows = slider.closest("section").querySelector(".arrows");
  var prev = arrows.querySelector(".arrow-prev");
  var next = arrows.querySelector(".arrow-next");

  function update() {
    var end = slider.scrollWidth - slider.clientWidth;
    arrows.hidden = end < 2;
    prev.disabled = slider.scrollLeft < 2;
    next.disabled = slider.scrollLeft > end - 2;
  }

  function move(direction) {
    var cards = slider.children;
    var step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : slider.clientWidth;
    slider.scrollBy({ left: direction * step });
  }

  prev.addEventListener("click", function () { move(-1); });
  next.addEventListener("click", function () { move(1); });
  slider.addEventListener("scroll", update);
  window.addEventListener("resize", update);
  update();
});

/* ── Award pages ─────────────────────────────────────────── */
(function () {
  var PER_PAGE = 4;
  var list = document.getElementById("award-list");
  if (!list || list.children.length <= PER_PAGE) return;

  var arrows = list.closest("section").querySelector(".arrows");
  var prev   = arrows.querySelector(".arrow-prev");
  var next   = arrows.querySelector(".arrow-next");
  var total  = Math.ceil(list.children.length / PER_PAGE);
  var page   = 0;

  function show(newPage) {
    page = newPage;
    Array.from(list.children).forEach(function (award, i) {
      award.hidden = Math.floor(i / PER_PAGE) !== page;
    });
    arrows.querySelector(".page-count").textContent = (page + 1) + " / " + total;
    prev.disabled = page === 0;
    next.disabled = page === total - 1;
  }

  prev.addEventListener("click", function () { show(page - 1); });
  next.addEventListener("click", function () { show(page + 1); });
  arrows.hidden = false;
  show(0);
})();

/* ── Vinyl player (YouTube IFrame API) ───────────────────── */
/*
 * Audio source: Frank Sinatra – That's Life (official audio, YouTube)
 * Video: https://www.youtube.com/watch?v=UCENTf_LWYA
 * The YouTube IFrame API script is loaded in base.html AFTER this file,
 * so window.onYouTubeIframeAPIReady is guaranteed to be set when the API fires.
 */
var _ytPlayer   = null;
var _vinylReady = false;

window.onYouTubeIframeAPIReady = function () {
  var el = document.getElementById("yt-player");
  if (!el) return;

  _ytPlayer = new YT.Player("yt-player", {
    videoId: "UCENTf_LWYA",           /* Frank Sinatra – That's Life */
    playerVars: {
      autoplay: 0,
      fs: 0,
      rel: 0,
      playsinline: 1,
      iv_load_policy: 3,
      modestbranding: 1
    },
    events: {
      onReady: function () { _vinylReady = true; },
      onStateChange: function (e) {
        var playing = (e.data === YT.PlayerState.PLAYING);
        _setVinylState(playing);
      }
    }
  });
};

function _setVinylState(playing) {
  var record  = document.getElementById("vinyl-record");
  var arm     = document.getElementById("tone-arm-wrap");
  var icon    = document.getElementById("vinyl-icon");
  var label   = document.getElementById("vinyl-play-label");
  var btn     = document.getElementById("vinyl-btn");

  if (record) record.classList.toggle("spinning", playing);
  if (arm)    arm.classList.toggle("playing", playing);
  if (icon)   { icon.className = playing ? "fas fa-pause" : "fas fa-play"; }
  if (label)  label.textContent = playing ? "Pause" : "Play";
  if (btn)    btn.classList.toggle("playing", playing);
}

var _vinylSpinning = false;

function _toggleVinyl() {
  if (_vinylReady && _ytPlayer) {
    /* Audio is ready — let YouTube drive the visual state via onStateChange */
    var state = _ytPlayer.getPlayerState();
    if (state === YT.PlayerState.PLAYING) {
      _ytPlayer.pauseVideo();
    } else {
      _ytPlayer.playVideo();
    }
  } else {
    /* YouTube not loaded — toggle visual spin independently */
    _vinylSpinning = !_vinylSpinning;
    _setVinylState(_vinylSpinning);
  }
}

var _didDrag = false;

(function () {
  var turntable = document.getElementById("vinyl-turntable");
  var vinylBtn  = document.getElementById("vinyl-btn");

  if (turntable) {
    turntable.addEventListener("click", function () {
      if (_didDrag) { _didDrag = false; return; }
      _toggleVinyl();
    });
    turntable.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); _toggleVinyl(); }
    });
  }
  if (vinylBtn) vinylBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    _toggleVinyl();
  });
})();

/* ── Vinyl drag-to-scrub ─────────────────────────────────── */
(function () {
  var record = document.getElementById("vinyl-record");
  if (!record) return;

  var dragging      = false;
  var wasSpinning   = false;
  var pointerAngle0 = 0;
  var recAngle0     = 0;
  var recAngleCur   = 0;
  var DEGS_PER_SEC  = 36; /* 360° = 10 s of content */

  function pointerAngle(e) {
    var r = record.getBoundingClientRect();
    var pt = e.touches ? e.touches[0] : e;
    return Math.atan2(pt.clientY - (r.top + r.height / 2),
                      pt.clientX - (r.left + r.width  / 2)) * 180 / Math.PI;
  }

  function computedAngle() {
    var m = window.getComputedStyle(record).transform;
    if (!m || m === "none") return 0;
    var v = m.replace("matrix(","").split(",");
    return Math.atan2(parseFloat(v[1]), parseFloat(v[0])) * 180 / Math.PI;
  }

  function onStart(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.stopPropagation();
    dragging    = true;
    _didDrag    = false;
    wasSpinning = record.classList.contains("spinning");
    recAngle0   = computedAngle();
    recAngleCur = recAngle0;
    pointerAngle0 = pointerAngle(e);

    record.classList.remove("spinning");
    record.style.transform = "rotate(" + recAngle0 + "deg)";
    record.classList.add("dragging");

    if (_vinylReady && _ytPlayer &&
        _ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
      _ytPlayer.pauseVideo();
    }
  }

  function onMove(e) {
    if (!dragging) return;
    e.preventDefault();
    _didDrag = true;
    var delta = pointerAngle(e) - pointerAngle0;
    if (delta >  180) delta -= 360;
    if (delta < -180) delta += 360;
    recAngleCur = recAngle0 + delta;
    record.style.transform = "rotate(" + recAngleCur + "deg)";
  }

  function onEnd() {
    if (!dragging) return;
    dragging = false;
    record.classList.remove("dragging");

    if (_vinylReady && _ytPlayer) {
      var seek = (recAngleCur - recAngle0) / DEGS_PER_SEC;
      var t    = Math.max(0, _ytPlayer.getCurrentTime() + seek);
      var dur  = _ytPlayer.getDuration();
      _ytPlayer.seekTo(dur > 0 ? Math.min(t, dur) : t, true);
      if (wasSpinning) _ytPlayer.playVideo();
    }

    if (wasSpinning) {
      record.style.transform = "";
      record.classList.add("spinning");
    }
  }

  record.addEventListener("mousedown",  onStart);
  record.addEventListener("touchstart", onStart, { passive: false });
  window.addEventListener("mousemove",  onMove);
  window.addEventListener("touchmove",  onMove,  { passive: false });
  window.addEventListener("mouseup",    onEnd);
  window.addEventListener("touchend",   onEnd);
})();

/* ── Contact form ────────────────────────────────────────── */
/*
 * form_endpoint set  → contact-worker/ relay → Actions workflow → email
 * local preview      → serve.py handler at contact.php
 * otherwise          → opens a pre-filled email draft
 */
(function () {
  var form   = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var name     = (form.querySelector("#cf-name")    || {}).value || "";
    var replyTo  = (form.querySelector("#cf-email")   || {}).value || "";
    var message  = (form.querySelector("#cf-message") || {}).value || "";
    var endpoint = form.getAttribute("data-endpoint") || "";

    if (!form.reportValidity()) return;

    if (!endpoint && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) endpoint = "contact.php";
    if (!endpoint) {
      window.location.href = "mailto:" + form.getAttribute("data-email") +
        "?subject=" + encodeURIComponent("Portfolio contact from " + name) +
        "&body="    + encodeURIComponent(message + "\n\n" + name + "\n" + replyTo);
      if (status) status.textContent = "Opening your email app to send this message.";
      return;
    }

    var btn = form.querySelector("button[type=submit]");
    if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
    if (status) status.textContent = "";

    var request = fetch(endpoint, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new URLSearchParams({ name: name, email: replyTo, message: message })
    }).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok || !data.success) throw new Error(data.error || "Request failed");
        return data;
      });
    });

    request
      .then(function (data) {
        form.reset();
        if (btn) { btn.disabled = false; btn.textContent = "Send Message"; }
        if (status) {
          status.style.color = "var(--text-2)";
          status.textContent = data.logged
            ? "Message received — configure SMTP secrets in GitHub Actions to enable email."
            : "Message sent! I’ll be in touch soon.";
        }
      })
      .catch(function (err) {
        console.error("Form error:", err);
        if (btn)    { btn.disabled = false; btn.textContent = "Send Message"; }
        if (status) { status.textContent = "Something went wrong — please try again or email directly."; status.style.color = "inherit"; }
      });
  });
})();

/* ── About photo cycling ─────────────────────────────────── */
(function () {
  var wrap = document.querySelector(".about-photo-wrap[data-photos]");
  if (!wrap) return;
  var img = wrap.querySelector("img");
  if (!img) return;

  var photos;
  try { photos = JSON.parse(wrap.getAttribute("data-photos")); } catch (e) { return; }
  if (!photos || photos.length < 2) return;

  var current = 0;

  wrap.addEventListener("click", function () {
    current = (current + 1) % photos.length;
    img.style.opacity = "0";
    setTimeout(function () {
      img.src = photos[current];
      img.style.opacity = "";
    }, 220);
  });
})();

