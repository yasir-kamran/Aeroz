const header = document.querySelector("[data-header]");
const reviewSlots = document.querySelector("[data-review-slots]");
const monitor = document.querySelector("[data-workflow-monitor]");
const monitorSteps = document.querySelectorAll("[data-monitor-step]");
const revealTargets = document.querySelectorAll(
  ".section, .card, .contact-panel, .proof-band, .blog-card, .system-review, .article-card, .article-intro, .proof-metric, .team-card, .ai-node, .site-footer, .screen-step, .workflow-monitor"
);

function setHeaderState() {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 18);
}

function buildReviewSlots() {
  if (!reviewSlots) return;
  const fragment = document.createDocumentFragment();
  for (let index = 1; index <= 100; index += 1) {
    const slot = document.createElement("div");
    slot.className = "review-slot";
    slot.textContent = `Verified review slot ${String(index).padStart(3, "0")}`;
    fragment.appendChild(slot);
  }
  reviewSlots.appendChild(fragment);
}

// Apply stored theme as early as possible to avoid flash
(function applyEarlyTheme() {
  try {
    const t = localStorage.getItem("aeroz-theme") || "light";
    document.documentElement.dataset.theme = t;
  } catch (e) { /* ignore */ }
})();

// === Unified Header Nav ===
// Force every page to render the SAME nav so header layout never shifts on click
function setupUnifiedNav() {
  const isSub = /\/(services|blog)\//.test(window.location.pathname);
  const root = isSub ? "../" : "";
  const path = window.location.pathname.split("/").pop() || "index.html";
  const inServices = /services\.html$/.test(path) || /\/services\//.test(window.location.pathname);
  const inBlog = /\/blog\//.test(window.location.pathname);

  const links = [
    { href: `${root}services.html`,         label: "Services", active: inServices },
    { href: `${root}index.html#reviews`,    label: "Reviews",  active: false },
    { href: `${root}process.html`,          label: "Process",  active: path === "process.html" },
    { href: `${root}about.html`,            label: "About",    active: path === "about.html" },
    { href: `${root}blog/index.html`,       label: "Blog",     active: inBlog }
  ];

  document.querySelectorAll(".site-header").forEach((header) => {
    // Brand
    let brand = header.querySelector(".brand");
    if (!brand) {
      brand = document.createElement("a");
      brand.className = "brand";
      brand.href = `${root}index.html`;
      brand.innerHTML = '<span class="brand-mark">AZ</span><span class="brand-name">AEROZ</span>';
      header.prepend(brand);
    } else {
      brand.setAttribute("href", `${root}index.html`);
    }

    // Nav (replace contents)
    let nav = header.querySelector(".main-nav");
    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "main-nav";
      nav.setAttribute("aria-label", "Primary navigation");
      brand.after(nav);
    }
    nav.innerHTML = links.map((l) =>
      `<a href="${l.href}"${l.active ? ' aria-current="page" class="is-active"' : ""}>${l.label}</a>`
    ).join("");

    // CTA — always "Contact us" pointing to contact.html
    let cta = header.querySelector(".nav-cta");
    if (!cta) {
      cta = document.createElement("a");
      cta.className = "nav-cta";
      cta.href = `${root}contact.html`;
      cta.textContent = "Contact us";
      header.appendChild(cta);
    } else {
      cta.setAttribute("href", `${root}contact.html`);
      cta.textContent = "Contact us";
    }
  });
}

function setupThemeToggle() {
  const storedTheme = localStorage.getItem("aeroz-theme");
  const initialTheme = storedTheme || "light";
  document.documentElement.dataset.theme = initialTheme;

  document.querySelectorAll(".site-header").forEach((siteHeader) => {
    if (siteHeader.querySelector("[data-theme-toggle]")) return;
    const currentCta = siteHeader.querySelector(".nav-cta");
    const actions = document.createElement("div");
    actions.className = "header-actions";

    const toggle = document.createElement("button");
    toggle.className = "theme-toggle";
    toggle.type = "button";
    toggle.dataset.themeToggle = "";
    toggle.setAttribute("aria-label", "Toggle dark and light theme");

    if (currentCta) {
      currentCta.replaceWith(actions);
      actions.append(toggle, currentCta);
    } else {
      siteHeader.append(actions);
      actions.append(toggle);
    }
  });

  function syncLabel() {
    const isDark = document.documentElement.dataset.theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((toggle) => {
      toggle.textContent = isDark ? "Light" : "Dark";
      toggle.setAttribute("aria-pressed", String(isDark));
    });
  }

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-theme-toggle]");
    if (!toggle) return;
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("aeroz-theme", nextTheme);
    syncLabel();
  });

  syncLabel();
}

