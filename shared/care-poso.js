/* Posologies lisibles par le moteur : chaque proposition de prescription est ramenée à une écriture que l'ordonnance comprend.
 * Quand la posologie complète ne tient pas dans une ligne (schémas en plusieurs phases, rythmes hebdomadaires), on garde la première phase
 * lisible et le texte complet part dans les consignes de la ligne (posoPartial). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./posology'));
  else factory(root.DMCare, root.DMPoso);
})(typeof self !== 'undefined' ? self : this, function (C, P) {
  'use strict';
  if (!C || !P || C._poso) return C;
  C._poso = true;
  const ok = function (s) { try { return P.parse(s, { defaultUnit: 'comprimé' }).ok; } catch (e) { return false; } };
  const SLOT = { 'le soir': 'S', 'le matin': 'M', 'au coucher': 'C', 'a midi': 'D', 'à midi': 'D' };
  const LB = '(?<![A-Za-zÀ-ÿ])';
  function rewrite(s) {
    let t = String(s).replace(/\s+/g, ' ').trim(), lossy = false;
    const lose = function (re, by) { t = t.replace(re, function () { lossy = true; return by; }); };
    t = t.replace(new RegExp(LB + '(\\d+) à (\\d+) jours', 'g'), function (m, a) { lossy = true; return a + ' jours'; });
    lose(new RegExp(LB + 'au long cours'), 'pendant 3 mois');
    t = t.replace(/\b(\d+)\s*(?:cp|comprimés?|gélules?)(?![A-Za-zÀ-ÿ])/g, '$1');
    t = t.replace(/\b(\d+(?:[,.]\d+)?)\s*x\s*1\/j (le soir|le matin|au coucher)/g, function (m, q, w) { return q + ' ' + SLOT[w]; });
    t = t.replace(/\s*(?:pendant|au cours d(?:es|u)) (?:les |le )?(?:repas|petit-déjeuner)/g, '');
    lose(/\s*pendant les règles/, '');
    lose(/,?\s*\d+ minutes avant le repas/, '');
    t = t.replace(/\b(IM|SC|IV)\b\s*/g, '').replace(/\bpar jour\b/g, 'x 1/j').replace(/\s+/g, ' ').trim();
    const prn = new RegExp(LB + '(si (fièvre ou douleur|douleur ou fièvre|douleur|fièvre|gêne|besoin)|à la demande)(?![A-Za-zÀ-ÿ])', 'g');
    if (prn.test(t)) t = t.replace(prn, '').replace(/,.*$/, '').trim() + ' SB';
    if (/\/kg|mg\/j|mg soit/.test(t)) return null;
    if (ok(t)) return { v: t, lossy: lossy };
    const pre = t.match(/^(\d+(?:[,.]\d+)?) (bouffées?|gouttes?|sachets?|ampoules?|injections?) pendant (\d+ (?:jours?|semaines?|mois))$/);
    if (pre) { const c = pre[1] + ' ' + pre[2] + (/^bouff/.test(pre[2]) ? ' SB' : ' x 1/j') + ' pendant ' + pre[3]; if (ok(c)) return { v: c, lossy: /^bouff/.test(pre[2]) }; }
    if (/ puis /.test(t)) { const first = t.split(' puis ')[0].trim(); const f2 = ok(first) ? first : (ok(first + ' x 1/j') ? first + ' x 1/j' : null); if (f2) return { v: f2, lossy: true }; }
    if (/dose unique|prise unique|unique/.test(t)) { const q = (t.match(/^(\d+(?:[,.]\d+)?)/) || [, '1'])[1]; const u = q + ' x 1/j pendant 1 jours'; if (ok(u)) return { v: u, lossy: false }; }
    const m = t.match(/^(\d+(?:[,.]\d+)?)\s*([A-Za-zÀ-ÿ]+)?\s*(?:x\s*)?(?:1|par)?\s*\/?\s*(?:j|jour)?(?: (?:pendant )?(\d+) (jours?|semaines?|mois))?/);
    if (m && /\/j|par jour|pendant \d|^\d+(?:[,.]\d+)? \w+ pendant/.test(t)) {
      const unit = m[2] && !/^(x|pendant|SB)$/.test(m[2]) ? ' ' + m[2] : '';
      const d = m[3] ? ' pendant ' + m[3] + ' ' + m[4] : '';
      const c = m[1] + unit + ' x 1/j' + d; if (ok(c)) return { v: c, lossy: true };
      const c2 = m[1] + ' x 1/j' + d; if (ok(c2)) return { v: c2, lossy: true };
    }
    if (/^\d+(?:[,.]\d+)? ?(bouffées?|gouttes?|sachets?|ampoules?|injections?)? pendant \d+ (jours?|semaines?|mois)$/.test(t)) { const c = t.replace(' pendant', ' x 1/j pendant'); if (ok(c)) return { v: c, lossy: true }; }
    return null;
  }
  C.normPoso = function (rx) {
    if (!rx || !rx.posoInput || rx.kind === 'free' || rx.free) return rx;
    if (ok(rx.posoInput)) return rx;
    const r = rewrite(rx.posoInput);
    rx.posoOriginal = rx.posoInput;
    if (r) { rx.posoInput = r.v; if (r.lossy) rx.posoPartial = true; }
    else { rx.posoInput = ''; rx.posoPartial = true; }
    return rx;
  };
  C.addRxNote(function (ctx, rx) { C.normPoso(rx); });
  return C;
});
