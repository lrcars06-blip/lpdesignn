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

  /* ---------- Réalisations ---------- */
  (function () {
    const rail = $("#worksRail"), list = C.projects || [];
    $("#worksTotal").textContent = String(list.length).padStart(2, "0");
    list.forEach((p, i) => {
      const a = document.createElement("a");
      a.className = "work"; a.href = p.url; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", p.name + ", " + p.job + (p.city ? ", " + p.city : "") + " : voir le site (nouvel onglet)");
      const host = p.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      a.innerHTML =
        '<div class="work-frame"><div class="browser-bar"><i></i><i></i><i></i><span></span></div>' +
        '<img loading="lazy" decoding="async" width="960" height="600"></div>' +
        '<div class="work-meta"><span class="mono"></span><b></b><em>Voir le site ↗</em></div>';
      a.querySelector(".browser-bar span").textContent = host;
      const img = a.querySelector("img"); img.src = "assets/img/realisations/" + p.img + ".webp";
      img.alt = "Page d'accueil du site " + p.name + ", " + p.job.toLowerCase() + (p.city ? " à " + p.city : "");
      a.querySelector(".work-meta .mono").textContent = String(i + 1).padStart(2, "0") + " · " + p.job + (p.city ? " · " + p.city : "");
      a.querySelector(".work-meta b").textContent = p.name;
      rail.appendChild(a);
    });

    const section = $("#realisations"), bar = $("#worksBar"), idx = $("#worksIdx");
    const desktop = window.matchMedia("(min-width: 900px)");
    let sticky = false;
    const setup = () => {
      sticky = desktop.matches && !reduceMotion;
      section.classList.toggle("is-sticky", sticky);
      if (sticky) section.style.height = (rail.scrollWidth - innerWidth + innerHeight * 1.15) + "px";
      else section.style.height = "";
      update();
    };
    const update = () => {
      let p;
      if (sticky) {
        const r = section.getBoundingClientRect(), max = section.offsetHeight - innerHeight;
        p = Math.min(1, Math.max(0, -r.top / max));
        rail.style.transform = "translate3d(" + (-p * (rail.scrollWidth - innerWidth)).toFixed(1) + "px,0,0)";
      } else {
        rail.style.transform = "";
        const m = rail.scrollWidth - rail.clientWidth; p = m > 0 ? rail.scrollLeft / m : 0;
      }
      bar.style.transform = "scaleX(" + Math.max(0.04, p) + ")";
      idx.textContent = String(Math.min(list.length, Math.round(p * (list.length - 1)) + 1)).padStart(2, "0");
    };
    window.addEventListener("scroll", () => sticky && requestAnimationFrame(update), { passive: true });
    rail.addEventListener("scroll", () => !sticky && requestAnimationFrame(update), { passive: true });
    window.addEventListener("resize", setup);
    desktop.addEventListener("change", setup);
    window.addEventListener("load", setup);
    setup();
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

  /* ================= Version cinéma ================= */
  /* Visuels : adresses dans CONFIG.media */
  (function () {
    const M = C.media || {};
    $$("[data-media]").forEach(el => {
      const src = M[el.dataset.media]; if (!src) return;
      if (el.tagName === "VIDEO") {
        if (reduceMotion) return;
        el.src = src; el.addEventListener("playing", () => el.classList.add("is-playing"), { once: true });
        const p = el.play(); if (p && p.catch) p.catch(() => {});
      } else { el.addEventListener("error", () => el.removeAttribute("src")); el.src = src; }
    });
  })();

  /* Préchargeur : compteur court, puis le titre monte */
  (function () {
    const root = document.documentElement, l = $("#loader"), n = $("#loaderNum");
    const ready = () => { root.classList.add("is-ready"); if (l) { l.classList.add("is-done"); setTimeout(() => l.remove(), 1000); } };
    if (!l || reduceMotion) { ready(); return; }
    const t0 = performance.now(), D = 1100;
    const step = now => {
      const p = Math.min(1, (now - t0) / D); n.textContent = Math.round((1 - Math.pow(1 - p, 3)) * 100);
      if (p < 1) requestAnimationFrame(step); else setTimeout(ready, 150);
    };
    requestAnimationFrame(step);
    setTimeout(ready, 2500); // filet de sécurité (onglet en arrière-plan)
  })();

  /* Manifeste : les mots s'allument au défilement */
  (function () {
    const el = $("#manifeste"); if (!el) return;
    const hl = ["j'allume", "la", "vitrine,", "remplis", "rue,", "accueillir"];
    const words = el.textContent.trim().split(/\s+/); el.textContent = "";
    let seenAlors = false;
    const spans = words.map(w => {
      if (w === "Alors") seenAlors = true;
      const s = document.createElement("span"); s.className = "w" + (seenAlors && hl.includes(w) ? " hl" : ""); s.textContent = w;
      el.appendChild(s); el.appendChild(document.createTextNode(" ")); return s;
    });
    if (reduceMotion) { spans.forEach(s => s.classList.add("on")); return; }
    const upd = () => {
      const r = el.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.45)));
      const k = Math.round(p * spans.length); spans.forEach((s, i) => s.classList.toggle("on", i < k));
    };
    window.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
  })();

  /* Parallaxe des images et recul du hero */
  (function () {
    if (reduceMotion) return;
    const imgs = $$("[data-parallax]"), media = $(".hero-media");
    let raf = 0;
    const upd = () => {
      raf = 0; const vh = innerHeight;
      if (media) { const y = Math.min(window.scrollY, vh); media.style.transform = "translate3d(0," + (y * 0.25).toFixed(1) + "px,0) scale(" + (1 + y / vh * 0.08).toFixed(4) + ")"; }
      imgs.forEach(im => {
        const r = im.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; im.style.transform = "translate3d(0," + (-p * r.height * 0.14).toFixed(1) + "px,0)";
      });
    };
    window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  })();

  /* Curseur et boutons aimantés (souris uniquement) */
  (function () {
    const c = $("#cursor"); if (!c || !finePointer || reduceMotion) { if (c) c.remove(); return; }
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)"; raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(tick) : 0; };
    window.addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; c.classList.add("is-on"); c.classList.toggle("is-link", !!e.target.closest("a, button, summary, .work, label.check")); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    document.addEventListener("pointerleave", () => c.classList.remove("is-on"));
    $$("[data-magnetic]").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px)"; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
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
