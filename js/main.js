/* orlovdesign.ru v2: просмотрщик кейсов, работ и своих инструментов, переключатель языка с якорем, шапка на телефоне.
   Весь текст уже в HTML; данные слайдов в js/slides.js (генерируются build_v2.py). */
(function () {
  "use strict";
  var d = document.documentElement;
  var EN = d.lang === "en";
  var ROOT = new URL("../", document.currentScript.src).href; // корень сайта для любой глубины страницы
  var $ = function (id) { return document.getElementById(id); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- кнопки, которые работают только с JS: возвращаем в порядок табуляции (М6) ---------- */
  document.querySelectorAll(".stretch[tabindex], .chip[tabindex]").forEach(function (b) { b.removeAttribute("tabindex"); });

  /* ---------- переключатель языка: тот же раздел другой версии ---------- */
  var header = $("hd");
  function currentSection() {
    if (location.hash && location.hash.length > 1) return location.hash;
    var off = innerHeight / 3, id = "";
    document.querySelectorAll("main section[id]").forEach(function (s) {
      if (s.getBoundingClientRect().top <= off) id = s.id;
    });
    return id && id !== "top" ? "#" + id : "";
  }
  document.querySelectorAll("[data-lang-link]").forEach(function (a) {
    a.addEventListener("click", function () {
      a.href = a.href.split("#")[0] + currentSection();
    });
  });

  /* ---------- шапка на телефоне прячется при прокрутке вниз (М16) ---------- */
  if (header) {
    var lastY = scrollY, mq = matchMedia("(max-width: 760px)");
    addEventListener("scroll", function () {
      var y = scrollY;
      if (mq.matches && y > 160 && y > lastY + 4 && !header.contains(document.activeElement)) header.classList.add("hide");
      else if (y < lastY - 4 || y <= 160) header.classList.remove("hide");
      lastY = y;
    }, { passive: true });
    header.addEventListener("focusin", function () { header.classList.remove("hide"); });
  }

  /* ---------- просмотрщик ---------- */
  var pv = $("pv");
  var SL = window.SLIDES || {};
  if (!pv) return;
  var pvT = $("pvT"), pvD = $("pvD"), pvA = $("pvA"), pvI = $("pvI"), pvS = $("pvS"), pvC = $("pvC"),
      pvP = $("pvP"), pvN = $("pvN"), pvO = $("pvO");
  var cur = null, idx = 0, opener = null, title = "";
  var mobile = matchMedia("(max-width: 760px)");

  function cap1(s) { // «Развороты» → «развороты», но «UI kit» не трогаем
    return s.length > 1 && s[1] === s[1].toLowerCase() ? s[0].toLowerCase() + s.slice(1) : s;
  }
  function caption(j) { return EN ? cur[j][4] : cur[j][3]; }
  function counter(j) { return (j + 1) + (EN ? " of " : " из ") + cur.length; }
  function altOf(j) { return title + ": " + cap1(caption(j)) + (cur.length > 1 ? ", " + counter(j) : ""); } // М5

  function setDisabled(b, off) { // aria-disabled вместо disabled: фокус не теряется (В4)
    b.setAttribute("aria-disabled", String(off));
  }
  function sync() {
    pvC.textContent = caption(idx) + (cur.length > 1 ? " / " + counter(idx) : "");
    setDisabled(pvP, idx === 0);
    setDisabled(pvN, idx === cur.length - 1);
    pvP.hidden = pvN.hidden = cur.length < 2;
    pvO.href = pvS.children[idx].querySelector("img").src;
    // фокусируемым и прокручиваемым с клавиатуры делаем текущий слайд (В5)
    Array.prototype.forEach.call(pvS.children, function (f, j) {
      if (j === idx) { f.tabIndex = 0; f.setAttribute("role", "group"); f.setAttribute("aria-label", altOf(j)); }
      else { f.removeAttribute("tabindex"); f.removeAttribute("role"); f.removeAttribute("aria-label"); }
    });
  }
  function go(i) {
    if (i < 0 || i >= cur.length) return;
    idx = i;
    pvS.scrollTo({ left: idx * pvS.clientWidth, behavior: reduce.matches ? "auto" : "smooth" });
    sync();
  }
  function textOf(node) { return node.textContent.replace(/\s+/g, " ").trim(); }

  function open(id, btn) {
    var data = SL[id];
    if (!data) return;
    cur = (EN && data.en) || data.s; idx = 0; opener = btn; // у скриншотов инструментов свой порядок для EN
    var item = btn.closest("[data-case],[data-work]");
    var isCase = !!(item && item.hasAttribute("data-case"));
    pvD.innerHTML = "";
    pvI.innerHTML = "";
    if (isCase) {
      title = textOf(item.querySelector(".case-t"));
      [["tag", "pv-tag"], ["case-r", "pv-res"]].forEach(function (c) {
        var el = document.createElement("p");
        el.className = c[1];
        el.textContent = textOf(item.querySelector("." + c[0]));
        pvD.appendChild(el);
      });
      // в просмотрщике заголовок h2, поэтому подзаголовки кейса h4 → h3 (М3)
      item.querySelector(".case-more").childNodes.forEach(function (n) {
        var c = n.cloneNode(true);
        if (c.nodeName === "H4") { var h = document.createElement("h3"); h.textContent = c.textContent; c = h; }
        pvI.appendChild(c);
      });
      pvA.hidden = false;
      pvA.open = !mobile.matches; // на телефоне текст свёрнут, слайдам вся высота (В7)
    } else if (item) {
      title = textOf(item.querySelector(".open"));
      var p = document.createElement("p");
      p.textContent = textOf(item.querySelector(".wk-l"));
      pvD.appendChild(p);
      pvA.hidden = true;
    } else { // плагин
      title = EN ? data.t[1] : data.t[0];
      pvA.hidden = true;
    }
    pvT.textContent = title;
    pvS.classList.toggle("fitw", isCase);
    pvS.innerHTML = cur.map(function (s, j) {
      return '<figure><img src="' + ROOT + "assets/" + s[0] + '" width="' + s[1] + '" height="' + s[2] +
        '" alt="" decoding="async"' + (j > 1 ? ' loading="lazy"' : "") + "></figure>";
    }).join("");
    pvS.querySelectorAll("img").forEach(function (im, j) { im.alt = altOf(j); });
    pv.showModal();
    pvS.scrollLeft = 0;
    pvI.scrollTop = 0;
    sync();
    $("pvX").focus();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]");
    if (b) open(b.getAttribute("data-open"), b);
  });
  $("pvX").addEventListener("click", function () { pv.close(); });
  pvP.addEventListener("click", function () { go(idx - 1); });
  pvN.addEventListener("click", function () { go(idx + 1); });
  pv.addEventListener("close", function () {
    pvS.innerHTML = "";
    if (opener) opener.focus();
  });
  pv.addEventListener("click", function (e) { if (e.target === pv) pv.close(); });

  // стрелки работают, пока открыт диалог, где бы ни был фокус (В4); ↑/↓ прокручивают высокий слайд (В5)
  document.addEventListener("keydown", function (e) {
    if (!pv.open || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, inText = pvA.contains(t);
    if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !inText) {
      var fig = pvS.children[idx];
      if (fig) { e.preventDefault(); fig.scrollBy({ top: e.key === "ArrowDown" ? 80 : -80 }); }
    }
  });

  var st;
  pvS.addEventListener("scroll", function () {
    clearTimeout(st);
    st = setTimeout(function () {
      var i = Math.round(pvS.scrollLeft / pvS.clientWidth);
      if (i !== idx && i >= 0 && i < cur.length) { idx = i; sync(); }
    }, 80);
  }, { passive: true });
  addEventListener("resize", function () { if (pv.open) pvS.scrollLeft = idx * pvS.clientWidth; });
})();
