/* ==========================================================================
   MORZEN INDUSTRIES — Interactive Engine
   ========================================================================== */

document.documentElement.classList.remove("no-js");

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     0. Preloader Failsafe / Offline Precision Hex-Forge Canvas2D Engine
     Activates automatically if R3F + GSAP ESM CDN is unavailable or offline.
     ------------------------------------------------------------------------ */
  const preloaderEl = document.getElementById("morzen-preloader");
  if (preloaderEl) {
    setTimeout(() => {
      if (window.__MORZEN_R3F_ACTIVE__) return;

      const canvas = document.getElementById("preloaderFallbackCanvas");
      const horizonLine = document.getElementById("preloaderHorizonLine");
      const wordmarkWrap = document.getElementById("preloaderWordmarkWrap");
      const ringProgress = document.getElementById("preloaderRingProgress");
      const percentEl = document.getElementById("preloaderPercent");
      const statusEl = document.getElementById("preloaderStatus");
      const skipBtn = document.getElementById("preloaderSkip");

      if (!canvas) return;
      canvas.classList.add("is-active");
      const ctx = canvas.getContext("2d");

      const logoImg = new Image();
      logoImg.src = "gallery/image.png";

      const HEX_PTS = [
        [0.50, 0.056],
        [0.912, 0.281],
        [0.912, 0.719],
        [0.50, 0.945],
        [0.088, 0.719],
        [0.088, 0.281]
      ];

      const CIRC = 2 * Math.PI * 102;
      const totalMs = prefersReducedMotion ? 500 : 3200;
      let startTime = null;
      let done = false;
      let rafId = 0;

      function clamp01(v) { return Math.max(0, Math.min(1, v)); }
      function easeOutCubic(v) { return 1 - Math.pow(1 - clamp01(v), 3); }

      function finishFallback() {
        if (done) return;
        done = true;
        cancelAnimationFrame(rafId);
        preloaderEl.classList.add("is-glowing");
        document.body.classList.remove("is-preloading");
        setTimeout(() => {
          preloaderEl.classList.add("is-done");
          setTimeout(() => preloaderEl.remove(), 850);
        }, 320);
      }

      skipBtn?.addEventListener("click", () => {
        if (percentEl) percentEl.textContent = "100%";
        if (ringProgress) ringProgress.style.strokeDashoffset = "0";
        horizonLine?.classList.add("is-expanded");
        wordmarkWrap?.classList.add("is-revealed");
        finishFallback();
      });

      function tick(now) {
        if (done) return;
        if (startTime === null) startTime = now;
        const elapsed = Math.max(0, now - startTime);
        const t = Math.min(1, elapsed / totalMs);
        const pct = Math.min(100, Math.round(t * 100));

        if (percentEl) percentEl.textContent = `${pct}%`;
        if (ringProgress) ringProgress.style.strokeDashoffset = String(CIRC * (1 - pct / 100));

        if (t >= 0.34 && statusEl) statusEl.textContent = "CRAFTING LIQUID GOLD";
        if (t >= 0.74) {
          if (statusEl) statusEl.textContent = "MORZEN INDUSTRIES";
          horizonLine?.classList.add("is-expanded");
          wordmarkWrap?.classList.add("is-revealed");
        }

        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const pad = w * 0.14;
          const size = w - pad * 2;
          const scale = 0.92 + 0.08 * easeOutCubic(t / 0.55);

          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.scale(scale, scale);
          ctx.translate(-w / 2, -h / 2);

          // 1. Matte black hexagon materialization (0.18 -> 0.42)
          const hexAlpha = easeOutCubic((t - 0.18) / 0.24);
          if (hexAlpha > 0) {
            ctx.save();
            ctx.beginPath();
            HEX_PTS.forEach((pt, idx) => {
              const px = pad + pt[0] * size;
              const py = pad + pt[1] * size;
              if (idx === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            });
            ctx.closePath();
            ctx.globalAlpha = hexAlpha;
            ctx.fillStyle = "#121110";
            ctx.shadowColor = "rgba(17, 19, 25, 0.22)";
            ctx.shadowBlur = 24;
            ctx.shadowOffsetY = 12;
            ctx.fill();
            ctx.restore();
          }

          // 2. Hexagonal golden laser trace (0.0 -> 0.38)
          const traceP = clamp01(t / 0.34);
          const traceFade = 1 - clamp01((t - 0.34) / 0.14);
          if (traceP > 0 && traceFade > 0) {
            ctx.save();
            ctx.globalAlpha = traceFade;
            ctx.strokeStyle = "#c6911e";
            ctx.lineWidth = 3;
            ctx.shadowColor = "rgba(212, 162, 55, 0.7)";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            const segF = traceP * 6;
            for (let s = 0; s < 6; s += 1) {
              const a = HEX_PTS[s];
              const b = HEX_PTS[(s + 1) % 6];
              const ax = pad + a[0] * size;
              const ay = pad + a[1] * size;
              const bx = pad + b[0] * size;
              const by = pad + b[1] * size;
              if (s === 0) ctx.moveTo(ax, ay);
              if (segF >= s + 1) ctx.lineTo(bx, by);
              else if (segF > s) {
                const fr = segF - s;
                ctx.lineTo(ax + (bx - ax) * fr, ay + (by - ay) * fr);
              }
            }
            ctx.stroke();
            ctx.restore();
          }

          // 3. Liquid-gold M -> i ligature sweep + descending circular dot (0.34 -> 0.78)
          if (logoImg.complete && t >= 0.32) {
            const ligP = easeOutCubic((t - 0.32) / 0.32);
            const dotP = easeOutCubic((t - 0.56) / 0.2);

            // M -> i ligature clipped inside hexagon, excluding static dot region
            const sweepW = size * (0.16 + ligP * 0.72);
            ctx.save();
            ctx.beginPath();
            HEX_PTS.forEach((pt, idx) => {
              const px = pad + pt[0] * size;
              const py = pad + pt[1] * size;
              if (idx === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            });
            ctx.closePath();
            ctx.clip();

            ctx.beginPath();
            ctx.rect(pad, pad, sweepW, size);
            ctx.clip();
            ctx.drawImage(logoImg, pad, pad, size, size);

            // Hide dot until dotP descends it cleanly
            if (dotP < 0.99) {
              ctx.fillStyle = "#121110";
              ctx.beginPath();
              ctx.ellipse(pad + size * 0.7159, pad + size * 0.317, size * 0.085, size * 0.075, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Descending exact circular dot from gallery/image.png
            if (dotP > 0) {
              const dy = -size * 0.14 * (1 - dotP);
              ctx.save();
              ctx.globalAlpha = dotP;
              ctx.beginPath();
              ctx.ellipse(pad + size * 0.7159, pad + size * 0.317 + dy, size * 0.076, size * 0.068, 0, 0, Math.PI * 2);
              ctx.clip();
              ctx.drawImage(logoImg, pad, pad + dy, size, size);
              ctx.restore();
            }

            // Ripple ring when dot locks in (0.72 -> 0.90)
            const ripP = clamp01((t - 0.72) / 0.18);
            if (ripP > 0 && ripP < 1) {
              ctx.save();
              ctx.strokeStyle = `rgba(212, 162, 55, ${(1 - ripP) * 0.8})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(pad + size * 0.7159, pad + size * 0.317, size * (0.06 + ripP * 0.11), 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // Diagonal golden specular reflection (0.74 -> 0.96)
            const refP = clamp01((t - 0.74) / 0.22);
            if (refP > 0 && refP < 1) {
              const rx = pad + (-0.25 + refP * 1.5) * size;
              ctx.save();
              ctx.beginPath();
              HEX_PTS.forEach((pt, idx) => {
                const px = pad + pt[0] * size;
                const py = pad + pt[1] * size;
                if (idx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              });
              ctx.closePath();
              ctx.clip();
              const sheen = ctx.createLinearGradient(rx - 55, pad, rx + 55, pad + size);
              sheen.addColorStop(0, "rgba(255, 240, 185, 0)");
              sheen.addColorStop(0.5, "rgba(255, 240, 185, 0.36)");
              sheen.addColorStop(1, "rgba(255, 240, 185, 0)");
              ctx.fillStyle = sheen;
              ctx.fillRect(pad, pad, size, size);
              ctx.restore();
            }
          }

          ctx.restore();
        }

        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          finishFallback();
        }
      }

      rafId = requestAnimationFrame(tick);
    }, 450);
  }

  /* ------------------------------------------------------------------------
     1. Footer Year & Toast Helper
     ------------------------------------------------------------------------ */
  const yearNow = document.getElementById("yearNow");
  if (yearNow) yearNow.textContent = new Date().getFullYear();

  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  /* ------------------------------------------------------------------------
     1b. Light / Dark Theme Switcher (persisted via localStorage)
     ------------------------------------------------------------------------ */
  const THEME_STORAGE_KEY = "morzen-theme";
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-set]"));

  function applyTheme(theme, announce = false) {
    const normalized = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = normalized;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    themeButtons.forEach((btn) => {
      const isMatch = btn.dataset.themeSet === normalized;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
    if (announce) {
      showToast(normalized === "light" ? "Light theme enabled" : "Dark theme enabled");
    }
  }

  let initialTheme = "dark";
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") initialTheme = saved;
  } catch {
    // Default to dark
  }
  applyTheme(initialTheme, false);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeSet || "dark", true);
    });
  });

  /* ------------------------------------------------------------------------
     2. Navbar Scroll State, Progress Bar & Active Section Highlight
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const scrollProgressBar = document.getElementById("scrollProgressBar");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const revealEls = Array.from(document.querySelectorAll(".reveal-up"));
  const counterEls = Array.from(document.querySelectorAll(".counter"));

  function animateCounter(el) {
    if (el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    const target = Number(el.dataset.target || 0);
    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 950;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function revealVisibleInViewport() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.96) {
        el.classList.add("is-visible");
        el.querySelectorAll(".counter").forEach(animateCounter);
      }
    });
    counterEls.forEach((el) => {
      if (el.dataset.counted === "1") return;
      if (el.getBoundingClientRect().top <= vh * 0.96) {
        animateCounter(el);
      }
    });
  }

  function onScroll() {
    const y = window.scrollY;
    if (navbar) {
      navbar.classList.toggle("is-scrolled", y > 28);
    }
    if (scrollProgressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
      scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
    }

    // Active nav link tracking (only for same-page #hash links; preserve current-page state)
    let activeId = "";
    const triggerY = y + 140;
    for (const sec of sections) {
      if (triggerY >= sec.offsetTop) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      const target = href.slice(1);
      link.classList.toggle("is-active", target === activeId);
    });

    revealVisibleInViewport();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", () => setTimeout(onScroll, 60));
  window.addEventListener("load", () => {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        document.documentElement.style.scrollBehavior = "auto";
        window.scrollTo(0, Math.max(0, target.offsetTop - 76));
        document.documentElement.style.scrollBehavior = "";
      }
    }
    onScroll();
  });
  onScroll();

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerCloseBtn = document.getElementById("drawerCloseBtn");
  const mobileNavLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));

  function setDrawerOpen(open) {
    if (!mobileDrawer || !hamburgerBtn) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    hamburgerBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  hamburgerBtn?.addEventListener("click", () => setDrawerOpen(true));
  drawerBackdrop?.addEventListener("click", () => setDrawerOpen(false));
  drawerCloseBtn?.addEventListener("click", () => setDrawerOpen(false));
  mobileNavLinks.forEach((link) => link.addEventListener("click", () => setDrawerOpen(false)));

  /* ------------------------------------------------------------------------
     4. Hero Video Toggle & Ambient Gold Mote Particles
     ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById("heroVideo");
  const videoToggleBtn = document.getElementById("videoToggleBtn");
  const videoToggleIcon = document.getElementById("videoToggleIcon");
  const videoToggleLabel = document.getElementById("videoToggleLabel");

  if (heroVideo && videoToggleBtn) {
    if (prefersReducedMotion) {
      heroVideo.pause();
      if (videoToggleIcon) videoToggleIcon.textContent = "▶";
      if (videoToggleLabel) videoToggleLabel.textContent = "Motion Paused";
    }

    videoToggleBtn.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        videoToggleIcon.textContent = "❚❚";
        videoToggleLabel.textContent = "Motion On";
        videoToggleBtn.setAttribute("aria-label", "Pause background video");
      } else {
        heroVideo.pause();
        videoToggleIcon.textContent = "▶";
        videoToggleLabel.textContent = "Motion Off";
        videoToggleBtn.setAttribute("aria-label", "Play background video");
      }
    });
  }

  const heroParticles = document.getElementById("heroParticles");
  if (heroParticles && !prefersReducedMotion) {
    const moteCount = window.innerWidth < 640 ? 12 : 24;
    for (let i = 0; i < moteCount; i += 1) {
      const mote = document.createElement("span");
      mote.className = "mote";
      const size = (Math.random() * 3.5 + 1.8).toFixed(1);
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      mote.style.top = `${(Math.random() * 90 + 10).toFixed(1)}%`;
      mote.style.animationDuration = `${(Math.random() * 8 + 7).toFixed(1)}s`;
      mote.style.animationDelay = `${(Math.random() * -12).toFixed(1)}s`;
      heroParticles.appendChild(mote);
    }
  }

  /* ------------------------------------------------------------------------
     5. IntersectionObserver: Scroll Reveals & KPI Counters
     ------------------------------------------------------------------------ */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.querySelectorAll(".counter").forEach(animateCounter);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));

    const counterIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counterEls.forEach((el) => counterIo.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    counterEls.forEach(animateCounter);
  }

  /* ------------------------------------------------------------------------
     6. Hover Physics: Spotlight Cards, 3D Tilt & Magnetic Buttons
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Product & Catalog Filter Chips, Search & Dock Jump
     ------------------------------------------------------------------------ */
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const filterTargets = Array.from(document.querySelectorAll(".product-card, .division-block, .industry-card"));
  const catalogSearchInput = document.getElementById("catalogSearchInput");
  const catalogEmptyState = document.getElementById("catalogEmptyState");
  let activeCatalogFilter = "all";

  function applyProductFilter(filter) {
    activeCatalogFilter = filter || "all";
    filterChips.forEach((c) => c.classList.toggle("is-active", c.dataset.filter === activeCatalogFilter));
    const query = (catalogSearchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    filterTargets.forEach((item) => {
      const cat = item.dataset.category || "";
      const catMatch = activeCatalogFilter === "all" || cat.split(/\s+/).includes(activeCatalogFilter);
      const textMatch = !query || item.textContent.toLowerCase().includes(query);
      const show = catMatch && textMatch;
      item.classList.toggle("is-hidden", !show);
      if (show) visibleCount += 1;
    });

    if (catalogEmptyState) {
      catalogEmptyState.hidden = visibleCount > 0;
    }
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => applyProductFilter(chip.dataset.filter || "all"));
  });

  catalogSearchInput?.addEventListener("input", () => applyProductFilter(activeCatalogFilter));

  document.querySelectorAll("[data-jump-category]").forEach((dockLink) => {
    dockLink.addEventListener("click", () => {
      applyProductFilter("all");
    });
  });

  /* ------------------------------------------------------------------------
     8. Product Technical Specification Modal
     ------------------------------------------------------------------------ */
  const PRODUCT_DATA = {
    fasteners: {
      badge: "DIV // 01 · FASTENERS",
      eyebrow: "DIN · ISO · ASTM · BS & CUSTOM FABRICATION",
      title: "Industrial Fasteners",
      image: "gallery/fasteners-hero.jpg",
      desc: "High-integrity industrial fasteners supplied across austenitic stainless, high-tensile structural, duplex, and alloy steel grades for heavy engineering, process plants, and structural fabrication.",
      items: ["Hex Bolts", "Nuts", "Allen Cap Screws", "Washers", "Studs"],
      meta: [
        "Grades: SS 304, SS 316, SS 316L",
        "High-Tensile: 8.8, 10.9, 12.9",
        "Specialty: Duplex Steel & Alloy Steel",
        "Standards: DIN, ISO, ASTM, BS",
        "Customized fabrication to print"
      ],
      rfqCategory: "Fasteners"
    },
    fittings: {
      badge: "DIV // 02 · FITTINGS",
      eyebrow: "PRECISION FLUID POWER & INSTRUMENTATION",
      title: "Hydraulic & Stainless Steel Fittings",
      image: "gallery/fittings-hero.jpg",
      desc: "Precision-machined hydraulic adapters, crimp terminations, stainless steel fittings, and hydraulic pipe fittings engineered to maintain seal integrity under thermal cycling and pressure spikes.",
      items: ["Hydraulic Adapters", "Crimp Fittings", "Stainless Steel Fittings", "Hydraulic Pipe Fittings"],
      meta: [
        "CNC machined metallic sealing cones",
        "SS 304 / SS 316 / Carbon & Alloy finishes",
        "Vibration-resistant thread engagement",
        "Compatible with high-pressure hydraulic lines"
      ],
      rfqCategory: "Fittings"
    },
    connectors: {
      badge: "DIV // 03 · CONNECTORS",
      eyebrow: "HIGH-PRESSURE HYDRAULIC & PNEUMATIC SEALING",
      title: "Industrial Connectors & Couplings",
      image: "gallery/connectors-hero.jpg",
      desc: "Designed for high-pressure hydraulic and pneumatic systems requiring leak-proof, precision-engineered sealing, rapid tool-free line changeovers, and minimal pressure drop.",
      items: ["Hydraulic Connectors", "Pneumatic Connectors", "Quick-Disconnect Couplings", "Industrial Connectors"],
      meta: [
        "Application: High-pressure hydraulic & pneumatic systems",
        "Leak-proof, precision-engineered sealing",
        "Positive ball-lock quick-disconnect sleeves",
        "High impulse & burst pressure durability"
      ],
      rfqCategory: "Connectors"
    },
    frp: {
      badge: "DIV // 04 · FRP CABLE TRAYS",
      eyebrow: "PULTRUDED FIBERGLASS REINFORCED PLASTIC",
      title: "FRP Cable Trays & Profiles",
      image: "gallery/frp-trays-hero.jpg",
      desc: "Lightweight, corrosion-resistant, fire-retardant Fiberglass Reinforced Plastic (FRP) cable management and structural support systems built for chemical, coastal, power, and pharmaceutical plants.",
      items: ["Ladder-Type Cable Trays", "Perforated Cable Trays", "Strut Support Profiles"],
      meta: [
        "Fiberglass Reinforced Plastic composition",
        "100% Corrosion-resistant in acid/alkali zones",
        "Fire-retardant & electrically non-conductive",
        "Lightweight for fast elevated installation"
      ],
      rfqCategory: "FRP Cable Trays & Profiles"
    }
  };

  const specModal = document.getElementById("specModal");
  const specModalBackdrop = document.getElementById("specModalBackdrop");
  const specModalClose = document.getElementById("specModalClose");
  const specModalImg = document.getElementById("specModalImg");
  const specModalBadge = document.getElementById("specModalBadge");
  const specModalEyebrow = document.getElementById("specModalEyebrow");
  const specModalTitle = document.getElementById("specModalTitle");
  const specModalDesc = document.getElementById("specModalDesc");
  const specModalItems = document.getElementById("specModalItems");
  const specModalMeta = document.getElementById("specModalMeta");
  const specModalQuoteBtn = document.getElementById("specModalQuoteBtn");
  let activeModalCategory = "Fasteners";

  function openSpecModal(key) {
    const data = PRODUCT_DATA[key];
    if (!data || !specModal) return;
    activeModalCategory = data.rfqCategory;
    specModalImg.src = data.image;
    specModalImg.alt = data.title;
    specModalBadge.textContent = data.badge;
    specModalEyebrow.textContent = data.eyebrow;
    specModalTitle.textContent = data.title;
    specModalDesc.textContent = data.desc;
    specModalItems.innerHTML = data.items.map((item) => `<li>${item}</li>`).join("");
    specModalMeta.innerHTML = data.meta.map((item) => `<li>${item}</li>`).join("");
    specModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeSpecModal() {
    if (!specModal) return;
    specModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".open-spec-btn").forEach((btn) => {
    btn.addEventListener("click", () => openSpecModal(btn.dataset.product));
  });

  specModalBackdrop?.addEventListener("click", closeSpecModal);
  specModalClose?.addEventListener("click", closeSpecModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (specModal && !specModal.hidden) closeSpecModal();
      if (mobileDrawer?.classList.contains("is-open")) setDrawerOpen(false);
    }
  });

  specModalQuoteBtn?.addEventListener("click", () => {
    closeSpecModal();
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      preselectRfqCategory(activeModalCategory);
      contactEl.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = `contact.html?category=${encodeURIComponent(activeModalCategory)}#rfq`;
    }
  });

  /* ------------------------------------------------------------------------
     9. Interactive Metallurgy & Standards Configurator
     ------------------------------------------------------------------------ */
  const GRADE_DATA = {
    ss304: {
      code: "AUSTENITIC STAINLESS · GRADE 304",
      title: "SS 304 — All-Purpose Corrosion Resistance",
      std: "DIN / ISO / ASTM",
      desc: "18-8 chromium-nickel austenitic stainless steel delivering clean oxidation resistance, weldability, and dependable mechanical strength across general industrial assemblies, Hex Bolts, Nuts, Washers, and Struts.",
      corr: 84,
      tens: 76,
      env: 80,
      fit: "Hex Bolts, Nuts, Allen Cap Screws, Washers, Studs & General Process Piping",
      rfq: "SS 304 Grade Components"
    },
    ss316: {
      code: "MARINE-GRADE STAINLESS · GRADE 316",
      title: "SS 316 — Molybdenum Chloride Protection",
      std: "DIN / ISO / ASTM / BS",
      desc: "Molybdenum-alloyed stainless steel engineered for superior pitting and crevice corrosion resistance in coastal, chemical, pharmaceutical, and high-pressure hydraulic environments.",
      corr: 94,
      tens: 79,
      env: 92,
      fit: "Stainless Steel Fittings, Hydraulic Adapters, Marine & Chemical Fasteners",
      rfq: "SS 316 Grade Components"
    },
    ss316l: {
      code: "LOW-CARBON STAINLESS · GRADE 316L",
      title: "SS 316L — Ultra-Pure Weld & Acid Stability",
      std: "ASTM / DIN / ISO",
      desc: "Extra-low carbon variant of 316 minimizing carbide precipitation during heavy fabrication and welding, ideal for corrosive fluid transfer lines and cleanroom process equipment.",
      corr: 96,
      tens: 77,
      env: 95,
      fit: "Welded Studs, Sanitary & Chemical Fittings, High-Purity Fluid Connectors",
      rfq: "SS 316L Grade Components"
    },
    ht: {
      code: "HIGH-TENSILE STRUCTURAL · 8.8 / 10.9 / 12.9",
      title: "High-Tensile (8.8, 10.9, 12.9) — Extreme Shear & Torque",
      std: "DIN 931 / 933 / 912 · ISO 898-1",
      desc: "Quenched and tempered medium-carbon & alloy structural fasteners built for heavy machinery, cranes, flanged high-pressure joints, and high-vibration torque loads.",
      corr: 68,
      tens: 98,
      env: 86,
      fit: "Allen Cap Screws, Heavy Hex Bolts, Structural Studs & High-Load Flanges",
      rfq: "High-Tensile (8.8 / 10.9 / 12.9) Fasteners"
    },
    duplex: {
      code: "FERRITIC-AUSTENITIC · DUPLEX STEEL",
      title: "Duplex Steel — Dual Strength & Stress-Corrosion Defense",
      std: "ASTM A182 / A276 · DIN",
      desc: "Combines roughly twice the yield strength of standard austenitic stainless with exceptional resistance to chloride stress-corrosion cracking in oil, gas, and offshore service.",
      corr: 98,
      tens: 95,
      env: 98,
      fit: "High-Pressure Studs, Offshore Hydraulic Couplings & Severe Chemical Plants",
      rfq: "Duplex Steel Components"
    },
    alloy: {
      code: "HEAT-TREATED CHROME-MOLY · ALLOY STEEL",
      title: "Alloy Steel — High-Temperature & Fatigue Endurance",
      std: "ASTM A193 B7 / B16 · BS",
      desc: "Chromium-molybdenum alloy steel designed for sustained elevated temperature, pressure vessel bolting, and heavy hydraulic manifolds requiring high creep resistance.",
      corr: 72,
      tens: 96,
      env: 90,
      fit: "Refinery Flange Studs, Heavy Hydraulic Adapters & Industrial Connectors",
      rfq: "Alloy Steel Fasteners & Fittings"
    },
    frp: {
      code: "PULTRUDED COMPOSITE · FIBERGLASS REINFORCED PLASTIC",
      title: "FRP Composite — Corrosion-Proof, Fire-Retardant & Light",
      std: "CUSTOM FABRICATION & INDUSTRIAL SPEC",
      desc: "Fiberglass Reinforced Plastic matrix engineered for zero rust, electrical insulation, flame retardancy, and effortless high-span installation in corrosive process zones.",
      corr: 100,
      tens: 82,
      env: 97,
      fit: "Ladder-Type Cable Trays, Perforated Cable Trays & Strut Support Profiles",
      rfq: "FRP Cable Trays & Profiles"
    }
  };

  const gradeButtons = Array.from(document.querySelectorAll(".grade-pill"));
  const gradeCode = document.getElementById("gradeCode");
  const gradeTitle = document.getElementById("gradeTitle");
  const gradeStandard = document.getElementById("gradeStandard");
  const gradeDesc = document.getElementById("gradeDesc");
  const mCorrVal = document.getElementById("mCorrVal");
  const mCorrBar = document.getElementById("mCorrBar");
  const mTensVal = document.getElementById("mTensVal");
  const mTensBar = document.getElementById("mTensBar");
  const mEnvVal = document.getElementById("mEnvVal");
  const mEnvBar = document.getElementById("mEnvBar");
  const gradeFit = document.getElementById("gradeFit");
  const gradeRfqBtn = document.getElementById("gradeRfqBtn");

  gradeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = GRADE_DATA[btn.dataset.grade];
      if (!g) return;
      gradeButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      gradeCode.textContent = g.code;
      gradeTitle.textContent = g.title;
      gradeStandard.textContent = g.std;
      gradeDesc.textContent = g.desc;
      mCorrVal.textContent = `${g.corr}%`;
      mCorrBar.style.width = `${g.corr}%`;
      mTensVal.textContent = `${g.tens}%`;
      mTensBar.style.width = `${g.tens}%`;
      mEnvVal.textContent = `${g.env}%`;
      mEnvBar.style.width = `${g.env}%`;
      gradeFit.textContent = g.fit;
      if (gradeRfqBtn) {
        gradeRfqBtn.dataset.rfqTrigger = g.rfq;
        if (!document.getElementById("contact")) {
          gradeRfqBtn.setAttribute("href", `contact.html?item=${encodeURIComponent(g.rfq)}#rfq`);
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. Copy-to-Clipboard Buttons
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. RFQ Builder, Pre-Selection, Email & WhatsApp Dispatch
     ------------------------------------------------------------------------ */
  const rfqForm = document.getElementById("rfqForm");
  const rfqSpecs = document.getElementById("rfqSpecs");
  const rfqConfirmation = document.getElementById("rfqConfirmation");
  const rfqConfirmationMsg = document.getElementById("rfqConfirmationMsg");
  const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");

  function preselectRfqCategory(label) {
    const checkboxes = Array.from(document.querySelectorAll('#rfqChips input[type="checkbox"]'));
    const lower = label.toLowerCase();
    let matched = false;
    checkboxes.forEach((cb) => {
      if (lower.includes(cb.value.toLowerCase()) || cb.value.toLowerCase().includes(lower)) {
        cb.checked = true;
        matched = true;
      }
    });
    if (!matched && rfqSpecs && !rfqSpecs.value.includes(label)) {
      rfqSpecs.value = `Inquiry regarding: ${label}\n${rfqSpecs.value}`.trim();
    }
  }

  // Support deep-link prefill via URL query params (?category=...&grade=...&item=...)
  if (rfqForm && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const qCat = params.get("category");
    const qGrade = params.get("grade");
    const qItem = params.get("item");
    if (qCat) {
      const checkboxes = Array.from(document.querySelectorAll('#rfqChips input[type="checkbox"]'));
      checkboxes.forEach((cb) => {
        cb.checked = false;
      });
      qCat.split(",").forEach((part) => preselectRfqCategory(part.trim()));
    }
    if (qGrade) {
      const gradeSelect = document.getElementById("rfqGrade");
      if (gradeSelect) {
        const matchOpt = Array.from(gradeSelect.options).find((opt) =>
          opt.value.toLowerCase().includes(qGrade.toLowerCase())
        );
        if (matchOpt) gradeSelect.value = matchOpt.value;
      }
    }
    if (qItem && rfqSpecs && !rfqSpecs.value.includes(qItem)) {
      rfqSpecs.value = `Required Item / Standard: ${qItem}\n${rfqSpecs.value}`.trim();
    }
  }

  document.querySelectorAll("[data-rfq-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const label = trigger.dataset.rfqTrigger;
      if (label && label !== "General Inquiry" && label !== "General Industrial Quote") {
        preselectRfqCategory(label);
      }
    });
  });

  function buildRfqPayload() {
    const name = document.getElementById("rfqName")?.value.trim() || "";
    const company = document.getElementById("rfqCompany")?.value.trim() || "Not specified";
    const contact = document.getElementById("rfqContact")?.value.trim() || "";
    const grade = document.getElementById("rfqGrade")?.value || "";
    const specs = rfqSpecs?.value.trim() || "Please share catalog & quotation.";
    const cats = Array.from(document.querySelectorAll('#rfqChips input:checked')).map((c) => c.value);

    if (!name || !contact) {
      showToast("Please enter your name and phone or email.");
      return null;
    }

    const body = [
      "RFQ Inquiry — Morzen Industries",
      `Name: ${name}`,
      `Company: ${company}`,
      `Contact: ${contact}`,
      `Categories: ${cats.length ? cats.join(", ") : "General"}`,
      `Grade / Standard: ${grade}`,
      `Specifications: ${specs}`
    ].join("\n");

    return { name, cats, body };
  }

  rfqForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = buildRfqPayload();
    if (!payload) return;

    const subject = encodeURIComponent(`RFQ Inquiry (${payload.cats.join(", ") || "Industrial Supply"}) — ${payload.name}`);
    const body = encodeURIComponent(payload.body);
    window.location.href = `mailto:morzen.industries@gmail.com?subject=${subject}&body=${body}`;

    if (rfqConfirmation && rfqConfirmationMsg) {
      rfqConfirmation.hidden = false;
      rfqConfirmationMsg.textContent = `Opening your mail client to send this inquiry to morzen.industries@gmail.com. You can also reach Neel Mistry directly at +91 90338 68727.`;
    }
    showToast("Opening Email Inquiry for Morzen Industries");
  });

  sendWhatsappBtn?.addEventListener("click", () => {
    const payload = buildRfqPayload();
    if (!payload) return;

    const waUrl = `https://wa.me/919033868727?text=${encodeURIComponent(payload.body)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");

    if (rfqConfirmation && rfqConfirmationMsg) {
      rfqConfirmation.hidden = false;
      rfqConfirmationMsg.textContent = "WhatsApp inquiry prepared for Neel Mistry (+91 90338 68727).";
    }
    showToast("Launching WhatsApp Inquiry");
  });
})();