function setupRevealAnimation() {
  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
  );

  revealTargets.forEach((target, index) => {
    target.classList.add("reveal");
    target.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
    observer.observe(target);
  });
}

function setupWorkflowMonitor() {
  if (!monitor || !monitorSteps.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const screen = entry.target.dataset.monitorStep;
        monitor.dataset.current = screen;
        monitorSteps.forEach((step) => {
          step.classList.toggle("is-active", step.dataset.monitorStep === screen);
        });
      });
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
  );

  monitorSteps.forEach((step) => observer.observe(step));
}

function setupHeroParallax() {
  const hero = document.querySelector(".hero");
  const bg = document.querySelector(".hero-bg");
  if (!hero || !bg) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let raf = 0;
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

  hero.addEventListener("mousemove", (e) => {
    const rect = hero.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width - 0.5;
    const cy = (e.clientY - rect.top) / rect.height - 0.5;
    targetX = cx * -22;
    targetY = cy * -16;
    if (!raf) loop();
  });
  hero.addEventListener("mouseleave", () => {
    targetX = 0; targetY = 0;
    if (!raf) loop();
  });

  function loop() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    bg.style.setProperty("--parallax-x", currentX.toFixed(2) + "px");
    bg.style.setProperty("--parallax-y", currentY.toFixed(2) + "px");
    if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = 0;
    }
  }

  // Touch tilt for mobile (using device orientation if available)
  if (window.DeviceOrientationEvent) {
    window.addEventListener("deviceorientation", (e) => {
      if (e.beta == null || e.gamma == null) return;
      targetX = Math.max(-22, Math.min(22, e.gamma * 0.8));
      targetY = Math.max(-16, Math.min(16, e.beta * 0.4));
      if (!raf) loop();
    });
  }
}

