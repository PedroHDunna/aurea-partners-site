/* Aurea Partners — monta a página a partir de content/<lang>.json */
(function () {
  "use strict";

  var root = document.documentElement;
  var LANG = root.dataset.lang || "pt";
  var BASE = root.dataset.base || "";           // "" na raiz, ".." em /en/
  var FORMSPREE_ID = "SEU_ID_AQUI";              // formspree.io → trocar pelo ID do formulário

  function url(p) {                               // "/assets/x.jpg" → "assets/x.jpg" ou "../assets/x.jpg"
    if (!p) return "";
    if (/^https?:\/\//.test(p)) return p;
    p = p.replace(/^\//, "");
    return BASE ? BASE + "/" + p : p;
  }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function setText(id, txt) { var e = $(id); if (e) e.textContent = txt || ""; }

  /* ---------- Header ---------- */
  var header = $("site-header");
  function onScroll() { header.classList.toggle("is-solid", window.scrollY > 40 || document.body.classList.contains("nav-open")); }
  window.addEventListener("scroll", onScroll, { passive: true });
  var toggle = $("menu-toggle");
  toggle.addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open);
    onScroll();
  });

  /* ---------- Render ---------- */
  function render(c) {
    document.title = c.meta.title;
    var md = document.querySelector('meta[name="description"]'); if (md) md.content = c.meta.description;

    // Nav
    var navList = $("nav-list");
    c.nav.forEach(function (n) {
      var li = el("li"); var a = el("a", null, esc(n.label)); a.href = "#" + n.id;
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); toggle.setAttribute("aria-expanded", "false"); onScroll(); });
      li.appendChild(a); navList.appendChild(li);
    });
    var lang = $("lang-switch"); lang.textContent = c.meta.lang_switch_label; lang.href = url(c.meta.lang_switch_href) || (LANG === "pt" ? "en/" : "../");

    // Hero
    setText("hero-tagline", c.hero.tagline); setText("hero-sectors", c.hero.sectors);

    // Numbers
    var ng = $("numbers-grid");
    c.numbers.items.forEach(function (n) {
      ng.appendChild(el("li", null,
        '<p class="num-label">' + esc(n.label) + '</p>' +
        '<p class="num-value">' + esc(n.value) + (n.unit ? '<small>' + esc(n.unit) + '</small>' : '') + '</p>' +
        '<p class="num-desc">' + esc(n.desc) + '</p>'));
    });
    setText("numbers-note", c.numbers.note);

    // About
    setText("about-kicker", c.about.kicker); setText("about-title", c.about.title); setText("about-lead", c.about.lead);
    setText("about-what-title", c.about.what_title);
    var wl = $("what-list");
    c.about.what.forEach(function (w) { wl.appendChild(el("li", null, '<div><h4>' + esc(w.title) + '</h4><p>' + esc(w.text) + '</p></div>')); });
    setText("how-kicker", c.about.how_kicker); setText("how-title", c.about.how_title);
    var hs = $("how-steps");
    c.about.how.forEach(function (h, i) {
      hs.appendChild(el("li", null, '<span class="how-step-n">' + (i + 1) + '</span><h4>' + esc(h.title) + '</h4><p>' + esc(h.text) + '</p>'));
    });

    // Sectors
    setText("sectors-kicker", c.sectors.kicker); setText("sectors-title", c.sectors.title);
    var sg = $("sectors-grid");
    c.sectors.items.forEach(function (s) {
      var a = el("a", "sector-card"); a.href = "#track-record";
      a.innerHTML = '<div class="media"><img src="' + esc(url(s.img)) + '" alt="' + esc(s.title) + '" loading="lazy"></div>' +
        '<div class="body"><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></div>';
      a.addEventListener("click", function () { setFilter(s.key); });
      sg.appendChild(a);
    });

    // Grupo (organograma)
    var g = c.group;
    setText("group-kicker", g.kicker); setText("group-title", g.title); setText("group-lead", g.lead);
    var org = $("org");
    var PARTNERS = '<span class="lockup-p" aria-hidden="true"><i>P</i><i>A</i><i>R</i><i>T</i><i>N</i><i>E</i><i>R</i><i>S</i></span>';
    function logos(list) {
      return (list || []).map(function (co) { return '<div class="org-logo"><img src="' + esc(url(co.logo)) + '" alt="' + esc(co.name) + '"></div>'; }).join("");
    }
    org.innerHTML = '<div class="org-parent"><div class="lockup lockup--org"><img src="' + esc(url("/assets/img/logo-aurea-navy.png")) + '" alt="' + esc(g.parent.name) + '">' + PARTNERS + '</div>' +
      '<p class="org-parent-text">' + esc(g.parent.text) + '</p></div>' +
      '<div class="org-lines" aria-hidden="true"></div><div class="org-units" id="org-units"></div>' +
      '<div class="org-join" aria-hidden="true"></div>' +
      '<div class="org-companies"><div class="org-level"><p class="org-level-label">' + esc(g.companies_label || "") + '</p><div class="org-logos">' + logos(g.companies) + '</div></div>' +
      ((g.affiliates && g.affiliates.length) ? '<div class="org-level org-level--aff"><p class="org-level-label">' + esc(g.affiliates_label || "") + '</p><div class="org-logos">' + logos(g.affiliates) + '</div></div>' : '') + '</div>';
    if (g.note) org.appendChild(el("p", "footnote org-note", esc(g.note)));
    var ou = $("org-units");
    g.segments.forEach(function (u) {
      var a = el("a", "org-unit", '<h3 class="org-unit-sector">' + esc(u.sector) + '</h3><p class="org-unit-text">' + esc(u.text) + '</p>');
      a.href = "#track-record"; a.addEventListener("click", function () { setFilter(u.key); });
      ou.appendChild(a);
    });

    // Cases
    setText("cases-kicker", c.cases.kicker); setText("cases-title", c.cases.title); setText("cases-lead", c.cases.lead); setText("cases-note", c.cases.note);
    renderCases(c.cases);

    // Team
    setText("team-kicker", c.team.kicker); setText("team-title", c.team.title); setText("team-lead", c.team.lead);
    var tgrid = $("team-grid");
    c.team.members.forEach(function (m) {
      var initials = m.name.split(" ").map(function (p) { return p[0]; }).join("").slice(0, 2);
      var photo = m.img ? '<div class="photo"><img src="' + esc(url(m.img)) + '" alt="' + esc(m.name) + '" loading="lazy"></div>'
                        : '<div class="photo placeholder">' + esc(initials) + '</div>';
      tgrid.appendChild(el("article", "member", photo +
        '<h3>' + esc(m.name) + '</h3><p class="mtitle">' + esc(m.title || "") + '</p>' + (m.role ? '<p class="role">' + esc(m.role) + '</p>' : '')));
    });

    // Press
    setText("press-kicker", c.press.kicker); setText("press-title", c.press.title); setText("press-lead", c.press.lead);
    var pg = $("press-grid");
    c.press.items.forEach(function (p) {
      var card = el(p.href ? "a" : "article", "press-card");
      if (p.href) { card.href = p.href; card.target = "_blank"; card.rel = "noopener"; }
      card.innerHTML = '<div class="media">' + (p.img ? '<img src="' + esc(url(p.img)) + '" alt="" loading="lazy">' : '') + '</div>' +
        '<div class="body"><p class="outlet">' + esc(p.outlet) + '</p><h3>' + esc(p.title) + '</h3>' +
        '<p class="date">' + esc(p.date) + '</p>' + (p.href ? '<p class="read">' + esc(c.press.read_label) + ' →</p>' : '') + '</div>';
      pg.appendChild(card);
    });

    if (c.press.note) pg.parentNode.appendChild(el("p", "footnote", esc(c.press.note)));

    // Contact
    var k = c.contact;
    setText("contact-kicker", k.kicker); setText("contact-title", k.title); setText("contact-lead", k.lead);
    setText("office-label", k.office_label); setText("address", k.address);
    var maps = $("maps-link"); if (k.maps_href) { maps.href = k.maps_href; maps.textContent = k.maps_label; } else maps.hidden = true;
    var gc = $("general-contact"); var gl = "";
    if (k.email) gl += '<a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a>';
    if (k.phone) gl += '<a href="tel:' + esc(k.phone.replace(/\D/g, "")) + '">' + esc(k.phone) + '</a>';
    if (k.linkedin) gl += '<a href="' + esc(k.linkedin) + '"' + (/^https?:/.test(k.linkedin) ? ' target="_blank" rel="noopener"' : '') + '>LinkedIn</a>';
    if (gl) gc.innerHTML = '<div class="general-links">' + gl + '</div>'; else gc.hidden = true;
    setText("partners-label", k.partners_label);
    var pe = $("partner-emails");
    c.team.members.forEach(function (m) {
      if (!m.email) return;
      pe.appendChild(el("li", null, '<p class="name">' + esc(m.name) + '</p><p class="prole">' + esc([m.title, m.role].filter(Boolean).join(" · ")) + '</p><a href="mailto:' + esc(m.email) + '">' + esc(m.email) + '</a>'));
    });
    if ($("contact-form") && k.form) {
      var f = k.form;
      setText("form-title", f.title); setText("f-name", f.name); setText("f-company", f.company); setText("f-email", f.email);
      setText("f-phone", f.phone); setText("f-subject", f.subject); setText("f-message", f.message); setText("f-submit", f.submit);
      var sel = $("f-subjects"); f.subjects.forEach(function (s) { var o = el("option", null, esc(s)); o.value = s; sel.appendChild(o); });
      setupForm(f);
    }

    // Footer
    setText("footer-tagline", c.footer.tagline); setText("legal-title", c.footer.legal_title); setText("legal-text", c.footer.legal);
    setText("copyright-year", "© " + new Date().getFullYear()); setText("copyright", c.footer.copyright);
    var pl = $("privacy-link"); if (c.footer.privacy_href) { pl.href = url(c.footer.privacy_href); pl.textContent = c.footer.privacy_label; } else pl.hidden = true;
    setText("top-link", c.footer.top_label);

    // Lazy reveal
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll(".section, .numbers").forEach(function (s) { io.observe(s); });
    }
    onScroll();
  }

  /* ---------- Cases: filtro, "ver todos" e modal ---------- */
  var casesData, currentFilter = "all", expanded = false;
  function renderCases(cs) {
    casesData = cs;
    var fl = $("filters");
    var all = el("button", "is-active", esc(cs.filter_all)); all.dataset.key = "all"; fl.appendChild(all);
    cs.filters.forEach(function (f) { var b = el("button", null, esc(f.label)); b.dataset.key = f.key; fl.appendChild(b); });
    fl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setFilter(b.dataset.key); });

    var grid = $("cases-grid");
    var catLabel = {}; cs.filters.forEach(function (f) { catLabel[f.key] = f.label; });
    cs.items.forEach(function (it, i) {
      var b = el("button", "case-card"); b.type = "button"; b.dataset.cat = it.cat; b.dataset.featured = it.featured ? "1" : "0";
      b.innerHTML = '<div class="media' + (it.img ? '' : ' media--empty') + '">' + (it.img ? '<img src="' + esc(url(it.img)) + '" alt="' + esc(it.name) + '" loading="lazy">' : '') +
        '<span class="tag">' + esc(catLabel[it.cat] || it.cat) + '</span></div>' +
        '<div class="body"><h3>' + esc(it.name) + '</h3><p class="place">' + esc(it.place) + '</p><p class="scale">' + esc(it.scale) + '</p>' +
        '<div class="foot' + (it.logo ? '' : ' foot--text') + '"><div class="foot-col"><span class="k">' + esc(cs.labels.role) + '</span><span class="role">' + esc(it.role) + '</span></div>' +
        ((it.logo || it.partner) ? '<div class="foot-col foot-col--rel"><span class="k">' + esc(it.rel || cs.labels.partner) + '</span>' +
          (it.logo ? '<img class="logo" src="' + esc(url(it.logo)) + '" alt="' + esc(it.partner) + '" loading="lazy">' : '<span class="role">' + esc(it.partner) + '</span>') + '</div>' : '') +
        '</div></div>';
      b.addEventListener("click", function () { openModal(it, catLabel[it.cat] || it.cat); });
      grid.appendChild(b);
    });
    var more = $("cases-more");
    more.addEventListener("click", function () { expanded = !expanded; applyFilter(); });
    applyFilter();
  }
  function setFilter(key) {
    currentFilter = key; expanded = key !== "all";
    document.querySelectorAll("#filters button").forEach(function (b) { b.classList.toggle("is-active", b.dataset.key === key); });
    applyFilter();
  }
  function applyFilter() {
    var cards = document.querySelectorAll(".case-card"), hiddenCount = 0;
    cards.forEach(function (c) {
      var matches = currentFilter === "all" || c.dataset.cat === currentFilter;
      var show = matches && (expanded || c.dataset.featured === "1");
      if (matches && !show) hiddenCount++;
      c.hidden = !show;
    });
    var more = $("cases-more");
    var wrap = more.parentElement;
    if (currentFilter === "all") {
      wrap.hidden = false;
      more.textContent = expanded ? casesData.less_label : casesData.more_label;
    } else wrap.hidden = true;
  }

  var modal = $("modal");
  function openModal(it, cat) {
    $("modal-img").src = url(it.img) || ""; $("modal-img").alt = it.name; modal.classList.toggle("no-img", !it.img);
    setText("modal-cat", cat); setText("modal-title", it.name); setText("modal-place", it.place); setText("modal-text", it.text);
    var meta = $("modal-meta"); meta.innerHTML = "";
    var L = casesData.labels;
    [["scale", L.scale], ["role", L.role], ["partner", it.rel || L.partner]].forEach(function (p) {
      if (it[p[0]]) meta.appendChild(el("div", null, "<dt>" + esc(p[1]) + "</dt><dd>" + esc(it[p[0]]) + "</dd>"));
    });
    var lg = $("modal-logo"); if (it.logo) { lg.src = url(it.logo); lg.alt = it.partner; lg.hidden = false; } else lg.hidden = true;
    modal.hidden = false; document.body.classList.add("modal-open");
    modal.querySelector(".modal-close").focus();
  }
  function closeModal() { modal.hidden = true; document.body.classList.remove("modal-open"); }
  modal.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  /* ---------- Formulário (Formspree) ---------- */
  function setupForm(f) {
    var form = $("contact-form"), status = $("form-status"), btn = $("f-submit");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      status.className = "form-status"; status.textContent = f.sending; btn.disabled = true;
      var data = new FormData(form); data.append("_language", LANG);
      fetch("https://formspree.io/f/" + FORMSPREE_ID, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(); status.classList.add("ok"); status.textContent = f.success; form.reset(); })
        .catch(function () { status.classList.add("err"); status.textContent = f.error; })
        .then(function () { btn.disabled = false; });
    });
  }

  /* ---------- Boot ---------- */
  fetch(url("/content/" + LANG + ".json"), { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function (err) { console.error("Erro ao carregar conteúdo:", err); });
})();
