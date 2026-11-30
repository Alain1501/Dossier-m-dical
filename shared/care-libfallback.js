/*
 * Filet de sécurité : si le motif correspond au titre d'une fiche de la bibliothèque qui n'est reliée à aucune
 * situation, la fiche est proposée en lien afin que la conduite à tenir détaillée reste accessible.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(require('./care'), require('./lib-titles')); }
  else factory(root.DMCare, root.DMLibTitles);
})(typeof self !== 'undefined' ? self : this, function (C, TITLES) {
  'use strict';
  if (!C || !TITLES || C._libFallback) return C;
  C._libFallback = true;
  let covered = null;
  function coveredSet() {
    if (covered) return covered;
    covered = {};
    const S = C._registry.SITUATIONS;
    (Array.isArray(S) ? S : Object.keys(S).map(function (k) { return S[k]; })).forEach(function (s) { if (s && s.lib) covered[String(s.lib).replace(/^recommandations\//, '')] = true; });
    return covered;
  }
  C.addRule({
    id: 'lib-fallback', lib: null,
    run: function (ctx, K) {
      const m = (ctx.motifText || '').replace(/-/g, ' ');
      if (m.length < 5) return;
      const cov = coveredSet();
      let n = 0;
      Object.keys(TITLES).forEach(function (slug) {
        if (n >= 3 || cov[slug]) return;
        const hit = TITLES[slug].some(function (t) { return t.length >= 6 && (' ' + m + ' ').indexOf(' ' + t.replace(/-/g, ' ') + ' ') >= 0; });
        if (!hit) return;
        n++;
        K.info('Fiche RecoMédicales liée au motif', 'Ouvrir la fiche « ' + TITLES[slug][0] + ' » pour la conduite à tenir détaillée.', { key: 'libfb-' + slug, because: 'motif : ' + m, lib: 'recommandations/' + slug, libLabel: TITLES[slug][0] });
      });
    },
  });
  return C;
});
