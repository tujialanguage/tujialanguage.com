(function () {
  const STORAGE_KEY = "tujia-site-language";
  const FONT_KEY = "tujia-site-font";
  const languages = {
    en: { label: "EN", htmlLang: "en" },
    zh: { label: "中文", htmlLang: "zh-Hans" }
  };

  const exactText = {
    "Tujia Language Project": "土家语项目",
    "Home": "首页",
    "Spelling System": "拼写系统",
    "Grammar": "语法",
    "Dictionary": "词典",
    "Texts": "文本",
    "Close contents": "收起目录",
    "Show subsections": "显示小节",
    "Project statement": "项目说明",
    "Resources": "学习资源",
    "Dialect filter": "方言筛选",
    "Northern Tujia Language": "北部土家语",
    "Archive": "档案",
    "pronunciation, words, grammar and stories.": "记录发音、词汇、语法和故事。",
    "Read": "阅读",
    "Tujia first; use IPA, Chinese and English as guides.": "以土家语为主，IPA、中文和英文作为辅助。",
    "Search by Tujia spelling, source transcription, English or Chinese.": "可按土家语拼写、来源转写、英文或中文搜索。",
    "Reference tables for 21 initials, 23 finals and four basic tones.": "21 个声母、23 个韵母和四个基本声调的参考表。",
    "An introductory reference to Northern Tujia Language word classes, verb marking and syntax.": "北部土家语词类、动词标记和句法的入门参考。",
    "A growing collection of Northern Tujia Language stories, conversations, songs and audio from multiple sources.": "来自多个来源的北部土家语故事、对话、歌谣和音频资料。",
    "Dialect note.": "方言说明。",
    "The draft spelling scheme is based on the Northern Tujia Language, with Miaoshi in Longshan as its reference point. Southern source forms remain visible in IPA, and their converted spellings are marked as reference forms.": "本草案拼写方案以北部土家语为基础，以龙山苗市音点为参照。南部来源形式保留 IPA，转换拼写标为参考形式。",
    "Tujia spelling system": "土家语拼写系统",
    "A practical reference to the <em>Draft Phonetic Scheme for the Tujia Language</em>, prepared by Peng Xiumo and Ye Deshu at Jishou University.": "《土家语拼音方案（草案）》的实用参考。该方案由吉首大学彭秀模、叶德书拟定。",
    "Northern Tujia grammar": "北部土家语语法",
    "A growing practical guide to Northern Tujia, covering word formation, word classes, verb marking, phrase structure and sentence patterns.": "一份逐步扩充的北部土家语实用语法，涵盖构词、词类、动词标记、短语结构和句式。",
    "Northern Tujia texts": "北部土家语文本",
    "Collection 01": "文本集 01",
    "Collection 02": "文本集 02",
    "Liao–Brassett recordings": "Liao–Brassett 录音",
    "Longshan Tujia": "龙山土家语",
    "Stories, conversations, songs, wedding laments and traditional knowledge with line-by-line audio.": "故事、对话、歌谣、哭嫁歌和传统知识，配有逐行音频。",
    "Open collection →": "打开文本集 →",
    "39,857 searchable forms": "39,857 个可检索形式",
    "Tujia Dictionary": "土家语词典",
    "Search Northern Tujia by draft spelling, source transcription, English or Chinese. Southern and unclassified source records remain available as clearly labelled reference material.": "可按草案拼写、来源转写、英文或中文检索北部土家语。南部及未分类来源材料会清楚标为参考资料。",
    "New to the orthography? Read the Tujia spelling system before searching.": "不熟悉拼写系统？搜索前可先阅读土家语拼写系统。",
    "All dialect labels": "所有方言标签",
    "Northern": "北部",
    "Southern (reference)": "南部（参考）",
    "Unspecified (reference)": "未分类（参考）",
    "Tujia → EN / ZH": "土家语 → 英 / 中",
    "EN / ZH → Tujia": "英 / 中 → 土家语",
    "Chinese translations: DeepL · Orthography: Peng Xiumo & Ye Deshu, Jishou University": "中文翻译：DeepL · 拼写方案：吉首大学彭秀模、叶德书",
    "Chinese translations: DeepL · Orthography: Peng Xiumo &amp; Ye Deshu, Jishou University": "中文翻译：DeepL · 拼写方案：吉首大学彭秀模、叶德书",
    "Scheme: Peng Xiumo & Ye Deshu, Jishou University": "方案：吉首大学彭秀模、叶德书",
    "Scheme: Peng Xiumo &amp; Ye Deshu, Jishou University": "方案：吉首大学彭秀模、叶德书"
  };

  Object.assign(exactText, {
    "© Tujia Language Project": "© 土家语项目",
    "Euphemisms, proverbs, riddles, songs and stories from Longshan Tujia.": "《龙山土家语》中的口彩禁忌、俗语谚语、谜语、歌谣和故事。",
    "Collection 02 · Book texts and audio": "文本集 02 · 书中选文与录音",
    "Collection 02 · Longshan Tujia": "文本集 02 · 龙山土家语",
    "Collection 02 · Songs": "文本集 02 · 歌谣",
    "Collection 02 · Stories": "文本集 02 · 故事",
    "Collection 01 · Audio recordings": "文本集 01 · 录音资料",
    "← All collections": "← 全部文本集",
    "← Collection 01": "← 文本集 01",
    "← Collection 02": "← 文本集 02",
    "← All songs": "← 全部歌谣",
    "← All stories": "← 全部故事",
    "Euphemistic expressions, proverbs, riddles, songs and stories with draft spelling, IPA, English and Chinese translations, and local audio.": "收录口彩禁忌、俗语谚语、谜语、歌谣和故事，附草案拼写、国际音标、中英文译文和录音。",
    "Northern Tujia text, IPA, English and Chinese meaning, and local audio.": "北部土家语原文、国际音标、中英文释义和录音。",
    "ZH": "汉译",
    "Draft spelling · source transcription below": "草案拼写 · 下附原始转写",
    "Stories, conversations, songs, wedding laments and traditional knowledge recorded with Northern Tujia speakers.": "北部土家语使用者讲述的故事、对话、歌谣、哭嫁歌和传统知识。",
    "Draft spelling, original archive transcription, English and Chinese translations, and line-by-line audio.": "草案拼写、原始转写、中英文译文和逐行录音。",
    "Recordings and original transcriptions © 2004 Liao Qiaojing and Paul Brassett. Reproduced with permission.": "录音与原始转写 © 2004 Liao Qiaojing 与 Paul Brassett。经授权转载。",
    "Draft": "草案", "Source": "原转写", "Title": "标题",
    "Look up words while reading": "边读边查词",
    "Primary navigation": "主导航", "Language switcher": "切换语言",
    "Text collections": "文本集", "On this page": "本页目录",
    "Open full dictionary": "打开完整词典", "Close dictionary": "关闭词典",
    "Floating Tujia dictionary": "土家语浮动词典",
    "Overview": "概述", "Word classes": "词类", "Word formation": "构词",
    "Noun phrase": "名词短语", "Verbs": "动词", "Adjectives &amp; adverbs": "形容词和副词",
    "Particles": "助词", "Phrases": "短语", "Syntax": "句法", "Sentence types": "句式",
    "Nouns, classifiers and pronouns": "名词、量词和代词", "Verb morphology": "动词形态",
    "Adjectives and adverbs": "形容词和副词", "Particles and conjunctions": "助词和连词",
    "Phrase structure": "短语结构", "Basic syntax": "基本句法",
    "Principles": "基本原则", "Initials": "声母", "Finals": "韵母", "Tones": "声调",
    "Using the scheme in this project": "本项目中的拼写用法",
    "<strong>How examples are shown.</strong> This page focuses on Northern Tujia. Every Tujia form is written first in the draft spelling system; the original IPA follows on a separate line in square brackets.": "<strong>例句说明。</strong>本页介绍北部土家语。先列草案拼写，再另起一行用方括号列出原始国际音标。",
    "<strong>Scope.</strong> Tujia has Northern varieties (including Longshan, Yongshun, Baojing and Guzhang) and a Southern variety in Luxi. This scheme takes Miaoshi in Longshan as its reference point and Northern Tujia as its base.": "<strong>适用范围。</strong>土家语分为北部方言（包括龙山、永顺、保靖、古丈等地）和泸溪的南部方言。本方案以北部土家语为基础，参照龙山苗市音。",
    'New to the orthography? Read the <a href="spelling-system.html">Tujia spelling system</a> before searching.': '不熟悉拼写系统？搜索前可先阅读<a href="spelling-system.html">土家语拼写系统</a>。'
  });

  const bindings = [];
  let activeLang = "en";
  let activeFont = "bizika";
  const all = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
  const validFont = font => font === "standard" || font === "bizika";
  function initialFont() {
    const font = new URLSearchParams(location.search).get("font");
    if (validFont(font)) return font;
    try { return localStorage.getItem(FONT_KEY) === "standard" ? "standard" : "bizika"; }
    catch { return "bizika"; }
  }

  // Local files may not share browser storage across pages.
  function updateLocalLinks() {
    if (location.protocol !== "file:") return;
    all('a[href*=".html"]:not([target])', link => {
      const url = new URL(link.href);
      if (url.protocol !== "file:") return;
      url.searchParams.set("lang", activeLang);
      url.searchParams.set("font", activeFont);
      link.href = url.href;
    });
  }

  function applyFont(font) {
    activeFont = font;
    document.documentElement.dataset.font = font;
    all(".font-switcher button", button => {
      button.setAttribute("aria-pressed", String(button.dataset.font === font));
    });
    updateLocalLinks();
    document.dispatchEvent(new CustomEvent("tujiaFontChanged", { detail: { font } }));
  }

  // Keep the current passage in view when a translation or font reflows the text.
  function keepPlace(change) {
    // A map in view stays exactly where it is.
    const map = scrollY > 0 && Array.from(document.querySelectorAll(".dmap svg, .home-map .chart > svg")).find(el => {
      const box = el.getBoundingClientRect();
      return box.bottom > 120 && box.top < innerHeight * .75;
    });
    if (map) {
      const top = map.getBoundingClientRect().top;
      change();
      window.scrollBy({top: map.getBoundingClientRect().top - top, behavior: "instant"});
      return;
    }
    const bar = document.querySelector(".site-header");
    const edge = bar.getBoundingClientRect().bottom;
    const anchor = Array.from(document.querySelectorAll(
      ".prose > :is(h2,p), .prose :is(li,tr), .grammar-section > :is(h2,h3,p,.example,.pattern), " +
      ".text-section-heading, .text-line:not(:has(.story-sentence,.song-phrase)), .story-sentence, .song-phrase, .cultural-note"
    )).find(el => el.getBoundingClientRect().bottom > edge + 12);
    const offset = anchor && anchor.getBoundingClientRect().top - edge;
    change();
    if (anchor && offset < innerHeight / 3 && scrollY > 0) {
      const delta = anchor.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - offset;
      window.scrollBy({top: delta, behavior: "instant"});
    }
  }

  function makeFontSwitcher() {
    const group = document.createElement("div");
    group.className = "font-switcher";
    group.setAttribute("role", "group");
    bindings.push(lang => {
      const title = lang === "zh" ? "土家语字体" : "Tujia font";
      group.setAttribute("aria-label", title);
      group.title = title;
    });
    for (const [font, en, zh] of [["standard", "Standard", "普通字体"], ["bizika", "Bizika Sans", "Bizika Sans"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.font = font;
      bindText(button, en, zh);
      button.addEventListener("click", () => {
        try { localStorage.setItem(FONT_KEY, font); } catch {}
        const url = new URL(location.href);
        if (url.protocol === "file:" || url.searchParams.has("font")) {
          url.searchParams.set("font", font);
          try { history.replaceState(null, "", url); } catch {}
        }
        keepPlace(() => applyFont(font));
      });
      group.appendChild(button);
    }
    return group;
  }
  function initialLanguage() {
    const lang = new URLSearchParams(location.search).get("lang");
    if (lang === "zh" || lang === "en") return lang;
    try { return localStorage.getItem(STORAGE_KEY) === "zh" ? "zh" : "en"; }
    catch { return "en"; }
  }

  function bindText(node, en, zh) {
    if (!en || !zh) return;
    bindings.push(lang => { node.textContent = lang === "zh" ? zh : en; });
  }

  function prepareLabels() {
    // Keep transcript and player nodes intact while switching languages.
    const speakers = { "Bride:": "新娘：", "Mother:": "娘：", "Aunt:": "姑母：",
      "Matchmaker:": "媒人：", "Boy:": "男：", "Girl:": "女：" };
    all(".draft-transcription .line-value > span[lang=en]", speaker => {
      const name = speaker.textContent;
      if (!speakers[name]) return;
      const source = speaker.closest(".draft-transcription").nextElementSibling?.querySelector(".line-value")?.firstChild;
      bindings.push(lang => { speaker.lang = languages[lang].htmlLang; });
      bindText(speaker, name, speakers[name]);
      if (source?.nodeType === Node.TEXT_NODE && source.data.startsWith(name)) {
        bindText(source, source.data, speakers[name] + source.data.slice(name.length));
      }
    });
    all(".page-hero h1:not(.tujia-hero-heading), .text-section-heading h2, .text-section-heading .eyebrow, .text-card-title, .longshan-item-title, .text-category h2, .section-description:not(.secondary)", el => {
      const pair = el.querySelector("small[lang=zh-Hans]") ||
        (el.nextElementSibling?.matches(".category-translation,.section-description.secondary") && el.nextElementSibling);
      if (!pair) return;
      const target = el.querySelector("a") || el;
      const en = target.firstChild?.textContent.trim();
      if (!en) return;
      bindText(target, en, pair.textContent.trim());
      pair.remove();
    });
    all(".tujia-hero-heading small, .cultural-note-en, .cultural-note-zh", el => {
      bindings.push(lang => { el.hidden = el.lang !== languages[lang].htmlLang; });
    });
    all(".page-hero .eyebrow, .whole-recording span, .word-gloss-label, .continuation-label, .cultural-note-label", el => {
      const parts = el.textContent.trim().match(/^(.+?) · ([\u4e00-\u9fff].*)$/);
      if (parts) bindText(el, parts[1], parts[2].replace("汉英对照", "汉译"));
    });
    all(".text-toolbar span", el => {
      if (el.textContent === "Draft spelling · IPA · EN · ZH · audio") {
        bindText(el, "Draft spelling · IPA · English translation · audio", "草案拼写 · 国际音标 · 汉译 · 录音");
      }
    });
    all("[data-zh], .brand, .site-nav a, .home-kicker span, .home-subtitle, .resource-row strong, .resource-row span, .page-hero .eyebrow, .page-hero h1:not(.tujia-hero-heading), .page-hero .lede, .collection-directory span, .collection-directory strong, .collection-directory p, .collection-directory b, .dictionary-hero h1, .dictionary-hero p, .scheme-link, #dialect-filter option, .tab, .site-footer span, .line-label, .text-toolbar a, .text-toolbar span, .notice, .archive-credit, .contents a, .prose h2, .dictionary-widget-bar strong, .dictionary-widget-bar small", el => {
      if (el.closest("[data-no-translate]")) return;
      const en = el.dataset.en || el.innerHTML.trim();
      const zh = el.dataset.zh || exactText[en.replace(/\s+/g, " ")];
      if (zh) bindings.push(lang => { el.innerHTML = lang === "zh" ? zh : en; });
    });
    all(".archive-stats span, .archive-stats strong, .collection-directory small, .text-card-meta", el => {
      el.childNodes.forEach(node => {
        if (node.nodeType !== Node.TEXT_NODE) return;
        const en = node.textContent;
        const zh = en.replace(/ recordings?/g, " 条录音").replace(/ sections?/g, " 节")
          .replace(/ lines?/g, " 行").replace(/ h$/, " 小时").replace(/audio/g, "录音");
        if (en !== zh) bindText(node, en, zh);
      });
    });
    all("[data-href-zh]", el => {
      const en = el.getAttribute("href");
      bindings.push(lang => el.setAttribute("href", lang === "zh" ? el.dataset.hrefZh : en));
    });
    all("[aria-label]", el => {
      const en = el.getAttribute("aria-label");
      const zh = el.dataset.ariaZh || exactText[en] || en.replace(/^Play: /, "播放：").replace(/^Play line /, "播放第 ").replace(/^播放第 (\d+)$/, "播放第 $1 行");
      if (zh !== en) bindings.push(lang => el.setAttribute("aria-label", lang === "zh" ? zh : en));
    });
  }

  function applyLanguage(lang) {
    activeLang = lang;
    document.documentElement.lang = languages[lang].htmlLang;
    document.documentElement.dataset.lang = document.body.dataset.lang = lang;
    bindings.forEach(update => update(lang));
    // document.title stays as written in the page: it is bilingual, and search engines read it.
    all(".language-switcher button", button => {
      const active = button.dataset.lang === lang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    updateLocalLinks();
    document.dispatchEvent(new CustomEvent("tujiaLanguageChanged", { detail: { lang } }));
  }

  function setupHeader(bar) {
    let height = 0;
    let pivot = scrollY;

    function show() {
      pivot = scrollY;
      bar.classList.remove("is-retracted");
    }

    function onScroll() {
      if (!height) return;
      // Ignore overscroll at either edge and small changes of direction.
      const bottom = document.documentElement.scrollHeight - innerHeight;
      const y = Math.max(0, Math.min(scrollY, bottom));
      if (y <= height || (bar.contains(document.activeElement) && document.activeElement.matches(":focus-visible"))) {
        show();
      } else if (bar.classList.contains("is-retracted")) {
        pivot = Math.max(pivot, y);
        if (pivot - y >= 12) show();
      } else {
        pivot = Math.min(pivot, y);
        if (y - pivot >= 28) {
          pivot = y;
          bar.classList.add("is-retracted");
        }
      }
    }

    // Keep the layout height stable even while the bar slides off screen.
    const measure = () => {
      height = bar.getBoundingClientRect().height;
      document.documentElement.style.setProperty("--header-height", height + "px");
    };
    measure();
    new ResizeObserver(measure).observe(bar);
    matchMedia("(min-width: 960px)").addEventListener("change", show);
    bar.addEventListener("focusin", show);
    // Reflow after a translation or font change isn't a downward reading gesture either.
    bar.addEventListener("click", event => {
      if (event.target.closest(".language-switcher, .font-switcher")) show();
    });
    // A restored scroll position or a deep link isn't a downward reading gesture.
    window.addEventListener("pageshow", show);
    window.addEventListener("hashchange", show);
    window.addEventListener("scroll", onScroll, {passive: true});
  }

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header .wrap");
    if (header) {
      const switcher = document.createElement("div");
      switcher.className = "language-switcher";
      switcher.setAttribute("aria-label", "Language switcher");
      Object.entries(languages).forEach(([code, meta]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.lang = code;
        button.lang = meta.htmlLang;
        button.textContent = meta.label;
        button.addEventListener("click", () => {
          try { localStorage.setItem(STORAGE_KEY, code); } catch {}
          const url = new URL(location.href);
          if (url.protocol === "file:" || url.searchParams.has("lang")) {
            url.searchParams.set("lang", code);
            try { history.replaceState(null, "", url); } catch {}
          }
          keepPlace(() => applyLanguage(code));
        });
        switcher.appendChild(button);
      });
      header.append(makeFontSwitcher(), switcher);
    }
    prepareLabels();
    applyFont(initialFont());
    // Have both weights ready, so the first switch doesn't flash a fallback font.
    for (const weight of [400, 700]) document.fonts?.load(weight + ' 1em "Bizika Sans"').catch(() => {});
    applyLanguage(initialLanguage());
    if (header) setupHeader(header.closest(".site-header"));
    if (window.parent !== window) window.addEventListener("message", event => {
      if (event.source !== window.parent) return;
      if (event.data?.type === "tujia-language" && ["en", "zh"].includes(event.data.lang)) applyLanguage(event.data.lang);
      if (event.data?.type === "tujia-font" && validFont(event.data.font)) applyFont(event.data.font);
    });
  });
})();
