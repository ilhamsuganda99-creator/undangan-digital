/* ====== EDIT BAGIAN INI ====== */
var CONFIG = {
  lat: -5.44819,
  lng: 104.83820,
  plusCode: "HR2Q+P7G",
  addressText: "Dusun Neglasari, Pekon Tanjung Agung, Kecamatan Pugung, Kabupaten Tanggamus, Lampung",
  waNumber: "6285773635232",
  coupleShort: "Ilham & Mariatul",
  // Isi tanggal pasti format "YYYY-MM-DDTHH:MM:SS+07:00" jika sudah fix.
  // Selama kosong, hitung mundur akan otomatis menuju estimasi awal Mei 2027.
  countdownTarget: "",
  couple: {
    groom: {
      fullName: "Ilham Suganda",
      role: "Mempelai Pria",
      parents: "Putra dari Bapak ... & Ibu ...",
      photo: "assets/groom.png", // opsional, otomatis pakai inisial jika belum ada
      initials: "IS"
    },
    bride: {
      fullName: "Mariatul Kiptiyah",
      role: "Mempelai Wanita",
      parents: "Putri dari Bapak ... & Ibu ...",
      photo: "assets/bride.png", // opsional, otomatis pakai inisial jika belum ada
      initials: "MK"
    }
  },
  events: [
    { title: "Akad Nikah", icon: "✦", date: "", start: "", end: "" },
    { title: "Resepsi",    icon: "❖", date: "", start: "", end: "" }
  ],
  // Isi data rekening/e-wallet saat siap ditampilkan.
  gifts: [
    // { bank: "BCA", number: "1234567890", name: "Ilham Suganda" },
    // { bank: "DANA", number: "085773635232", name: "Mariatul Kiptiyah" }
  ],
  musicSrc: "musik.mp3",
  heroPhoto: "foto/1.JPG",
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

  // Helper Toast
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label + " berhasil disalin");
      }).catch(function () {
        fallbackCopy(text, label);
      });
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
    try {
      document.execCommand("copy");
      showToast(label + " berhasil disalin");
    } catch (err) {
      showToast("Gagal menyalin, salin manual ya");
    }
    document.body.removeChild(ta);
  }

  // ---- Auto-detect optional PNG assets (tanpa broken icon) ----
  function initOptionalPngs() {
    var slots = document.querySelectorAll("img[data-optional-src]");
    slots.forEach(function (img) {
      var src = img.getAttribute("data-optional-src");
      if (!src) return;
      var probe = new Image();
      probe.onload = function () {
        img.src = src;
        img.classList.add("is-ready");
        var parentGroup = img.getAttribute("data-ready-parent-class");
        if (parentGroup && img.parentElement) {
          img.parentElement.classList.add(parentGroup);
        }
        var fallbackId = img.getAttribute("data-hide-fallback");
        if (fallbackId) {
          var fb = document.getElementById(fallbackId);
          if (fb) fb.style.display = "none";
        }
      };
      probe.onerror = function () {
        // Biarkan tersembunyi rapi jika file PNG belum disuplai
      };
      probe.src = src;
    });
  }
  initOptionalPngs();

  // ---- Hero Photo ----
  var heroImg = document.getElementById("hero-photo");
  if (heroImg && CONFIG.heroPhoto) {
    heroImg.src = CONFIG.heroPhoto;
  }

  // ---- Mempelai Info ----
  if (CONFIG.couple) {
    var g = CONFIG.couple.groom;
    var b = CONFIG.couple.bride;
    var gName = document.getElementById("groom-name");
    var gPar = document.getElementById("groom-parents");
    var gInit = document.getElementById("groom-initials");
    var bName = document.getElementById("bride-name");
    var bPar = document.getElementById("bride-parents");
    var bInit = document.getElementById("bride-initials");

    if (gName) gName.textContent = g.fullName;
    if (gPar) gPar.textContent = g.parents;
    if (gInit) gInit.textContent = g.initials;
    if (bName) bName.textContent = b.fullName;
    if (bPar) bPar.textContent = b.parents;
    if (bInit) bInit.textContent = b.initials;
  }

  // ---- Peta & Copy Alamat ----
  var map = document.getElementById("map");
  if (map && CONFIG.lat !== null && CONFIG.lng !== null) {
    map.href = "https://www.google.com/maps?q=" + CONFIG.lat + "," + CONFIG.lng;
    map.removeAttribute("aria-disabled");
    var mapNote = document.getElementById("mapnote");
    if (mapNote) {
      mapNote.textContent = "Lokasi mengarah ke titik koordinat (" + CONFIG.plusCode + ").";
    }
  }

  var copyAddrBtn = document.getElementById("copy-addr");
  if (copyAddrBtn) {
    copyAddrBtn.addEventListener("click", function () {
      copyText(CONFIG.addressText, "Alamat");
    });
  }

  // ---- Acara ----
  var MON = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var DAY = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(s) {
    var a = s.split("-");
    var d = new Date(+a[0], +a[1] - 1, +a[2]);
    return DAY[d.getDay()] + ", " + (+a[2]) + " " + MON[+a[1] - 1] + " " + a[0];
  }
  function fmtTime(e) {
    return e.start ? e.start.replace(":", ".") + (e.end ? " \u2013 " + e.end.replace(":", ".") : "") + " WIB" : "";
  }
  function calLink(e) {
    var d = e.date.replace(/-/g, "");
    var s = (e.start || "09:00").split(":");
    var en = e.end ? e.end.split(":") : [p2(+s[0] + 2), s[1]];
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      encodeURIComponent(e.title + " " + CONFIG.coupleShort) +
      "&dates=" + d + "T" + s[0] + s[1] + "00/" + d + "T" + en[0] + en[1] +
      "00&ctz=Asia/Jakarta&location=" + encodeURIComponent(CONFIG.addressText);
  }

  var evBox = document.getElementById("events");
  var firstDated = null;
  if (evBox) {
    (CONFIG.events || []).forEach(function (e) {
      var h = '<div class="ev reveal"><div class="ev-icon" aria-hidden="true">' + (e.icon || "✦") + '</div><h3>' + e.title + '</h3>';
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
    var hdate = document.getElementById("hdate");
    if (hdate) {
      hdate.innerHTML = '<strong>' + fmtDate(firstDated.date) + '</strong><em>' + (fmtTime(firstDated) || "Jam menyusul") + '</em>';
    }
  }

  // ---- Countdown ----
  var cdTargetStr = CONFIG.countdownTarget || (firstDated ? firstDated.date + "T" + (firstDated.start || "08:00") + ":00+07:00" : "2027-05-01T08:00:00+07:00");
  var cdTarget = new Date(cdTargetStr).getTime();
  var cdNote = document.getElementById("cd-note");
  if (cdNote && !CONFIG.countdownTarget && !firstDated) {
    cdNote.textContent = "Estimasi awal Mei 2027 — tanggal pasti akan segera diumumkan.";
  }

  function updateCountdown() {
    var now = Date.now();
    var diff = Math.max(0, cdTarget - now);
    var days = Math.floor(diff / 86400000);
    var hrs = Math.floor((diff % 86400000) / 3600000);
    var mins = Math.floor((diff % 3600000) / 60000);
    var secs = Math.floor((diff % 60000) / 1000);

    var dEl = document.getElementById("cd-days");
    var hEl = document.getElementById("cd-hours");
    var mEl = document.getElementById("cd-mins");
    var sEl = document.getElementById("cd-secs");
    if (dEl) dEl.textContent = p2(days);
    if (hEl) hEl.textContent = p2(hrs);
    if (mEl) mEl.textContent = p2(mins);
    if (sEl) {
      var nextSec = p2(secs);
      if (sEl.textContent !== nextSec) {
        sEl.textContent = nextSec;
        sEl.classList.remove("tick");
        void sEl.offsetWidth;
        sEl.classList.add("tick");
      }
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---- Galeri Marquee + Lightbox ----
  var galleryUrls = [];
  var currentLbIndex = 0;

  function buildGallery() {
    var box = document.getElementById("gal-rows");
    var bg = document.getElementById("gal-bg");
    var urls = Array.isArray(CONFIG.photos) ? CONFIG.photos : [];
    var loaded = [];
    var finished = 0;

    if (!box) return;
    if (!urls.length) {
      renderGallery([]);
      return;
    }

    urls.forEach(function (path, index) {
      var img = new Image();
      var resolvedUrl;
      try {
        resolvedUrl = new URL(path, document.baseURI).href;
      } catch (err) {
        finishOne();
        return;
      }
      img.onload = function () {
        loaded.push({ url: resolvedUrl, index: index });
        finishOne();
      };
      img.onerror = function () {
        finishOne();
      };
      img.src = resolvedUrl;
    });

    function finishOne() {
      finished++;
      if (finished !== urls.length) return;
      loaded.sort(function (a, b) { return a.index - b.index; });
      galleryUrls = loaded.map(function (item) { return item.url; });
      renderGallery(galleryUrls.slice());
    }

    function renderGallery(list) {
      var demo = list.length === 0;
      if (demo) {
        for (var k = 1; k <= 8; k++) list.push(null);
        if (bg) bg.style.backgroundImage = "";
      } else {
        if (bg) bg.style.backgroundImage = 'url("' + list[0] + '")';
        while (list.length < 6) list = list.concat(list);
      }

      var half = Math.ceil(list.length / 2);
      var second = list.slice(half).concat(list.slice(0, half)).reverse();

      box.innerHTML =
        makeGalleryRow(list, 232, Math.max(28, list.length * 7), false) +
        makeGalleryRow(second, 168, Math.max(28, second.length * 9), true);

      box.querySelectorAll("button.ph[data-src]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var src = btn.getAttribute("data-src");
          var idx = galleryUrls.indexOf(src);
          openLightbox(idx >= 0 ? idx : 0);
        });
      });
    }

    function makeGalleryRow(list, height, duration, reverse) {
      var cards = list.map(function (url) {
        if (!url) {
          return '<div class="ph"><div class="dm">foto</div></div>';
        }
        return '<button type="button" class="ph" data-src="' + url + '" aria-label="Perbesar foto">' +
          '<img src="' + url + '" alt="Foto perjalanan Ilham dan Mariatul" loading="lazy" decoding="async"></button>';
      }).join("");
      return '<div class="mq' + (reverse ? ' rev' : '') + '"><div class="trk" style="--h:' + height + 'px;--d:' + duration + 's">' + cards + cards + '</div></div>';
    }
  }

  // Lightbox Controls
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCount = document.getElementById("lb-count");

  function openLightbox(index) {
    if (!lb || !galleryUrls.length) return;
    currentLbIndex = index;
    updateLightbox();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
  }

  function updateLightbox() {
    if (!lbImg || !galleryUrls.length) return;
    lbImg.src = galleryUrls[currentLbIndex];
    if (lbCount) lbCount.textContent = (currentLbIndex + 1) + " / " + galleryUrls.length;
  }

  if (lb) {
    document.getElementById("lb-close").addEventListener("click", closeLightbox);
    document.getElementById("lb-prev").addEventListener("click", function () {
      currentLbIndex = (currentLbIndex - 1 + galleryUrls.length) % galleryUrls.length;
      updateLightbox();
    });
    document.getElementById("lb-next").addEventListener("click", function () {
      currentLbIndex = (currentLbIndex + 1) % galleryUrls.length;
      updateLightbox();
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        currentLbIndex = (currentLbIndex - 1 + galleryUrls.length) % galleryUrls.length;
        updateLightbox();
      }
      if (e.key === "ArrowRight") {
        currentLbIndex = (currentLbIndex + 1) % galleryUrls.length;
        updateLightbox();
      }
    });
  }

  // ---- Amplop Digital ----
  var giftToggle = document.getElementById("gift-toggle");
  var giftPanel = document.getElementById("gift-panel");
  if (giftPanel && Array.isArray(CONFIG.gifts) && CONFIG.gifts.length > 0) {
    giftPanel.innerHTML = CONFIG.gifts.map(function (g) {
      return '<div class="gift-card"><div><div class="gift-bank">' + g.bank +
        '</div><div class="gift-num">' + g.number +
        '</div><div class="gift-name">a.n. ' + g.name +
        '</div></div><button type="button" class="gift-copy" data-copy="' + g.number + '">Salin Nomor</button></div>';
    }).join("");
    giftPanel.querySelectorAll(".gift-copy").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyText(btn.getAttribute("data-copy"), "Nomor rekening");
      });
    });
  } else if (giftPanel) {
    giftPanel.innerHTML = '<div class="gift-card"><div><div class="gift-bank">Segera Hadir</div><div class="gift-name">Informasi amplop digital akan segera ditambahkan.</div></div></div>';
  }

  if (giftToggle && giftPanel) {
    giftToggle.addEventListener("click", function () {
      var isHidden = giftPanel.hasAttribute("hidden");
      if (isHidden) {
        giftPanel.removeAttribute("hidden");
        giftToggle.textContent = "Sembunyikan Tanda Kasih";
      } else {
        giftPanel.setAttribute("hidden", "");
        giftToggle.textContent = "Lihat Tanda Kasih";
      }
    });
  }

  // ---- RSVP & Wish Wall (localStorage + WhatsApp) ----
  var STORAGE_KEY = "undangan_ilham_maya_wishes_v1";
  var wishListEl = document.getElementById("wish-list");

  function loadWishes() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (err) {}
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function renderWishes() {
    if (!wishListEl) return;
    var list = loadWishes();
    if (!list.length) {
      wishListEl.innerHTML = '<p class="wish-empty">Jadilah yang pertama mengirimkan doa &amp; ucapan untuk Ilham &amp; Mariatul.</p>';
      return;
    }
    wishListEl.innerHTML = list.map(function (item) {
      var isYes = item.status === "Hadir";
      return '<div class="wish-item"><div class="wish-head"><span class="wish-name">' +
        escapeHtml(item.name) + '</span><span class="wish-badge' + (isYes ? ' yes' : '') + '">' +
        escapeHtml(item.status) + '</span></div><p class="wish-msg">' + escapeHtml(item.message) + '</p></div>';
    }).join("");
  }
  renderWishes();

  function waUrl(msg) {
    var t = encodeURIComponent(msg);
    return CONFIG.waNumber ? "https://wa.me/" + CONFIG.waNumber + "?text=" + t : "https://wa.me/?text=" + t;
  }

  var rsvpForm = document.getElementById("rsvp-form");
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("rsvp-name").value || "").trim() || guest;
      var status = document.getElementById("rsvp-status").value;
      var count = document.getElementById("rsvp-count").value;
      var message = (document.getElementById("rsvp-msg").value || "").trim();

      if (message) {
        var list = loadWishes();
        list.unshift({ name: name, status: status, count: count, message: message, ts: Date.now() });
        saveWishes(list.slice(0, 50));
        renderWishes();
      }

      var waText = "Halo, saya " + name + ". Konfirmasi kehadiran: " + status +
        (status === "Hadir" ? " (" + count + " orang)" : "") +
        " untuk pernikahan " + CONFIG.coupleShort + "." +
        (message ? "\n\nDoa & ucapan: " + message : "");

      showToast("Ucapan tersimpan! Membuka WhatsApp...");
      launchConfetti();
      setTimeout(function () {
        window.open(waUrl(waText), "_blank", "noopener");
      }, 650);

      document.getElementById("rsvp-msg").value = "";
    });
  }

  // ---- Subtle Floating Gold-Dust Particles ----
  function initParticles() {
    var canvas = document.getElementById("petals");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = canvas.getContext("2d");
    var w, h;
    var dots = [];
    var count = 26;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (var i = 0; i < count; i++) {
      dots.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.1,
        vy: 0.18 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        a: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      dots.forEach(function (d) {
        d.y += d.vy;
        d.x += d.vx + Math.sin(d.phase) * 0.15;
        d.phase += 0.015;
        if (d.y > h + 10) { d.y = -10; d.x = Math.random() * w; }
        if (d.x > w + 10) d.x = -10;
        if (d.x < -10) d.x = w + 10;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(223, 197, 148, " + d.a + ")";
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  initParticles();

  // ---- 3D Z-Depth Scene Engine ("Masuk ke Dalam") + 4-Layer World Parallax ----
  var scenes = Array.prototype.slice.call(document.querySelectorAll("main.stage .scene"));
  var dotsWrap = document.getElementById("scene-dots");
  var progressBar = document.getElementById("scroll-progress");
  var world = document.getElementById("world");
  var wSky = document.getElementById("w-sky");
  var wVenue = document.getElementById("w-venue");
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentScene = 0;
  var isTransitioning = false;
  var gateOpened = false;

  function updateWorldDepth() {
    if (!world || !scenes.length) return;
    var activeTheme = scenes[currentScene] ? scenes[currentScene].getAttribute("data-theme") : "hero";

    world.classList.remove("deep", "deep-dark", "deep-light");
    if (currentScene >= 1) {
      world.classList.add("deep");
    }
    if (activeTheme === "dark") {
      world.classList.add("deep-dark");
    } else if (activeTheme === "light") {
      world.classList.add("deep-light");
    }

    // Spatial camera coordinates (pan left / right / depth across the ONE shared sanctuary!)
    var camera = [
      { sx: 0,  sy: 0,  ss: 1.12, vx: 0,  vy: 0,  vs: 0.98 }, // 0 Hero (Center sanctuary)
      { sx: -4, sy: -1, ss: 1.18, vx: -5, vy: 2,  vs: 1.06 }, // 1 Kutipan (Pan RIGHT)
      { sx: 4,  sy: -2, ss: 1.2,  vx: 5,  vy: 4,  vs: 1.08 }, // 2 Mempelai (Pan LEFT)
      { sx: 0,  sy: -3, ss: 1.24, vx: 0,  vy: 6,  vs: 1.12 }, // 3 Countdown (Depth center)
      { sx: -5, sy: -2, ss: 1.22, vx: -6, vy: 5,  vs: 1.1  }, // 4 Galeri (Pan RIGHT)
      { sx: 5,  sy: -2, ss: 1.22, vx: 6,  vy: 5,  vs: 1.12 }, // 5 Detail Acara (Pan LEFT)
      { sx: -4, sy: -3, ss: 1.24, vx: -4, vy: 7,  vs: 1.14 }, // 6 Amplop (Pan RIGHT)
      { sx: 0,  sy: -4, ss: 1.26, vx: 0,  vy: 8,  vs: 1.16 }  // 7 RSVP & Penutup (Center)
    ];
    var cam = camera[currentScene] || camera[0];

    if (!prefersReduced) {
      if (wSky) {
        wSky.style.transform = "translate3d(" + cam.sx + "%, " + cam.sy + "%, 0) scale(" + cam.ss + ")";
      }
      if (wVenue) {
        wVenue.style.transform = "translate3d(calc(-50% + " + cam.vx + "%), " + cam.vy + "%, 0) scale(" + cam.vs + ")";
      }
    }
  }

  // Build vertical progress dots
  if (dotsWrap && scenes.length) {
    dotsWrap.innerHTML = scenes.map(function (sc, idx) {
      var label = sc.getAttribute("data-label") || ("Babak " + (idx + 1));
      return '<button type="button" class="scene-dot' + (idx === 0 ? ' active' : '') +
        '" data-idx="' + idx + '" aria-label="Ke ' + label + '" title="' + label + '"></button>';
    }).join("");
    dotsWrap.querySelectorAll(".scene-dot").forEach(function (dot) {
      dot.addEventListener("click", function () {
        goToScene(Number(dot.getAttribute("data-idx")));
      });
    });
  }

  function revealSceneChildren(sceneEl, show) {
    var items = sceneEl.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-zoom");
    items.forEach(function (el) {
      if (show) el.classList.add("in");
      else el.classList.remove("in");
    });
  }

  function updateProgressUI() {
    if (progressBar && scenes.length) {
      var ratio = (currentScene + 1) / scenes.length;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (dotsWrap) {
      dotsWrap.querySelectorAll(".scene-dot").forEach(function (dot, i) {
        dot.classList.toggle("active", i === currentScene);
      });
    }
    var activeId = scenes[currentScene] ? scenes[currentScene].id : "";
    document.querySelectorAll(".dock a[data-scene-target]").forEach(function (a) {
      var target = a.getAttribute("data-scene-target");
      a.classList.toggle("active", target === activeId);
    });
  }

  function goToScene(nextIdx) {
    if (!scenes.length) return;
    nextIdx = Math.max(0, Math.min(scenes.length - 1, nextIdx));
    if (nextIdx === currentScene || isTransitioning) return;

    isTransitioning = true;
    currentScene = nextIdx;

    scenes.forEach(function (sc, i) {
      sc.classList.remove("before", "active", "after");
      if (i < currentScene) {
        sc.classList.add("before");
        revealSceneChildren(sc, false);
      } else if (i === currentScene) {
        sc.classList.add("active");
        var inner = sc.querySelector(".scene-inner");
        if (inner) inner.scrollTop = 0;
        setTimeout(function () { revealSceneChildren(sc, true); }, 180);
      } else {
        sc.classList.add("after");
        revealSceneChildren(sc, false);
      }
    });

    updateProgressUI();
    updateWorldDepth();

    setTimeout(function () {
      isTransitioning = false;
    }, prefersReduced ? 50 : 1150);
  }

  function canInnerScroll(dir) {
    var sc = scenes[currentScene];
    if (!sc) return false;
    var inner = sc.querySelector(".scene-inner");
    if (!inner) return false;
    var maxScroll = inner.scrollHeight - inner.clientHeight;
    if (maxScroll <= 6) return false;
    if (dir > 0) return inner.scrollTop < maxScroll - 6;
    if (dir < 0) return inner.scrollTop > 6;
    return false;
  }

  // Next-scene cue buttons inside each scene
  document.querySelectorAll("[data-goto-next]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      goToScene(currentScene + 1);
    });
  });

  // Dock quick jump links
  document.querySelectorAll(".dock a[data-scene-target]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var targetId = a.getAttribute("data-scene-target");
      var idx = scenes.findIndex(function (sc) { return sc.id === targetId; });
      if (idx >= 0) goToScene(idx);
    });
  });

  // Mouse wheel navigation (debounced)
  var wheelLock = 0;
  window.addEventListener("wheel", function (e) {
    if (!gateOpened || (lb && lb.classList.contains("open"))) return;
    if (Math.abs(e.deltaY) < 18) return;
    var dir = e.deltaY > 0 ? 1 : -1;
    if (canInnerScroll(dir)) return;
    var now = Date.now();
    if (now - wheelLock < 1100) return;
    wheelLock = now;
    goToScene(currentScene + dir);
  }, { passive: true });

  // Touch swipe navigation for mobile
  var touchStartY = 0;
  var touchStartX = 0;
  window.addEventListener("touchstart", function (e) {
    if (!gateOpened || !e.touches.length) return;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  window.addEventListener("touchend", function (e) {
    if (!gateOpened || (lb && lb.classList.contains("open")) || !e.changedTouches.length) return;
    // Ignore horizontal marquee swipes inside gallery photos
    if (e.target.closest && e.target.closest(".mq")) return;
    var dy = touchStartY - e.changedTouches[0].clientY;
    var dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dy) < 48 || Math.abs(dy) < Math.abs(dx)) return;
    var dir = dy > 0 ? 1 : -1;
    if (canInnerScroll(dir)) return;
    goToScene(currentScene + dir);
  }, { passive: true });

  // Keyboard navigation
  document.addEventListener("keydown", function (e) {
    if (!gateOpened || (lb && lb.classList.contains("open"))) return;
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      goToScene(currentScene + 1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      goToScene(currentScene - 1);
    }
  });

  function observeReveals() {
    if (scenes[0]) revealSceneChildren(scenes[0], true);
    updateProgressUI();
    updateWorldDepth();
  }

  function initDockSpy() {
    updateProgressUI();
  }

  // ---- Classy Champagne Gold Confetti Burst (RSVP Celebration) ----
  function launchConfetti() {
    if (prefersReduced) return;
    var canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var palette = ["#c9a96e", "#dfc594", "#9cb9d6", "#f5efe2", "#ffffff"];
    var pieces = [];
    for (var i = 0; i < 64; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 3 + Math.random() * 6;
      pieces.push({
        x: canvas.width / 2,
        y: canvas.height * 0.55,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        color: palette[i % palette.length],
        life: 1
      });
    }
    var frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var alive = false;
      pieces.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.rot += p.vr;
        p.life -= 0.012;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      frame++;
      if (alive && frame < 130) {
        requestAnimationFrame(step);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(step);
  }

  // ---- Music ----
  var mus = document.getElementById("mus");
  var audio = null;
  var want = false;
  var fade = null;

  if (CONFIG.musicSrc) {
    audio = new Audio(CONFIG.musicSrc);
    audio.loop = true;
    audio.volume = 0;
    audio.preload = "auto";
    audio.addEventListener("error", function () {
      if (mus) mus.hidden = true;
      want = false;
    });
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
      want = true;
      setUI(true);
      clearInterval(fade);
      fade = setInterval(function () {
        if (audio.volume < 0.45) {
          audio.volume = Math.min(0.5, audio.volume + 0.05);
        } else {
          clearInterval(fade);
        }
      }, 200);
    }).catch(function () {
      want = false;
      setUI(false);
    });
  }

  function pause() {
    if (!audio) return;
    clearInterval(fade);
    audio.pause();
    want = false;
    setUI(false);
  }

  if (mus) {
    mus.addEventListener("click", function () {
      if (!audio) return;
      audio.paused ? play() : pause();
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (!audio) return;
    if (document.hidden) { audio.pause(); }
    else if (want) { audio.play().catch(function () {}); }
  });

  function startMusic() {
    if (audio && !audio.error) {
      if (mus) mus.hidden = false;
      play();
    }
  }

  // ---- Gate Opening ----
  var gate = document.getElementById("gate");
  var main = document.getElementById("main");
  var dock = document.getElementById("dock");
  var opening = false;

  document.getElementById("seal").addEventListener("click", function () {
    if (opening) return;
    opening = true;

    gate.classList.add("open");
    startMusic();
    buildGallery();

    setTimeout(function () {
      if (world) {
        world.classList.add("awake");
        world.classList.add("parted");
      }
      main.classList.add("show");
      observeReveals();
    }, 650);

    setTimeout(function () {
      gate.classList.add("done");
    }, 1850);

    setTimeout(function () {
      gateOpened = true;
      document.body.classList.remove("locked");
      if (dock) dock.classList.add("show");
      if (dotsWrap) dotsWrap.classList.add("show");
      initDockSpy();
    }, 2200);
  });
})();
