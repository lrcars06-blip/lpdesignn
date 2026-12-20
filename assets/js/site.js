/* LP Design · comportements du site (aucune dépendance externe) */
(function () {
  "use strict";
  const C = window.CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.documentElement.classList.add("js");

  /* ---------- Aperçu : local, aperçu Vercel de branche ou ?apercu ---------- */
  const host = location.hostname;
  const isPreview = host === "localhost" || host === "127.0.0.1" || host === "" ||
    host.includes("-git-") || new URLSearchParams(location.search).has("apercu");

  /* ---------- Année, coordonnées ---------- */
  $("#year").textContent = new Date().getFullYear();
  if (C.whatsapp) {
    const wa = "https://wa.me/" + C.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent("Bonjour, je souhaite un site internet pour mon activité.");
    const a = $("#directWa"); a.hidden = false; a.href = wa;
    const f = $("#waFloat"); f.hidden = false; f.href = wa;
  }
  if (C.phone || C.email || C.whatsapp) {
    $("#direct").hidden = false;
    if (C.phone) { const a = $("#directPhone"); a.hidden = false; a.href = "tel:" + C.phone; a.textContent = C.phoneDisplay || C.phone; }
    if (C.email) { const a = $("#directMail"); a.hidden = false; a.href = "mailto:" + C.email; a.textContent = C.email; }
  }

  /* ---------- Espace client : lien réel quand il existe ---------- */
  if (C.espaceUrl) {
    $$("[data-espace-link]").forEach(a => { a.href = C.espaceUrl; });
    const b = $("#espaceBadge"); if (b) b.hidden = true;
  }

  /* ---------- TVA ---------- */
  const vat = C.legal && C.legal.vat;
  if (vat) $("#vatNote").textContent = "Prix en euros hors taxes. " + vat + ".";

  /* ---------- Qui je suis ---------- */
  const ab = C.about || {};
  if (ab.name) $$("[data-name]").forEach(e => e.textContent = ab.name);
  if (ab.bio) { const b = $("#aboutBio"); b.textContent = ""; ab.bio.split(/\n\s*\n/).forEach(t => { const p = document.createElement("p"); p.textContent = t.trim(); b.appendChild(p); }); }
  if (ab.photo) $$("[data-portrait]").forEach(box => {
    const img = new Image(); img.src = ab.photo; img.alt = box.id ? "Portrait de " + (ab.name || "LP Design") : "";
    img.width = 800; img.height = 1000; img.loading = box.id ? "lazy" : "eager";
    box.textContent = ""; box.appendChild(img); box.classList.add("has-photo");
  });
  else if (isPreview) { const lp = $("#aboutPhoto"); if (lp) lp.dataset.hint = "Aperçu · votre photo ici (config.js)"; }

  /* ---------- Mentions légales ---------- */
  (function () {
    const dlg = $("#legalDialog"); if (!dlg) return;
    const L = C.legal || {}, contact = [C.email, C.phoneDisplay || C.phone].filter(Boolean).join(" · ");
    const values = { owner: L.owner, status: L.status, siret: L.siret, address: L.address, host: L.host, vat: L.vat, contact };
    const missing = new Set();
    $$("[data-legal-field]", dlg).forEach(el => {
      const k = el.dataset.legalField, v = values[k];
      if (v) el.textContent = v; else { el.textContent = "à compléter"; el.classList.add("todo"); missing.add(k); }
    });
    if (missing.size) console.warn("Mentions légales incomplètes (assets/js/config.js) :", [...missing].join(", "));
    const open = which => {
      $("#legal-mentions").hidden = which !== "mentions"; $("#legal-confidentialite").hidden = which !== "confidentialite";
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    };
    $$("[data-legal]").forEach(b => b.addEventListener("click", () => open(b.dataset.legal)));
    $("#legalClose").addEventListener("click", () => dlg.close ? dlg.close() : dlg.removeAttribute("open"));
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  })();

  /* ---------- Avis ---------- */
  (function () {
    const valid = t => t && t.quote && t.name;
    let list = (C.testimonials || []).filter(valid), placeholder = false;
    if (!list.length && isPreview) { list = (C.placeholderTestimonials || []).filter(valid); placeholder = true; }
    if (!list.length) return;
    const grid = $("#avisGrid");
    list.forEach(t => {
      const f = document.createElement("figure"); f.className = "avis-card reveal" + (placeholder ? " is-placeholder" : "");
      const s = document.createElement("div"); s.className = "stars"; s.setAttribute("aria-label", (t.stars || 5) + " sur 5");
      s.textContent = "★".repeat(Math.max(1, Math.min(5, t.stars || 5)));
      const q = document.createElement("blockquote"); q.textContent = "« " + t.quote + " »";
      const c = document.createElement("figcaption"); const b = document.createElement("b"); b.textContent = t.name;
      const r = document.createElement("span"); r.textContent = t.role || "";
      c.append(b, r); f.append(s, q, c); grid.appendChild(f);
    });
    if (placeholder) {
      const n = document.createElement("p"); n.className = "placeholder-note";
      n.textContent = "Aperçu uniquement : exemples de mise en page, invisibles en production. Remplissez CONFIG.testimonials avec de vrais avis.";
      grid.before(n);
    }
    $("#avis").hidden = false;
  })();

  /* ---------- Plausible ---------- */
  if (C.plausibleDomain) {
    const s = document.createElement("script"); s.defer = true; s.src = "https://plausible.io/js/script.js"; s.dataset.domain = C.plausibleDomain;
    document.head.appendChild(s);
  }

  /* ---------- Navigation ---------- */
  (function () {
    const nav = $("#nav"), btn = $("#navBurger"), menu = $("#navMenu");
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    const set = open => {
      nav.classList.toggle("is-open", open); menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    };
    btn.addEventListener("click", () => set(menu.hidden));
    menu.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
    document.addEventListener("click", e => { if (!menu.hidden && !nav.contains(e.target)) set(false); });
  })();

  /* ---------- Apparition au défilement ---------- */
  (function () {
    const els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((e, i) => { e.style.setProperty("--d", (i % 4) * 70 + "ms"); io.observe(e); });
    // Les avis ajoutés après coup
    new MutationObserver(() => $$(".reveal:not(.is-in)").forEach(e => io.observe(e))).observe($("#avisGrid"), { childList: true });
  })();

  /* ---------- Hero : profondeur au mouvement de la souris ---------- */
  (function () {
    const v = $("#heroVisual"); if (!v || reduceMotion || !finePointer) return;
    const layers = $$("[data-depth]", v);
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach(l => { const d = +l.dataset.depth; l.style.translate = (cx * d).toFixed(2) + "px " + (cy * d).toFixed(2) + "px"; });
      v.style.setProperty("--rx", (-cy * 6).toFixed(2) + "deg"); v.style.setProperty("--ry", (cx * 8).toFixed(2) + "deg");
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    window.addEventListener("pointermove", e => {
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  })();

  /* ---------- Texte tapé (exemples) ---------- */
  function typeInto(el, done) {
    const text = el.dataset.type || "";
    if (reduceMotion) { el.textContent = text; done && done(); return; }
    let i = 0; el.textContent = "";
    const step = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(step, 45 + Math.random() * 50); else done && done(); };
    step();
  }
  (function () {
    const els = $$(".typed[data-type]"); if (!("IntersectionObserver" in window)) { els.forEach(e => e.textContent = e.dataset.type); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting && !en.target.dataset.done) { en.target.dataset.done = "1"; typeInto(en.target); }
    }), { threshold: 0.6 });
    els.forEach(e => io.observe(e));
  })();

  /* ---------- Réalisations : index + aperçu qui suit la souris ---------- */
  (function () {
    const list = C.projects || [], ol = $("#worksIndex"); if (!ol) return;
    $("#worksTotal").textContent = list.length;
    const src = p => "assets/img/realisations/" + p.img + ".webp";
    list.forEach((p, i) => {
      const li = document.createElement("li");
      const a = document.createElement("a"); a.href = p.url; a.target = "_blank"; a.rel = "noopener"; a.dataset.img = src(p);
      a.setAttribute("aria-label", p.name + ", " + p.job + (p.city ? ", " + p.city : "") + " : voir le site (nouvel onglet)");
      const n = document.createElement("span"); n.className = "ix-n"; n.textContent = String(i + 1).padStart(2, "0");
      const b = document.createElement("b"); b.className = "ix-name"; b.textContent = p.name;
      const m = document.createElement("span"); m.className = "ix-meta"; m.textContent = p.job + (p.city ? " · " + p.city : "");
      const th = new Image(); th.className = "ix-thumb"; th.src = src(p); th.loading = "lazy"; th.decoding = "async"; th.width = 960; th.height = 600;
      th.alt = "Page d'accueil du site " + p.name;
      const ar = document.createElement("span"); ar.className = "ix-go"; ar.textContent = "↗"; ar.setAttribute("aria-hidden", "true");
      a.append(n, b, m, th, ar); li.appendChild(a); ol.appendChild(li);
    });
    const peek = $("#peek"), pimg = $("#peekImg"); if (!peek || !finePointer || reduceMotion) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    const tick = () => {
      cx += (x - cx) * 0.14; cy += (y - cy) * 0.14;
      peek.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) rotate(" + ((x - cx) * 0.04).toFixed(2) + "deg)";
      raf = on || Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    ol.addEventListener("pointermove", e => {
      const a = e.target.closest("a"); x = e.clientX; y = e.clientY;
      if (a) { if (pimg.getAttribute("src") !== a.dataset.img) pimg.src = a.dataset.img; if (!on) { cx = x; cy = y; } on = true; peek.classList.add("is-on"); }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    ol.addEventListener("pointerleave", () => { on = false; peek.classList.remove("is-on"); });
  })();

  /* ---------- Hero : mur des réalisations ---------- */
  (function () {
    const wall = $("#wall"), list = C.projects || []; if (!wall || !list.length) return;
    const cols = window.matchMedia("(max-width: 760px)").matches ? 3 : 5;
    for (let c = 0; c < cols; c++) {
      const col = document.createElement("div"); col.className = "wall-col";
      let items = list.filter((_, i) => i % cols === c);
      while (items.length && items.length < 6) items = items.concat(items);
      [...items, ...items].forEach((p, k) => {
        const im = new Image(); im.src = "assets/img/realisations/" + p.img + ".webp"; im.alt = ""; im.width = 960; im.height = 600; im.decoding = "async";
        if (k === 0 && c === 0) im.fetchPriority = "high";
        col.appendChild(im);
      });
      col.style.setProperty("--dur", (38 + c * 9) + "s");
      wall.appendChild(col);
    }
  })();

  /* ---------- Animations liées au défilement ---------- */
  (function () {
    const root = document.documentElement;

    // Intro : les sites livrés défilent, le nom s'élargit, le rideau se lève
    const intro = $("#intro");
    const reveal = () => root.classList.add("is-ready");
    if (!intro || !root.classList.contains("intro-on")) reveal();
    else {
      const list = C.projects || [], stage = $("#introStage"), count = $("#introCount"), name = $("#introName");
      $("#introTotal").textContent = String(list.length).padStart(2, "0");
      const timers = []; let done = false;
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const finish = () => {
        if (done) return; done = true; timers.forEach(clearTimeout);
        intro.classList.add("is-done"); root.classList.remove("intro-on"); reveal();
        setTimeout(() => intro.remove(), 1100);
      };
      const step = 1500 / Math.max(1, list.length);
      list.forEach((p, i) => {
        const im = new Image(); im.alt = ""; im.decoding = "async"; im.src = "assets/img/realisations/" + p.img + ".webp";
        const a = i / list.length * Math.PI * 2;
        im.style.setProperty("--r", ((i % 2 ? 1 : -1) * (1.5 + (i * 37 % 5))).toFixed(1) + "deg");
        im.style.setProperty("--bx", (Math.cos(a) * 85).toFixed(0) + "vw"); im.style.setProperty("--by", (Math.sin(a) * 95).toFixed(0) + "vh");
        im.style.setProperty("--bd", (list.length - 1 - i) * 22 + "ms");
        stage.appendChild(im);
        later(() => { im.classList.add("is-in"); count.textContent = String(i + 1).padStart(2, "0"); name.textContent = p.name; intro.style.setProperty("--ip", ((i + 1) / list.length).toFixed(3)); }, 350 + i * step);
      });
      later(() => intro.classList.add("is-wide"), 1150);
      later(() => intro.classList.add("is-burst"), 2150);
      later(finish, 2550);
      intro.addEventListener("click", finish);
      window.addEventListener("keydown", finish, { once: true });
    }
    $$(".pillar").forEach((p, i) => p.style.setProperty("--i", i));
    if (reduceMotion) return;
    root.classList.add("js-scrub");

    // Titres : un cache par mot
    $$(".h2").forEach(h => {
      const label = h.textContent.trim(); let i = 0;
      const wrap = node => { const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true"); const s = document.createElement("span"); s.style.setProperty("--i", i++); s.appendChild(node); w.appendChild(s); return w; };
      Array.from(h.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => { if (!t) return; frag.appendChild(/^\s+$/.test(t) ? document.createTextNode(" ") : wrap(document.createTextNode(t))); });
          h.replaceChild(frag, n);
        } else if (n.nodeType === 1) { const ph = document.createComment(""); h.replaceChild(ph, n); h.replaceChild(wrap(n), ph); }
      });
      h.setAttribute("aria-label", label);
    });

    // Lettre : un span par mot
    const bio = $("#aboutBio"), words = [];
    if (bio) $$("p", bio).forEach(p => {
      const txt = p.textContent; p.setAttribute("aria-label", txt); p.textContent = "";
      txt.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { p.appendChild(document.createTextNode(" ")); return; } const s = document.createElement("span"); s.className = "wd"; s.setAttribute("aria-hidden", "true"); s.textContent = t; p.appendChild(s); words.push(s); });
    });

    // Éléments pilotés : --p passe de 0 à 1 entre deux positions dans l'écran
    const mark = (sel, from, to, kind) => $$(sel).forEach(e => { e.dataset.scrub = kind || ""; e.dataset.from = from; e.dataset.to = to; });
    mark("#worksIndex li", 1, 0.62);
    mark(".espace .phone", 1.05, 0.5);
    mark("#aboutPhoto", 1, 0.45);
    mark("#aboutBio", 0.85, 0.3, "words");
    mark(".versus-row", 1, 0.72);
    mark("#tarifs", 1, 0.5);
    mark(".steps", 0.82, 0.38, "steps");
    mark(".faq details", 1, 0.74);
    mark(".film", 1, 0.45);
    const items = $$("[data-scrub]").map(el => ({ el, from: +el.dataset.from || 1, to: +el.dataset.to || 0.45, kind: el.dataset.scrub, last: -1 }));
    const steps = $$(".steps li"), pillars = $$(".pillar"), bands = $$(".band-track[data-band]");
    const hero = $(".hero"), title = $("#heroTitle"), wall = $("#wall"), bar = $("#progress");
    const docTop = el => { let t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; };
    const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
    let raf = 0;

    const upd = () => {
      raf = 0;
      const y = window.scrollY, vh = innerHeight;
      // lectures
      const tops = items.map(it => docTop(it.el) - y);
      const bandR = bands.map(b => b.parentElement.getBoundingClientRect());
      const pilR = pillars.map(p => p.getBoundingClientRect());
      const max = root.scrollHeight - vh;
      const heroH = hero ? hero.offsetHeight : vh;
      // écritures
      if (bar) bar.style.setProperty("--sp", max > 0 ? clamp(y / max).toFixed(4) : 0);
      if (hero) {
        hero.style.setProperty("--hero-top", Math.min(0, vh - heroH) + "px");
        hero.classList.toggle("is-off", y > heroH * 1.4);
        if (y < heroH * 1.3) {
          const p = clamp(y / (heroH * 0.9));
          hero.style.setProperty("--hp", p.toFixed(3));
          if (title) title.style.setProperty("--w", (125 - clamp(y / (vh * 0.8)) * 63).toFixed(1));
          if (wall) wall.style.setProperty("--lift", (-y * 0.06).toFixed(1) + "px");
        }
      }
      items.forEach((it, i) => {
        const p = +clamp((it.from * vh - tops[i]) / ((it.from - it.to) * vh)).toFixed(3);
        if (p === it.last) return; it.last = p;
        it.el.style.setProperty("--p", p);
        if (it.kind === "words") { const n = Math.round(p * words.length); words.forEach((w, k) => w.classList.toggle("on", k < n)); }
        if (it.kind === "steps") steps.forEach((li, k) => li.classList.toggle("is-on", p * steps.length > k + 0.35));
      });
      bands.forEach((b, i) => { const r = bandR[i]; if (r.top < vh && r.bottom > 0) b.style.transform = "translate3d(" + (-(+b.dataset.band) * (vh - r.top) * 0.35).toFixed(1) + "px,0,0)"; });
      pillars.forEach((p, i) => {
        const next = pilR[i + 1]; if (!next) return;
        p.style.setProperty("--s", clamp(1 - (next.top - pilR[i].top) / pilR[i].height).toFixed(3));
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(upd); };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("load", ask);
    upd();

    // Prix : le compteur monte à l'arrivée
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return; io.unobserve(en.target);
        const el = en.target, html = el.innerHTML, m = el.textContent.replace(/\s/g, "").match(/^(\d+)(.*)$/); if (!m) return;
        const end = +m[1], suffix = m[2] ? " " + m[2] : "", t0 = performance.now(), dur = 1400;
        const step = now => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
          if (k < 1) { el.textContent = Math.round(end * e).toLocaleString("fr-FR") + suffix; requestAnimationFrame(step); } else el.innerHTML = html;
        };
        requestAnimationFrame(step);
      }), { threshold: 0.6 });
      $$(".price > span, #worksTotal").forEach(e => io.observe(e));
    }

    $$("[data-magnetic]").forEach(b => {
      if (!finePointer) return;
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px)"; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  })();

  /* ---------- Démo de l'espace client ---------- */
  (function () {
    const tabs = $$(".app-tabs [role=tab]"), toast = $("#appToast");
    let auto = !reduceMotion, timer = 0, toastTimer = 0;
    const show = name => {
      tabs.forEach(t => {
        const on = t.dataset.tab === name;
        t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
        $("#tab-" + t.dataset.tab).hidden = !on;
      });
      const panel = $("#tab-" + name), typed = $(".typed", panel);
      if (typed) { typed.dataset.done = "1"; typeInto(typed); }
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { auto = false; clearTimeout(timer); show(t.dataset.tab); });
      t.addEventListener("keydown", e => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); n.click();
      });
    });
    $$("[data-demo-send]").forEach(b => b.addEventListener("click", () => {
      toast.hidden = false; clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; auto = false; show("suivi"); }, 1800);
    }));
    // Défilement automatique des onglets quand la démo est visible
    const order = ["modif", "photos", "suivi"]; let k = 0;
    const cycle = () => { if (!auto) return; k = (k + 1) % order.length; show(order[k]); timer = setTimeout(cycle, 4200); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(en => {
        if (en[0].isIntersecting && auto && !timer) { show("modif"); timer = setTimeout(cycle, 4200); }
      }, { threshold: 0.5 });
      io.observe($(".phone"));
    }
  })();

  /* ---------- Facturation mensuelle / annuelle ---------- */
  (function () {
    const btns = $$("[data-billing]");
    const fmt = n => n.toLocaleString("fr-FR").replace(/ |\s/g, " ") + " €";
    btns.forEach(b => b.addEventListener("click", () => {
      const year = b.dataset.billing === "year";
      btns.forEach(x => x.setAttribute("aria-checked", String(x === b)));
      $$(".sub-price[data-month]").forEach(p => {
        p.querySelector(".amt").textContent = fmt(+(year ? p.dataset.year : p.dataset.month));
        p.querySelector(".per").textContent = year ? "HT / an" : "HT / mois";
        p.classList.remove("flip"); void p.offsetWidth; p.classList.add("flip");
      });
    }));
  })();

  /* ---------- Boutons d'offre : préremplissent le formulaire ---------- */
  const pick = (sel, val) => { const s = $(sel); const o = Array.from(s.options).find(o => o.text === val); if (o) s.value = o.text; };
  $$("[data-offre]").forEach(a => a.addEventListener("click", () => pick("#f-offre", a.dataset.offre)));
  $$("[data-abo]").forEach(a => a.addEventListener("click", () => pick("#f-abo", a.dataset.abo)));
  $$("[data-reseaux]").forEach(a => a.addEventListener("click", () => { pick("#f-reseaux", a.dataset.reseaux); $("#b-reseaux").checked = true; }));

  /* ---------- Formulaire ---------- */
  (function () {
    const form = $("#leadForm"), status = $("#leadStatus"), btn = $("#leadSubmit");
    const say = (msg, kind) => { status.hidden = false; status.textContent = msg; status.dataset.kind = kind; };
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if ($("#f-hp").value) return;
      const bad = $$("[required]", form).find(i => !i.value.trim() || (i.type === "email" && !/^\S+@\S+\.\S+$/.test(i.value)));
      if (bad) { bad.focus(); say("Merci de remplir : " + bad.labels[0].textContent.toLowerCase() + ".", "error"); return; }
      const fd = new FormData(form), data = {};
      fd.forEach((v, k) => { if (k === "_gotcha") return; data[k] = data[k] ? data[k] + ", " + v : v; });
      if (!C.formEndpoint) { say("Mode démonstration : le formulaire n'est pas encore relié. (À configurer dans assets/js/config.js)", "info"); console.info("Demande (non envoyée) :", data); return; }
      btn.disabled = true; btn.textContent = "Envoi…";
      try {
        const r = await fetch(C.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        form.reset(); say("Merci ! Votre demande est bien arrivée. Réponse sous 48 h.", "ok");
      } catch (err) {
        say("L'envoi a échoué. Réessayez, ou écrivez-moi directement" + (C.email ? " : " + C.email : ".") , "error");
      } finally { btn.disabled = false; btn.textContent = "Envoyer ma demande"; }
    });
  })();

  /* ---------- Bouton mobile : masqué près du formulaire ---------- */
  (function () {
    const cta = $("#mobileCta"), target = $("#projet"), hero = $(".hero");
    if (!("IntersectionObserver" in window)) return;
    let nearForm = false, inHero = true;
    const apply = () => cta.classList.toggle("is-on", !nearForm && !inHero);
    new IntersectionObserver(e => { nearForm = e[0].isIntersecting; apply(); }).observe(target);
    new IntersectionObserver(e => { inHero = e[0].isIntersecting; apply(); }, { threshold: 0.15 }).observe(hero);
  })();

})();

