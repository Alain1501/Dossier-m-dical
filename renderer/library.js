/* Bibliothèque médicale : consultation hors ligne des fiches, scores et outils (source : RecoMédicales, CC BY-NC 4.0). */
(function () {
  'use strict';
  const A = window.DMApp;
  if (!A) return;
  const h = A.h, api = A.api, run = A.run;
  const L = A.L;

  const SECTIONS = [
    { id: '', label: 'Tout' },
    { id: 'recommandations', label: 'Fiches' },
    { id: 'scores', label: 'Scores' },
    { id: 'cabinet', label: 'Cabinet' },
    { id: 'articles', label: 'Articles' },
  ];
  const SECTION_ONE = { recommandations: 'Fiche', scores: 'Score', cabinet: 'Cabinet', articles: 'Article' };

  const lib = {
    status: null, facets: null, prefs: { favorites: [], recents: [] },
    q: '', section: '', specialite: '', tag: '', onlyFav: false,
    results: [], current: null, history: [], pos: -1, ui: {}, vendorReady: false, token: 0,
  };
  const MAX_SHOWN = 120;

  /* ---------- Chargement de scripts locaux (politique de sécurité : fichiers de l'application uniquement) ---------- */
  const loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { delete loaded[src]; reject(new Error('Fichier introuvable : ' + src)); };
      document.head.append(s);
    });
    return loaded[src];
  }
  function loadCss(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    document.head.append(h('link', { rel: 'stylesheet', href: href }));
  }

  /* Prépare l'environnement attendu par les scripts des fiches (jQuery, tableaux, curseurs, données locales). */
  async function prepareVendor() {
    if (lib.vendorReady) return;
    await loadScript('../library/vendor/jquery.min.js');
    await loadScript('../library/vendor/dataTables.min.js');
    await loadScript('../library/vendor/ion.rangeSlider.min.js');
    loadCss('../library/vendor/ion.rangeSlider.min.css');
    const $ = window.jQuery;
    window.__dmReady = function (fn) { setTimeout(fn, 0); };
    // Pliage et dépliage appelés par certains scripts
    $.fn.collapse = function (action) {
      return this.each(function () {
        const open = action === 'show' || (action === 'toggle' && !this.classList.contains('show'));
        setCollapse(this, action === 'hide' ? false : (action === 'show' || action === 'toggle' ? open : this.classList.contains('show')));
      });
    };
    $.extend(true, $.fn.dataTable.defaults, { language: {
      search: 'Rechercher :', lengthMenu: 'Afficher _MENU_ lignes', info: '_START_ à _END_ sur _TOTAL_ lignes', infoEmpty: 'Aucune ligne',
      infoFiltered: '(filtré sur _MAX_ lignes)', zeroRecords: 'Aucun résultat', emptyTable: 'Aucune donnée', loadingRecords: 'Chargement...',
      paginate: { first: 'Premier', last: 'Dernier', next: 'Suivant', previous: 'Précédent' }, thousands: ' ' } });
    // Données distantes remplacées par les fichiers embarqués
    const mapUrl = function (url) {
      const m = /\/(?:static\/)?data\/([a-z0-9._-]+\.json)(\?.*)?$/i.exec(String(url));
      return m ? m[1] : null;
    };
    $.ajaxTransport('+*', function (opts) {
      const name = mapUrl(opts.url);
      if (!name) {
        return { send: function (headers, done) { done(0, 'error', { text: '' }); }, abort: function () {} };
      }
      return {
        send: function (headers, done) {
          api.libraryData(name).then(function (d) { done(200, 'OK', { json: d, text: JSON.stringify(d) }); },
            function () { done(404, 'Not Found', { text: '' }); });
        },
        abort: function () {},
      };
    });
    window.fetch = function (url) {
      const name = mapUrl(url);
      if (!name) return Promise.reject(new Error('Connexion impossible : l\'application fonctionne hors ligne.'));
      return api.libraryData(name).then(function (d) {
        return { ok: true, status: 200, json: function () { return Promise.resolve(d); }, text: function () { return Promise.resolve(JSON.stringify(d)); } };
      });
    };
    lib.vendorReady = true;
  }

  /* ---------- Comportements des fiches (remplacent ceux de Bootstrap) ---------- */
  function setCollapse(el, open) {
    el.classList.toggle('show', open);
    const id = el.id;
    if (id) {
      const root = el.closest('.lib-content') || document;
      root.querySelectorAll('[data-toggle="collapse"]').forEach(function (b) {
        if (b.getAttribute('data-target') === '#' + id) {
          b.setAttribute('aria-expanded', open ? 'true' : 'false');
          b.classList.toggle('collapsed', !open);
        }
      });
    }
  }
  function byId(root, id) {
    if (!id) return null;
    let key = id;
    try { key = decodeURIComponent(id); } catch (e) { key = id; }
    return root.querySelector('[id="' + key.replace(/"/g, '\\"') + '"]');
  }
  function openAncestors(el, root) {
    let n = el;
    while (n && n !== root) {
      if (n.classList && n.classList.contains('collapse') && !n.classList.contains('show')) setCollapse(n, true);
      if (n.classList && n.classList.contains('tab-pane')) activateTab(n);
      n = n.parentElement;
    }
  }
  function activateTab(pane) {
    const content = pane.parentElement;
    if (!content) return;
    content.querySelectorAll(':scope > .tab-pane').forEach(function (p) { p.classList.toggle('active', p === pane); p.classList.toggle('show', p === pane); });
    const scope = content.parentElement || content;
    scope.querySelectorAll('[data-toggle="tab"]').forEach(function (b) {
      const on = b.getAttribute('data-target') === '#' + pane.id;
      if (b.closest('.lib-content') && b.getAttribute('data-target') && pane.id) {
        if (on || content.contains(byId(content, (b.getAttribute('data-target') || '').slice(1)))) {
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        }
      }
    });
  }
  function scrollToAnchor(root, id) {
    const el = byId(root, id);
    if (!el) return false;
    openAncestors(el, root);
    el.scrollIntoView({ block: 'start' });
    el.classList.add('flash');
    setTimeout(function () { el.classList.remove('flash'); }, 1600);
    return true;
  }
  function closeModals(root) {
    root.querySelectorAll('.modal.show').forEach(function (m) { m.classList.remove('show'); });
    document.body.classList.remove('lib-modal-open');
  }
  function onContentClick(e) {
    const root = e.currentTarget;
    const t = e.target;
    const lnk = t.closest('a[data-lib]');
    if (lnk) { e.preventDefault(); const anchor = lnk.getAttribute('data-anchor'); run(function () { return openPage(lnk.getAttribute('data-lib'), anchor); }); return; }
    const fl = t.closest('a[data-file]');
    if (fl) { e.preventDefault(); run(function () { return api.libraryOpenFile(fl.getAttribute('data-file')); }); return; }
    const ext = t.closest('a[data-ext]');
    if (ext) { e.preventDefault(); run(function () { return api.openExternal(ext.getAttribute('href')); }); return; }
    const tog = t.closest('[data-toggle]');
    if (tog) {
      const kind = tog.getAttribute('data-toggle');
      const target = (tog.getAttribute('data-target') || tog.getAttribute('href') || '').replace(/^.*#/, '');
      if (kind === 'collapse') {
        e.preventDefault();
        const el = byId(root, target);
        if (el) {
          const parent = tog.getAttribute('data-parent');
          const open = !el.classList.contains('show');
          if (open && parent) {
            const pe = root.querySelector(parent);
            if (pe) pe.querySelectorAll('.collapse.show').forEach(function (c) { if (c !== el) setCollapse(c, false); });
          }
          setCollapse(el, open);
        }
        return;
      }
      if (kind === 'modal') {
        e.preventDefault();
        const m = byId(root, target);
        if (m) { closeModals(root); m.classList.add('show'); document.body.classList.add('lib-modal-open'); }
        return;
      }
      if (kind === 'tab') {
        e.preventDefault();
        const pane = byId(root, target);
        if (pane) activateTab(pane);
        return;
      }
    }
    if (t.closest('[data-dismiss="modal"]')) { e.preventDefault(); closeModals(root); return; }
    if (t.classList && t.classList.contains('modal') && t.classList.contains('show')) { closeModals(root); return; }
    const a = t.closest('a[href^="#"]');
    if (a) {
      e.preventDefault();
      const id = (a.getAttribute('href') || '').slice(1);
      if (id) scrollToAnchor(root, id);
    }
  }

  /* ---------- Schémas (arbres de décision) ---------- */
  async function renderMermaid(root) {
    const nodes = root.querySelectorAll('pre.mermaid');
    if (!nodes.length) return;
    try {
      await loadScript('../library/vendor/mermaid.min.js');
      const dark = document.documentElement.getAttribute('data-theme') === 'dark' ||
        (!document.documentElement.getAttribute('data-theme') && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'default', flowchart: { htmlLabels: false, useMaxWidth: true } });
      await window.mermaid.run({ nodes: Array.from(nodes) });
    } catch (e) {
      nodes.forEach(function (n) { n.classList.add('mermaid-failed'); });
    }
  }

  /* ---------- Préférences (favoris, récents) ---------- */
  let prefTimer = null;
  function savePrefs() {
    clearTimeout(prefTimer);
    prefTimer = setTimeout(function () { api.libraryPrefsSave(lib.prefs).catch(function () {}); }, 400);
  }
  function isFav(id) { return lib.prefs.favorites.indexOf(id) >= 0; }
  function toggleFav(id) {
    const i = lib.prefs.favorites.indexOf(id);
    if (i >= 0) lib.prefs.favorites.splice(i, 1); else lib.prefs.favorites.unshift(id);
    savePrefs();
    renderResults();
    renderReaderHead();
  }
  function pushRecent(id) {
    lib.prefs.recents = [id].concat(lib.prefs.recents.filter(function (x) { return x !== id; })).slice(0, 15);
    savePrefs();
  }

  /* ---------- Liste ---------- */
  let searchTimer = null;
  async function doSearch() {
    const mine = ++lib.token;
    const r = await api.librarySearch(lib.q, { section: lib.section || undefined, specialite: lib.specialite || undefined, tag: lib.tag || undefined, limit: 1000 });
    if (mine !== lib.token) return;
    lib.results = r;
    renderResults();
  }
  function renderChips() {
    const box = lib.ui.sections;
    box.textContent = '';
    SECTIONS.forEach(function (s) {
      const n = s.id ? (lib.status.bySection[s.id] || 0) : lib.status.count;
      box.append(h('button', { type: 'button', class: 'seg' + (lib.section === s.id ? ' on' : ''), 'data-section': s.id, onClick: function () { lib.section = s.id; renderChips(); run(doSearch); } },
        s.label, h('span', { class: 'n' }, String(n))));
    });
  }
  function renderResults() {
    const list = lib.ui.list;
    list.textContent = '';
    let items = lib.results;
    if (lib.onlyFav) items = items.filter(function (x) { return isFav(x.id); });
    const noQuery = !lib.q && !lib.specialite && !lib.tag && !lib.section && !lib.onlyFav;
    if (noQuery) {
      const rec = lib.prefs.recents.map(function (id) { return lib.results.find(function (r) { return r.id === id; }); }).filter(Boolean).slice(0, 6);
      const fav = lib.prefs.favorites.map(function (id) { return lib.results.find(function (r) { return r.id === id; }); }).filter(Boolean);
      if (fav.length) { list.append(h('div', { class: 'lib-group' }, 'Favoris')); fav.forEach(function (x) { list.append(card(x)); }); }
      if (rec.length) { list.append(h('div', { class: 'lib-group' }, 'Consultées récemment')); rec.forEach(function (x) { list.append(card(x)); }); }
      if (fav.length || rec.length) list.append(h('div', { class: 'lib-group' }, 'Toute la bibliothèque'));
    }
    lib.ui.count.textContent = items.length + (items.length > 1 ? ' résultats' : ' résultat');
    if (!items.length) { list.append(h('p', { class: 'empty' }, 'Aucune fiche ne correspond.')); return; }
    items.slice(0, MAX_SHOWN).forEach(function (x) { list.append(card(x)); });
    if (items.length > MAX_SHOWN) list.append(h('p', { class: 'hint lib-more' }, 'Affinez la recherche pour voir les ' + (items.length - MAX_SHOWN) + ' autres résultats.'));
  }
  function card(x) {
    const active = lib.current && lib.current.id === x.id;
    return h('button', { type: 'button', class: 'lib-item' + (active ? ' active' : ''), 'data-id': x.id, onClick: function () { run(function () { return openPage(x.id); }); } },
      h('span', { class: 'lib-item-top' },
        h('span', { class: 'lib-kind k-' + x.section }, SECTION_ONE[x.section] || x.section),
        isFav(x.id) ? h('span', { class: 'lib-star', title: 'Favori' }, '★') : null),
      h('span', { class: 'lib-item-title' }, x.title),
      x.snippet ? h('span', { class: 'lib-snippet' }, x.snippet) : (x.description ? h('span', { class: 'lib-snippet' }, x.description) : null));
  }

  /* ---------- Lecteur ---------- */
  function renderReaderHead() {
    const p = lib.current;
    const box = lib.ui.head;
    box.textContent = '';
    if (!p) return;
    const chips = [].concat(p.specialites.map(function (s) { return h('button', { type: 'button', class: 'chip-btn small', onClick: function () { lib.specialite = s; syncFilters(); run(doSearch); } }, s); }));
    box.append(
      h('div', { class: 'lib-head-top' },
        h('div', null,
          h('div', { class: 'lib-kind k-' + p.section }, p.label || p.section),
          h('h1', { class: 'lib-title' }, p.title)),
        h('div', { class: 'lib-head-actions' },
          h('button', { type: 'button', class: 'btn small', title: 'Page précédente', 'aria-label': 'Page précédente', disabled: lib.pos <= 0 ? '' : null, onClick: function () { go(-1); } }, '←'),
          h('button', { type: 'button', class: 'btn small', title: 'Page suivante', 'aria-label': 'Page suivante', disabled: lib.pos >= lib.history.length - 1 ? '' : null, onClick: function () { go(1); } }, '→'),
          h('button', { type: 'button', class: 'btn small' + (isFav(p.id) ? ' primary' : ''), 'data-act': 'fav', onClick: function () { toggleFav(p.id); } }, isFav(p.id) ? '★ Favori' : '☆ Favori'),
          h('button', { type: 'button', class: 'btn small', 'data-act': 'expand', onClick: function () { toggleAll(true); } }, 'Tout déplier'),
          h('button', { type: 'button', class: 'btn small', 'data-act': 'collapse', onClick: function () { toggleAll(false); } }, 'Tout replier'),
          h('button', { type: 'button', class: 'btn small', onClick: function () { window.print(); } }, 'Imprimer'))),
      h('div', { class: 'lib-meta' }, chips,
        p.lastmod ? h('span', { class: 'lib-date' }, 'Mise à jour du contenu : ' + A.fmtDate(String(p.lastmod).slice(0, 10))) : null,
        (p.sources && p.sources.length) ? h('span', { class: 'lib-date' }, 'Sources : ' + p.sources.slice(0, 4).join(', ')) : null));
  }
  function toggleAll(open) {
    lib.ui.content.querySelectorAll('.collapse').forEach(function (c) { if (c.querySelector && !c.closest('.modal')) setCollapse(c, open); });
  }
  function renderToc() {
    const p = lib.current;
    const box = lib.ui.toc;
    box.textContent = '';
    if (!p || !p.headings || p.headings.length < 3) { box.hidden = true; return; }
    box.hidden = false;
    box.append(h('div', { class: 'toc-title' }, 'Sommaire'));
    p.headings.forEach(function (hd) {
      box.append(h('button', { type: 'button', class: 'toc-item l' + hd.level, onClick: function () { scrollToAnchor(lib.ui.content, hd.id); } }, hd.text));
    });
  }
  function syncFilters() {
    if (lib.ui.spec) lib.ui.spec.value = lib.specialite;
    if (lib.ui.tagSel) lib.ui.tagSel.value = lib.tag;
    if (lib.ui.fav) lib.ui.fav.classList.toggle('on', lib.onlyFav);
    if (lib.ui.search) lib.ui.search.value = lib.q;
    if (lib.ui.clear) lib.ui.clear.hidden = !(lib.q || lib.specialite || lib.tag || lib.section || lib.onlyFav);
  }

  function applyPage(page, anchor) {
    const c = lib.ui.content;
    // Retirer les anciens scripts de fiche
    document.querySelectorAll('script[data-lib-script]').forEach(function (s) { s.remove(); });
    c.textContent = '';
    c.scrollTop = 0;
    const body = h('div', { class: 'lib-body' });
    body.innerHTML = page.html;
    c.append(body);
    body.querySelectorAll('[data-style]').forEach(function (n) { n.style.cssText = n.getAttribute('data-style'); });
    body.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () {
        const note = h('span', { class: 'img-missing' }, 'Image non disponible hors ligne' + (img.alt ? ' : ' + img.alt : ''));
        img.replaceWith(note);
      });
      if (/^https?:/.test(img.getAttribute('src') || '')) { img.dispatchEvent(new Event('error')); }
    });
    body.querySelectorAll('table').forEach(function (t) {
      if (!t.parentElement.classList.contains('table-wrap') && !t.parentElement.classList.contains('data-table-wrap')) {
        const w = h('div', { class: 'table-wrap' });
        t.replaceWith(w); w.append(t);
      }
    });
    c.onclick = null;
    if (!c.__bound) { c.addEventListener('click', onContentClick); c.__bound = true; }
    lib.ui.attr.hidden = false;
    renderMermaid(body);
    const after = function () { if (anchor) scrollToAnchor(c, anchor); };
    if (page.scriptFile) {
      prepareVendor().then(function () {
        const s = document.createElement('script');
        s.src = '../library/' + page.scriptFile;
        s.setAttribute('data-lib-script', '1');
        s.onload = after;
        document.head.append(s);
      }).catch(function (e) { A.notify(e.message, true); });
    } else after();
  }

  async function openPage(id, anchor, noHistory) {
    if (lib.current && lib.current.id === id && anchor) { scrollToAnchor(lib.ui.content, anchor); return; }
    const page = await api.libraryPage(id);
    lib.current = page;
    if (!noHistory) {
      lib.history = lib.history.slice(0, lib.pos + 1);
      lib.history.push({ id: id });
      lib.pos = lib.history.length - 1;
    }
    pushRecent(id);
    lib.ui.reader.classList.add('has-page');
    lib.ui.placeholder.hidden = true;
    renderReaderHead();
    renderToc();
    applyPage(page, anchor);
    document.querySelectorAll('.lib-item').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-id') === id); });
  }
  function go(delta) {
    const np = lib.pos + delta;
    if (np < 0 || np >= lib.history.length) return;
    lib.pos = np;
    run(function () { return openPage(lib.history[np].id, null, true); });
  }

  /* ---------- Page « À propos » ---------- */
  function showAbout() {
    const s = lib.status.source || {};
    const body = h('div', { class: 'about' },
      h('p', null, 'Cette bibliothèque reprend le contenu du projet libre ', h('strong', null, 'RecoMédicales'), ' (recommandations résumées pour la médecine générale), hors ligne.'),
      h('p', null, 'Source : ' + (s.url || 'recomedicales.fr') + ' · dépôt ' + (s.depot || '')),
      h('p', null, 'Licence du contenu : ' + (s.licence || 'CC BY-NC 4.0') + '. Usage non commercial.'),
      h('p', null, (s.autorisation || '')),
      h('p', null, 'Copie figée le ' + (s.construit ? A.fmtDate(s.construit) : '?') + ' : ' + lib.status.count + ' pages (' +
        Object.keys(lib.status.bySection).map(function (k) { return lib.status.bySection[k] + ' ' + k; }).join(', ') + '). Les mises à jour se font en remplaçant cette copie.'),
      h('p', { class: 'warn-text' }, 'Aide à la décision, ne remplace pas le jugement du médecin ni les recommandations officielles.'));
    A.openModal('À propos de la bibliothèque', body, [{ label: 'Fermer', primary: true }]);
  }

  /* ---------- Construction de la vue ---------- */
  async function build(container) {
    container.textContent = '';
    if (!lib.status.available) {
      container.append(h('div', { class: 'placeholder' }, h('h2', null, 'Bibliothèque non installée'), h('p', null, 'Les fichiers de la bibliothèque sont absents de cette installation.')));
      return;
    }
    lib.ui = {};
    const search = h('input', { type: 'search', class: 'lib-search', placeholder: 'Rechercher une fiche, un score, un mot du texte...', 'aria-label': 'Rechercher dans la bibliothèque', autocomplete: 'off' });
    search.addEventListener('input', function () {
      lib.q = search.value;
      syncFilters();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () { run(doSearch); }, 160);
    });
    const spec = h('select', { 'aria-label': 'Spécialité' }, h('option', { value: '' }, 'Toutes les spécialités'),
      lib.facets.specialites.map(function (s) { return h('option', { value: s.name }, s.name + ' (' + s.count + ')'); }));
    spec.addEventListener('change', function () { lib.specialite = spec.value; syncFilters(); run(doSearch); });
    const tagSel = h('select', { 'aria-label': 'Mot-clé' }, h('option', { value: '' }, 'Tous les mots-clés'),
      lib.facets.tags.map(function (s) { return h('option', { value: s.name }, s.name + ' (' + s.count + ')'); }));
    tagSel.addEventListener('change', function () { lib.tag = tagSel.value; syncFilters(); run(doSearch); });
    const fav = h('button', { type: 'button', class: 'chip-btn', onClick: function () { lib.onlyFav = !lib.onlyFav; syncFilters(); renderResults(); } }, '★ Favoris');
    const clear = h('button', { type: 'button', class: 'chip-btn', hidden: true, onClick: function () { lib.q = ''; lib.section = ''; lib.specialite = ''; lib.tag = ''; lib.onlyFav = false; syncFilters(); renderChips(); run(doSearch); } }, 'Effacer les filtres');
    lib.ui.search = search; lib.ui.spec = spec; lib.ui.tagSel = tagSel; lib.ui.fav = fav; lib.ui.clear = clear;
    lib.ui.sections = h('div', { class: 'segs', role: 'tablist' });
    lib.ui.list = h('div', { class: 'lib-list' });
    lib.ui.count = h('span', { class: 'lib-count' });
    const left = h('aside', { class: 'lib-left' },
      h('div', { class: 'lib-tools' }, search, lib.ui.sections, h('div', { class: 'lib-selects' }, spec, tagSel),
        h('div', { class: 'lib-row' }, fav, clear, h('span', { class: 'spacer' }), lib.ui.count)),
      lib.ui.list);

    lib.ui.head = h('div', { class: 'lib-head' });
    lib.ui.toc = h('nav', { class: 'lib-toc', 'aria-label': 'Sommaire', hidden: true });
    lib.ui.content = h('article', { class: 'lib-content', tabindex: '0' });
    lib.ui.attr = h('footer', { class: 'lib-attr', hidden: true },
      'Contenu RecoMédicales (CC BY-NC 4.0), copie hors ligne. ', h('button', { type: 'button', class: 'link', onClick: showAbout }, 'À propos et licence'));
    lib.ui.placeholder = h('div', { class: 'placeholder lib-placeholder' },
      h('h2', null, 'Bibliothèque médicale'),
      h('p', null, lib.status.count + ' fiches, scores, outils et articles, hors ligne.'),
      h('button', { type: 'button', class: 'btn', onClick: showAbout }, 'À propos et licence'));
    lib.ui.reader = h('section', { class: 'lib-reader' }, lib.ui.placeholder, lib.ui.head,
      h('div', { class: 'lib-scroll' }, h('div', { class: 'lib-doc' }, lib.ui.content, lib.ui.attr), lib.ui.toc));
    container.append(h('div', { class: 'lib-wrap' }, left, lib.ui.reader));
    document.addEventListener('keydown', onKey);
    renderChips();
    syncFilters();
    await doSearch();
    if (lib.current) { renderReaderHead(); renderToc(); applyPage(lib.current); lib.ui.placeholder.hidden = true; lib.ui.reader.classList.add('has-page'); }
  }
  function onKey(e) {
    if (A.state.view !== 'library') { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Escape' && lib.ui.content && lib.ui.content.querySelector('.modal.show')) { closeModals(lib.ui.content); return; }
    if (e.key === 'f' && (e.metaKey || e.ctrlKey) && lib.ui.search) { e.preventDefault(); lib.ui.search.focus(); lib.ui.search.select(); }
  }

  async function openLibrary(id, anchor) {
    if (A.state.view !== 'library') {
      if (!A.confirmDiscard()) return;
      A.state.view = 'library';
      document.querySelector('.layout').classList.add('lib-mode');
      if (A.ui.libBtn) A.ui.libBtn.classList.add('on');
      if (!lib.status) {
        lib.status = await api.libraryStatus();
        if (lib.status.available) { lib.facets = await api.libraryFacets(); lib.prefs = await api.libraryPrefs(); }
      }
      A.ui.mainEl.textContent = '';
      A.ui.mainEl.classList.add('lib-main');
      await build(A.ui.mainEl);
    }
    if (id) await openPage(id, anchor);
    else if (lib.ui.search) lib.ui.search.focus();
  }
  function closeLibrary() {
    if (A.state.view !== 'library') return;
    A.state.view = null;
    document.removeEventListener('keydown', onKey);
    document.querySelectorAll('script[data-lib-script]').forEach(function (s) { s.remove(); });
    document.body.classList.remove('lib-modal-open');
    document.querySelector('.layout').classList.remove('lib-mode');
    if (A.ui.libBtn) A.ui.libBtn.classList.remove('on');
    A.ui.mainEl.classList.remove('lib-main');
  }

  A.actions.openLibrary = openLibrary;
  A.actions.closeLibrary = closeLibrary;
  /* Fiche affichée dans une fenêtre contextuelle, sans quitter la consultation ni perdre les modifications */
  A.actions.libraryPopup = async function (id) {
    const page = await api.libraryPage(id);
    const body = h('div', { class: 'lib-body lib-popup' });
    body.innerHTML = page.html;
    body.querySelectorAll('[data-style]').forEach(function (n) { n.style.cssText = n.getAttribute('data-style'); });
    body.querySelectorAll('img').forEach(function (img) { img.addEventListener('error', function () { img.replaceWith(h('span', { class: 'img-missing' }, 'Image non disponible hors ligne')); }); });
    body.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });
    A.openModal(page.title || 'Fiche', h('div', { class: 'lib-doc' }, body), [
      { label: 'Fermer', primary: true, onClick: function (close) { close(); } },
      { label: 'Ouvrir dans la bibliothèque', onClick: function (close) { close(); A.run(function () { return openLibrary(id); }); } },
    ], { wide: true });
  };
  A.actions.libraryPage = function (id, anchor) { return openLibrary(id, anchor); };
  if (window.__DM_TEST__) window.__lib = lib;
})();
