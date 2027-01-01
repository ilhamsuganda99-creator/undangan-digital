/* ====== EDIT BAGIAN INI ====== */
var CONFIG = {
  lat: -5.44819,
  lng: 104.83820,
  plusCode: "HR2Q+P7G",
  addressText: "Dusun Neglasari, Pekon Tanjung Agung, Kecamatan Pugung, Kabupaten Tanggamus, Lampung",
  waNumber: "6285773635232",
  coupleShort: "Ilham & Mariatul",
  countdownTarget: "", // contoh: "2027-05-15T08:00:00+07:00"
  couple: {
    groom: {
      fullName: "Ilham Suganda",
      parents: "Putra dari Bapak ... & Ibu ...",
      photo: "foto/1.JPG"
    },
    bride: {
      fullName: "Mariatul Kiptiyah",
      parents: "Putri dari Bapak ... & Ibu ...",
      photo: "foto/2.JPG"
    }
  },
  events: [
    { title: "Akad Nikah", date: "", start: "", end: "" },
    { title: "Resepsi",    date: "", start: "", end: "" }
  ],
  gifts: [
    // { bank: "BCA", number: "1234567890", name: "Ilham Suganda" },
    // { bank: "DANA", number: "085773635232", name: "Mariatul Kiptiyah" }
  ],
  musicSrc: "musik.mp3",
  photos: [
    "foto/1.JPG", "foto/2.JPG", "foto/3.JPG", "foto/4.JPG", "foto/5.JPG",
    "foto/6.JPG", "foto/7.JPG", "foto/8.JPG", "foto/9.JPG", "foto/10.jpg"
  ]
};
/* ============================= */

