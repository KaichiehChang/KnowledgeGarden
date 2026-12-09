(() => {
  const article = document.querySelector(".article-content");
  const index = document.querySelector(".article-index");
  if (!article || !index) return;

  // Use Jekyll's actual IDs, including duplicate-title suffixes and explicit
  // Markdown labels (`{: #my-label }`). Never re-slugify or replace them here.
  const headings = [...article.querySelectorAll("h2[id], h3[id], h4[id], h5[id], h6[id]")]
    .filter(heading => heading.id && !heading.classList.contains("no_toc"));

  if (article.dataset.toc !== "false" && headings.length > 0) {
    const rootList = document.createElement("ol");
    const levels = [{ level: 0, list: rootList }];
    const links = [];

    for (const heading of headings) {
      const label = heading.textContent.trim();
      const level = Number(heading.tagName.slice(1));
      while (levels.at(-1).level >= level) levels.pop();
      const parent = levels.at(-1);
      if (!parent.list) {
        parent.list = document.createElement("ol");
        parent.item.append(parent.list);
      }

      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${encodeURIComponent(heading.id)}`;
      link.textContent = label;
      item.append(link);
      parent.list.append(item);
      levels.push({ level, item });
      links.push(link);

      const anchor = document.createElement("a");
      anchor.className = "heading-anchor";
      anchor.href = link.getAttribute("href");
      anchor.textContent = "#";
      anchor.setAttribute("aria-label", `Link to section: ${label}`);
      heading.append(anchor);
      heading.tabIndex = -1;
    }

    index.querySelector("nav").append(rootList);
    index.hidden = false;
    const mobile = window.matchMedia("(max-width: 800px)");
    index.open = !mobile.matches;
    mobile.addEventListener("change", event => { index.open = !event.matches; });

    let activeLink;
    let pending = false;
    function updateCurrentSection() {
      pending = false;
      let current = 0;
      for (let i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= window.innerHeight * .2) current = i;
      }
      const nextLink = links[current];
      if (activeLink === nextLink) return;
      activeLink?.removeAttribute("aria-current");
      nextLink.setAttribute("aria-current", "location");
      activeLink = nextLink;
    }
    function scheduleUpdate() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(updateCurrentSection);
    }
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    updateCurrentSection();
  }

  // Keep overflowing examples reachable by keyboard without changing table
  // semantics. CSS scrolling still works when JavaScript is unavailable.
  function updateScrollRegions() {
    for (const element of article.querySelectorAll("pre:not(.mermaid), table")) {
      if (element.scrollWidth > element.clientWidth) {
        element.tabIndex = 0;
        element.setAttribute("aria-label", element.tagName === "TABLE"
          ? "Scrollable table" : "Scrollable code example");
        if (element.tagName === "PRE") element.setAttribute("role", "region");
      } else {
        element.removeAttribute("tabindex");
        element.removeAttribute("aria-label");
        element.removeAttribute("role");
      }
    }
  }
  new ResizeObserver(updateScrollRegions).observe(article);
})();
