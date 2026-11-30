/* 見本カタログの表示。データは catalog.js(window.NW_CATALOG)。ここは触らなくてよい */
(function () {
  var data = window.NW_CATALOG;
  var root = document.getElementById("catalog");
  if (!data || !root) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function card(it) {
    var a = el("a", "card");
    a.href = it.href;
    var ph = el("div", "card-ph");
    var img = el("img");
    img.src = it.thumb; img.alt = it.alt || ""; img.width = 640; img.height = 400;
    img.loading = "lazy"; img.decoding = "async";
    ph.appendChild(img);
    a.appendChild(ph);
    var tx = el("div", "card-tx");
    tx.appendChild(el("span", "card-ab", "plan " + it.label));
    tx.appendChild(el("h3", "card-ttl", it.title));
    tx.appendChild(el("p", "card-desc", it.desc));
    var tags = el("ul", "card-tags");
    tags.setAttribute("aria-label", "雰囲気");
    (it.tags || []).forEach(function (t) { tags.appendChild(el("li", null, t)); });
    tx.appendChild(tags);
    tx.appendChild(el("span", "card-go", it.label + "案を見る"));
    a.appendChild(tx);
    return a;
  }

  function itemsOf(cat) {
    return data.items
      .filter(function (it) { return it.cat === cat.id; })
      .sort(function (x, y) { return x.added < y.added ? 1 : x.added > y.added ? -1 : (x.label > y.label ? 1 : -1); });
  }
  /* 見本が0本の棚は出さない(soon: true の棚だけ「準備中」で出す) */
  var shelves = data.categories.filter(function (cat) { return itemsOf(cat).length || cat.soon; });

  /* 棚が3つ以上になったら、上に棚へ飛ぶリンクを出す */
  if (shelves.length >= 3) {
    var jump = el("nav", "shelf-jump");
    jump.setAttribute("aria-label", "見本の種類");
    shelves.forEach(function (cat) {
      var n = itemsOf(cat).length;
      var a = el("a", null, cat.name + (n ? "(" + n + ")" : "(準備中)"));
      a.href = "#sec-" + cat.id;
      jump.appendChild(a);
    });
    root.appendChild(jump);
  }

  shelves.forEach(function (cat) {
    var items = itemsOf(cat);

    var sec = el("section", "shelf");
    sec.id = "sec-" + cat.id;
    sec.setAttribute("aria-labelledby", "shelf-" + cat.id);
    var head = el("div", "shelf-head");
    var h = el("h2", "shelf-ttl", cat.name);
    h.id = "shelf-" + cat.id;
    var count = el("span", "shelf-count", items.length ? items.length + "本" : "準備中");
    h.appendChild(count);
    head.appendChild(h);
    head.appendChild(el("p", "shelf-lead", cat.lead));

    var nav = el("div", "shelf-nav");
    var prev = el("button", "shelf-btn", "前へ"); prev.type = "button";
    var next = el("button", "shelf-btn", "次へ"); next.type = "button";
    nav.appendChild(prev); nav.appendChild(next);
    head.appendChild(nav);
    sec.appendChild(head);

    var track = el("div", "shelf-track");
    track.tabIndex = 0;
    track.setAttribute("role", "region");
    track.setAttribute("aria-label", cat.name + "の見本(横にスクロールできます)");
    items.forEach(function (it) { track.appendChild(card(it)); });
    if (!items.length) {
      var soon = el("div", "card card-soon");
      soon.appendChild(el("p", "card-desc", "この種類の見本は準備中です。近い業種でも、進め方は同じです。お気軽にご相談ください。"));
      track.appendChild(soon);
    }
    sec.appendChild(track);
    root.appendChild(sec);

    function step() { var c = track.querySelector(".card"); return c ? c.getBoundingClientRect().width + 24 : 300; }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      nav.hidden = max <= 0;
    }
    prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* ページ最後の「見本を見る」リンクも、データから作る */
  var again = document.getElementById("again");
  if (again) {
    again.textContent = "";
    data.items.slice().sort(function (x, y) { return x.label > y.label ? 1 : -1; }).forEach(function (it) {
      var a = el("a", null, it.label + "案を見る(" + it.title + ")");
      a.href = it.href;
      again.appendChild(a);
    });
  }
  var noscript = document.getElementById("catalog-fallback");
  if (noscript) noscript.hidden = true;
})();