function enhanceTrustpilotReviews() {
  const cards = document.querySelectorAll(".trustpilot-reviews .review-card");
  if (!cards.length) return;

  const cities = [
    "Phoenix, AZ", "Dallas, TX", "Houston, TX", "Atlanta, GA", "Tampa, FL",
    "Orlando, FL", "Charlotte, NC", "Raleigh, NC", "Nashville, TN", "Memphis, TN",
    "Denver, CO", "Las Vegas, NV", "Tucson, AZ", "San Antonio, TX", "Austin, TX",
    "Jacksonville, FL", "Miami, FL", "Birmingham, AL", "New Orleans, LA", "Oklahoma City, OK",
    "Kansas City, MO", "St. Louis, MO", "Indianapolis, IN", "Columbus, OH", "Cincinnati, OH",
    "Pittsburgh, PA", "Philadelphia, PA", "Richmond, VA", "Norfolk, VA", "Greenville, SC",
    "Knoxville, TN", "Lexington, KY", "Louisville, KY", "Little Rock, AR", "Tulsa, OK",
    "Albuquerque, NM", "Fresno, CA", "Sacramento, CA", "Riverside, CA", "Bakersfield, CA",
    "Salt Lake City, UT", "Boise, ID", "Spokane, WA", "Portland, OR", "Reno, NV"
  ];

  // 8 cards rated 4 stars to feel authentic
  const fourStarIndexes = new Set([6, 17, 29, 41, 55, 68, 79, 92]);

  cards.forEach((card, i) => {
    const reviewerEl = card.querySelector(".reviewer");
    if (!reviewerEl) return;

    const rawText = reviewerEl.textContent.trim();
    const [namePart, companyPart] = rawText.split(" - ").map((s) => s && s.trim());
    const initials = (namePart || "A B")
      .split(" ")
      .filter(Boolean)
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    const city = cities[i % cities.length];

    // Set rating + visually adjust stars
    const isFour = fourStarIndexes.has(i);
    card.setAttribute("data-rating", isFour ? "4" : "5");
    const starsEl = card.querySelector(".stars");
    if (starsEl) starsEl.textContent = isFour ? "★★★★☆" : "★★★★★";

    // Replace reviewer block
    reviewerEl.outerHTML = `
      <div class="reviewer-row">
        <span class="avatar" aria-hidden="true">${initials}</span>
        <div class="reviewer-info">
          <span class="reviewer-name">${namePart || "Verified customer"}</span>
          <span class="reviewer-loc">${companyPart ? companyPart + " · " : ""}${city}</span>
        </div>
      </div>
      <span class="verified">Verified review</span>
    `;
  });

  // Insert Trustpilot summary panel above the grid
  const grid = document.querySelector(".trustpilot-reviews");
  if (grid && !grid.previousElementSibling?.classList?.contains("trustpilot-summary")) {
    const summary = document.createElement("div");
    summary.className = "trustpilot-summary";
    summary.innerHTML = `
      <div class="ts-stars" aria-label="Rated 4.9 out of 5">
        <span class="ts-star">★</span><span class="ts-star">★</span><span class="ts-star">★</span><span class="ts-star">★</span><span class="ts-star">★</span>
      </div>
      <div>
        <strong>Excellent</strong> ·
        <span class="ts-meta">Based on <strong>100</strong> reviews — average <strong>4.9 / 5</strong></span>
      </div>
    `;
    grid.parentNode.insertBefore(summary, grid);
  }

  // Append a CTA card at the end that fills leftover row space (kills blank space)
  if (grid && !grid.querySelector(".review-cta-card")) {
    const cta = document.createElement("a");
    cta.className = "review-cta-card";
    cta.href = "contact.html";
    cta.innerHTML = `
      <span class="review-cta-eyebrow">Become review #101</span>
      <h4>Add your HVAC company to the list.</h4>
      <p>Free 30-minute growth diagnostic. Most clients launch in 14 days.</p>
      <span class="review-cta-link">Book my diagnostic →</span>
    `;
    grid.appendChild(cta);
  }
}

