(() => {
  const main = document.querySelector("main");
  const contents = main?.querySelector("nav.contents");
  if (!main || (!contents && typeof textCatalog === "undefined")) return;
  const current = location.pathname.split("/").pop();
  const desktop = matchMedia("(min-width: 960px)");
  const layout = document.createElement("div");
  layout.className = "reader-layout";
  layout.innerHTML = `
    <button class="reader-open" type="button" aria-controls="reader-menu">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M1 3h14M1 8h14M1 13h14" fill="none" stroke="currentColor" stroke-width="1.5"/>
      </svg><span data-zh="目录">Contents</span>
    </button>
    <dialog class="reader-menu" id="reader-menu" aria-labelledby="reader-heading">
      <div class="reader-bar">
        <strong id="reader-heading" data-zh="文章目录">Browse texts</strong>
        <button type="button" aria-label="Close contents">×</button>
      </div>
      <div class="reader-collections"></div>
      <nav aria-labelledby="reader-heading"></nav>
    </dialog>`;
  const menu = layout.querySelector("dialog");
  const nav = contents || menu.querySelector("nav");
  const tabs = menu.querySelector(".reader-collections");
  const opener = layout.querySelector(".reader-open");
  const closer = menu.querySelector("button");

  function label(en, zh) {
    const span = document.createElement("span");
    span.textContent = en;
    span.dataset.zh = zh;
    return span;
  }

  const collections = [["Liao–Brassett", "Liao–Brassett"], ["Longshan", "龙山土家语"]];
  function select(index) {
    Array.from(tabs.children).forEach((tab, i) => {
      tab.setAttribute("aria-pressed", String(i === index));
      nav.children[i].hidden = i !== index;
    });
    nav.scrollTop = 0;
    revealCurrent();
  }
  function addCollection(entries, index) {
    const group = document.createElement("div");
    const tab = document.createElement("button");
    tab.type = "button";
    tab.append(label(...collections[index]));
    tab.addEventListener("click", () => select(index));
    tabs.append(tab);
    nav.append(group);
    for (const [file, number, en, zh] of entries) {
      const link = document.createElement("a");
      link.href = file;
      const id = document.createElement("small");
      id.textContent = number;
      link.append(id, label(en, zh));
      if (file === current) {
        link.setAttribute("aria-current", "page");
      }
      if (number.split(".").length === 3) link.className = "reader-child";
      group.append(link);
    }
  }
  if (contents) {
    layout.classList.add("grammar-layout");
    const heading = menu.querySelector("#reader-heading");
    heading.textContent = "Grammar";
    heading.dataset.zh = "语法目录";
    tabs.remove();
    menu.querySelector("nav").replaceWith(contents);
    const links = Array.from(contents.querySelectorAll("a"));
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    const header = document.querySelector(".site-header");
    let active;
    function highlightSection() {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const threshold = header.getBoundingClientRect().bottom + 60;
      const section = atEnd ? sections.length - 1 :
        sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
      const link = links[Math.max(0, section)];
      if (active === link) return;
      active?.removeAttribute("aria-current");
      active = link;
      active.setAttribute("aria-current", "location");
      revealCurrent();
    }
    contents.addEventListener("click", event => {
      if (event.target.closest("a") && !desktop.matches) menu.close();
    });
    window.addEventListener("scroll", highlightSection, {passive: true});
    window.addEventListener("resize", highlightSection);
    header.addEventListener("transitionend", highlightSection);
    document.addEventListener("tujiaLanguageChanged", highlightSection);
    document.addEventListener("tujiaFontChanged", highlightSection);
    requestAnimationFrame(highlightSection);
  } else {
    textCatalog.forEach(addCollection);
    select(Math.max(0, textCatalog.findIndex(entries => entries.some(([file]) => file === current))));
  }
  main.before(layout);
  layout.append(main);

  // Scroll only the directory, never the transcript (which may have a #fragment).
  function revealCurrent() {
    const active = nav.querySelector('a[aria-current]');
    if (!menu.open || !active || active.closest("[hidden]")) return;
    const item = active.getBoundingClientRect();
    const area = nav.getBoundingClientRect();
    const available = Math.min(innerHeight, area.bottom) - area.top;
    if (item.top < area.top || item.bottom > area.top + available - 12) {
      nav.scrollTop += item.top - area.top - available / 2;
    }
  }
  function openMenu() {
    if (desktop.matches) menu.open = true;
    else menu.showModal();
    revealCurrent();
  }
  opener.addEventListener("click", () => {
    openMenu();
    closer.focus({preventScroll: true});
  });
  closer.addEventListener("click", () => menu.close());
  menu.addEventListener("click", event => {
    if (event.target === menu && event.clientX > menu.getBoundingClientRect().right) menu.close();
  });
  menu.addEventListener("close", () => {
    if (!menu.open && desktop.matches) opener.focus({preventScroll: true});
  });
  desktop.addEventListener("change", () => {
    menu.close();
    if (desktop.matches) openMenu();
  });
  document.addEventListener("tujiaLanguageChanged", revealCurrent);
  new ResizeObserver(revealCurrent).observe(nav);
  if (desktop.matches) openMenu();
})();
