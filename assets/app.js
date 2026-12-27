/* مِعراج — سكربت مشترك لكل الصفحات. ES5 فقط (متصفح سامي القديم). */
(function () {
  "use strict";

  var HTML = document.documentElement;
  /* الأساس بيتحسب من مسار السكربت نفسه — يشتغل تحت أي مجلد نشر */
  var BASE = (function () {
    var ss = document.getElementsByTagName("script"), i, src;
    for (i = 0; i < ss.length; i++) {
      src = ss[i].src || "";
      if (src.indexOf("assets/app.js") > -1) return src.replace(/assets\/app\.js.*$/, "");
    }
    return "/";
  })();
  var PAGE = (document.body && document.body.getAttribute("data-page")) || "";
  var AR = "٠١٢٣٤٥٦٧٨٩";

  /* ---------- أدوات ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function num(n) {
    if (n === undefined || n === null || n === "") return "٠";
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u066C").replace(/\d/g, function (d) { return AR.charAt(+d); });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (k) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[k];
    });
  }
  function icon(name, cls) {
    return '<svg class="' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function getJSON(url) {
    return fetch(BASE + url, { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  function qs(k) {
    var m = (location.search || "").match(new RegExp("[?&]" + k + "=([^&]*)"));
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }
  function go(path) { location.href = BASE + path; }
  window.mirajNum = num;

  /* ---------- الثيم ---------- */
  var THEMES = ["midnight", "cream", "emerald", "sky"];
  var TNAMES = { midnight: "ليل وذهب", cream: "ورق قديم", emerald: "زمردي", sky: "سماء" };
  function setTheme(t) {
    if (THEMES.indexOf(t) < 0) t = "midnight";
    if (t === "midnight") HTML.removeAttribute("data-theme");
    else HTML.setAttribute("data-theme", t);
    try { localStorage.setItem("miraj.theme", t); } catch (e) {}
    var btns = $$("#themePop button");
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-t") === t ? "true" : "false");
  }
  function initTheme() {
    var t = "midnight";
    try { t = localStorage.getItem("miraj.theme") || "midnight"; } catch (e) {}
    setTheme(t);
    var b = $("#btnColors"), pop = $("#themePop");
    if (b && pop) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        pop.className = pop.className.indexOf("on") > -1 ? pop.className.replace(" on", "") : pop.className + " on";
      });
      pop.addEventListener("click", function (e) {
        var t2 = e.target && e.target.getAttribute && (e.target.getAttribute("data-t") || (e.target.parentNode && e.target.parentNode.getAttribute("data-t")));
        if (t2) setTheme(t2);
      });
      document.addEventListener("click", function () { pop.className = pop.className.replace(" on", ""); });
    }
  }

  /* ---------- الدرج والبحث ---------- */
  function initChrome() {
    var m = $("#btnMenu"), d = $("#drawer"), s = $("#scrim");
    if (m && d) {
      m.addEventListener("click", function () { d.className += " on"; if (s) s.className += " on"; });
    }
    if (s) s.addEventListener("click", function () {
      s.className = s.className.replace(" on", "");
      if (d) d.className = d.className.replace(" on", "");
    });
    var bs = $("#btnSearch"), bar = $("#srchbar");
    if (bs && bar) {
      bs.addEventListener("click", function () {
        var on = bar.className.indexOf("on") > -1;
        bar.className = on ? "srch" : "srch on";
        if (!on) { var inp = bar.querySelector("input"); if (inp) inp.focus(); }
      });
    }
    var sh = $("#btnShare");
    if (sh) sh.addEventListener("click", function () {
      var u = location.href;
      if (navigator.share) { navigator.share({ title: document.title, url: u }); return; }
      var t = document.createElement("input"); t.value = u; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); alert("تم نسخ الرابط"); } catch (e) { alert(u); }
      document.body.removeChild(t);
    });
    var up = $("#toTop"), dn = $("#toBottom"), bk = $("#goBack"), fw = $("#goFwd");
    if (up) up.addEventListener("click", function () { window.scrollTo(0, 0); });
    if (dn) dn.addEventListener("click", function () { window.scrollTo(0, document.body.scrollHeight); });
    if (bk) bk.addEventListener("click", function () { if (history.length > 1) history.back(); else go(""); });
    if (fw) fw.addEventListener("click", function () { history.forward(); });
    /* فورم البحث في أي مكان */
    var wforms = $$("form[data-wqsearch]");
    for (var w = 0; w < wforms.length; w++) {
      wforms[w].addEventListener("submit", function (e) {
        e.preventDefault();
        var i2 = this.querySelector("input");
        var v2 = i2 ? i2.value.replace(/^\s+|\s+$/g, "") : "";
        go("withaq/" + (v2 ? "?q=" + encodeURIComponent(v2) : ""));
      });
    }
    var forms = $$("form[data-search]");
    for (var i = 0; i < forms.length; i++) {
      forms[i].addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = this.querySelector("input");
        var v = inp ? inp.value.replace(/^\s+|\s+$/g, "") : "";
        if (v) go("search/?q=" + encodeURIComponent(v));
      });
    }
  }

  /* ---------- العدادات ---------- */
  function initCounters() {
    var host = $("[data-counters]");
    if (!host) return;
    var SITE = host.getAttribute("data-counters") || "miraj-preview";
    var API = "https://sami-counters.samisaleh875.workers.dev/api/count?site=" + encodeURIComponent(SITE);
    var internal = false;
    try { internal = /(\?|&)internal=1/.test(location.search) || localStorage.getItem("sami_internal") === "1"; } catch (e) {}
    function paint(d) {
      if (!d) return;
      var v = typeof d.views === "number" ? d.views : (typeof d.value === "number" ? d.value : null);
      var i = (typeof d.installs === "number" && d.installs > 0) ? d.installs : (typeof d.downloads === "number" ? d.downloads : (typeof d.dlTotal === "number" ? d.dlTotal : null));
      var ve = $('[data-c="views"]'), ie = $('[data-c="installs"]');
      if (ve && v !== null) ve.textContent = num(v);
      if (ie && i !== null) ie.textContent = num(i);
    }
    if (!internal) {
      var vid = "";
      try {
        vid = localStorage.getItem("miraj.vid") || "";
        if (!vid) { vid = "p" + new Date().getTime().toString(36) + Math.random().toString(36).slice(2, 9); localStorage.setItem("miraj.vid", vid); }
      } catch (e) {}
      var seen = false;
      try { seen = !!sessionStorage.getItem("miraj.seen"); sessionStorage.setItem("miraj.seen", "1"); } catch (e) {}
      var url = API + (seen ? "" : "&hit=1&type=view&n=1&vid=" + encodeURIComponent(vid)) + "&_=" + new Date().getTime();
      fetch(url, { mode: "cors", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(paint).catch(function () {});
    } else {
      fetch(API + "&_=" + new Date().getTime()).then(function (r) { return r.ok ? r.json() : null; }).then(paint).catch(function () {});
    }
    /* عدّاد تحميلات التطبيق */
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      var h = a.getAttribute("href") || "";
      if (!/\.apk(\?|$)/i.test(h) && !a.hasAttribute("data-apk-download")) return;
      if (internal) return;
      try {
        var v2 = localStorage.getItem("miraj.vid") || "";
        fetch(API + "&hit=1&type=download&n=1&vid=" + encodeURIComponent(v2) + "&_=" + new Date().getTime(), { keepalive: true }).catch(function () {});
      } catch (e2) {}
    }, true);
  }

  /* ---------- كروت الكتب ---------- */
  function coverURL(b) {
    if (b && b[7]) return BASE + b[7];
    return "";
  }
  function bookCard(b) {
    var url = BASE + "book/?id=" + encodeURIComponent(b[0]);
    var cv = coverURL(b);
    var ph = '<span class="ph"><b>' + esc(b[1]) + "</b><i>" + esc(b[2] || "") + "</i></span>";
    var img = cv ? '<img loading="lazy" src="' + cv + '" alt="" style="position:relative;z-index:2" onerror="this.style.display=\'none\'">' : "";
    var cap = cv ? ('<b class="t">' + esc(b[1]) + '</b><span class="a">' + esc(b[2] || 'بدون مؤلف') + '</span>') : '';
    return '<a class="bk" href="' + url + '"><span class="cov">' + img + ph + '</span>' + cap + '</a>';
  }
  function renderBooks(host, list) {
    var h = "";
    for (var i = 0; i < list.length; i++) h += bookCard(list[i]);
    host.innerHTML = h;
    /* لو الغلاف اتفشل، نظهر البديل */
    var imgs = host.querySelectorAll(".cov img");
    for (var j = 0; j < imgs.length; j++) {
      imgs[j].addEventListener("error", function () {
        this.style.display = "none";
        var p = this.parentNode; if (p) p.className = "cov";
      });
    }
  }

  /* ---------- الفهرس ---------- */
  var IDX = { parts: {}, readable: null, loading: {} };
  function loadReadable() {
    if (IDX.readable) return Promise.resolve(IDX.readable);
    return getJSON("data/readable.json").then(function (a) {
      var m = {}; for (var i = 0; i < a.length; i++) m[a[i]] = 1;
      IDX.readable = m; return m;
    });
  }
  function loadPart(n) {
    if (IDX.parts[n]) return Promise.resolve(IDX.parts[n]);
    if (IDX.loading[n]) return IDX.loading[n];
    IDX.loading[n] = getJSON("data/books-index-" + n + ".json").then(function (l) {
      IDX.parts[n] = l; return l;
    }).catch(function () { IDX.parts[n] = []; return []; });
    return IDX.loading[n];
  }

  /* ---------- الصفحة الرئيسية ---------- */
  function initHome() {
    var host = $("#featBooks");
    if (!host) return;
    getJSON("data/featured.json").then(function (list) { renderBooks(host, list); }).catch(function () {});
    var cs = $("#homeCats");
    if (cs) {
      getJSON("data/cats.json").then(function (cats) {
        var h = "";
        for (var i = 0; i < cats.length; i++) {
          h += '<a class="cat" href="' + BASE + "cat/" + cats[i].slug + '/">' +
            '<span class="ci">' + icon(cats[i].icon) + "</span>" +
            '<span class="cn"><b>' + esc(cats[i].name) + "</b><span>" + num(cats[i].count) + " كتاب متاح</span></span></a>";
        }
        cs.innerHTML = h;
      }).catch(function () {});
    }
    var wq = $("#homeFilms");
    if (wq && window.WQ_FILMS) {
      var f = window.WQ_FILMS.slice(0, 4), h2 = "";
      for (var k = 0; k < f.length; k++) h2 += filmCard(f[k]);
      wq.innerHTML = h2;
    }
  }

  /* ---------- المكتبة والأقسام ---------- */
  var LIB = { all: [], view: [], cat: "", lang: "", sort: "t", page: 1, per: 40 };
  function initLibrary() {
    var grid = $("#libGrid");
    if (!grid) return;
    LIB.cat = (document.body.getAttribute("data-cat") || qs("cat") || "").replace(/^\s+|\s+$/g, "");
    LIB.lang = qs("lang") || "";
    getJSON("data/books.json").then(function (all) {
      LIB.all = all;
      var ls = $("#libLang");
      if (ls) {
        if (LIB.lang) ls.value = LIB.lang;
        ls.addEventListener("change", function () { LIB.lang = ls.value; LIB.page = 1; apply(); });
      }
      var cs = $("#libCat");
      if (cs) {
        if (LIB.cat) cs.value = LIB.cat;
        cs.addEventListener("change", function () { LIB.cat = cs.value; LIB.page = 1; apply(); });
      }
      var ss = $("#libSort");
      if (ss) ss.addEventListener("change", function () { LIB.sort = ss.value; LIB.page = 1; apply(); });
      var q = $("#libQ");
      if (q) q.addEventListener("input", function () { LIB.q = q.value.replace(/^\s+|\s+$/g, "").toLowerCase(); LIB.page = 1; apply(); });
      apply();
    }).catch(function () { grid.innerHTML = '<div class="empty">مش قادر أحمّل الفهرس. جرّب تحديث الصفحة.</div>'; });
  }
  function apply() {
    var out = [], i, b;
    for (i = 0; i < LIB.all.length; i++) {
      b = LIB.all[i];
      if (LIB.cat && b[3] !== LIB.cat) continue;
      if (LIB.lang && b[4] !== LIB.lang) continue;
      if (LIB.q && String(b[1]).toLowerCase().indexOf(LIB.q) < 0 && String(b[2]).toLowerCase().indexOf(LIB.q) < 0) continue;
      out.push(b);
    }
    if (LIB.sort === "t") out.sort(function (x, y) { return String(x[1]).localeCompare(String(y[1]), "ar"); });
    else if (LIB.sort === "a") out.sort(function (x, y) { return String(x[2] || "").localeCompare(String(y[2] || ""), "ar"); });
    LIB.view = out;
    paintPage();
  }
  function paintPage() {
    var grid = $("#libGrid"), total = LIB.view.length;
    var pages = Math.max(1, Math.ceil(total / LIB.per));
    if (LIB.page > pages) LIB.page = pages;
    var start = (LIB.page - 1) * LIB.per;
    renderBooks(grid, LIB.view.slice(start, start + LIB.per));
    var c = $("#libCount");
    if (c) c.innerHTML = num(total) + " كتاب";
    var p = $("#libPager");
    if (p) {
      var h = "";
      h += '<button data-p="' + (LIB.page - 1) + '"' + (LIB.page <= 1 ? " disabled" : "") + ">السابق</button>";
      var from = Math.max(1, LIB.page - 2), to = Math.min(pages, from + 4);
      for (var i = from; i <= to; i++) h += '<button data-p="' + i + '"' + (i === LIB.page ? ' class="on"' : "") + ">" + num(i) + "</button>";
      h += '<button data-p="' + (LIB.page + 1) + '"' + (LIB.page >= pages ? " disabled" : "") + ">التالي</button>";
      p.innerHTML = h;
      var bs = p.querySelectorAll("button");
      for (var j = 0; j < bs.length; j++) bs[j].addEventListener("click", function () {
        var n = parseInt(this.getAttribute("data-p"), 10);
        if (!n || n < 1) return;
        LIB.page = n; paintPage();
        var top = $("#libTop"); if (top && top.scrollIntoView) top.scrollIntoView();
      });
    }
    if (!total) grid.innerHTML = '<div class="empty">' + icon("search") + "<p>مفيش كتب مطابقة. جرّب كلمة تانية أو قسم تاني.</p></div>";
  }

  /* ---------- صفحة الكتاب ---------- */
  function initBook() {
    var id = qs("id");
    var host = $("#bookBody");
    if (!host) return;
    if (!id) { location.replace(BASE + "404.html"); return; }
    var idxP = loadPart(1).then(function () { return null; });
    /* الكتاب ممكن يكون في أي جزء: نبحث تدريجياً */
    function find(n) {
      if (n > 16) return Promise.resolve(null);
      return loadPart(n).then(function (l) {
        for (var i = 0; i < l.length; i++) if (l[i][0] === id) return l[i];
        return find(n + 1);
      });
    }
    find(1).then(function (b) {
      if (!b) { host.innerHTML = '<div class="empty">' + icon("book") + "<p>الكتاب ده مش موجود في الفهرس.</p><p><a class=\"btn ghost\" href=\"" + BASE + "library/\">تصفّح المكتبة</a></p></div>"; return; }
      getJSON("data/cats.json").then(function (cats) {
        var cn = b[3], cname = cn;
        for (var i = 0; i < cats.length; i++) if (cats[i].slug === cn) cname = cats[i].name;
        var cv = coverURL(b);
        var srcName = { ia: "أرشيف الإنترنت", hindawi: "مؤسسة هنداوي", gutenberg: "مشروع جوتنبرج", wikisource: "ويكي مصدر" }[b[5]] || b[5] || "مصدر رسمي";
        var rights = { "pd-us": "ملكية عامة", "pd": "ملكية عامة", "cc": "مشاع إبداعي", "free": "متاح مجاناً" }[b[6]] || "متاح قانوناً";
        var srcURL = b[5] === "ia" ? "https://archive.org/details/" + encodeURIComponent(b[0]) : "";
        var h = "";
        h += '<div class="crumbs"><a href="' + BASE + '">الرئيسية</a> / <a href="' + BASE + 'library/">المكتبة</a> / <a href="' + BASE + 'cat/' + encodeURIComponent(cn) + '/">' + esc(cname) + "</a></div>";
        h += '<div class="bookwrap">';
        h += '<div class="bookcov">' + (cv ? '<img src="' + cv + '" alt="" onerror="this.parentNode.innerHTML=\'<div class=&quot;ph&quot; style=&quot;padding:22px;text-align:center;color:var(--gold)&quot;><b style=&quot;font-family:var(--display);font-size:20px&quot;>' + esc(b[1]) + "</b></div>'\" />" : '<div style="padding:22px;text-align:center;color:var(--gold);font-family:var(--display);font-size:20px">' + esc(b[1]) + "</div>") + "</div>";
        h += '<div class="bookmeta"><h1>' + esc(b[1]) + "</h1>";
        h += '<p class="lead">' + esc(b[2] || "بدون مؤلف") + "</p>";
        h += "<dl><dt>القسم</dt><dd>" + esc(cname) + "</dd><dt>اللغة</dt><dd>" + esc(langName(b[4])) + "</dd><dt>المصدر</dt><dd>" + esc(srcName) + "</dd><dt>الرخصة</dt><dd>" + esc(rights) + "</dd></dl>";
        h += '<div class="actions">';
        if (srcURL) h += '<a class="btn" href="' + srcURL + '" target="_blank" rel="noopener">' + icon("bookopen") + " اقرأ الكتاب</a>";
        h += '<a class="btn ghost" href="' + BASE + 'library/">' + icon("layers") + " تصفّح المكتبة</a>";
        h += '<button class="btn ghost" onclick="history.length>1?history.back():location.href=\'' + BASE + 'library/\'">' + icon("back") + " رجوع</button>";
        h += "</div>";
        h += '<div class="notice">الكتاب مِتاح قانوناً من مصدره الرسمي، ومِعراج بيفتحه من المصدر مباشرة ومش بيستضيف نسخة منه. لو لقيت مشكلة في البيانات، بلّغنا من صفحة «تواصل».</div>';
        h += "</div></div>";
        host.innerHTML = h;
        document.title = b[1] + " — مِعراج";
        var more = $("#bookMore");
        if (more) {
          getJSON("data/books.json").then(function (all) {
            var same = [];
            for (var i = 0; i < all.length && same.length < 8; i++) {
              if (all[i][3] === cn && all[i][0] !== b[0]) same.push(all[i]);
            }
            renderBooks(more, same);
          }).catch(function () {});
        }
      });
    });
  }

  var LANGS = null;
  function langName(code) {
    if (!LANGS) return code || "";
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i].name;
    return code || "";
  }

  /* ---------- نتائج البحث ---------- */
  function initSearch() {
    var q = qs("q");
    var host = $("#searchResults"), head = $("#searchHead");
    if (!host) return;
    if (!q) { if (head) head.innerHTML = "<h1>ابحث في المكتبة</h1>"; return; }
    if (head) head.innerHTML = '<h1>نتائج البحث عن «' + esc(q) + '»</h1><p class="lead">بيبحث في كل الفهرس، وبيعرض الكتب المتاحة للقراءة بس.</p>';
    var needle = q.toLowerCase();
    var hits = [], scanned = 0, done = 0;
    loadReadable().then(function (read) {
      function step(n) {
        if (n > 16) { paint(); return; }
        loadPart(n).then(function (l) {
          for (var i = 0; i < l.length; i++) {
            var b = l[i]; scanned++;
            if (!read[b[0]]) continue;
            if ((b[1] && String(b[1]).toLowerCase().indexOf(needle) > -1) || (b[2] && String(b[2]).toLowerCase().indexOf(needle) > -1)) hits.push(b);
          }
          done = n; paint();
          if (hits.length < 60) step(n + 1);
        });
      }
      function paint() {
        var st = $("#searchStat");
        if (st) st.innerHTML = num(hits.length) + " نتيجة · اتفحص " + num(scanned) + " سجل من الفهرس";
        renderBooks(host, hits.slice(0, 60));
        if (!hits.length && done >= 16) host.innerHTML = '<div class="empty">' + icon("search") + "<p>مفيش نتائج مطابقة. جرّب كلمة أقصر.</p></div>";
      }
      step(1);
    });
  }

  /* ---------- وِثاق ---------- */
  function filmCard(f) {
    return '<a class="film" href="' + BASE + "withaq/film/?id=" + encodeURIComponent(f.id) + '">' +
      '<span class="thumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(f.yt) + '/hqdefault.jpg" alt=""><span class="play"><span>' + icon("play") + "</span></span><span class=\"dur\">" + num(f.mins) + " دقيقة</span></span>" +
      '<span class="body"><b>' + esc(f.title) + "</b><span>" + esc(f.src || "") + "</span><span class=\"tag\">" + esc(wqCatName(f.cat)) + "</span></span></a>";
  }
  function wqCatName(slug) {
    var c = window.WQ_CATS || [];
    for (var i = 0; i < c.length; i++) if (c[i].slug === slug) return c[i].name;
    return slug;
  }
  function initWithaq() {
    var grid = $("#wqGrid");
    if (!grid || !window.WQ_FILMS) return;
    var cat = (document.body.getAttribute("data-wqcat") || "");
    var list = window.WQ_FILMS, out = [];
    for (var i = 0; i < list.length; i++) if (!cat || list[i].cat === cat) out.push(list[i]);
    var q = qs("q").toLowerCase();
    if (q) {
      var f2 = [];
      for (var j = 0; j < out.length; j++) {
        if (String(out[j].title).toLowerCase().indexOf(q) > -1 || String(out[j].desc || "").toLowerCase().indexOf(q) > -1) f2.push(out[j]);
      }
      out = f2;
    }
    var h = "";
    for (var k = 0; k < out.length; k++) h += filmCard(out[k]);
    grid.innerHTML = h;
    var c2 = $("#wqCount");
    if (c2) c2.innerHTML = num(out.length) + " وثائقي";
  }
  function initFilm() {
    var host = $("#filmBody");
    if (!host) return;
    var id = qs("id"), list = window.WQ_FILMS || [], f = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) f = list[i];
    if (!f) { host.innerHTML = '<div class="empty">' + icon("film") + "<p>الوثائقي ده مش موجود.</p></div>"; return; }
    document.title = f.title + " — وِثاق | مِعراج";
    var h = "";
    h += '<div class="crumbs"><a href="' + BASE + '">الرئيسية</a> / <a href="' + BASE + 'withaq/">وِثاق</a> / <a href="' + BASE + "withaq/cat/" + f.cat + '/">' + esc(wqCatName(f.cat)) + "</a></div>";
    h += "<h1>" + esc(f.title) + "</h1>";
    h += '<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(f.yt) + '?rel=0" allowfullscreen loading="lazy" title="' + esc(f.title) + '"></iframe></div>';
    h += '<div class="actions"><a class="btn ghost" href="' + BASE + "withaq/cat/" + f.cat + '/">' + icon("film") + " كل وثائقيات " + esc(wqCatName(f.cat)) + "</a>" +
      '<a class="btn ghost" href="' + BASE + 'withaq/">' + icon("layers") + " كل التصنيفات</a></div>";
    h += '<p style="margin-top:18px">' + esc(f.desc || "") + "</p>";
    h += '<div class="notice">المدة: ' + num(f.mins) + " دقيقة · المصدر: " + esc(f.src || "قناة رسمية") + " · بيتعرض من مشغّل يوتيوب الرسمي، والحقوق لأصحابها.</div>";
    host.innerHTML = h;
    var rel = $("#filmMore");
    if (rel) {
      var same = [], k = 0;
      for (var j = 0; j < list.length && same.length < 8; j++) if (list[j].cat === f.cat && list[j].id !== f.id) same.push(list[j]);
      var hh = ""; for (k = 0; k < same.length; k++) hh += filmCard(same[k]);
      rel.innerHTML = hh;
    }
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    initTheme(); initChrome(); initCounters();
    getJSON("data/langs.json").then(function (l) { LANGS = l; }).catch(function () {});
    if (PAGE === "home") initHome();
    else if (PAGE === "library" || PAGE === "cat") initLibrary();
    else if (PAGE === "book") initBook();
    else if (PAGE === "search") initSearch();
    else if (PAGE === "withaq" || PAGE === "wqcat") initWithaq();
    else if (PAGE === "film") initFilm();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