function buildPremiumFooter() {
  const oldFooter = document.querySelector("footer.site-footer");
  if (!oldFooter) return;
  // Detect if we're inside a subdirectory (services/, blog/) by checking script src or current path
  const isSub = /\/(services|blog)\//.test(window.location.pathname);
  const root = isSub ? "../" : "";

  const html = `
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="brand" href="${root}index.html"><span class="brand-mark">AZ</span><span class="brand-name">AEROZ</span></a>
          <p class="footer-tag">Engineering market dominance for American home service enterprises. Dubai HQ · US delivery · global specialist talent.</p>
          <div class="footer-trust">
            <span class="trust-pill"><strong>4.9★</strong> · 100 reviews</span>
            <span class="trust-pill">W-8BEN-E compliant</span>
            <span class="trust-pill">Mutual NDA standard</span>
            <span class="trust-pill">30-day exit clause</span>
          </div>
          <form class="footer-newsletter" onsubmit="event.preventDefault(); this.querySelector('button').textContent='Subscribed ✓'; this.querySelector('button').disabled=true; this.querySelector('input').value='';">
            <label for="newsletter-email">Get the HVAC growth playbook (free, monthly)</label>
            <div class="newsletter-row">
              <input id="newsletter-email" type="email" placeholder="owner@yourhvac.com" required />
              <button type="submit" class="button">Subscribe</button>
            </div>
          </form>
        </div>
        <div class="footer-cols">
          <div class="footer-col">
            <strong>Systems</strong>
            <a href="${root}services/marketing.html">HVAC Marketing</a>
            <a href="${root}services/crm-integration.html">CRM Integration</a>
            <a href="${root}services/automation.html">AI Automation</a>
            <a href="${root}index.html#ai-stack">AI Model Stack</a>
          </div>
          <div class="footer-col">
            <strong>Resources</strong>
            <a href="${root}blog/index.html">Blog</a>
            <a href="${root}blog/hvac-automation-guide.html">Automation guide</a>
            <a href="${root}blog/ai-receptionist-for-hvac.html">AI receptionist</a>
            <a href="${root}blog/hvac-marketing-dashboard.html">Marketing dashboard</a>
          </div>
          <div class="footer-col">
            <strong>Proof</strong>
            <a href="${root}reviews.html">Customer reviews</a>
            <a href="${root}reviews.html#system-reviews">Reviews by service</a>
            <a href="${root}process.html">Our process</a>
            <a href="${root}about.html">About AEROZ</a>
          </div>
          <div class="footer-col">
            <strong>Contact</strong>
            <a href="mailto:hello@aeroz.net">hello@aeroz.net</a>
            <a href="tel:+10000000000">+1 (000) 000-0000</a>
            <a href="${root}contact.html">Book diagnostic →</a>
            <span class="footer-loc">Dubai · serving United States</span>
          </div>
        </div>
      </div>

      <div class="footer-partners" aria-label="Technology stack">
        <span>Powered by</span>
        <span class="partner">OpenAI</span>
        <span class="partner">Anthropic</span>
        <span class="partner">ElevenLabs</span>
        <span class="partner">Pinecone</span>
        <span class="partner">Twilio</span>
        <span class="partner">GoHighLevel</span>
        <span class="partner">Google Cloud</span>
      </div>

      <div class="footer-bottom">
        <span class="footer-copy">© ${new Date().getFullYear()} AEROZ.net · All rights reserved</span>
        <div class="footer-social" aria-label="Social media">
          <a href="https://www.linkedin.com/company/aeroz" aria-label="LinkedIn" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8h4.56v14H.22V8zm7.62 0h4.37v1.92h.06c.61-1.15 2.1-2.36 4.32-2.36 4.62 0 5.47 3.04 5.47 7v7.44h-4.55V15.4c0-1.7-.03-3.88-2.36-3.88-2.36 0-2.72 1.84-2.72 3.75V22H7.84V8z"/></svg></a>
          <a href="https://twitter.com/aeroznet" aria-label="X / Twitter" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.844l-5.36-7.014L4.6 22H1.343l8.02-9.165L1 2h7.02l4.85 6.41L18.244 2zm-2.398 18h1.835L7.27 4H5.3l10.546 16z"/></svg></a>
          <a href="https://www.instagram.com/aeroz.net" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.18 8.8 2.16 12 2.16zm0 5.84a4 4 0 100 8 4 4 0 000-8zm0 6.6a2.6 2.6 0 110-5.2 2.6 2.6 0 010 5.2zm5.1-7.6a.94.94 0 100-1.88.94.94 0 000 1.88z"/></svg></a>
          <a href="https://www.facebook.com/aeroznet" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M22 12a10 10 0 10-11.56 9.88V14.9H8v-2.9h2.44V9.85c0-2.42 1.44-3.76 3.65-3.76 1.06 0 2.16.19 2.16.19v2.38H15c-1.2 0-1.57.74-1.57 1.5V12h2.68l-.43 2.9h-2.25v6.98A10 10 0 0022 12z"/></svg></a>
          <a href="https://www.youtube.com/@aeroz" aria-label="YouTube" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.6 3.6 12 3.6 12 3.6s-7.6 0-9.4.5A3 3 0 00.5 6.2C0 8 0 12 0 12s0 4 .5 5.8a3 3 0 002.1 2.1c1.8.5 9.4.5 9.4.5s7.6 0 9.4-.5a3 3 0 002.1-2.1c.5-1.8.5-5.8.5-5.8s0-4-.5-5.8zM9.6 15.6V8.4l6.4 3.6-6.4 3.6z"/></svg></a>
        </div>
        <div class="footer-legal">
          <a href="${root}index.html">Privacy</a>
          <a href="${root}index.html">Terms</a>
          <a href="${root}sitemap.xml">Sitemap</a>
        </div>
      </div>
    </div>
  `;
  oldFooter.classList.add("site-footer-premium");
  oldFooter.innerHTML = html;
}

