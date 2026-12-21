// Interactive SPA Router, Motion Graphics, Counters, and Data Rendering

(function () {
  "use strict";

  const data = PROFILE_DATA;
  const VALID_PAGES = ["overview", "leadership", "education", "patents", "publications", "contact"];

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ========================================================================
     1. Intro Curtain & Reveal Choreography
     ======================================================================== */
  function runIntroSequence() {
    const overlay = document.getElementById("introOverlay");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishIntro = () => {
      if (overlay) overlay.classList.add("is-hidden");
      document.body.classList.remove("is-loading");
      triggerPageReveals(document.querySelector(".page-view.active"));
      animateMetricCounters(document.getElementById("metricsRibbon"));
    };

    if (reducedMotion || !overlay) {
      finishIntro();
      return;
    }

    setTimeout(finishIntro, 2650);
  }

  function triggerPageReveals(container) {
    if (!container) return;
    const items = container.querySelectorAll(".reveal-item");
    items.forEach((el, idx) => {
      el.classList.remove("is-visible");
      setTimeout(() => {
        el.classList.add("is-visible");
      }, 65 * idx);
    });
  }

  /* ========================================================================
     2. Animated Number Counters
     ======================================================================== */
  function animateMetricCounters(container) {
    if (!container) return;
    const targets = container.querySelectorAll("[data-count-target]");
    targets.forEach((el) => {
      const target = parseInt(el.getAttribute("data-count-target"), 10);
      const suffix = el.getAttribute("data-count-suffix") || "";
      if (Number.isNaN(target)) return;

      const duration = 1100;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  /* ========================================================================
     3. Molecular Network Canvas Motion Graphic
     ======================================================================== */
  function initMolecularCanvas() {
    const canvas = document.getElementById("molecularCanvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
      const count = Math.min(Math.floor((width * height) / 18000), 55);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 2 + 1.4,
        gold: Math.random() > 0.55
      }));
    }

    canvas.parentElement.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener("mouseleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    let tickCount = 0;

    function draw() {
      tickCount += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Subtle drifting orbital geometry in hero background
      const cx = width * 0.78;
      const cy = height * 0.42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tickCount * 0.35);
      ctx.strokeStyle = "rgba(212, 180, 124, 0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(width, height) * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-tickCount * 0.7);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
      ctx.setLineDash([4, 14]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(width, height) * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Mouse interactive glow halo
      if (mouse.x > -100 && mouse.y > -100) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 170);
        grad.addColorStop(0, "rgba(212, 180, 124, 0.14)");
        grad.addColorStop(1, "rgba(212, 180, 124, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 170, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Subtle mouse attraction
        const dxM = mouse.x - p.x;
        const dyM = mouse.y - p.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 165 && distM > 1) {
          p.x += (dxM / distM) * 0.4;
          p.y += (dyM / distM) * 0.4;
        }

        // Draw molecular bonds
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 145) {
            const pulse = 0.8 + 0.2 * Math.sin(tickCount * 4 + i);
            const alpha = (1 - dist / 145) * 0.28 * pulse;
            ctx.strokeStyle = p.gold || q.gold
              ? `rgba(212, 180, 124, ${alpha})`
              : `rgba(148, 163, 184, ${alpha})`;
            ctx.lineWidth = p.gold && q.gold ? 1.2 : 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Draw glowing node
        if (p.gold) {
          ctx.fillStyle = "rgba(212, 180, 124, 0.2)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = p.gold ? "rgba(232, 200, 144, 0.92)" : "rgba(226, 232, 240, 0.58)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    resize();
    draw();
  }

  /* ========================================================================
     4. Multi-Page SPA Router & Sliding Pill Indicator
     ======================================================================== */
  function updateNavIndicator() {
    const indicator = document.getElementById("navIndicator");
    const activeBtn = document.querySelector(".pill-nav .nav-link.active");
    if (!indicator || !activeBtn || window.innerWidth <= 1040) return;

    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
  }

  function navigateTo(pageId, pushHash = true) {
    const target = VALID_PAGES.includes(pageId) ? pageId : "overview";

    document.querySelectorAll(".page-view").forEach((view) => {
      view.classList.toggle("active", view.getAttribute("data-page") === target);
    });

    document.querySelectorAll(".pill-nav .nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === target);
    });

    // Close mobile drawer if open
    const mainNav = document.getElementById("mainNav");
    const navToggle = document.getElementById("navToggle");
    if (mainNav) mainNav.classList.remove("open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");

    updateNavIndicator();
    window.scrollTo({ top: 0, behavior: "smooth" });

    const activeView = document.getElementById(`page-${target}`);
    triggerPageReveals(activeView);

    if (target === "overview") {
      animateMetricCounters(document.getElementById("metricsRibbon"));
    }

    if (pushHash && window.location.hash !== `#${target}`) {
      history.pushState(null, "", `#${target}`);
    }
  }

  /* ========================================================================
     5. Data Rendering Functions
     ======================================================================== */
  function renderHeroAndProfile() {
    document.getElementById("heroObjective").textContent = data.careerObjective;

    document.getElementById("heroMemberships").innerHTML = data.memberships
      .map((m) => `<span class="pill" title="${escapeHTML(m.full)}">${escapeHTML(m.abbr)}</span>`)
      .join("");

    const parsedMetrics = [
      { count: 16, suffix: "+ Yrs", label: data.metrics[0].label },
      { count: data.publications.length, suffix: "", label: data.metrics[1].label },
      { count: data.patents.length, suffix: "", label: data.metrics[2].label },
      { count: 20, suffix: "+", label: data.metrics[3].label }
    ];

    document.getElementById("metricsRibbon").innerHTML = parsedMetrics
      .map(
        (m) => `
        <div class="metric-box">
          <div class="metric-value" data-count-target="${m.count}" data-count-suffix="${escapeHTML(m.suffix)}">0${escapeHTML(m.suffix)}</div>
          <div class="metric-label">${escapeHTML(m.label)}</div>
        </div>`
      )
      .join("");

    document.getElementById("competencyList").innerHTML = data.competencies
      .map((item) => `<li>${escapeHTML(item)}</li>`)
      .join("");

    document.getElementById("personalDetailsList").innerHTML = data.personalDetails
      .map(
        (d) => `
        <div class="details-row">
          <dt>${escapeHTML(d.label)}</dt>
          <dd>${escapeHTML(d.value)}</dd>
        </div>`
      )
      .join("");

    document.getElementById("membershipGrid").innerHTML = data.memberships
      .map(
        (m) => `
        <div class="membership-item">
          <strong>${escapeHTML(m.abbr)}</strong>
          <span>${escapeHTML(m.full)}</span>
        </div>`
      )
      .join("");

    // Home Featured Patents (top 4 granted international & Indian)
    const featuredPatents = [
      data.patents[0],
      data.patents[1],
      data.patents[2],
      data.patents[10]
    ].filter(Boolean);

    const homePatentsEl = document.getElementById("homeFeaturedPatents");
    if (homePatentsEl) {
      homePatentsEl.innerHTML = featuredPatents
        .map((p) => {
          const statusClass = `status-${p.status.toLowerCase()}`;
          return `
          <article class="patent-card reveal-item">
            <div class="patent-top">
              <span class="patent-jurisdiction">${escapeHTML(p.jurisdiction)} &bull; ${escapeHTML(p.year)}</span>
              <span class="status-badge ${statusClass}">${escapeHTML(p.status)}</span>
            </div>
            <h3 class="patent-title">${escapeHTML(p.title)}</h3>
            <div class="patent-meta">
              <strong>${escapeHTML(p.number)}</strong><br />
              <span>${escapeHTML(p.dates)}</span><br />
              <span>${escapeHTML(p.office)}</span>
            </div>
          </article>`;
        })
        .join("");
    }

    // Home Recent Publications (latest 4 from 2024)
    const homePubsEl = document.getElementById("homeRecentPubs");
    if (homePubsEl) {
      homePubsEl.innerHTML = data.publications
        .slice(0, 4)
        .map(
          (p) => `
          <article class="pub-item reveal-item">
            <span class="pub-num">#${String(p.id).padStart(2, "0")}</span>
            <span class="pub-year">${escapeHTML(p.year)}</span>
            <div class="pub-citation">${escapeHTML(p.citation)}</div>
          </article>`
        )
        .join("");
    }

    // Home Featured Awards (top 4)
    const homeAwardsEl = document.getElementById("homeFeaturedAwards");
    if (homeAwardsEl) {
      homeAwardsEl.innerHTML = data.honorsAndAwards
        .slice(0, 4)
        .map(
          (award) => `
          <article class="award-card reveal-item">
            <span class="award-badge">${escapeHTML(award.year)}</span>
            <div>
              <h4>${escapeHTML(award.title)}</h4>
              <p>${escapeHTML(award.org)}</p>
            </div>
          </article>`
        )
        .join("");
    }
  }

  function renderExperienceAndDuties() {
    document.getElementById("experienceTimeline").innerHTML = data.experience
      .map(
        (exp) => `
        <article class="timeline-item reveal-item ${exp.current ? "current" : ""}">
          <div class="timeline-top">
            <span class="timeline-period">${escapeHTML(exp.period)}</span>
            <span class="timeline-duration">${escapeHTML(exp.duration)}</span>
          </div>
          <h3 class="timeline-role">${escapeHTML(exp.role)}</h3>
          <p class="timeline-inst">
            <strong>${escapeHTML(exp.institution)}</strong> &mdash; ${escapeHTML(exp.location)}
          </p>
        </article>`
      )
      .join("");

    const renderDutyList = (elId, items, titleKey) => {
      document.getElementById(elId).innerHTML = items
        .map(
          (item) => `
          <div class="duty-item">
            <strong>${escapeHTML(item[titleKey])}</strong>
            <span>${escapeHTML(item.detail)}</span>
          </div>`
        )
        .join("");
    };

    renderDutyList("adminResponsibilitiesList", data.administrativeResponsibilities, "title");
    renderDutyList("universityDutiesList", data.universityDuties, "role");
  }

  function renderEducationAndAwards() {
    document.getElementById("educationGrid").innerHTML = data.education
      .map(
        (edu) => `
        <article class="edu-card reveal-item">
          <span class="edu-year">${escapeHTML(edu.year)}</span>
          <h3 class="edu-degree">${escapeHTML(edu.degree)}</h3>
          <p class="edu-univ">${escapeHTML(edu.university)}</p>
          <p class="edu-details">${escapeHTML(edu.details)}</p>
          ${edu.advisor ? `<p class="edu-advisor">${escapeHTML(edu.advisor)}</p>` : ""}
        </article>`
      )
      .join("");

    document.getElementById("awardsGrid").innerHTML = data.honorsAndAwards
      .map(
        (award) => `
        <article class="award-card reveal-item">
          <span class="award-badge">${escapeHTML(award.year)}</span>
          <div>
            <h4>${escapeHTML(award.title)}</h4>
            <p>${escapeHTML(award.org)}</p>
          </div>
        </article>`
      )
      .join("");

    const guidanceDomains = [
      { domain: "Transdermal Drug Delivery", focus: "Anti-diabetic & antihypertensive matrix patches (Repaglinide, Glimepiride, Nateglinide)" },
      { domain: "Buccal & Fast-Dissolving Systems", focus: "Rizatriptan buccal patches, mouth dissolving films & Indomethacin-Paracetamol FDTs" },
      { domain: "Nanoparticulate & Proniosomal Carriers", focus: "Carvedilol polymeric nanoparticles, Gliclazide nanosponges & brain-targeted proniosomes" },
      { domain: "Gastroretentive & Floating Systems", focus: "Diltiazem HCl floating systems, Pantoprazole floating gels & antidepressant microspheres" },
      { domain: "Colon-Specific & Enteric Formulations", focus: "Mesalamine microspheres & enteric-coated tablets for Parkinson's disease" },
      { domain: "RP-HPLC & Analytical Validation", focus: "Simultaneous estimation & method validation (Emtricitabine, Tenofovir, Timolol, Sumatriptan)" }
    ];

    const guidanceEl = document.getElementById("guidanceGrid");
    if (guidanceEl) {
      guidanceEl.innerHTML = guidanceDomains
        .map(
          (g) => `
          <div class="guidance-chip reveal-item">
            <strong>${escapeHTML(g.domain)}</strong>
            <span>${escapeHTML(g.focus)}</span>
          </div>`
        )
        .join("");
    }
  }

  function renderPatents() {
    const searchInput = document.getElementById("patentSearch");
    const jurSelect = document.getElementById("patentJurisdiction");
    const statusSelect = document.getElementById("patentStatus");
    const grid = document.getElementById("patentsGrid");
    const meta = document.getElementById("patentMeta");
    const analyticsEl = document.getElementById("patentAnalytics");

    if (analyticsEl) {
      const jurCounts = ["India", "Germany", "United Kingdom"].map((j) => ({
        label: j,
        count: data.patents.filter((p) => p.jurisdiction === j).length
      }));
      const statusCounts = ["Granted", "Published", "Filed"].map((s) => ({
        label: s,
        count: data.patents.filter((p) => p.status === s).length
      }));
      const total = data.patents.length;

      const renderBars = (title, items, filterType) => `
        <div class="analytics-card">
          <h3>${escapeHTML(title)}</h3>
          ${items
            .map(
              (item) => `
              <div class="bar-row" data-filter-type="${filterType}" data-filter-val="${escapeHTML(item.label)}" title="Click to filter by ${escapeHTML(item.label)}">
                <span class="bar-label">${escapeHTML(item.label)}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.round((item.count / total) * 100)}%"></div></div>
                <span class="bar-count">${item.count}</span>
              </div>`
            )
            .join("")}
        </div>`;

      analyticsEl.innerHTML =
        renderBars("Patents by Jurisdiction (Click to Filter)", jurCounts, "jur") +
        renderBars("Patents by Legal Status (Click to Filter)", statusCounts, "status");

      analyticsEl.querySelectorAll(".bar-row").forEach((row) => {
        row.addEventListener("click", () => {
          const type = row.getAttribute("data-filter-type");
          const val = row.getAttribute("data-filter-val");
          if (type === "jur") {
            jurSelect.value = jurSelect.value === val ? "ALL" : val;
          } else {
            statusSelect.value = statusSelect.value === val ? "ALL" : val;
          }
          update();
        });
      });
    }

    function update() {
      const query = searchInput.value.trim().toLowerCase();
      const jur = jurSelect.value;
      const status = statusSelect.value;

      if (analyticsEl) {
        analyticsEl.querySelectorAll(".bar-row").forEach((row) => {
          const type = row.getAttribute("data-filter-type");
          const val = row.getAttribute("data-filter-val");
          const isActive = (type === "jur" && jur === val) || (type === "status" && status === val);
          row.classList.toggle("active", isActive);
        });
      }

      const filtered = data.patents.filter((p) => {
        const matchesJur = jur === "ALL" || p.jurisdiction === jur;
        const matchesStatus = status === "ALL" || p.status === status;
        const haystack = `${p.title} ${p.number} ${p.office} ${p.inventors} ${p.dates}`.toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        return matchesJur && matchesStatus && matchesQuery;
      });

      meta.textContent = `Showing ${filtered.length} of ${data.patents.length} patent & design filings`;

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="empty-state">No patents match the selected filters. Try clearing your search query.</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map((p) => {
          const statusClass = `status-${p.status.toLowerCase()}`;
          return `
          <article class="patent-card">
            <div class="patent-top">
              <span class="patent-jurisdiction">${escapeHTML(p.jurisdiction)} &bull; ${escapeHTML(p.year)}</span>
              <span class="status-badge ${statusClass}">${escapeHTML(p.status)}</span>
            </div>
            <h3 class="patent-title">${escapeHTML(p.title)}</h3>
            <div class="patent-meta">
              <strong>${escapeHTML(p.number)}</strong><br />
              <span>${escapeHTML(p.dates)}</span><br />
              <span>${escapeHTML(p.office)}</span>
            </div>
            <div class="patent-inventors">
              <strong>Inventors:</strong> ${escapeHTML(p.inventors)}
            </div>
          </article>`;
        })
        .join("");
    }

    searchInput.addEventListener("input", update);
    jurSelect.addEventListener("change", update);
    statusSelect.addEventListener("change", update);
    update();
  }

  function renderPublicationsAndScholarly() {
    const searchInput = document.getElementById("pubSearch");
    const yearSelect = document.getElementById("pubYearFilter");
    const listEl = document.getElementById("publicationsList");
    const metaEl = document.getElementById("pubMeta");
    const pubAnalyticsEl = document.getElementById("pubAnalytics");

    const years = Array.from(new Set(data.publications.map((p) => p.year))).sort((a, b) => b - a);
    years.forEach((yr) => {
      const opt = document.createElement("option");
      opt.value = yr;
      opt.textContent = `Year ${yr}`;
      yearSelect.appendChild(opt);
    });

    if (pubAnalyticsEl) {
      const ascYears = [...years].sort((a, b) => a - b);
      const counts = ascYears.map((y) => ({
        year: y,
        count: data.publications.filter((p) => p.year === y).length
      }));
      const maxCount = Math.max(...counts.map((c) => c.count), 1);

      pubAnalyticsEl.innerHTML = `
        <div class="card-header-between" style="margin-bottom:4px;">
          <h3 style="margin:0;font-family:var(--font-serif);font-size:1.08rem;">Publications by Year (Click a Bar to Filter)</h3>
          <button type="button" class="btn-tiny" id="resetPubYearBtn">Show All Years</button>
        </div>
        <div class="year-bars">
          ${counts
            .map(
              (c) => `
              <button type="button" class="year-col" data-year="${escapeHTML(c.year)}" title="Filter by ${escapeHTML(c.year)} (${c.count} papers)">
                <span class="year-col-count">${c.count}</span>
                <span class="year-col-bar" style="height:${Math.max(Math.round((c.count / maxCount) * 76), 10)}px"></span>
                <span class="year-col-label">${escapeHTML(c.year)}</span>
              </button>`
            )
            .join("")}
        </div>`;

      pubAnalyticsEl.querySelectorAll(".year-col").forEach((col) => {
        col.addEventListener("click", () => {
          yearSelect.value = col.getAttribute("data-year");
          updatePubs();
        });
      });

      const resetBtn = document.getElementById("resetPubYearBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          yearSelect.value = "ALL";
          updatePubs();
        });
      }
    }

    function updatePubs() {
      const query = searchInput.value.trim().toLowerCase();
      const year = yearSelect.value;

      if (pubAnalyticsEl) {
        pubAnalyticsEl.querySelectorAll(".year-col").forEach((col) => {
          col.classList.toggle("active", col.getAttribute("data-year") === year);
        });
      }

      const filtered = data.publications.filter((p) => {
        const matchesYear = year === "ALL" || p.year === year;
        const matchesQuery = !query || p.citation.toLowerCase().includes(query);
        return matchesYear && matchesQuery;
      });

      metaEl.textContent = `Showing ${filtered.length} of ${data.publications.length} peer-reviewed publications`;

      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="empty-state">No publications match your search criteria.</div>`;
        return;
      }

      listEl.innerHTML = filtered
        .map(
          (p, idx) => `
          <article class="pub-item">
            <span class="pub-num">#${String(idx + 1).padStart(2, "0")}</span>
            <span class="pub-year">${escapeHTML(p.year)}</span>
            <div class="pub-citation">
              ${escapeHTML(p.citation)}
              <div class="pub-actions-inline">
                ${
                  p.url
                    ? `<a class="pub-lookup-link" href="${escapeHTML(p.url)}" target="_blank" rel="noopener noreferrer">Read Full Paper (PDF) &nearr;</a>`
                    : ""
                }
                <a class="pub-lookup-link" href="https://scholar.google.com/scholar?q=${encodeURIComponent(p.citation.slice(0, 120))}" target="_blank" rel="noopener noreferrer">
                  Lookup on Google Scholar &nearr;
                </a>
              </div>
            </div>
          </article>`
        )
        .join("");
    }

    searchInput.addEventListener("input", updatePubs);
    yearSelect.addEventListener("change", updatePubs);
    updatePubs();

    document.getElementById("booksList").innerHTML = data.books
      .map(
        (b) => `
        <article class="book-card">
          <h4>${escapeHTML(b.title)}</h4>
          <p>${escapeHTML(b.authors)}</p>
          <p class="book-pub">${escapeHTML(b.publisher)}</p>
          ${
            b.url
              ? `<p style="margin-top:8px;"><a class="pub-lookup-link" href="${escapeHTML(b.url)}" target="_blank" rel="noopener noreferrer">View Author Profile on AGPH Books &nearr;</a></p>`
              : ""
          }
        </article>`
      )
      .join("");

    document.getElementById("chaptersList").innerHTML = data.bookChapters
      .map((c) => {
        const hasDoi = c.identifier.startsWith("DOI:");
        const doiVal = hasDoi ? c.identifier.replace("DOI:", "").trim() : "";
        return `
        <article class="book-card">
          <h4>${escapeHTML(c.title)}</h4>
          <p>${escapeHTML(c.authors)}</p>
          <p class="book-pub">${escapeHTML(c.publication)}</p>
          <p>${
            hasDoi
              ? `<a href="https://doi.org/${encodeURIComponent(doiVal)}" target="_blank" rel="noopener noreferrer">${escapeHTML(c.identifier)} &nearr;</a>`
              : escapeHTML(c.identifier)
          }</p>
        </article>`;
      })
      .join("");

    document.getElementById("conferenceMetrics").innerHTML = data.conferencesSummary
      .map(
        (item) => `
        <div class="conf-stat">
          <div class="conf-stat-num" data-count-target="${escapeHTML(item.count)}">${escapeHTML(item.count)}</div>
          <div class="conf-stat-label">${escapeHTML(item.label)}</div>
        </div>`
      )
      .join("");

    document.getElementById("trainingList").innerHTML = data.trainingPrograms
      .map((t) => `<li>${escapeHTML(t)}</li>`)
      .join("");
  }

  function renderContactAndReferences() {
    document.getElementById("correspondenceAddress").textContent = data.contact.correspondenceAddress;
    document.getElementById("permanentAddress").textContent = data.contact.permanentAddress;

    document.getElementById("referencesList").innerHTML = data.references
      .map(
        (r) => `
        <article class="ref-card">
          <h4>${escapeHTML(r.name)} <small>(${escapeHTML(r.credentials)})</small></h4>
          <p><strong>${escapeHTML(r.role)}</strong></p>
          <p>${escapeHTML(r.address)}</p>
          <p>Mobile: <a href="tel:${escapeHTML(r.phone)}">${escapeHTML(r.phone)}</a></p>
        </article>`
      )
      .join("");
  }

  function setupInteractions() {
    // Multi-page navigation buttons & crawlable anchor links
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(el.getAttribute("data-nav"));
      });
    });

    // Sub-tabs inside Publications page
    const subTabBtns = document.querySelectorAll(".sub-tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    subTabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        subTabBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });
        tabPanels.forEach((panel) => {
          panel.classList.toggle("active", panel.id === `tab-${target}`);
        });
        if (target === "conferences") {
          animateMetricCounters(document.getElementById("conferenceMetrics"));
        }
      });
    });

    // Mobile nav toggle
    const navToggle = document.getElementById("navToggle");
    const mainNav = document.getElementById("mainNav");
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Print CV
    document.getElementById("printBtn").addEventListener("click", () => {
      window.print();
    });

    // Light / Dark Executive Theme Toggle
    const themeToggle = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("solunke_theme");
    if (savedTheme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        if (isDark) {
          document.documentElement.removeAttribute("data-theme");
          localStorage.setItem("solunke_theme", "light");
        } else {
          document.documentElement.setAttribute("data-theme", "dark");
          localStorage.setItem("solunke_theme", "dark");
        }
      });
    }

    // Digital vCard (.vcf) Download
    const vcardBtn = document.getElementById("downloadVcardBtn");
    if (vcardBtn) {
      vcardBtn.addEventListener("click", () => {
        const vcf = [
          "BEGIN:VCARD",
          "VERSION:3.0",
          "N:Solunke;Rahul;Shivajirao;Dr.;M.Pharm, Ph.D",
          "FN:Dr. Rahul Shivajirao Solunke",
          "ORG:Godavari Institute of Pharmacy, Kolpa, Latur",
          "TITLE:Professor & Principal (Pharmaceutics)",
          "TEL;TYPE=CELL:9421367742",
          "TEL;TYPE=CELL:9011604161",
          "EMAIL;TYPE=INTERNET:rahulsolunke1986@gmail.com",
          "EMAIL;TYPE=INTERNET:srs1986@yahoo.com",
          "URL:https://www.linkedin.com/in/dr-rahul-s-solunke-b495b8153",
          "ADR;TYPE=HOME:;;Flat No. 301, 3rd Floor, Shree Heights, Beside Om Sai Residency, LIC Colony, Near Soni Garden;Latur;Maharashtra;413512;India",
          "ADR;TYPE=WORK:;;Godavari Institute of Pharmacy, Kolpa, Latur-Nanded Highway;Latur;Maharashtra;413512;India",
          "END:VCARD"
        ].join("\n");
        const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "Dr_Rahul_Solunke.vcf";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }

    // Browser back/forward hash navigation
    window.addEventListener("popstate", () => {
      const hashPage = window.location.hash.replace("#", "") || "overview";
      navigateTo(hashPage, false);
    });

    window.addEventListener("resize", updateNavIndicator);

    // Live Scroll Progress Bar
    const progressBar = document.getElementById("scrollProgressBar");
    if (progressBar) {
      const updateProgress = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(Math.max((scrollTop / docHeight) * 100, 0), 100) : 0;
        progressBar.style.width = `${pct}%`;
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      updateProgress();
    }

    // Subtle 3D Tilt Hover Motion on Key Cards
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.innerWidth > 900) {
      const tiltCards = document.querySelectorAll(".hero-dossier-card, .pillar-card, .edu-card, .metric-box");
      tiltCards.forEach((card) => {
        card.setAttribute("data-tilt", "true");
        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
        });
        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      });
    }
  }

  /* ========================================================================
     6. Contact Message Form & Admin Inbox
     ======================================================================== */
  function setupContactInbox() {
    const STORAGE_KEY = "solunke_admin_inbox_v1";
    const ADMIN_PASSCODE = "solunke1986";

    const form = document.getElementById("contactMessageForm");
    const statusEl = document.getElementById("formStatus");
    const badgeEl = document.getElementById("inboxCountBadge");
    const openBtn = document.getElementById("openAdminInboxBtn");
    const closeBtn = document.getElementById("closeAdminModalBtn");
    const backdrop = document.getElementById("adminModalBackdrop");
    const loginView = document.getElementById("adminLoginView");
    const inboxView = document.getElementById("adminInboxView");
    const loginForm = document.getElementById("adminLoginForm");
    const passcodeInput = document.getElementById("adminPasscode");
    const loginError = document.getElementById("adminLoginError");
    const logoutBtn = document.getElementById("adminLogoutBtn");
    const summaryEl = document.getElementById("adminInboxSummary");
    const listEl = document.getElementById("inboxMessagesList");

    if (!form) return;

    function getMessages() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      } catch {
        return [];
      }
    }

    function saveMessages(msgs) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
      updateBadge();
    }

    function updateBadge() {
      const msgs = getMessages();
      const unread = msgs.filter((m) => m.unread).length;
      badgeEl.textContent = String(unread > 0 ? unread : msgs.length);
    }

    function renderInbox() {
      const msgs = getMessages();
      const unreadCount = msgs.filter((m) => m.unread).length;
      summaryEl.textContent = `${msgs.length} message${msgs.length === 1 ? "" : "s"} (${unreadCount} unread)`;

      if (msgs.length === 0) {
        listEl.innerHTML = `<div class="empty-state">No messages in the Admin Inbox yet.</div>`;
        return;
      }

      listEl.innerHTML = msgs
        .map(
          (m) => `
          <article class="inbox-msg-card ${m.unread ? "unread" : ""}" data-id="${escapeHTML(m.id)}">
            <div class="inbox-msg-top">
              <span class="inbox-msg-sender">${escapeHTML(m.name)} &lt;${escapeHTML(m.email)}&gt;</span>
              <span class="inbox-msg-date">${escapeHTML(m.date)}</span>
            </div>
            ${m.type ? `<span class="inbox-type-pill">${escapeHTML(m.type)}</span>` : ""}
            <div class="inbox-msg-subject">${escapeHTML(m.subject)}</div>
            <p class="inbox-msg-body">${escapeHTML(m.body)}</p>
            <div class="inbox-msg-actions">
              <a class="btn-tiny" href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Re: " + m.subject)}">Reply via Email</a>
              ${m.unread ? `<button type="button" class="btn-tiny" data-action="read">Mark Read</button>` : ""}
              <button type="button" class="btn-tiny" data-action="delete">Delete</button>
            </div>
          </article>`
        )
        .join("");

      listEl.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const card = btn.closest("[data-id]");
          const id = card.getAttribute("data-id");
          const action = btn.getAttribute("data-action");
          let current = getMessages();
          if (action === "read") {
            current = current.map((item) => (item.id === id ? { ...item, unread: false } : item));
          } else if (action === "delete") {
            current = current.filter((item) => item.id !== id);
          }
          saveMessages(current);
          renderInbox();
        });
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("msgName").value.trim();
      const email = document.getElementById("msgEmail").value.trim();
      const typeEl = document.getElementById("msgType");
      const type = typeEl ? typeEl.value : "General Inquiry";
      const subject = document.getElementById("msgSubject").value.trim();
      const body = document.getElementById("msgBody").value.trim();
      const shouldRedirect = document.getElementById("redirectToMailCheck").checked;

      if (!name || !email || !subject || !body) return;

      const msgs = getMessages();
      msgs.unshift({
        id: String(Date.now()),
        name,
        email,
        type,
        subject,
        body,
        date: new Date().toLocaleString(),
        unread: true
      });
      saveMessages(msgs);

      statusEl.textContent = "Message delivered to Admin Inbox!";
      form.reset();

      if (shouldRedirect) {
        const mailtoUrl = `mailto:rahulsolunke1986@gmail.com?subject=${encodeURIComponent(
          `[${type}] ${subject}`
        )}&body=${encodeURIComponent(`From: ${name} (${email})\nInquiry Type: ${type}\n\n${body}`)}`;
        window.location.href = mailtoUrl;
      }

      setTimeout(() => {
        statusEl.textContent = "";
      }, 5000);
    });

    openBtn.addEventListener("click", () => {
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      passcodeInput.focus();
    });

    function closeModal() {
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
      loginError.textContent = "";
    }

    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("open")) {
        closeModal();
      }
    });

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (passcodeInput.value.trim() === ADMIN_PASSCODE) {
        loginError.textContent = "";
        loginView.hidden = true;
        inboxView.hidden = false;
        passcodeInput.value = "";
        renderInbox();
      } else {
        loginError.textContent = "Incorrect passcode. Try 'solunke1986'.";
      }
    });

    logoutBtn.addEventListener("click", () => {
      inboxView.hidden = true;
      loginView.hidden = false;
    });

    updateBadge();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeroAndProfile();
    renderExperienceAndDuties();
    renderEducationAndAwards();
    renderPatents();
    renderPublicationsAndScholarly();
    renderContactAndReferences();
    setupInteractions();
    setupContactInbox();
    initMolecularCanvas();

    const initialHash = window.location.hash.replace("#", "");
    if (VALID_PAGES.includes(initialHash)) {
      navigateTo(initialHash, false);
    } else {
      updateNavIndicator();
    }

    runIntroSequence();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateNavIndicator);
    }
  });
})();
