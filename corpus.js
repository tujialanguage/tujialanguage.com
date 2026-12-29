(() => {
  const M = window.CORPUS_META, $ = s => document.querySelector(s);
  const COL = 'k d o gz ge z e s pg pl t sp yr m inf al'.split(' ');
  // The first sentences come with the page; the rest arrive in the background, in any order, and are kept in source order.
  const PARTS = window.CORPUS_PARTS, FILES = ["corpus-part-1.js?v=ced3ab74", "corpus-part-2.js?v=6c13ce75", "corpus-part-3.js?v=14f550cf", "corpus-part-4.js?v=086e5dd2", "corpus-part-5.js?v=48cd63d3", "corpus-part-6.js?v=85c29b96", "corpus-part-7.js?v=f257fc2d", "corpus-part-8.js?v=0854062a"], TOTAL = window.CORPUS_TOTAL, read = {};
  let rows = [], full = !FILES.length, broken = false;
  const readPart = no => { const rows = read[no] = []; for (const line of PARTS[no].split('\n')) {
    if (!line) continue;
    const c = line.split('|'), r = {i: no * 1e6 + rows.length};
    COL.forEach((n, i) => r[n] = c[i]);
    r.s = +r.s; r.pl = +r.pl; r.t = r.t === '' ? -1 : +r.t; r.sp = r.sp === '' ? -1 : +r.sp;
    r.te = +r.inf & 6; r.inf = +r.inf & 1; // te: 2 = English added by this site, 6 = the same, meaning uncertain
    rows.push(r);
  } PARTS[no] = ''; };
  const take = () => { for (const no in PARTS) if (!read[no]) readPart(+no); rows = Object.keys(read).sort((a, b) => a - b).flatMap(no => read[no]); };
  take();

  function loadParts(list, got, fail) {
    const left = new Map(list.map(src => [src, 0])); let last = Date.now(), done = 0;
    const get = src => {
      const s = document.createElement('script'), n = left.get(src); s.async = true;
      s.src = src + (n ? (src.includes('?') ? '&' : '?') + 'r=' + n : '');
      s.onload = () => { if (!left.delete(src)) return; last = Date.now(); done++; got(src, left.size); if (!left.size) clearInterval(watch); };
      s.onerror = () => { s.remove(); if (left.has(src)) again(src); };
      document.head.append(s);
    };
    const again = src => { const n = left.get(src) + 1; left.set(src, n); if (n <= 3) setTimeout(get, 400 * n, src); else { clearInterval(watch); fail(); } };
    const watch = setInterval(() => {
      if (done * 2 < list.length || Date.now() - last < 5000) return;
      last = Date.now(); for (const [src, n] of left) if (n < 2) { left.set(src, n + 1); get(src); }
    }, 1000);
    list.forEach(get);
  }
  const VAR = window.CORPUS_VARIANTS.split('\n').map(l => { const [zh, f] = l.split('|'); return {zh, forms: f.split(',')}; });
  let zh = document.documentElement.lang.startsWith('zh');
  const L = (en, cn) => zh ? cn : en;
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const SY = "(?:hx|ng(?=[aeiou])|[bpmfdtnlgkhjqxzcsrywv])?[aeiou]+(?:ng|n(?![aeiou]))?";
  const SYL = new RegExp(SY + '[xvfr]', 'g'), LOOSE = new RegExp('(' + SY + ')([xvfr]?)(?=$|hx|ng|[bpmfdtnlgkhjqxzcsrywv])', 'y');
  const TYPE = {dict: ['Dictionary examples', '词典例句'], gram: ['Examples in grammars and textbooks', '语法书和课本例句'], survey: ['Survey sentences', '调查例句'],
    talk: ['Recorded talk and stories', '录音讲述和对话'], essay: ['Essays', '散文'], story: ['Stories and legends', '故事传说'], song: ['Songs and rhymes', '歌谣'], lament: ['Laments', '哭嫁和丧事唱词'],
    ritual: ['Ritual chants', '祭祀唱词'], saying: ['Proverbs', '谚语'], custom: ['Customs and crafts', '习俗和手艺'], play: ['Plays', '毛古斯戏和小戏'], modern: ['Modern songs, jokes and everyday talk', '现代歌、粗话和日常话']};
  const typeOf = r => r.k === 't' ? M.texts[r.t][2] : (M.sources[r.s][3] === 'dict' ? 'dict' : M.sources[r.s][3] === 'survey' ? 'survey' : 'gram');
  const CTY = {'龙山': 'Longshan', '永顺': 'Yongshun', '保靖': 'Baojing', '古丈': 'Guzhang'};
  const yearOf = r => r.yr || M.sources[r.s][2];
  const place = r => M.places[r.pl][zh ? 0 : 1], source = i => M.sources[i][zh ? 0 : 1];
  const title = t => zh ? (M.texts[t][3] || M.texts[t][0]) : M.texts[t][0];
  const nf = n => n.toLocaleString('en-US');

  // ---- syllables
  const sylls = r => {
    if (r.y) return r.y;
    const out = [], low = r.d.toLowerCase(); let m; SYL.lastIndex = 0;
    while ((m = SYL.exec(low))) out.push([m[0], m.index, m.index + m[0].length]);
    return r.y = out;
  };
  function parse(q) {
    const out = [];
    for (const w of q.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean)) {
      let p = 0;
      const full = w.match(SYL);
      if (full && full.join('') === w) { out.push(...full.map(x => [x, true])); continue; }
      while (p < w.length) { LOOSE.lastIndex = p; const m = LOOSE.exec(w); if (!m) return null; out.push([m[1] + m[2], !!m[2]]); p = LOOSE.lastIndex; }
    }
    return out.length ? out : null;
  }
  const same = (q, s) => q[1] ? q[0] === s : q[0] === s.slice(0, -1);
  function findT(r, pats, from = 0) {
    const y = sylls(r);
    for (let i = from; i < y.length; i++) for (const p of pats) {
      if (i + p.length > y.length) continue;
      let ok = true; for (let j = 0; j < p.length; j++) if (!same(p[j], y[i + j][0])) { ok = false; break; }
      if (ok) return [y[i][1], y[i + p.length - 1][2]];
    }
    return null;
  }

  // The three languages of a sentence are linked word by word: Tujia word, its Chinese, its English.
  // Given the match in one language, spans() returns every match and its counterpart in the other two.
  function links(r) {
    if (r.L) return r.L;
    const tk = []; for (const m of r.d.matchAll(/\S+/g)) { const p = m[0].search(/[a-z]/i), a = m.index + Math.max(0, p); tk.push([a, m.index + Math.max(p + 1, m[0].replace(/[^a-z]+$/i, '').length)]); }
    const [z, e] = (r.al || '~').split('~').map(x => x ? x.split(';').map(k => { const [i, n, a, l] = k.split('.').map(Number); return {i, n: n || 1, a, b: a + l}; }) : []);
    return r.L = {tk, z, e};
  }
  const most = (a, b, H) => H.some(h => Math.min(b, h[1]) - Math.max(a, h[0]) > (b - a) / 2);
  function spans(r) {
    const m = cur.mode, H = cur.find ? cur.find(r) : [], o = {d: [], z: [], e: []}; if (!H.length) return o;
    const {tk, z, e} = links(r), on = new Set(), own = m === 'zh' ? z : e;
    if (m === 'tj') { const G = [...z, ...e].filter(k => k.n > 1); tk.forEach(([a, b], i) => { if (most(a, b, H)) on.add(i); });
      for (const k of G) if (![...Array(k.n)].every((_, j) => on.has(k.i + j)) && !most(tk[k.i][0], tk[k.i + k.n - 1][1], H)) k.skip = 1; else k.skip = 0; }
    else for (const k of own) if (most(k.a, k.b, H)) for (let j = 0; j < k.n; j++) on.add(k.i + j);
    const pick = K => K.filter(k => !(m === 'tj' && k.skip) && [...Array(k.n)].some((_, j) => on.has(k.i + j))).map(k => [k.a, k.b]);
    o.z = m === 'zh' ? H : pick(z); o.e = m === 'en' ? H : pick(e); o.d = m === 'tj' ? H : [...on].filter(i => tk[i]).map(i => tk[i]);
    for (const k in o) { o[k].sort((a, b) => a[0] - b[0]); o[k] = o[k].reduce((q, x) => { const l = q[q.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else q.push([...x]); return q; }, []); }
    return o;
  }

  // ---- state
  const st = {q: '', mode: 'auto', kind: '', type: '', cty: '', src: '', yr: '', sort: '', n: 40, off: new Set(), tab: 'search'};
  let senses = [], key = '';
  function modeOf() {
    if (/[\u3400-\u9fff]/.test(st.q)) return 'zh'; // Chinese characters are never a Tujia or English query
    if (st.mode !== 'auto') return st.mode;
    const p = parse(st.q); if (!p) return 'en'; if (p.every(x => x[1])) return 'tj';
    const re = new RegExp('(^|[^a-z])' + st.q.trim().toLowerCase().replace(/[^a-z ]/g, '.') + '(?![a-z])', 'i'); let a = 0, b = 0;
    for (const r of rows) { if (r.e && re.test(r.e)) a++; if (findT(r, [p])) b++; }
    return b > a ? 'tj' : 'en';
  }
  function search() {
    const q = /[\u3400-\u9fff]/.test(st.q) ? st.q.replace(/\s+/g, '') : st.q.trim(), F = rows.filter(r => (!st.type || typeOf(r) === st.type) && (!st.kind || r.k === st.kind) && (!st.cty || M.places[r.pl][2] === st.cty)
      && (!st.src || r.s === +st.src || r.m && r.m.split(';').some(x => x.split(',')[0] === st.src)) && (!st.yr || Math.floor(yearOf(r) / 10) * 10 === +st.yr));
    if (!q) { senses = []; return {mode: '', hits: F.map(r => [r, null])}; }
    const mode = modeOf(); let hits = [], find;
    if (mode === 'tj') {
      const p = parse(q); if (!p) { senses = []; return {mode, hits: []}; }
      const k = p.map(x => x[0]).join('');
      if (k !== key) { key = k; st.off = new Set(); senses = p.every(x => x[1]) ? group(k) : []; if (senses.length > 4) senses.forEach((s, i) => st.off.add(i)); }
      const pats = [p], seen = new Set([k]);
      senses.forEach((s, i) => { if (!st.off.has(i)) for (const f of s.forms) if (!seen.has(f)) { seen.add(f); const x = parse(f); if (x) pats.push(x); } });
      for (const r of F) { const h = findT(r, pats); if (h) hits.push([r, h]); }
      find = r => { const o = [], y = sylls(r); let i = 0, h; while (o.length < 30 && (h = findT(r, pats, i))) { o.push(h); while (i < y.length && y[i][1] < h[1]) i++; } return o; };
    } else {
      senses = []; key = '';
      if (mode === 'zh') { find = r => { const o = []; let i = -q.length; while ((i = r.z.indexOf(q, i + q.length)) >= 0) o.push([i, i + q.length]); return o; }; for (const r of F) { const i = r.z.indexOf(q); if (i >= 0) hits.push([r, [i, i + q.length]]); } }
      else { const re = new RegExp('(^|[^a-z])(' + q.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![a-z])', 'i'); const all = new RegExp(re.source, 'gi'); find = r => [...(r.e || '').matchAll(all)].map(m => [m.index + m[1].length, m.index + m[0].length]); for (const r of F) { const m = r.e && re.exec(r.e); if (m) { const a = m.index + m[1].length; hits.push([r, [a, a + m[2].length]]); } } }
    }
    const f = mode === 'zh' ? 'z' : mode === 'en' ? 'e' : 'd';
    if (st.sort === 'r') hits.sort((a, b) => cmp(a[0][f].slice(a[1][1]).replace(/^[\s,，]+/, ''), b[0][f].slice(b[1][1]).replace(/^[\s,，]+/, '')));
    if (st.sort === 'l') hits.sort((a, b) => cmp(a[0][f].slice(0, a[1][0]).trim().split(/\s+/).reverse().join(' '), b[0][f].slice(0, b[1][0]).trim().split(/\s+/).reverse().join(' ')));
    if (st.sort === 's') hits.sort((a, b) => a[0].d.length - b[0].d.length);
    return {mode, hits, find};
  }
  const cmp = (a, b) => a < b ? (a ? -1 : 1) : a > b ? (b ? 1 : -1) : 0;
  function group(k) {
    const out = [];
    for (const v of VAR) if (v.forms.includes(k)) {
      const o = out.find(x => x.forms.length === v.forms.length && x.forms.every(f => v.forms.includes(f)));
      if (o) { if (!o.zh.split('；').includes(v.zh) && o.zh.length < 18) o.zh += '；' + v.zh; } else out.push({zh: v.zh, forms: v.forms.slice()});
    }
    return out.slice(0, 14);
  }

  // ---- results
  let cur = {hits: []};
  const mark = (s, H, i = 0, k = s.length, f = x => x) => { let o = '', p = i; for (const [a, b] of H) { if (b <= i || a >= k) continue; o += esc(f(s.slice(p, Math.max(p, a)))) + '<mark>' + esc(f(s.slice(Math.max(a, i), Math.min(b, k)))) + '</mark>'; p = Math.min(b, k); } return o + esc(f(s.slice(p, k))); };
  function rowHtml([r, h], n) {
    const m = cur.mode, f = m === 'zh' ? 'z' : m === 'en' ? 'e' : 'd', s = r[f].replace(/ \/ /g, m === 'zh' ? '，' : ' ').replace(/([，；。！？、,;])，/g, '$1');
    const flat = x => x.replace(/ \/ /g, ' '), cut = (x, n) => { x = flat(x); return esc(x.length > n ? x.slice(0, n) + '…' : x); };
    // The Tujia sentence always leads. Under it: the translation (with the match marked), then the source.
    let top, tr;
    // a piece of a sentence around the first marked word, cut at word edges; without one, around the same point in the sentence
    const S = h ? spans(r) : null, at = h ? h[0] / r[f].length : 0;
    const near = (x, H, w, v) => { let a, b; if (H.length) [a, b] = H[0]; else a = b = Math.round(at * x.length);
      let i = a > w ? a - w : 0, k = Math.min(x.length, Math.max(b + v, i + w + v)); if (k === x.length) i = Math.max(0, Math.min(i, k - w - v));
      if (/[a-z]/i.test(x)) { while (i && i < a && !/\s/.test(x[i - 1])) i++; while (k < x.length && k > b && !/\s/.test(x[k])) k--; }
      while (i && i < x.length && /\d/.test(x[i]) && /\d/.test(x[i - 1])) i--;
      return (i ? '…' : '') + mark(x, H, i, k, flat) + (k < x.length ? '…' : ''); };
    const NZ = () => h ? near(r.z, S.z, 26, 40) : cut(r.z, 130), NE = () => h ? near(r.e, S.e, 50, 90) : cut(r.e, 170);
    // One translation, in the language of the page or of the search. The other one (.more) shows when the
    // three-language switch is on, and always when the search is not in the language of the page.
    const main = m === 'zh' || m === 'en' ? m : zh || !r.e ? 'zh' : 'en', other = main === 'zh' ? r.e : r.z, extra = !h || m === 'tj' || (m === 'zh') === zh;
    const line = (l, c) => `<span class="${c}" lang="${l === 'zh' ? 'zh-Hans' : 'en'}">${l === 'zh' ? NZ() : NE() + ours(r)}</span>`;
    tr = line(main, 't1') + (other ? line(main === 'zh' ? 'en' : 'zh', extra ? 't2 more' : 't2') : '');
    if (h && m === 'tj' && (st.sort === 'r' || st.sort === 'l')) { let [a, b] = h; if (s !== r[f]) { const w = r[f].slice(a, b); a = flat(r[f].slice(0, a)).length; b = a + w.length; }
      top = `<span class="kw"><span><span>${esc(s.slice(Math.max(0, a - 120), a))}</span></span><mark>${esc(s.slice(a, b))}</mark><span>${esc(s.slice(b, b + 150))}</span></span>`; }
    else top = `<span class="pl">${!h ? cut(r.d, 170) : m === 'tj' ? near(r.d, S.d, 70, 90) : near(r.d, S.d, 60, 80)}</span>`;
    return `<div class="co-row" data-n="${n}"><button type="button" aria-expanded="false">${top}${tr}<span class="src">${esc([short(r), place(r)].filter(Boolean).join(' · '))}</span></button></div>`;
  }
  const ours = r => r.te ? ` <small class="ours" lang="${zh ? 'zh-Hans' : 'en'}">${r.te & 4 ? L('site translation, uncertain', '本站补译，存疑') : L('site translation', '本站补译')}</small>` : '';
  const short = r => r.k === 't' ? title(r.t) : source(r.s);
  function origLabel(r) { return r.inf ? L('Written with Chinese characters in the book', '原书用汉字注音') : /[\u3400-\u9fff]/.test(r.o) ? L('Book', '原书') : /[ɑ-ʯⁿ⁰¹²³⁴⁵]/.test(r.o) ? L('Original IPA', '原书国际音标') : L('Original spelling', '原书写法'); }
  function body(r, h, big) {
    const S = h ? spans(r) : {d: [], z: [], e: []}, on = links(r).tk.map(([a, b]) => most(a, b, S.d)), W = r.d.split(/\s+/), Z = r.gz ? r.gz.split(' ') : [], E = r.ge ? r.ge.split(' ') : [];
    let s = `<p class="full">${mark(r.d, S.d)}</p>`;
    if (r.o) s += `<p class="orig"><small>${origLabel(r)}</small>${esc(r.o)}</p>`;
    const g = zh || !E.length ? Z : E;
    if (g.length && g.length === W.length) s += `<div class="gl">${W.map((w, i) => `<span${on[i] ? ' class="on"' : ''}><b>${esc(w.replace(/,$/, ''))}</b>${esc(g[i] === '_' ? '' : g[i].replace(/·/g, ' ')) || '&nbsp;'}</span>`).join('')}</div>`;
    const tz = r.z && `<p class="tr" lang="zh-Hans" style="white-space:pre-line">${mark(r.z, S.z).replace(/ \/ /g, '\n')}</p>`, te = r.e && `<p class="tr" lang="en" style="white-space:pre-line">${mark(r.e, S.e).replace(/ \/ /g, '\n')}${ours(r)}</p>`;
    return s + (zh ? (tz || '') + (te || '') : (te || '') + (tz || ''));
  }
  function detail([r, h]) {
    const pg = r.pg ? (/句/.test(r.pg) ? L('no. ' + r.pg.replace(/\D/g, ''), '第 ' + r.pg) : L('p. ' + r.pg, r.pg + ' 页')) : '';
    const more = r.m ? r.m.split(';').map(x => { const [a, b] = x.split(','); return source(+a) + (b ? L(', p. ' + b, '，' + b + ' 页') : ''); }) : [];
    const y = yearOf(r), D = [[L('Kind', '类别'), TYPE[typeOf(r)][zh ? 1 : 0]], [L('Source', '出处'), [source(r.s) + (pg ? L(', ', '，') + pg : ''), ...more].join(L('; ', '；'))],
      [L('Text', '篇目'), r.t >= 0 ? title(r.t) : ''], [L('Place', '地点'), place(r)], [r.yr ? L('Recorded', '录音年份') : L('Published', '出版年份'), y], [L('Speaker', '讲述人'), r.sp >= 0 ? M.speakers[r.sp] : ''],
      [L('Note', '说明'), r.inf ? L('The book writes the Tujia with Chinese characters. The draft spelling is worked out from them and checked against the dictionaries.', '原书用汉字注音，草案拼写是照注音推算并和词典核对的。') : '']];
    return `<div class="co-d">${body(r, h)}<dl>${D.filter(x => x[1]).map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>${r.t >= 0 ? `<div class="ctx"></div><p class="acts"><button class="to" type="button" data-t="${r.t}" data-i="${r.i}">${L('Show the lines around it', '看前后几句')}</button><a class="to" href="${textUrl(r.t)}"${TB}>${L('Read the whole text in Texts', '去文本板块读全文')}</a></p>` : ''}</div>`;
  }
  function draw() {
    cur = search(); const H = cur.hits; $('#co-q').classList.toggle('tj', cur.mode === 'tj');
    $('#co-var').innerHTML = senses.length ? `${L('Other spellings of the same word, from the dictionaries. Selected ones are searched too.', '同一个词在各地、各书里的不同写法。选中的会一起搜。')}<div>${senses.map((s, i) => `<button type="button" data-v="${i}" aria-pressed="${!st.off.has(i)}"><span>${esc(s.zh)}</span>${s.forms.slice(0, 9).map(f => `<b>${esc(f)}</b>`).join('')}</button>`).join('')}</div>` : '';
    const w = st.q.trim(); $('#co-count').innerHTML = w ? L(`<strong>${nf(H.length)}</strong> sentences with “${esc(w)}”`, `有“${esc(w)}”的句子 <strong>${nf(H.length)}</strong> 条`) : L(`<strong>${nf(H.length)}</strong> sentences`, `共 <strong>${nf(H.length)}</strong> 条`);
    if (cur.mode === 'zh' && H.length) { const n = H.filter(h => h[0].e).length; $('#co-count').innerHTML += L(` · ${nf(n)} with English`, `，其中 ${nf(n)} 条有英文译文`); }
    if (!full) { const plain = !w && !st.type && !st.kind && !st.cty && !st.src && !st.yr;
      if (plain) $('#co-count').innerHTML = L(`<strong>${nf(TOTAL)}</strong> sentences`, `共 <strong>${nf(TOTAL)}</strong> 条`);
      if (broken) $('#co-count').innerHTML += L(' · some sentences did not load, please reload the page', '，有一部分句子没有载入，请刷新页面');
      else if (!plain) $('#co-count').innerHTML += L(` · still loading, ${nf(rows.length)} of ${nf(TOTAL)} searched`, `，还在载入，已搜 ${nf(rows.length)} / ${nf(TOTAL)} 条`); }
    $('#co-sort').parentNode.hidden = !w; bar();
    $('#co-list').innerHTML = H.length ? H.slice(0, st.n).map(rowHtml).join('') : !full && !broken ? `<p class="co-empty">${L('Loading…', '正在载入……')}</p>` : `<p class="co-empty">${L('Nothing found. Try the word without its tone letter, clear a filter, or search in Chinese.', '没有找到。可以去掉声调字母再搜，减少筛选条件，或者换成中文搜。')}</p>`;
    more();
  }
  // what is switched on, shown as removable tags; everything else stays behind one button
  const FID = [['#f-type', 'type'], ['#f-cty', 'cty'], ['#f-src', 'src'], ['#f-yr', 'yr'], ['#co-mode', 'mode'], ['#co-sort', 'sort']];
  function bar() {
    const on = FID.filter(([, k]) => st[k] && st[k] !== 'auto' && !(k === 'sort' && !st.q.trim()));
    $('#f-open').innerHTML = L('Filter and sort', '筛选和排序') + (on.length ? ` <b>${on.length}</b>` : '');
    $('#co-on').innerHTML = on.map(([id, k]) => `<button type="button" data-k="${k}" aria-label="${L('Remove', '去掉')}">${esc($(id).selectedOptions[0].textContent.replace(/（[^（]*）$/, ''))}<i aria-hidden="true">×</i></button>`).join('');
    for (const [id, k] of FID) $(id).classList.toggle('on', on.some(x => x[1] === k));
  }
  function more() { $('#co-more').hidden = cur.hits.length <= st.n; }
  // ---- filters
  function count(fn) { const c = {}; rows.forEach(r => { const k = fn(r); if (k !== '') c[k] = (c[k] || 0) + 1; }); return c; }
  let cT, cC, cS, cY;
  const recount = () => { cT = count(typeOf); cC = count(r => M.places[r.pl][2]); cS = count(r => r.s); cY = count(r => { const y = yearOf(r); return y ? Math.floor(y / 10) * 10 : ''; }); };
  recount();
  function filters() {
    const opt = (id, all, L2) => { $(id).innerHTML = `<option value="">${all}</option>` + L2.map(([v, t, n]) => `<option value="${v}">${esc(t)}（${nf(n)}）</option>`).join(''); };
    opt('#f-type', L('All kinds', '全部类别'), Object.keys(TYPE).filter(t => cT[t]).map(t => [t, TYPE[t][zh ? 1 : 0], cT[t]]));
    opt('#f-cty', L('All places', '全部地点'), Object.keys(CTY).map(c => [c, zh ? c : CTY[c], cC[c] || 0]));
    opt('#f-src', L('All sources', '全部出处'), Object.keys(cS).sort((a, b) => cS[b] - cS[a]).map(s => [s, source(+s), cS[s]]));
    opt('#f-yr', L('All years', '全部年代'), Object.keys(cY).sort().map(y => [y, L(y + 's', y + ' 年代'), cY[y]]));
    for (const [id, k] of FID.slice(0, 4)) $(id).value = st[k];
    $('#co-q').placeholder = L('Tujia, English or 中文', '土家语、中文或英文');
    $('#co-mode').innerHTML = [['auto', L('Any language', '自动识别')], ['tj', L('Tujia', '土家语')], ['en', L('English', '英文')]].map(x => `<option value="${x[0]}">${x[1]}</option>`).join(''); $('#co-mode').value = st.mode;
    $('#co-sort').innerHTML = [['', L('In source order', '按出处排')], ['r', L('Line up the word, by what follows', '对齐这个词，按后面的词排')], ['l', L('Line up the word, by what comes before', '对齐这个词，按前面的词排')], ['s', L('Shortest first', '短句在前')]].map(x => `<option value="${x[0]}">${x[1]}</option>`).join(''); $('#co-sort').value = st.sort;
    $('#n-s').textContent = nf(TOTAL);
  }
  // ---- a sentence in its surroundings; whole texts are read in the Texts section
  const TX = window.CORPUS_TEXTS || {}, TB = TX.other ? ' target="_blank" rel="noopener"' : '';
  const textUrl = t => { const f = M.texts[t][1]; return (/^folk/.test(f) && TX.folk ? TX.folk + '#' + f.replace('.html', '') : (TX.other || 'texts/') + f); };
  function around(t, i) {
    const R = rows.filter(r => r.t === t), k = R.findIndex(r => r.i === i);
    return R.slice(Math.max(0, k - 3), k + 4).map(r => `<div class="co-line${r.i === i ? ' hit' : ''}">${body(r)}</div>`).join('');
  }
  // ---- contents
  function about() {
    const tot = rows.length, syl = {}; let all = 0; rows.forEach(r => { const k = sylls(r).length; syl[typeOf(r)] = (syl[typeOf(r)] || 0) + k; all += k; });
    const tab = (head, body) => `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`, bar = n => `<td class="b"><i style="width:${Math.max(.5, n / tot * 100)}%"></i></td>`, pc = n => (n / tot * 100).toFixed(1) + '%';
    const spoken = ['talk'].reduce((a, t) => a + cT[t], 0), un = tot - Object.values(cC).reduce((a, b) => a + b, 0);
    $('#p-about').innerHTML = `<div class="co-about"><h2>${L('How each sentence is kept', '每句话怎样记录')}</h2><p>${L('The original transcription is copied as printed. The draft spelling is a separate layer, so the two can always be compared. Page, place, year and speaker are given where the source names them, and left out where it does not.', '原书记音照原样保留，草案拼写另放一层，随时可以对照。页码、地点、年份和讲述人照出处写，出处没有写的就空着。')}</p><p>${L(`English marked “site translation” is not from the source (${nf(rows.filter(r => r.te).length)} sentences). It was machine-translated from the Chinese for this site and has not been checked sentence by sentence; doubtful ones are marked “uncertain”.`, `标着“本站补译”的英语不是出处里的，是本站按中文译文用 AI 翻译补上的，共 ${nf(rows.filter(r => r.te).length)} 条，没有逐句人工核对。拿不准的标着“存疑”。`)}</p>
    <h2>${L('By kind', '按类别')}</h2>${tab(`<th>${L('Kind', '类别')}</th><th class="n">${L('Sentences', '条数')}</th><th class="n">${L('Syllables', '音节')}</th><th class="n">${L('Share', '占比')}</th><th class="b"></th>`, Object.keys(TYPE).filter(t => cT[t]).map(t => `<tr><td>${TYPE[t][zh ? 1 : 0]}</td><td class="n">${nf(cT[t])}</td><td class="n">${nf(syl[t])}</td><td class="n">${pc(cT[t])}</td>${bar(cT[t])}</tr>`).join('') + `<tr><td><strong>${L('Total', '合计')}</strong></td><td class="n"><strong>${nf(tot)}</strong></td><td class="n"><strong>${nf(all)}</strong></td><td class="n"></td><td class="b"></td></tr>`)}
    <h2>${L('By county', '按县')}</h2>${tab(`<th>${L('County', '县')}</th><th class="n">${L('Sentences', '条数')}</th><th class="n">${L('Share', '占比')}</th><th class="b"></th>`, Object.keys(CTY).map(c => `<tr><td>${zh ? c : CTY[c]}</td><td class="n">${nf(cC[c])}</td><td class="n">${pc(cC[c])}</td>${bar(cC[c])}</tr>`).join('') + `<tr><td>${L('Several counties, or not stated', '几个县一起记，或出处没写')}</td><td class="n">${nf(un)}</td><td class="n">${pc(un)}</td>${bar(un)}</tr>`)}
    <h2>${L('What is still thin', '还缺什么')}</h2><p>${L(`Dictionary examples were written or chosen by the compilers to show a word, so they are counted apart from recorded speech. Only ${nf(spoken)} sentences (${pc(spoken)}) come from recordings of people talking. Guzhang and Baojing have far less than Longshan. Ordinary conversation between people who know each other is what the corpus needs most.`, `词典例句是编者为了说明一个词而写的或选的，所以和录音讲话分开统计。来自录音讲述和对话的只有 ${nf(spoken)} 条，占 ${pc(spoken)}。古丈和保靖的材料比龙山少得多。现在最缺的是熟人之间平常说话的录音。`)}</p>
    <h2>${L('Sources', '出处')}</h2>${tab(`<th>${L('Source', '出处')}</th><th class="n">${L('Year', '年份')}</th><th class="n">${L('Sentences', '条数')}</th>`, Object.keys(cS).sort((a, b) => cS[b] - cS[a]).map(s => `<tr><td>${esc(source(+s))}</td><td class="n">${M.sources[s][2]}</td><td class="n">${nf(cS[s])}</td></tr>`).join(''))}</div>`;
  }
  function tab(t) {
    st.tab = t; for (const b of document.querySelectorAll('.co-tabs button')) b.setAttribute('aria-selected', b.dataset.tab === t);
    for (const p of ['search', 'about']) $('#p-' + p).hidden = p !== t;
    if (t === 'about') { if (full || broken) about(); else $('#p-about').innerHTML = `<p class="co-empty">${L('Loading…', '正在载入……')}</p>`; }
  }
  function all() { zh = document.documentElement.lang.startsWith('zh'); filters(); draw(); tab(st.tab); }
  // ---- events
  let tm; $('#co-q').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { st.q = e.target.value; st.n = 40; draw(); }, 160); });
  $('#co-form').addEventListener('submit', e => { e.preventDefault(); $('#co-q').blur(); clearTimeout(tm); st.q = $('#co-q').value; st.n = 40; draw(); });
  for (const [id, k] of FID) $(id).addEventListener('change', e => { st[k] = e.target.value; st.n = 40; draw(); });
  $('#f-open').addEventListener('click', e => { const b = e.currentTarget, open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); $('#co-filters').hidden = !open; });
  $('#co-on').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st[b.dataset.k] = b.dataset.k === 'mode' ? 'auto' : ''; filters(); draw(); });
  $('#co-var').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const i = +b.dataset.v; st.off.has(i) ? st.off.delete(i) : st.off.add(i); st.n = 40; draw(); });
  $('#co-more').addEventListener('click', () => { const a = st.n; st.n += 80; $('#co-list').insertAdjacentHTML('beforeend', cur.hits.slice(a, st.n).map((h, i) => rowHtml(h, a + i)).join('')); more(); });
  $('.co-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
  $('#co-list').addEventListener('click', e => {
    if (e.target.closest('a.to')) return;
    const to = e.target.closest('button.to'); if (to) { const x = to.closest('.co-d').querySelector('.ctx'), on = !x.innerHTML; x.innerHTML = on ? around(+to.dataset.t, +to.dataset.i) : ''; to.textContent = on ? L('Hide the lines around it', '收起前后几句') : L('Show the lines around it', '看前后几句'); return; }
    const b = e.target.closest('.co-row > button'); if (!b) return; const row = b.parentNode, open = row.classList.toggle('open'); b.setAttribute('aria-expanded', open);
    if (open) { b.insertAdjacentHTML('beforeend', `<span class="cl">${L('Close', '收起')}</span>`); row.insertAdjacentHTML('beforeend', detail(cur.hits[+row.dataset.n])); } else { row.querySelector('.co-d')?.remove(); b.querySelector('.cl')?.remove(); }
  });
  // the three-language switch only changes a class, so opened sentences stay open; the choice is remembered
  function tri(on) { $('#co-tri').setAttribute('aria-checked', on); $('#co-list').classList.toggle('tri', on); }
  $('#co-tri').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-checked') !== 'true'; tri(on); try { localStorage.setItem('tujia-corpus-three', on ? '1' : ''); } catch {} });
  try { tri(localStorage.getItem('tujia-corpus-three') === '1'); } catch { tri(false); }
  document.addEventListener('tujiaLanguageChanged', all);
  const h0 = /[#&]q=([^&]+)/.exec(location.hash); if (h0) { st.q = decodeURIComponent(h0[1]); $('#co-q').value = st.q; }
  all();
  // ---- the rest of the sentences: opened ones stay open while the list fills up
  let wait;
  function refresh() {
    wait = 0; take(); recount();
    if (full || !document.activeElement?.matches('.corpus select')) filters();
    const open = [...document.querySelectorAll('#co-list .co-row.open')].map(x => cur.hits[+x.dataset.n]?.[0]);
    draw();
    for (const r of open) { const n = cur.hits.findIndex(h => h[0] === r); if (n >= 0 && n < st.n) document.querySelector(`#co-list .co-row[data-n="${n}"] > button`)?.click(); }
    if (st.tab === 'about') tab('about');
  }
  const soon = () => { if (!wait) wait = setTimeout(refresh, 250); };
  if (!full) loadParts(FILES, (src, left) => { if (left) return soon(); clearTimeout(wait); full = true; refresh(); }, () => { clearTimeout(wait); broken = true; refresh(); });
})();