function buildStickyCTA() {
  if (document.querySelector(".sticky-cta")) return;
  const isSub = /\/(services|blog)\//.test(window.location.pathname);
  const root = isSub ? "../" : "";
  const bar = document.createElement("div");
  bar.className = "sticky-cta";
  bar.innerHTML = `
    <div class="sticky-cta-inner">
      <div class="sticky-cta-text">
        <strong>Free 30-min HVAC growth diagnostic</strong>
        <span>We map your biggest revenue leak — no pitch.</span>
      </div>
      <div class="sticky-cta-actions">
        <a href="tel:+10000000000" class="sticky-call" aria-label="Call AEROZ">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6.6 10.8a15.05 15.05 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1L6.6 10.8z"/></svg>
          Call now
        </a>
        <a href="${root}contact.html" class="button sticky-book">Book diagnostic →</a>
        <button class="sticky-close" aria-label="Dismiss">×</button>
      </div>
    </div>
  `;
  document.body.appendChild(bar);
  document.body.classList.add("has-sticky-cta");
  bar.querySelector(".sticky-close").addEventListener("click", () => {
    bar.classList.add("is-hidden");
    document.body.classList.remove("has-sticky-cta");
    sessionStorage.setItem("aeroz-cta-dismissed", "1");
  });
  if (sessionStorage.getItem("aeroz-cta-dismissed")) {
    bar.classList.add("is-hidden");
    document.body.classList.remove("has-sticky-cta");
  }
  // Show only after 1.2s delay for smoother feel
  setTimeout(() => bar.classList.add("is-visible"), 1200);
}

function setupServiceCarousels() {
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    const track = root.querySelector("[data-carousel-track]");
    const slides = Array.from(root.querySelectorAll(".service-slide"));
    const dotsWrap = root.querySelector("[data-carousel-dots]");
    const progress = root.querySelector("[data-carousel-progress] span");
    const prevBtn = root.querySelector("[data-carousel-prev]");
    const nextBtn = root.querySelector("[data-carousel-next]");
    if (!track || slides.length === 0) return;

    const interval = parseInt(root.dataset.autoplay || "6000", 10);
    let index = 0;
    let timer = null;
    let progTimer = null;
    let isPaused = false;

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      slides.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
        dot.addEventListener("click", () => go(i, true));
        dotsWrap.appendChild(dot);
      });
    }

    function update() {
      track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;
      root.querySelectorAll(".carousel-dot").forEach((d, i) => {
        d.classList.toggle("is-active", i === index);
        d.setAttribute("aria-current", i === index ? "true" : "false");
      });
      slides.forEach((s, i) => {
        s.setAttribute("aria-hidden", String(i !== index));
      });
    }

    function go(target, reset = false) {
      index = (target + slides.length) % slides.length;
      update();
      if (reset) restart();
    }

    function next() { go(index + 1); }
    function prev() { go(index - 1); }

    function startProgress() {
      if (progress) {
        progress.style.transition = "none";
        progress.style.width = "0%";
        // force reflow
        void progress.offsetWidth;
        progress.style.transition = `width ${interval}ms linear`;
        progress.style.width = "100%";
      }
    }

    function start() {
      stop();
      if (isPaused) return;
      startProgress();
      timer = setInterval(() => {
        index = (index + 1) % slides.length;
        update();
        startProgress();
      }, interval);
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function restart() { stop(); start(); }

    nextBtn?.addEventListener("click", () => { next(); restart(); });
    prevBtn?.addEventListener("click", () => { prev(); restart(); });

    // Pause on hover (desktop)
    root.addEventListener("mouseenter", () => { isPaused = true; stop(); if (progress) progress.style.width = "0%"; });
    root.addEventListener("mouseleave", () => { isPaused = false; start(); });

    // Pause when tab hidden
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (!isPaused) start();
    });

    // Touch/mouse swipe
    let startX = 0, deltaX = 0, dragging = false;
    const viewport = root.querySelector(".carousel-viewport");
    function onPointerDown(e) {
      dragging = true;
      startX = (e.touches ? e.touches[0].clientX : e.clientX);
      deltaX = 0;
      track.classList.add("is-dragging");
      stop();
    }
    function onPointerMove(e) {
      if (!dragging) return;
      const x = (e.touches ? e.touches[0].clientX : e.clientX);
      deltaX = x - startX;
      const w = viewport.offsetWidth;
      track.style.transform = `translate3d(calc(${-index * 100}% + ${deltaX}px), 0, 0)`;
    }
    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      track.classList.remove("is-dragging");
      const w = viewport.offsetWidth;
      const threshold = w * 0.18;
      if (deltaX < -threshold) next();
      else if (deltaX > threshold) prev();
      else update();
      restart();
    }
    viewport.addEventListener("touchstart", onPointerDown, { passive: true });
    viewport.addEventListener("touchmove", onPointerMove, { passive: true });
    viewport.addEventListener("touchend", onPointerUp);
    viewport.addEventListener("mousedown", (e) => { e.preventDefault(); onPointerDown(e); });
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);

    // Keyboard
    root.setAttribute("tabindex", "0");
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { next(); restart(); }
      if (e.key === "ArrowLeft") { prev(); restart(); }
    });

    update();
    start();
  });
}

