/* ARO Media — scripturi site
   Toate setările de modificat sunt în CONFIG.
   ------------------------------------------------------------------ */
const CONFIG = {
  // Unde ajung cererile de ofertă. Lasă gol ca formularul să deschidă clientul de email.
  // Exemplu Formspree: "https://formspree.io/f/abcdwxyz"
  formEndpoint: "",
  contactEmail: "contact@aromedia.ro",
  // Finalul ofertei Black Friday (ora României)
  bfEnd: "2026-11-30T23:59:59+02:00",
};

const track = (n, p) => { if (window.aroTrack) window.aroTrack(n, p); };

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- An curent în footer ---------- */
  document.querySelectorAll("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Meniu mobil ---------- */
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Închide" : "Meniu";
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Meniu";
    }));
  }

  /* ---------- Reveal la scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in"));
  }

  /* ---------- Harta: traseul se desenează pe măsură ce derulezi ---------- */
  const route = document.querySelector("[data-route]");
  if (route) {
    const map = route.querySelector(".route-map");
    const svg = map.querySelector(".route-line");
    const bg = svg.querySelector(".route-bg"), fg = svg.querySelector(".route-fg");
    const pins = [...map.querySelectorAll("[data-pin]")];
    const items = pins.map(p => p.closest(".stop, .route-end"));
    const zones = [...map.querySelectorAll(".zone")];
    let len = 0;
    const layout = () => {
      const box = map.getBoundingClientRect();
      const pts = pins.map(p => { const r = p.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]; });
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
        d += ` C ${x0} ${my}, ${x1} ${my}, ${x1} ${y1}`;
      }
      bg.setAttribute("d", d); fg.setAttribute("d", d);
      len = fg.getTotalLength();
      fg.style.strokeDasharray = len;
      update();
    };
    const update = () => {
      const vh = window.innerHeight, line = vh * 0.6;
      const box = map.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (line - box.top) / box.height));
      fg.style.strokeDashoffset = len * (1 - prog);
      items.forEach(it => it.classList.toggle("lit", it.getBoundingClientRect().top + 24 < line));
      zones.forEach(z => z.classList.toggle("lit", z.getBoundingClientRect().top + 40 < line));
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();
    const rv = route.querySelector("[data-route-video]");
    if (rv && "IntersectionObserver" in window) new IntersectionObserver(es => (es[0].isIntersecting ? rv.play().catch(() => {}) : rv.pause()), { threshold: 0.2 }).observe(rv);
  }

  /* ---------- Bandă video de sus: buclă continuă ---------- */
  const reelTrack = document.querySelector("[data-reel]");
  document.querySelectorAll(".niche-track").forEach(t => [...t.children].forEach(li => t.appendChild(li.cloneNode(true))));
  if (reelTrack) {
    // dublăm clipurile ca bucla să nu aibă cusătură
    [...reelTrack.children].forEach(li => reelTrack.appendChild(li.cloneNode(true)));
    const reelVids = [...reelTrack.querySelectorAll("video")];
    const reel = reelTrack.parentElement;
    reelVids.forEach(v => { v.muted = true; v.autoplay = false; v.removeAttribute("autoplay"); v.preload = "none"; v.pause(); });
    if ("IntersectionObserver" in window) {
      // rulează doar clipurile care se văd; restul stau pe pauză
      const vis = new IntersectionObserver(es => es.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); }
        else v.pause();
      }), { root: reel, rootMargin: "0px 200px", threshold: 0 });
      reelVids.forEach(v => vis.observe(v));
      // bucla se oprește complet când nu e pe ecran
      new IntersectionObserver(es => reel.classList.toggle("paused", !es[0].isIntersecting), { threshold: 0 }).observe(reel);
    } else reelVids.forEach(v => v.play().catch(() => {}));
  }


  /* ---------- Black Friday: bandă, countdown, expirare ---------- */
  const end = new Date(CONFIG.bfEnd).getTime();
  const expired = () => Date.now() > end;
  document.querySelectorAll("[data-bf]").forEach(el => { if (expired()) el.remove(); });
  const bfPage = document.querySelector("[data-bf-page]");
  const cd = document.querySelector("[data-countdown]");
  if (bfPage && expired()) bfPage.classList.add("is-expired");
  if (cd && !expired()) {
    const parts = { d: cd.querySelector("[data-d]"), h: cd.querySelector("[data-h]"), m: cd.querySelector("[data-m]"), s: cd.querySelector("[data-s]") };
    const tick = () => {
      let t = Math.max(0, end - Date.now());
      if (t === 0) { bfPage && bfPage.classList.add("is-expired"); return; }
      const d = Math.floor(t / 864e5); t -= d * 864e5;
      const h = Math.floor(t / 36e5); t -= h * 36e5;
      const m = Math.floor(t / 6e4); t -= m * 6e4;
      const s = Math.floor(t / 1e3);
      parts.d.textContent = d; parts.h.textContent = String(h).padStart(2, "0");
      parts.m.textContent = String(m).padStart(2, "0"); parts.s.textContent = String(s).padStart(2, "0");
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- Portofoliu: filtre + video ---------- */
  const filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    filters.forEach(btn => btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      track("portfolio_filter", { categorie: f });
      filters.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      document.querySelectorAll("[data-niche]").forEach(w => { w.hidden = !(f === "toate" || w.dataset.niche.split(" ").includes(f)); w.style.order = (f !== "toate" && w.dataset["o" + f[0].toUpperCase() + f.slice(1)]) || ""; });
    }));
  }
  /* Clipurile din portofoliu pornesc singure (fără sunet) când ajungi la ele.
     Cele care intră pe ecran în același moment pornesc împreună, de la început. */
  const vids = [...document.querySelectorAll(".frame video[data-full]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pauseOthersWithSound = keep => vids.forEach(o => { if (o !== keep && !o.muted) o.pause(); });

  if (vids.length && "IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      const starting = [];
      entries.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) { if (v.muted && v.paused) starting.push(v); }
        else if (v.muted) v.pause();
      });
      if (!starting.length) return;
      // pregătim toate clipurile din lot, apoi le pornim deodată
      Promise.all(starting.map(v => new Promise(res => {
        if (!v.dataset.started) { v.dataset.started = "1"; v.preload = "auto"; v.load(); }
        if (v.readyState >= 3) return res();
        const done = () => { v.removeEventListener("canplay", done); res(); };
        v.addEventListener("canplay", done);
        setTimeout(res, 2500); // nu așteptăm la nesfârșit un clip lent
      }))).then(() => starting.forEach(v => { v.currentTime = 0; v.play().catch(() => {}); }));
    }, { threshold: 0.35 });
    vids.forEach(v => io.observe(v));
  }

  vids.forEach(v => {
    const fr = v.parentElement;
    const btn = fr.querySelector(".sound");
    const goFull = () => {
      if (!v.muted) return;
      pauseOthersWithSound(v);
      v.src = v.dataset.full; v.muted = false; v.loop = false; v.controls = true;
      v.play().catch(() => {});
      fr.classList.add("playing"); btn && btn.remove();
      track("video_play", { video: v.dataset.full.split("/").pop().replace(".mp4", "") });
    };
    btn && btn.addEventListener("click", goFull);
    v.addEventListener("click", e => { if (v.muted) { e.preventDefault(); goFull(); } });
    v.addEventListener("play", () => { if (!v.muted) pauseOthersWithSound(v); });
  });

  /* ---------- Click-uri importante ---------- */
  document.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.startsWith("tel:")) track("click_telefon");
    else if (href.startsWith("mailto:")) track("click_email");
    else if (a.classList.contains("btn")) track("cta_click", { text: a.textContent.trim().slice(0, 60), destinatie: href });
  });

  /* ---------- Formular ofertă ---------- */
  document.querySelectorAll("form[data-lead]").forEach(form => {
    const status = form.querySelector(".form-status");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      status.className = "form-status";
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      if (data.get("_gotcha")) return; // capcană anti-spam

      const lines = [];
      for (const [k, v] of data.entries()) if (!k.startsWith("_") && v) lines.push(`${k}: ${v}`);

      if (CONFIG.formEndpoint) {
        try {
          const r = await fetch(CONFIG.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
          if (!r.ok) throw new Error();
          form.reset();
          track("generate_lead", { formular: form.dataset.subject || "oferta", metoda: "formular" });
          status.textContent = "Am primit cererea. Te sună un reprezentant ARO Media în maxim 24 de ore.";
          status.classList.add("ok");
        } catch {
          status.innerHTML = `Nu s-a putut trimite. Scrie-ne direct la <a href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a>.`;
          status.classList.add("err");
        }
      } else {
        const subject = encodeURIComponent(form.dataset.subject || "Cerere ofertă — ARO Media");
        const body = encodeURIComponent(lines.join("\n"));
        track("generate_lead", { formular: form.dataset.subject || "oferta", metoda: "email" });
        window.location.href = `mailto:${CONFIG.contactEmail}?subject=${subject}&body=${body}`;
        status.textContent = "Se deschide aplicația de email cu cererea completată. Apasă Trimite acolo.";
        status.classList.add("ok");
      }
    });
  });
});