(function () {
  var q = new URLSearchParams(location.search).get("to");
  var guestName = q ? q.replace(/[-_+]/g, " ").trim().slice(0, 60) : "";
  var guest = guestName || "Tamu Undangan";

  var guestEl = document.getElementById("guest");
  if (guestEl && guestName) guestEl.textContent = guestName;
  var rsvpNameInput = document.getElementById("rsvp-name");
  if (rsvpNameInput && guestName) rsvpNameInput.value = guestName;

  // Toast helper
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label + " berhasil disalin");
      }).catch(function () { fallbackCopy(text, label); });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast(label + " berhasil disalin"); }
    catch (err) { showToast("Salin manual ya"); }
    document.body.removeChild(ta);
  }

  // ---- Mempelai Info & Optional Custom Portraits ----
  function initPortrait(imgId, optionalSrc, fallbackSrc) {
    var el = document.getElementById(imgId);
    if (!el) return;
    var probe = new Image();
    probe.onload = function () { el.src = optionalSrc; };
    probe.onerror = function () { el.src = fallbackSrc; };
    probe.src = optionalSrc;
  }
  initPortrait("groom-photo", "assets/groom.png", CONFIG.couple.groom.photo);
  initPortrait("bride-photo", "assets/bride.png", CONFIG.couple.bride.photo);
  var gn = document.getElementById("groom-name");
  var gp = document.getElementById("groom-parents");
  var bn = document.getElementById("bride-name");
  var bp = document.getElementById("bride-parents");
  if (gn) gn.textContent = CONFIG.couple.groom.fullName;
  if (gp) gp.textContent = CONFIG.couple.groom.parents;
  if (bn) bn.textContent = CONFIG.couple.bride.fullName;
  if (bp) bp.textContent = CONFIG.couple.bride.parents;

  // ---- Peta & Salin Alamat ----
  var map = document.getElementById("map");
  if (map && CONFIG.lat !== null && CONFIG.lng !== null) {
    map.href = "https://www.google.com/maps?q=" + CONFIG.lat + "," + CONFIG.lng;
    map.removeAttribute("aria-disabled");
    var mn = document.getElementById("mapnote");
    if (mn) mn.textContent = "Titik koordinat (" + CONFIG.plusCode + ")";
  }
  var copyAddrBtn = document.getElementById("copy-addr");
  if (copyAddrBtn) copyAddrBtn.addEventListener("click", function () { copyText(CONFIG.addressText, "Alamat"); });

  // ---- Acara ----
  var MON = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var DAY = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(s) {
    var a = s.split("-"), d = new Date(+a[0], +a[1] - 1, +a[2]);
    return DAY[d.getDay()] + ", " + (+a[2]) + " " + MON[+a[1] - 1] + " " + a[0];
  }
  function fmtTime(e) { return e.start ? e.start.replace(":", ".") + (e.end ? " \u2013 " + e.end.replace(":", ".") : "") + " WIB" : ""; }
  function calLink(e) {
    var d = e.date.replace(/-/g, ""), s = (e.start || "09:00").split(":"), en = e.end ? e.end.split(":") : [p2(+s[0] + 2), s[1]];
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      encodeURIComponent(e.title + " " + CONFIG.coupleShort) +
      "&dates=" + d + "T" + s[0] + s[1] + "00/" + d + "T" + en[0] + en[1] +
      "00&ctz=Asia/Jakarta&location=" + encodeURIComponent(CONFIG.addressText);
  }
  var evBox = document.getElementById("events");
  var firstDated = null;
  if (evBox) {
    (CONFIG.events || []).forEach(function (e) {
      var h = '<div class="ev-open"><h3>' + e.title + '</h3>';
      if (e.date) {
        if (!firstDated) firstDated = e;
        h += '<div class="when">' + fmtDate(e.date) + '<br>' + (fmtTime(e) || "Jam menyusul") + '</div>' +
             '<a class="btn ghost" target="_blank" rel="noopener" href="' + calLink(e) + '">Simpan ke Kalender</a>';
      } else {
        h += '<div class="when">Mei 2027</div><small>Tanggal dan jam menyusul</small>';
      }
      evBox.insertAdjacentHTML("beforeend", h + '</div>');
    });
  }
  if (firstDated) {
    var hd = document.getElementById("hdate");
    if (hd) hd.innerHTML = fmtDate(firstDated.date) + '<em>' + (fmtTime(firstDated) || "Jam menyusul") + '</em>';
  }

  // ---- Countdown ----
  var cdTargetStr = CONFIG.countdownTarget || (firstDated ? firstDated.date + "T" + (firstDated.start || "08:00") + ":00+07:00" : "2027-05-01T08:00:00+07:00");
  var cdTarget = new Date(cdTargetStr).getTime();
  var cdNote = document.getElementById("cd-note");
  if (cdNote && !CONFIG.countdownTarget && !firstDated) {
    cdNote.textContent = "Estimasi awal Mei 2027 — tanggal pasti segera menyusul.";
  }
  function updateCountdown() {
    var diff = Math.max(0, cdTarget - Date.now());
    var d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
    var dEl = document.getElementById("cd-days"), hEl = document.getElementById("cd-hours");
    var mEl = document.getElementById("cd-mins"), sEl = document.getElementById("cd-secs");
    if (dEl) dEl.textContent = p2(d);
    if (hEl) hEl.textContent = p2(h);
    if (mEl) mEl.textContent = p2(m);
    if (sEl) sEl.textContent = p2(s);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---- Galeri Marquee + Lightbox ----
  var galleryUrls = [];
  var currentLbIndex = 0;
  function buildGallery() {
    var box = document.getElementById("gal-rows");
    if (!box) return;
    var urls = Array.isArray(CONFIG.photos) ? CONFIG.photos : [];
    var loaded = [], done = 0;
    if (!urls.length) return;
    urls.forEach(function (path, index) {
      var img = new Image();
      var resolved;
      try { resolved = new URL(path, document.baseURI).href; } catch (e) { finish(); return; }
      img.onload = function () { loaded.push({ url: resolved, index: index }); finish(); };
      img.onerror = function () { finish(); };
      img.src = resolved;
    });
    function finish() {
      done++;
      if (done !== urls.length) return;
      loaded.sort(function (a, b) { return a.index - b.index; });
      galleryUrls = loaded.map(function (it) { return it.url; });
      var list = galleryUrls.slice();
      while (list.length < 6) list = list.concat(list);
      var half = Math.ceil(list.length / 2);
      var second = list.slice(half).concat(list.slice(0, half)).reverse();
      box.innerHTML = makeRow(list, 175, Math.max(28, list.length * 6), false) +
                      makeRow(second, 132, Math.max(28, second.length * 8), true);
      box.querySelectorAll("button.ph[data-src]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = galleryUrls.indexOf(btn.getAttribute("data-src"));
          openLightbox(idx >= 0 ? idx : 0);
        });
      });
    }
    function makeRow(list, h, d, rev) {
      var cards = list.map(function (u) {
        return '<button type="button" class="ph" data-src="' + u + '" aria-label="Perbesar foto">' +
               '<img src="' + u + '" alt="Foto Ilham dan Mariatul" loading="lazy" decoding="async"></button>';
      }).join("");
      return '<div class="mq' + (rev ? ' rev' : '') + '"><div class="trk" style="--h:' + h + 'px;--d:' + d + 's">' + cards + cards + '</div></div>';
    }
  }

  var lb = document.getElementById("lightbox"), lbImg = document.getElementById("lb-img"), lbCount = document.getElementById("lb-count");
  function openLightbox(i) {
    if (!lb || !galleryUrls.length) return;
    currentLbIndex = i;
    updateLb();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
  }
  function updateLb() {
    if (lbImg) lbImg.src = galleryUrls[currentLbIndex];
    if (lbCount) lbCount.textContent = (currentLbIndex + 1) + " / " + galleryUrls.length;
  }
  if (lb) {
    document.getElementById("lb-close").addEventListener("click", closeLb);
    document.getElementById("lb-prev").addEventListener("click", function () { currentLbIndex = (currentLbIndex - 1 + galleryUrls.length) % galleryUrls.length; updateLb(); });
    document.getElementById("lb-next").addEventListener("click", function () { currentLbIndex = (currentLbIndex + 1) % galleryUrls.length; updateLb(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  }

  // ---- Amplop Digital ----
  var giftToggle = document.getElementById("gift-toggle"), giftPanel = document.getElementById("gift-panel");
  if (giftPanel && Array.isArray(CONFIG.gifts) && CONFIG.gifts.length > 0) {
    giftPanel.innerHTML = CONFIG.gifts.map(function (g) {
      return '<div class="gift-card"><div><div class="gift-bank">' + g.bank + '</div><div class="gift-num">' + g.number +
             '</div><div class="gift-name">a.n. ' + g.name + '</div></div>' +
             '<button type="button" class="gift-copy" data-copy="' + g.number + '">Salin</button></div>';
    }).join("");
    giftPanel.querySelectorAll(".gift-copy").forEach(function (btn) {
      btn.addEventListener("click", function () { copyText(btn.getAttribute("data-copy"), "Nomor rekening"); });
    });
  } else if (giftPanel) {
    giftPanel.innerHTML = '<div class="gift-card"><div><div class="gift-bank">Segera Hadir</div><div class="gift-name">Informasi amplop digital akan segera ditambahkan.</div></div></div>';
  }
  if (giftToggle && giftPanel) {
    giftToggle.addEventListener("click", function () {
      var hid = giftPanel.hasAttribute("hidden");
      if (hid) { giftPanel.removeAttribute("hidden"); giftToggle.textContent = "Tutup Tanda Kasih"; }
      else { giftPanel.setAttribute("hidden", ""); giftToggle.textContent = "Amplop Digital"; }
    });
  }

  // ---- RSVP & Wish Wall + Confetti ----
  var STORAGE_KEY = "undangan_ilham_maya_wishes_v1";
  var wishListEl = document.getElementById("wish-list");
  function loadWishes() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch (e) { return []; } }
  function saveWishes(l) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(l)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function renderWishes() {
    if (!wishListEl) return;
    var list = loadWishes();
    if (!list.length) { wishListEl.innerHTML = '<p class="wish-empty">Jadilah yang pertama mengirim doa &amp; ucapan.</p>'; return; }
    wishListEl.innerHTML = list.map(function (it) {
      return '<div class="wish-item"><div class="wish-head"><span class="wish-name">' + esc(it.name) +
             '</span><span class="wish-badge">' + esc(it.status) + '</span></div><p class="wish-msg">' + esc(it.message) + '</p></div>';
    }).join("");
  }
  renderWishes();

  function launchConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90";
    c.width = window.innerWidth; c.height = window.innerHeight;
    document.body.appendChild(c);
    var ctx = c.getContext("2d"), cols = ["#c4a162", "#9cb9d6", "#fdfaf3", "#172544"];
    var ps = [];
    for (var i = 0; i < 55; i++) {
      var a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 5;
      ps.push({ x: c.width / 2, y: c.height * 0.55, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, w: 5 + Math.random() * 4, h: 3 + Math.random() * 3, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2, col: cols[i % cols.length], l: 1 });
    }
    var f = 0;
    function step() {
      ctx.clearRect(0, 0, c.width, c.height);
      var alive = false;
      ps.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.r += p.vr; p.l -= 0.014;
        if (p.l > 0) { alive = true; ctx.save(); ctx.globalAlpha = p.l; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
      });
      if (alive && ++f < 110) requestAnimationFrame(step); else c.remove();
    }
    requestAnimationFrame(step);
  }

  var rsvpForm = document.getElementById("rsvp-form");
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("rsvp-name").value || "").trim() || guest;
      var status = document.getElementById("rsvp-status").value;
      var count = document.getElementById("rsvp-count").value;
      var msg = (document.getElementById("rsvp-msg").value || "").trim();
      if (msg) {
        var list = loadWishes();
        list.unshift({ name: name, status: status, count: count, message: msg });
        saveWishes(list.slice(0, 40));
        renderWishes();
      }
      var wa = "https://wa.me/" + CONFIG.waNumber + "?text=" + encodeURIComponent(
        "Halo, saya " + name + ". Konfirmasi kehadiran: " + status +
        (status === "Hadir" ? " (" + count + " orang)" : "") +
        " untuk pernikahan " + CONFIG.coupleShort + "." + (msg ? "\n\nDoa: " + msg : "")
      );
      showToast("Ucapan tersimpan! Membuka WhatsApp...");
      launchConfetti();
      setTimeout(function () { window.open(wa, "_blank", "noopener"); }, 650);
      document.getElementById("rsvp-msg").value = "";
    });
  }

  // ---- Atmospheric Canvas: Falling Petals, Drifting Clouds & Flying Birds ----
  var triggerChapterSweep = function () {};
  (function initAtmosphere() {
    var cv = document.getElementById("petals");
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = cv.getContext("2d"), w, h;
    var petals = [], birds = [], clouds = [];
    var petalColors = ["rgba(253,249,240,", "rgba(182,208,232,", "rgba(214,190,140,", "rgba(244,236,220,"];

    function rs() { w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; }
    rs();
    window.addEventListener("resize", rs);

    function spawnPetal(top) {
      return {
        x: Math.random() * w,
        y: top ? -16 - Math.random() * 80 : Math.random() * h,
        rx: 3.5 + Math.random() * 4.5,
        ry: 2 + Math.random() * 2.8,
        vy: 0.45 + Math.random() * 0.75,
        vx: -0.35 + Math.random() * 0.8,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.03,
        sway: Math.random() * 6.28,
        a: 0.45 + Math.random() * 0.4,
        col: petalColors[Math.floor(Math.random() * petalColors.length)]
      };
    }

    function spawnBird(fromLeft, yBase) {
      return {
        x: fromLeft ? -40 - Math.random() * 80 : w + 40 + Math.random() * 80,
        y: (yBase !== undefined ? yBase : h * (0.14 + Math.random() * 0.34)) + (Math.random() - 0.5) * 44,
        vx: (fromLeft ? 1 : -1) * (1.4 + Math.random() * 1.1),
        vy: -0.18 + Math.random() * 0.25,
        size: 6 + Math.random() * 5,
        flap: Math.random() * 6.28,
        a: 0.42 + Math.random() * 0.32
      };
    }

    function spawnCloud(initial) {
      var cw = 160 + Math.random() * 220;
      return {
        x: initial ? Math.random() * w : -cw - 40,
        y: h * (0.08 + Math.random() * 0.58),
        w: cw,
        h: 42 + Math.random() * 48,
        vx: 0.18 + Math.random() * 0.22,
        a: 0.12 + Math.random() * 0.14,
        boost: 0
      };
    }

    for (var i = 0; i < 18; i++) petals.push(spawnPetal(false));
    for (var j = 0; j < 4; j++) clouds.push(spawnCloud(true));

    // Called every time the invitation moves into a new chapter!
    triggerChapterSweep = function (chapterIdx) {
      var fromLeft = chapterIdx % 2 === 1;
      var count = 3;
      for (var k = 0; k < count; k++) {
        birds.push(spawnBird(fromLeft, h * (0.16 + Math.random() * 0.28)));
      }
      // Extra petal breeze burst
      for (var m = 0; m < 8; m++) {
        var np = spawnPetal(true);
        np.vy += 0.9 + Math.random() * 0.8;
        np.vx += fromLeft ? 1.2 : -1.2;
        petals.push(np);
      }
      if (petals.length > 42) petals.splice(0, petals.length - 42);
      // Soft passing cloud wisp across the screen
      var c = spawnCloud(false);
      c.x = fromLeft ? -c.w : w + 40;
      c.vx = (fromLeft ? 1 : -1) * (1.8 + Math.random() * 1.1);
      c.a = 0.24;
      c.boost = 1;
      clouds.push(c);
      if (clouds.length > 8) clouds.shift();
    };

    function draw() {
      ctx.clearRect(0, 0, w, h);

      // Soft misty drifting clouds
      for (var ci = clouds.length - 1; ci >= 0; ci--) {
        var cl = clouds[ci];
        cl.x += cl.vx;
        if (cl.boost) {
          cl.a *= 0.996;
          if (cl.a < 0.02 || cl.x > w + cl.w + 80 || cl.x < -cl.w - 80) { clouds.splice(ci, 1); continue; }
        } else if (cl.x > w + cl.w) {
          cl.x = -cl.w;
        }
        var grad = ctx.createRadialGradient(cl.x, cl.y, cl.h * 0.1, cl.x, cl.y, cl.w * 0.55);
        grad.addColorStop(0, "rgba(253, 250, 243, " + cl.a.toFixed(3) + ")");
        grad.addColorStop(1, "rgba(253, 250, 243, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cl.x, cl.y, cl.w * 0.55, cl.h * 0.65, 0, 0, 6.28);
        ctx.fill();
      }

      // Falling & swaying botanical petals
      for (var pi = petals.length - 1; pi >= 0; pi--) {
        var pt = petals[pi];
        pt.y += pt.vy;
        pt.x += pt.vx + Math.sin(pt.sway) * 0.45;
        pt.sway += 0.022;
        pt.rot += pt.vr;
        if (pt.y > h + 20) {
          if (petals.length > 20) { petals.splice(pi, 1); continue; }
          petals[pi] = spawnPetal(true);
          continue;
        }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.col + pt.a.toFixed(2) + ")";
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.rx, pt.ry, 0, 0, 6.28);
        ctx.fill();
        ctx.restore();
      }

      // Graceful flying birds gliding across the mountains
      for (var bi = birds.length - 1; bi >= 0; bi--) {
        var b = birds[bi];
        b.x += b.vx;
        b.y += b.vy;
        b.flap += 0.15;
        if (b.x > w + 100 || b.x < -100 || b.y < -80) { birds.splice(bi, 1); continue; }
        var wing = Math.sin(b.flap) * (b.size * 0.72);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.strokeStyle = "rgba(23, 37, 68, " + b.a.toFixed(2) + ")";
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-b.size, wing);
        ctx.quadraticCurveTo(-b.size * 0.35, -Math.abs(wing) * 0.35 - 2, 0, 0);
        ctx.quadraticCurveTo(b.size * 0.35, -Math.abs(wing) * 0.35 - 2, b.size, wing);
        ctx.stroke();
        ctx.restore();
      }

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  // =========================================================================
  // CONTINUOUS SCROLL-SCRUBBED CAMERA & MORPH ENGINE (0.00 -> 1.00)
  // =========================================================================
  var wSky = document.getElementById("w-sky");
  var wVenue = document.getElementById("w-venue");
  var wBoatWrap = document.getElementById("w-boat-wrap");
  var wLotusL = document.getElementById("w-lotus-l");
  var wLotusR = document.getElementById("w-lotus-r");
  var wGarland = document.getElementById("w-garland");
  var wFlowersL = document.getElementById("w-flowers-l");
  var wFlowersR = document.getElementById("w-flowers-r");
  var wMist = document.getElementById("w-mist");
  var progressBar = document.getElementById("scroll-progress");

  var chapters = [
    { el: document.getElementById("ch-hero"),      inStart: -0.08, peakA: 0.0,  peakB: 0.08, outEnd: 0.16, dx: 0,  dy: -24 },
    { el: document.getElementById("ch-kutipan"),   inStart: 0.12,  peakA: 0.19, peakB: 0.25, outEnd: 0.33, dx: 30, dy: 0 },
    { el: document.getElementById("ch-mempelai"),  inStart: 0.29,  peakA: 0.36, peakB: 0.43, outEnd: 0.51, dx: -30, dy: 0 },
    { el: document.getElementById("ch-countdown"), inStart: 0.47,  peakA: 0.53, peakB: 0.59, outEnd: 0.66, dx: 0,  dy: 22 },
    { el: document.getElementById("ch-galeri"),    inStart: 0.62,  peakA: 0.68, peakB: 0.74, outEnd: 0.81, dx: 26, dy: 0 },
    { el: document.getElementById("ch-acara"),     inStart: 0.77,  peakA: 0.82, peakB: 0.88, outEnd: 0.94, dx: -24, dy: 0 },
    { el: document.getElementById("ch-rsvp"),      inStart: 0.90,  peakA: 0.95, peakB: 1.0,  outEnd: 1.08, dx: 0,  dy: 22 }
  ];

  // Camera keyframes across the ONE shared painted Moonlit Garden Sanctuary
  var camKeys = [
    { p: 0.00, sx: 0,  sy: 0,  ss: 1.04, vx: 0,  vy: 0,  vs: 0.98, gy: 0,  gs: 1.0,  mist: 0.0  }, // Hero (wide sanctuary)
    { p: 0.21, sx: -4, sy: 4,  ss: 1.18, vx: -6, vy: 8,  vs: 1.08, gy: -4, gs: 1.04, mist: 0.52 }, // Kutipan (moon & sky right)
    { p: 0.39, sx: 5,  sy: -2, ss: 1.24, vx: 5,  vy: 4,  vs: 1.16, gy: -8, gs: 1.08, mist: 0.68 }, // Mempelai (gazebo side left)
    { p: 0.56, sx: 0,  sy: -4, ss: 1.32, vx: 0,  vy: 1,  vs: 1.28, gy: -14, gs: 1.12, mist: 0.58 }, // Countdown (zoom into gazebo lantern)
    { p: 0.71, sx: -6, sy: -3, ss: 1.26, vx: -7, vy: 5,  vs: 1.18, gy: -10, gs: 1.06, mist: 0.66 }, // Galeri (pan right across garden)
    { p: 0.85, sx: 5,  sy: -6, ss: 1.28, vx: 6,  vy: -5, vs: 1.2,  gy: -16, gs: 1.1,  mist: 0.72 }, // Acara (lake edge reflection)
    { p: 1.00, sx: 0,  sy: 0,  ss: 1.08, vx: 0,  vy: 0,  vs: 1.0,  gy: 0,   gs: 1.0,  mist: 0.62 }  // RSVP & Penutup (serene pullback)
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function sampleCam(p) {
    for (var i = 0; i < camKeys.length - 1; i++) {
      var a = camKeys[i], b = camKeys[i + 1];
      if (p >= a.p && p <= b.p) {
        var t = (p - a.p) / (b.p - a.p);
        return {
          sx: lerp(a.sx, b.sx, t), sy: lerp(a.sy, b.sy, t), ss: lerp(a.ss, b.ss, t),
          vx: lerp(a.vx, b.vx, t), vy: lerp(a.vy, b.vy, t), vs: lerp(a.vs, b.vs, t),
          gy: lerp(a.gy, b.gy, t), gs: lerp(a.gs, b.gs, t), mist: lerp(a.mist, b.mist, t)
        };
      }
    }
    return camKeys[camKeys.length - 1];
  }

  var targetP = 0, smoothP = 0;
  var dockBtns = document.querySelectorAll(".dock button[data-p]");
  var gateOpenProgress = 0;
  var gateWasOpened = false;
  var autoPlay = false;
  var lastBestIdx = -1;
  var autoBtn = document.getElementById("autoplay-btn");

  function setAutoPlay(on) {
    autoPlay = !!on;
    if (autoBtn) {
      autoBtn.classList.toggle("paused", !autoPlay);
      autoBtn.textContent = autoPlay ? "❚❚ Jeda" : "▶ Putar";
      autoBtn.setAttribute("aria-label", autoPlay ? "Jeda auto play" : "Mulai auto play");
    }
  }

  if (autoBtn) {
    autoBtn.addEventListener("click", function () {
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (!autoPlay && window.scrollY >= maxScroll - 8) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      setAutoPlay(!autoPlay);
    });
  }

  // Pause auto-play gracefully when user touches/scrolls/interacts so it never fights them
  ["wheel", "touchstart", "pointerdown"].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      if (e.target && e.target.closest && (e.target.closest("#autoplay-btn") || e.target.closest("#seal"))) return;
      if (autoPlay && gateWasOpened) setAutoPlay(false);
    }, { passive: true });
  });

  function renderFrame() {
    // Auto-play gentle cinematic glide when untouched
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (autoPlay && gateWasOpened && !(lb && lb.classList.contains("open"))) {
      var nextY = (window.scrollY || window.pageYOffset || 0) + (maxScroll / 3100); // ~52s smooth full journey
      if (nextY >= maxScroll) {
        window.scrollTo(0, maxScroll);
        setAutoPlay(false);
      } else {
        window.scrollTo(0, nextY);
      }
    }

    // Smooth inertial damping so scrolling feels silky-luxury like silk!
    targetP = clamp01((window.scrollY || window.pageYOffset || 0) / maxScroll);
    smoothP += (targetP - smoothP) * 0.12;
    if (Math.abs(targetP - smoothP) < 0.0004) smoothP = targetP;

    if (gateWasOpened && gateOpenProgress < 1) {
      gateOpenProgress = Math.min(1, gateOpenProgress + 0.018);
    }

    var p = smoothP;
    if (progressBar) progressBar.style.transform = "scaleX(" + p.toFixed(4) + ")";

    // Interpolate sanctuary camera
    var cam = sampleCam(p);
    if (wSky) wSky.style.transform = "translate3d(" + cam.sx.toFixed(2) + "%, " + cam.sy.toFixed(2) + "%, 0) scale(" + cam.ss.toFixed(3) + ")";
    if (wVenue) wVenue.style.transform = "translate3d(calc(-50% + " + cam.vx.toFixed(2) + "%), " + cam.vy.toFixed(2) + "%, 0) scale(" + cam.vs.toFixed(3) + ")";
    if (wGarland) wGarland.style.transform = "translate3d(-50%, " + cam.gy.toFixed(1) + "px, 0) scale(" + cam.gs.toFixed(3) + ")";
    if (wMist) wMist.style.opacity = cam.mist.toFixed(3);

    // Ornate wedding boat glides gracefully right -> left across the lake with scroll + gentle motion
    var tNow = performance.now() * 0.001;
    var boatDrift = Math.sin(tNow * 0.28) * 10;
    var boatX = lerp(22, -32, p) + boatDrift * 0.2;
    var boatS = lerp(0.92, 1.06, Math.sin(p * Math.PI));
    var boatOp = clamp01(1 - Math.max(0, (p - 0.88) / 0.14) * 0.45);
    if (wBoatWrap) {
      wBoatWrap.style.transform = "translate3d(calc(-50% + " + boatX.toFixed(2) + "vw), " + (cam.vy * 0.4).toFixed(2) + "%, 0) scale(" + boatS.toFixed(3) + ")";
      wBoatWrap.style.opacity = boatOp.toFixed(3);
    }

    // Floating water lotus gentle parallax
    if (wLotusL) wLotusL.style.transform = "translate3d(" + lerp(0, -14, p).toFixed(1) + "px, " + lerp(0, 12, p).toFixed(1) + "px, 0)";
    if (wLotusR) wLotusR.style.transform = "scaleX(-1) translate3d(" + lerp(0, -14, p).toFixed(1) + "px, " + lerp(0, 10, p).toFixed(1) + "px, 0)";

    // Lush bottom floral corners breathe outward gently on deeper chapters
    var flShift = lerp(0, 26, Math.min(1, p * 1.4));
    var flScale = lerp(1.0, 1.12, p);
    var flOp = lerp(1.0, 0.72, Math.min(1, Math.max(0, p - 0.18) * 1.4));
    if (wFlowersL) {
      wFlowersL.style.transform = "translate3d(" + (-flShift).toFixed(1) + "px, " + (flShift * 0.4).toFixed(1) + "px, 0) scale(" + flScale.toFixed(3) + ")";
      wFlowersL.style.opacity = flOp.toFixed(3);
    }
    if (wFlowersR) {
      wFlowersR.style.transform = "scaleX(-1) translate3d(" + (-flShift).toFixed(1) + "px, " + (flShift * 0.4).toFixed(1) + "px, 0) scale(" + flScale.toFixed(3) + ")";
      wFlowersR.style.opacity = flOp.toFixed(3);
    }

    // Morph each chapter smoothly with blur + drift + opacity (stoppable anywhere!)
    var bestIdx = 0, bestOp = -1;
    chapters.forEach(function (ch, idx) {
      if (!ch.el) return;
      var op = 0, x = 0, y = 0, blur = 12, scale = 0.94;
      if (p >= ch.inStart && p <= ch.outEnd) {
        if (p < ch.peakA) {
          var tin = easeOut(clamp01((p - ch.inStart) / (ch.peakA - ch.inStart)));
          op = tin; x = lerp(ch.dx, 0, tin); y = lerp(ch.dy, 0, tin);
          blur = lerp(11, 0, tin); scale = lerp(0.95, 1, tin);
        } else if (p <= ch.peakB) {
          op = 1; x = 0; y = 0; blur = 0; scale = 1;
        } else {
          var tout = clamp01((p - ch.peakB) / (ch.outEnd - ch.peakB));
          op = 1 - tout; x = lerp(0, -ch.dx * 0.7, tout); y = lerp(0, -ch.dy * 0.7, tout);
          blur = lerp(0, 11, tout); scale = lerp(1, 1.05, tout);
        }
      }
      ch.el.style.opacity = op.toFixed(3);
      ch.el.style.filter = blur < 0.2 ? "none" : "blur(" + blur.toFixed(1) + "px)";
      ch.el.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, 0) scale(" + scale.toFixed(3) + ")";
      ch.el.classList.toggle("is-live", op > 0.35);
      if (op > bestOp) { bestOp = op; bestIdx = idx; }
    });

    // Trigger birds, falling petals & passing mist cloud on every chapter change!
    if (gateWasOpened && bestIdx !== lastBestIdx) {
      if (lastBestIdx !== -1) triggerChapterSweep(bestIdx);
      lastBestIdx = bestIdx;
    }

    // Sync active dock pill
    dockBtns.forEach(function (b) {
      var targetIdx = Number(b.getAttribute("data-ch"));
      b.classList.toggle("active", targetIdx === bestIdx);
    });

    requestAnimationFrame(renderFrame);
  }
  requestAnimationFrame(renderFrame);

  // Quick-jump Dock buttons scroll smoothly to that chapter's timeline point
  dockBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var ratio = parseFloat(btn.getAttribute("data-p")) || 0;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
    });
  });

  // ---- Music ----
  var mus = document.getElementById("mus"), audio = null, want = false, fade = null;
  if (CONFIG.musicSrc) {
    audio = new Audio(CONFIG.musicSrc); audio.loop = true; audio.volume = 0; audio.preload = "auto";
    audio.addEventListener("error", function () { if (mus) mus.hidden = true; want = false; });
  }
  function setUI(on) {
    if (!mus) return;
    mus.classList.toggle("off", !on);
    mus.setAttribute("aria-pressed", String(on));
    mus.setAttribute("aria-label", on ? "Matikan musik" : "Nyalakan musik");
  }
  function play() {
    if (!audio) return;
    var p = audio.play();
    (p && p.then ? p : Promise.resolve()).then(function () {
      want = true; setUI(true); clearInterval(fade);
      fade = setInterval(function () { if (audio.volume < 0.45) audio.volume = Math.min(0.5, audio.volume + 0.05); else clearInterval(fade); }, 200);
    }).catch(function () { want = false; setUI(false); });
  }
  function pause() { if (!audio) return; clearInterval(fade); audio.pause(); want = false; setUI(false); }
  if (mus) mus.addEventListener("click", function () { if (audio) audio.paused ? play() : pause(); });
  document.addEventListener("visibilitychange", function () {
    if (!audio) return;
    if (document.hidden) audio.pause(); else if (want) audio.play().catch(function () {});
  });

  // ---- Gate Opening ----
  var gate = document.getElementById("gate");
  var chaptersWrap = document.getElementById("chapters");
  var dock = document.getElementById("dock");
  var opening = false;

  document.getElementById("seal").addEventListener("click", function () {
    if (opening) return;
    opening = true;
    gate.classList.add("open");
    if (audio && !audio.error) { if (mus) mus.hidden = false; play(); }
    buildGallery();

    setTimeout(function () {
      gateWasOpened = true;
      chaptersWrap.classList.add("show");
    }, 650);

    setTimeout(function () {
      gate.classList.add("done");
      document.body.classList.remove("locked");
      if (dock) dock.classList.add("show");
      if (autoBtn) { autoBtn.hidden = false; setAutoPlay(true); }
      triggerChapterSweep(0);
    }, 1850);
  });
})();