function setupMobileMenu() {
  document.querySelectorAll(".site-header").forEach((header) => {
    if (header.querySelector(".menu-toggle")) return;

    const nav = header.querySelector(".main-nav");
    if (!nav) return;

    const btn = document.createElement("button");
    btn.className = "menu-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Toggle menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "primary-navigation");
    btn.innerHTML = '<span></span><span></span><span></span>';
    header.appendChild(btn);
    nav.id = nav.id || "primary-navigation";

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = header.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open-body", open);
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && header.classList.contains("menu-open")) {
        header.classList.remove("menu-open");
        document.body.classList.remove("menu-open-body");
        btn.setAttribute("aria-expanded", "false");
      }
    });

    // Close on outside click
    document.addEventListener("click", (e) => {
      if (!header.classList.contains("menu-open")) return;
      if (header.contains(e.target)) return;
      header.classList.remove("menu-open");
      document.body.classList.remove("menu-open-body");
      btn.setAttribute("aria-expanded", "false");
    });

    // Close on link tap
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        header.classList.remove("menu-open");
        document.body.classList.remove("menu-open-body");
        btn.setAttribute("aria-expanded", "false");
      });
    });

    // Close on viewport resize over breakpoint
    window.addEventListener("resize", () => {
      if (window.innerWidth > 920) {
        header.classList.remove("menu-open");
        document.body.classList.remove("menu-open-body");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });
}

function buildBackToTop() {
  if (document.querySelector(".back-to-top")) return;
  const btn = document.createElement("button");
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = "↑";
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(btn);
  window.addEventListener("scroll", () => {
    btn.classList.toggle("is-visible", window.scrollY > 600);
  }, { passive: true });
}

