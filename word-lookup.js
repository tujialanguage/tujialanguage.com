// Grammar pages: select a Tujia word to look it up in the dictionary or see it in the corpus.
(() => {
  const root = new URL('.', document.currentScript.src).href;
  const main = document.querySelector('main');
  if (!main) return;
  let box = null;
  const zh = () => document.documentElement.lang.startsWith('zh');
  const close = () => { if (box) box.remove(); box = null; };
  // the word under the pointer, when one element holds several ("horlier, horliev")
  function wordAt(el, x, y) {
    const text = el.textContent, parts = text.split(/[,，、/;；()（）…]|\s+[~+]\s+/).map(s => s.trim()).filter(Boolean);
    if (parts.length < 2) return text;
    const pos = document.caretPositionFromPoint ? document.caretPositionFromPoint(x, y) : null;
    const range = !pos && document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
    const node = pos ? pos.offsetNode : range && range.startContainer, off = pos ? pos.offset : range && range.startOffset;
    if (!node || node.nodeType !== 3 || !el.contains(node)) return parts[0];
    const s = node.data, stop = /[,，、/;；()（）…~+]/;
    let a = off, b = off;
    while (a > 0 && !stop.test(s[a - 1])) a--;
    while (b < s.length && !stop.test(s[b])) b++;
    return s.slice(a, b).trim() || parts[0];
  }
  const target = e => { const b = e.target.closest && e.target.closest('b.tj'); return b && main.contains(b) && !b.closest('a, button, summary') && /[aeiou]/i.test(b.textContent) ? b : null; };
  document.addEventListener('mouseover', e => { const b = target(e); if (b) b.classList.add('can-look'); });
  document.addEventListener('click', e => {
    if (box && box.contains(e.target)) return;
    const b = target(e); close();
    if (!b || String(getSelection()).trim()) return;
    const word = wordAt(b, e.clientX, e.clientY).replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''), key = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!key || word.split(/\s+/).length > 6) return;
    const query = word.toLowerCase().replace(/[^a-z]+/g, ' ').trim();
    const inCorpus = window.CORPUS_WORDS && window.CORPUS_WORDS.has(key);
    box = document.createElement('div'); box.className = 'word-look'; box.setAttribute('role', 'dialog');
    const head = document.createElement('strong'); head.textContent = word; box.append(head);
    const add = (url, en, cn) => { const a = document.createElement('a'); a.href = root + url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = zh() ? cn : en; box.append(a); };
    add('dictionary.html?q=' + encodeURIComponent(query), 'Look it up in the dictionary', '在词典里查');
    if (inCorpus) add('corpus.html#q=' + key, 'See it in more sentences', '看更多例句');
    document.body.append(box);
    const r = b.getClientRects()[0] || b.getBoundingClientRect(), w = box.offsetWidth;
    box.style.left = Math.max(12, Math.min(e.clientX - 20, document.documentElement.clientWidth - w - 12)) + scrollX + 'px';
    box.style.top = Math.max(r.bottom, e.clientY + 8) + scrollY + 6 + 'px';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