/* ---------- Assistant IA (chat) ---------- */
(function () {
  "use strict";
  const C = window.CONFIG || {};
  const root = document.getElementById("chat");
  if (!root) return;
  if (C.chatbot === false) { root.hidden = true; return; }
  const fab = document.getElementById("chatFab"), panel = document.getElementById("chatPanel"),
        log = document.getElementById("chatLog"), form = document.getElementById("chatForm"),
        input = document.getElementById("chatInput"), close = document.getElementById("chatClose"),
        suggest = document.getElementById("chatSuggest");
  const history = []; let busy = false;
  const FALLBACK = "L'assistant n'est pas disponible pour le moment. Les réponses aux questions courantes sont dans la FAQ, et le formulaire en bas de page vous garantit une réponse sous 48 h.";

  const setOpen = open => {
    panel.hidden = !open; root.classList.toggle("is-open", open);
    fab.setAttribute("aria-expanded", String(open));
    if (open) input.focus(); else fab.focus();
  };
  fab.addEventListener("click", () => setOpen(true));
  close.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) setOpen(false); });

  const bubble = (text, who) => {
    const d = document.createElement("div"); d.className = "bubble " + who; d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };

  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; form.querySelector("button").disabled = true; suggest.hidden = true;
    bubble(q, "me"); history.push({ role: "user", content: q });
    const wait = bubble("", "bot wait");
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history }) });
      const data = await r.json().catch(() => ({}));
      let reply;
      if (r.ok && data.reply) reply = data.reply;
      else if (r.status === 429) reply = "Beaucoup de questions d'un coup ! Réessayez dans quelques minutes, ou utilisez le formulaire en bas de page.";
      else reply = FALLBACK;
      wait.classList.remove("wait"); wait.textContent = reply;
      if (r.ok && data.reply) history.push({ role: "assistant", content: reply }); else history.pop();
    } catch (e) {
      wait.classList.remove("wait"); wait.textContent = FALLBACK; history.pop();
    } finally {
      busy = false; form.querySelector("button").disabled = false; log.scrollTop = log.scrollHeight; input.focus();
    }
  }
  form.addEventListener("submit", e => { e.preventDefault(); const q = input.value; input.value = ""; ask(q); });
  suggest.addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(b.textContent); });
})();