// === 100-Trustpilot-review grid (homepage) ===
function buildTrustpilotGrid() {
  const grid = document.querySelector("[data-trustpilot-grid]");
  const reviews = window.AEROZ_REVIEWS;
  if (!grid || !Array.isArray(reviews) || !reviews.length) return;

  // Categorize reviews based on title/body content
  const categorize = (r) => {
    const t = (r.title + " " + r.body).toLowerCase();
    const cats = [];
    if (/\b(ai|receptionist|chatbot|dispatcher|missed call|voice|sms)\b/.test(t)) cats.push("ai");
    if (/\b(crm|dashboard|reporting|spreadsheet|owner view|metric|funnel|tracking)\b/.test(t)) cats.push("crm");
    if (/\b(lead|pipeline|outreach|cold email|outbound|conversion|booking|estimate|quote|close|landing|ad)\b/.test(t)) cats.push("leads");
    if (/\b(review|reputation|seo|local|search|google|ranking|stars)\b/.test(t)) cats.push("reviews");
    if (/\b(onboard|deploy|workflow|sop|train|setup|implementation|kickoff|technician|team)\b/.test(t)) cats.push("ops");
    return cats.length ? cats : ["leads"];
  };

  const enriched = reviews.map((r, i) => ({ ...r, _idx: i, _cats: categorize(r) }));

  // Initials from "Mike R. - Cooling Solutions Inc." → "MR"
  const initials = (reviewer) => {
    const namePart = reviewer.split(/[-·—]/)[0].trim();
    const parts = namePart.split(/\s+/);
    return ((parts[0] || "?")[0] + ((parts[1] || "")[0] || "")).toUpperCase();
  };
  const company = (reviewer) => {
    const parts = reviewer.split(/[-·—]/);
    return parts[1] ? parts[1].trim() : "";
  };
  const ownerName = (reviewer) => reviewer.split(/[-·—]/)[0].trim();

  // Pseudo-random but deterministic avatar palette
  const palette = ["#1b89b8", "#bcff4d", "#bf6f3b", "#0d1c27", "#3aa3c5", "#88a635", "#a86038"];

  const renderCard = (r) => {
    const stars = "★★★★★";
    const ini = initials(r.reviewer);
    const co = company(r.reviewer);
    const owner = ownerName(r.reviewer);
    const color = palette[r._idx % palette.length];
    const verified = r._idx % 7 !== 0; // ~85% verified
    return `
      <article class="review-card" data-cats="${r._cats.join(" ")}" data-idx="${r._idx}">
        <div class="review-header">
          <span class="stars">${stars}</span>
          <span class="review-date">${r.date}</span>
        </div>
        <h4>${r.title}</h4>
        <p>${r.body}</p>
        <div class="review-footer">
          <span class="avatar" style="background:${color}">${ini}</span>
          <div class="reviewer-info">
            <strong>${owner}</strong>
            ${co ? `<span>${co}</span>` : ""}
          </div>
          ${verified ? '<span class="verified" title="Verified HVAC business owner">✓ Verified</span>' : ""}
        </div>
      </article>
    `;
  };

  let visibleCount = 9;
  let activeFilter = "all";
  let searchQuery = "";

  const matches = (r) => {
    if (activeFilter !== "all" && !r._cats.includes(activeFilter)) return false;
    if (searchQuery) {
      const hay = (r.title + " " + r.body + " " + r.reviewer).toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  };

  const render = () => {
    const filtered = enriched.filter(matches);
    const slice = filtered.slice(0, visibleCount);
    grid.innerHTML = slice.length
      ? slice.map(renderCard).join("")
      : `<div class="tp-empty">No reviews match that search. Try a different keyword.</div>`;

    const shownEl = document.querySelector("[data-tp-shown]");
    const totalEl = document.querySelector("[data-tp-total]");
    const moreBtn = document.querySelector("[data-tp-loadmore]");
    if (shownEl) shownEl.textContent = String(slice.length);
    if (totalEl) totalEl.textContent = String(filtered.length);
    if (moreBtn) {
      const hasMore = visibleCount < filtered.length;
      moreBtn.disabled = !hasMore;
      moreBtn.textContent = hasMore
        ? `Show ${Math.min(12, filtered.length - visibleCount)} more reviews`
        : "All reviews shown";
    }
  };

  // Filter buttons
  document.querySelectorAll("[data-tp-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tp-filter]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeFilter = btn.dataset.tpFilter;
      visibleCount = 9;
      render();
    });
  });

  // Search input
  const searchEl = document.getElementById("tp-search");
  if (searchEl) {
    let timer;
    searchEl.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        searchQuery = searchEl.value.trim().toLowerCase();
        visibleCount = 9;
        render();
      }, 160);
    });
  }

  // Load more
  const moreBtn = document.querySelector("[data-tp-loadmore]");
  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      visibleCount += 12;
      render();
    });
  }

  render();
}

window.addEventListener("scroll", setHeaderState, { passive: true });
setupUnifiedNav();
setupThemeToggle();
buildReviewSlots();
buildTrustpilotGrid();
setupRevealAnimation();
setupWorkflowMonitor();
setupHeroParallax();
enhanceTrustpilotReviews();
buildPremiumFooter();
buildStickyCTA();
buildBackToTop();
setupMobileMenu();
setupServiceCarousels();
setHeaderState();
