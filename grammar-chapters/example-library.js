/* Example library: fills the "open" lists from data.js, plays recordings. */
(function () {
  const lib = window.LIB, step = 40, audio = document.currentScript.dataset.audio;
  const zh = () => document.documentElement.lang.startsWith("zh");
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const punct = w => w.replace(/^[^\p{L}ʔʕ]+|[^\p{L}\p{N}\p{M}⁰-⁹¹²³]+$/gu, "");

  // The words to mark depend on the list: a sentence may show "not" in one list and "go" in another.
  const focus = (x, types) => Array.isArray(x.n) ? x.n : x.n[(types.find(t => x.t.includes(t)) || "").split(".")[0]] || Object.values(x.n)[0];

  function item(x, types) {
    const z = zh(), row = el("div", "xm"), neg = new Set(focus(x, types)), dq = new Set(x.w);
    if (x.a) { const b = el("button", "pl", "▶"); b.type = "button"; b.dataset.a = x.a; b.setAttribute("aria-label", z ? "播放" : "Play"); row.append(b); }
    if (x.g) {
      const il = el("div", "il");
      x.g.forEach((g, i) => {
        const w = el("span", neg.has(i) ? "w ng" : "w");
        w.append(el("b", dq.has(i) ? "tj dq" : "tj", x.d ? x.d[i] : x.i[i]), el("i", "", x.d ? x.i[i] : ""), el("em", "", z ? g : x.h[i]));
        il.append(w);
      });
      row.append(il);
    } else {
      const p = el("p", "ln"), own = !x.d;
      (x.d || x.i.split(" ")).forEach((w, i) => p.append(el(neg.has(i) ? "b" : "span", "tj" + (neg.has(i) ? " neg" : "") + (dq.has(i) ? " dq" : ""), w), " "));
      row.append(p);
      if (!own && x.i && x.i.trim()) row.append(el("p", "ip", x.i));
    }
    const p = el("p"), src = el(x.u ? "a" : "span", "sr", x.s.map(s => s[z ? 0 : 1]).join(z ? "；" : "; ") + (z ? "，" : ", ") + lib.places[x.p][z ? 0 : 1]);
    if (x.u) { src.href = x.u; src.target = "_blank"; }
    p.append(el("span", "", "‘" + ((z ? x.z : x.e || x.z) || "—") + "’"), " ", src);
    if (x.q) p.append(" ", el("span", "sr", z ? "［释义或记音存疑］" : "[gloss or reading uncertain]"));
    if (x.w) p.append(" ", el("span", "sr", z ? "［虚线处声调待核对］" : "[dashed: tone to be checked]"));
    row.append(p);
    return row;
  }

  const size = x => x.z.length + (x.d || x.i).length;
  const bare = s => s.toLowerCase().replace(/((?:[aeiou]+)(?:ng|n)?)[xfrv](?![aeiou])/g, "$1");
  const match = (x, q) => {
    const d = (x.d || []).join(" ").toLowerCase();
    return x.z.includes(q) || (x.e || "").toLowerCase().includes(q.toLowerCase()) || d.includes(q.toLowerCase()) || (/^[a-z ]+$/i.test(q) && bare(d).includes(q.toLowerCase()));
  };
  function fill(box) {
    const types = box.dataset.t.split(" "), out = box.querySelector(".lib");
    const st = box._st || (box._st = { place: -1, audio: false, shown: step, q: "" });
    let all = types[0] === "*" ? lib.items.filter(x => !x.t.includes("SOUTH")) : lib.items.filter(x => x.t.some(t => types.includes(t)));
    if (st.q) all = all.filter(x => match(x, st.q));
    all.sort((a, b) => (!a.g - !b.g) || size(a) - size(b));
    const counts = new Map(); all.forEach(x => counts.set(x.p, (counts.get(x.p) || 0) + 1));
    const bar = el("div", "chips");
    const chip = (label, on, act) => { const b = el("button", "", label); b.type = "button"; b.setAttribute("aria-pressed", on); b.onclick = () => { act(); st.shown = step; fill(box); }; bar.append(b); };
    chip((zh() ? "全部 " : "All ") + all.length, st.place < 0 && !st.audio, () => { st.place = -1; st.audio = false; });
    const na = all.filter(x => x.a).length;
    if (na) chip((zh() ? "▶ 有录音 " : "▶ Recorded ") + na, st.audio, () => { st.audio = !st.audio; st.place = -1; });
    [...counts].sort((a, b) => b[1] - a[1]).forEach(([p, n]) => chip(lib.places[p][zh() ? 0 : 1] + " " + n, st.place === p, () => { st.place = p; st.audio = false; }));
    const list = all.filter(x => st.audio ? x.a : st.place < 0 || x.p === st.place);
    let input = null;
    if (types[0] === "*") {
      input = box.querySelector("input") || el("input");
      input.type = "search"; input.id = "library-search"; input.placeholder = zh() ? "例如：来不及、早知道、taxlier" : "e.g. afford, wait, taxlier";
      input.setAttribute("aria-label", zh() ? "检索例句" : "Search sentences");
      input.oninput = () => { st.q = input.value.trim(); st.shown = step; st.place = -1; fill(box); };
    }
    const typing = input && document.activeElement === input;
    out.replaceChildren(...(input ? [input] : []), bar, ...list.slice(0, st.shown).map(x => item(x, types)));
    if (typing) input.focus();
    if (list.length > st.shown) {
      const b = el("button", "next", zh() ? `再列 ${Math.min(step, list.length - st.shown)} 条（还有 ${list.length - st.shown} 条）` : `Show ${Math.min(step, list.length - st.shown)} more (${list.length - st.shown} left)`);
      b.type = "button"; b.onclick = () => { st.shown += step; fill(box); }; out.append(b);
    }
  }
  document.querySelectorAll("details.more").forEach(d => d.addEventListener("toggle", () => { if (d.open) fill(d); }));
  new MutationObserver(() => document.querySelectorAll("details.more[open]").forEach(fill)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* Full index: the box at the top filters every list on the page. */
  const box = document.querySelector(".ixf input");
  if (box) {
    const note = document.querySelector(".ixn");
    const plain = s => s.toLowerCase().replace(/((?:[aeiou]+)(?:ng|n)?)[xfrv](?![aeiou])/g, "$1");
    const run = () => {
      const q = box.value.trim().toLowerCase(), z = zh(); let n = 0;
      box.placeholder = z ? box.dataset.phZh : box.dataset.phEn;
      document.querySelectorAll(".grammar-section .ix").forEach(ul => {
        let any = false;
        ul.querySelectorAll("li").forEach(li => {
          const t = li.textContent.toLowerCase(), ok = !q || t.includes(q) || (/^[a-z ]+$/.test(q) && plain(t).includes(q));
          li.classList.toggle("ixh", !ok); if (ok) { any = true; n++; }
        });
        ul.classList.toggle("ixh", !any); const h = ul.previousElementSibling; if (h) h.classList.toggle("ixh", !any);
      });
      document.querySelectorAll(".grammar-section").forEach(s => s.classList.toggle("ixh", !!q && !s.querySelector("li:not(.ixh)")));
      note.textContent = !q ? "" : z ? `找到 ${n} 条` : `${n} found`;
    };
    box.addEventListener("input", run); run();
    new MutationObserver(() => setTimeout(run)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* Recordings are joined into a few files; window.REC gives [file, start, length] for each line. */
  const player = new Audio(), ready = {}; let now = null, timer = 0;
  const stop = () => { clearTimeout(timer); player.pause(); if (now) now.textContent = "▶"; now = null; };
  const source = f => ready[f] || (ready[f] = location.protocol === "file:" ? Promise.resolve(audio + f)
    : fetch(audio + f).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => URL.createObjectURL(b)).catch(() => audio + f));
  document.addEventListener("click", async e => {
    const b = e.target.closest(".pl"); if (!b) return;
    if (now === b) { stop(); return; }
    stop(); now = b; b.textContent = "…";
    const [file, start, length] = window.REC[b.dataset.a];
    try {
      const url = await source(file);
      if (now !== b) return;
      if (player.dataset.f !== file) { player.src = url; player.dataset.f = file; await new Promise((ok, no) => { player.onloadedmetadata = ok; player.onerror = no; }); }
      player.currentTime = start;
      await player.play();
      if (now !== b) return;
      b.textContent = "■";
      const watch = () => { const left = start + length + 0.1 - player.currentTime; if (left <= 0 || player.ended) stop(); else timer = setTimeout(watch, Math.max(30, left * 1000)); };
      watch();
    } catch (err) { if (now === b) stop(); }
  });
})();
