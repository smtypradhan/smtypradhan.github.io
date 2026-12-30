/**
 * projects-loader.js
 *
 * Appends data-driven project cards to the existing #project-grid on the
 * homepage, styled with the site's own card markup (.project-card /
 * .proj-tag / .proj-footer / .chips / .chip / .proj-arrow) so a card added
 * this way is visually identical to the hand-written ones already there.
 *
 * This runs ALONGSIDE the hand-written cards in index.html — it does not
 * replace or manage them. Going forward, ship a new project by dropping a
 * JSON file into /projects/ (matching project.schema.json) and adding its
 * slug to /projects/manifest.json; this script does the rest, including
 * generating a case-study page via generate-project-pages.js.
 *
 * Filtering: the site's existing filterProjects(cat, btn) in main.js reads
 * each card's data-cat attribute and toggles display — it does not know
 * anything about JSON. New cards get a data-cat mapped from their JSON
 * `category` field via CATEGORY_TO_SLUG below, so they participate in the
 * filter tabs (AI + ML / Analytics + Dashboards / Decks + Strategy) with no
 * HTML changes. A category with no mapping falls back to "ai" and logs a
 * console warning rather than silently vanishing from every filter.
 *
 * Featured: the first project with "featured": true is shown as a large
 * spotlight in #featured-project above the tabs, and left out of the grid.
 *
 * No dependencies — plain fetch + DOM, no build step.
 */
(function () {
  "use strict";

  const GRID_SELECTOR = "#project-grid";
  const MANIFEST_URL = "/projects/manifest.json";
  const PROJECT_URL = (slug) => `/projects/${slug}.json`;

  const FEATURED_SELECTOR = "#featured-project";
  const DEFAULT_FILTER = "ai";

  const CATEGORY_TO_SLUG = {
    "AI + ML": "ai",
    "Analytics + Dashboards": "analytics",
    "Decks + Strategy": "decks",
  };

  async function fetchJSON(url) {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    return res.json();
  }

  async function loadAllProjects() {
    const manifest = await fetchJSON(MANIFEST_URL);
    const projects = await Promise.all(
      manifest.map((slug) =>
        fetchJSON(PROJECT_URL(slug)).catch((err) => {
          console.warn(`[projects-loader] skipping "${slug}":`, err.message);
          return null;
        })
      )
    );
    return projects
      .filter((p) => p && p.publishReady === true)
      .sort((a, b) => {
        if (a.order != null && b.order != null) return a.order - b.order;
        if (a.order != null) return -1;
        if (b.order != null) return 1;
        return new Date(b.dateStart) - new Date(a.dateStart);
      });
  }

  function escapeHTML(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function slugForCategory(category) {
    const slug = CATEGORY_TO_SLUG[category];
    if (!slug) {
      console.warn(
        `[projects-loader] no filter-tab mapping for category "${category}" — defaulting to "ai". ` +
        `Add it to CATEGORY_TO_SLUG in assets/js/projects-loader.js.`
      );
      return "ai";
    }
    return slug;
  }

  function cardTemplate(project) {
    const caseStudyUrl = (project.links && project.links.caseStudyUrl) || `/projects/${project.slug}/`;
    const stack = (project.technologies || []).slice(0, 3).map((t) => t.name);
    const cat = slugForCategory(project.category);

    return `
      <a class="project-card" data-cat="${escapeHTML(cat)}" data-slug="${escapeHTML(project.slug)}" href="${escapeHTML(caseStudyUrl)}">
        <span class="proj-tag">${escapeHTML(project.cardTag || project.category)}</span>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.tagline)}</p>
        <div class="proj-footer"><div class="chips">${stack.map((name) => `<span class="chip">${escapeHTML(name)}</span>`).join("")}</div><span class="proj-arrow">↗</span></div>
      </a>
    `.trim();
  }

  function featuredTemplate(project) {
    const links = project.links || {};
    const caseStudy = `/projects/${project.slug}/`;
    const live = links.liveUrl;
    const stack = (project.technologies || []).slice(0, 4).map((t) => t.name);
    const img = project.coverImage;
    return `
      <article class="featured-card" data-slug="${escapeHTML(project.slug)}">
        ${img ? `<a class="featured-media" href="${escapeHTML(live || caseStudy)}"><img src="${escapeHTML(img.src)}" alt="${escapeHTML(img.alt)}" width="${img.width}" height="${img.height}" loading="lazy"></a>` : ""}
        <div class="featured-body">
          <span class="featured-label">★ Featured</span>
          <h3>${escapeHTML(project.title)}</h3>
          <p class="featured-tagline">${escapeHTML(project.tagline)}</p>
          <p class="featured-summary">${escapeHTML((project.audienceHooks && project.audienceHooks.recruiter) || project.summary)}</p>
          <div class="chips">${stack.map((name) => `<span class="chip">${escapeHTML(name)}</span>`).join("")}</div>
          <div class="featured-actions">
            ${live ? `<a class="btn-resume" href="${escapeHTML(live)}">Open the app ↗</a>` : ""}
            <a class="link-primary" href="${escapeHTML(caseStudy)}">Read the case study</a>
          </div>
        </div>
      </article>
    `.trim();
  }

  function bindHover(el) {
    // main.js binds the custom-cursor hover effect once, on page load, to
    // elements that exist at that moment — these cards are added after
    // fetch resolves, so they need their own listeners to get the effect.
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  }

  // The cards push everything below them down. If the visitor already jumped to
  // a section (menu, arrow button or /#section link), take them back to it,
  // unless they have scrolled on their own since.
  let movedSinceJump = false;
  ["wheel", "touchmove", "keydown"].forEach((type) =>
    window.addEventListener(type, () => { movedSinceJump = true; }, { passive: true })
  );
  window.addEventListener("hashchange", () => { movedSinceJump = false; });

  function realignToHash() {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && !movedSinceJump) target.scrollIntoView();
  }
  // Fonts and images can shift the page after the cards do.
  window.addEventListener("load", () => {
    realignToHash();
    if (document.fonts) document.fonts.ready.then(realignToHash);
  });

  async function appendDataDrivenProjects() {
    const grid = document.querySelector(GRID_SELECTOR);
    if (!grid) {
      console.warn(`[projects-loader] no element found for "${GRID_SELECTOR}" — skipping.`);
      return;
    }
    try {
      const all = await loadAllProjects();
      const featuredSlot = document.querySelector(FEATURED_SELECTOR);
      const featured = featuredSlot ? all.find((p) => p.featured === true) : null;
      if (featured) {
        featuredSlot.innerHTML = featuredTemplate(featured);
        featuredSlot.querySelectorAll("a").forEach(bindHover);
      }
      const projects = all.filter((p) => p !== featured);
      projects.forEach((project) => {
        grid.insertAdjacentHTML("beforeend", cardTemplate(project));
        const card = grid.querySelector(`[data-slug="${project.slug}"]`);
        if (card) bindHover(card);
      });
      // Apply the active tab now that the cards exist.
      const cat = window.activeProjectFilter || DEFAULT_FILTER;
      grid.querySelectorAll(".project-card").forEach((card) => {
        card.style.display = card.dataset.cat === cat ? "flex" : "none";
      });
      realignToHash();
    } catch (err) {
      console.error("[projects-loader] failed to load projects:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", appendDataDrivenProjects);
  } else {
    appendDataDrivenProjects();
  }

  // exposed for manual re-init / debugging from the console
  window.appendDataDrivenProjects = appendDataDrivenProjects;
})();
