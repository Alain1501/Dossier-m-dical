/*
 * Coût approximatif d'une ordonnance de médicaments selon la couverture du patient.
 * Prix et taux de remboursement : base officielle des médicaments (prix par boîte, hors honoraires de dispensation).
 * Estimation seulement : le montant réel dépend de la pharmacie, de la franchise annuelle et du contrat de complémentaire.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMRxCost = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FRANCHISE_BOITE = 0.5;
  const nrm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  const r2 = function (n) { return Math.round(n * 100) / 100; };

  /* Situation de couverture d'après l'onglet administratif. */
  function coverageOf(admin) {
    const a = admin || {};
    const regime = nrm(a.regime), aide = nrm(a.aide);
    const mut = !!(a.mutuelleName && String(a.mutuelleName).trim());
    if (aide === 'ame') return { kind: 'ame', label: 'AME', mutuelle: false };
    if (aide === 'c2s') return { kind: 'c2s', label: 'C2S (complémentaire santé solidaire)', mutuelle: true };
    if (/aucune couverture/.test(regime) || /sans droits/.test(aide)) return { kind: 'none', label: 'Aucune couverture (sans droits ouverts)', mutuelle: false };
    if (regime === 'etranger') return { kind: 'none', label: 'Régime « étranger » sans AME : droits non ouverts', mutuelle: false };
    if (!regime) return { kind: 'unknown', label: 'Couverture non renseignée', mutuelle: mut };
    return { kind: 'regime', label: a.regime + (mut ? ' + ' + a.mutuelleName : ' sans complémentaire'), mutuelle: mut };
  }

  function rateOf(pres) {
    if (!pres || pres.rate == null || pres.rate === '') return 0;
    const m = /(\d+)/.exec(String(pres.rate));
    return m ? Number(m[1]) / 100 : 0;
  }

  /* Coût d'une ligne : total public, part de l'assurance maladie, reste à charge. */
  function lineCost(l, cov) {
    if (l.kind !== 'drug' || !l.drug || !l.drug.pres || l.drug.pres.price == null) return { known: false, reason: l.kind === 'drug' ? 'prix non disponible' : 'ligne libre' };
    const boxes = l.boxes > 0 ? l.boxes : 1;
    const boxesKnown = l.boxes > 0;
    const unit = l.drug.pres.price;
    const total = r2(unit * boxes);
    let rate = rateOf(l.drug.pres);
    const notes = [];
    if (!boxesKnown) notes.push('nombre de boîtes non calculé : 1 boîte retenue');
    if (rate === 0) notes.push('médicament non remboursable : à la charge du patient');
    let ins = 0, patient = total, mutPart = 0;
    const out = { known: true, unit: unit, boxes: boxes, total: total, rate: rate, reimbursable: rate > 0 };
    if (cov.kind === 'none') { patient = total; notes.push('sans couverture : prix plein'); }
    else if (cov.kind === 'ame' || cov.kind === 'c2s') {
      if (rate > 0) { ins = total; patient = 0; notes.push(cov.kind === 'ame' ? 'AME : pris en charge à 100 % (hors dépassement)' : 'C2S : pris en charge à 100 %, sans avance'); }
      else if (cov.kind === 'ame') notes.push('AME : les produits non remboursables restent à la charge du patient');
    } else {
      const aldRate = l.ald && rate > 0 ? 1 : rate;
      if (l.ald && rate > 0) notes.push('ALD : exonération du ticket modérateur');
      ins = r2(Math.max(0, total * aldRate - (aldRate > 0 && !l.ald ? FRANCHISE_BOITE * boxes : (aldRate > 0 ? FRANCHISE_BOITE * boxes : 0))));
      patient = r2(total - ins);
      const franchise = aldRate > 0 ? r2(FRANCHISE_BOITE * boxes) : 0;
      // part que la complémentaire prend habituellement : le ticket modérateur, jamais la franchise ni le non remboursable
      mutPart = aldRate > 0 && aldRate < 1 ? r2(total * (1 - aldRate)) : 0;
      out.afterMutuelle = r2(patient - mutPart);
      out.franchise = franchise;
      if (cov.kind === 'unknown') notes.push('couverture non renseignée : estimation avec le régime général');
    }
    out.insurer = ins; out.patient = patient; out.mutuelle = mutPart;
    out.notes = notes;
    return out;
  }

  /* rx : ordonnance (lignes avec drug.pres, boxes, ald). alts : { idLigne : { cis, name, price, saving } } facultatif. */
  function costRx(rx, admin, alts) {
    const cov = coverageOf(admin);
    const lines = {};
    let total = 0, ins = 0, pat = 0, mut = 0, after = 0, unknown = 0, nonReimb = 0;
    (rx.lines || []).forEach(function (l) {
      const c = lineCost(l, cov);
      if (alts && alts[l.id]) c.alt = alts[l.id];
      lines[l.id] = c;
      if (!c.known) { unknown++; return; }
      total += c.total; ins += c.insurer; pat += c.patient; mut += c.mutuelle;
      after += c.afterMutuelle != null ? c.afterMutuelle : c.patient;
      if (!c.reimbursable) nonReimb += c.total;
    });
    const tips = [];
    if (cov.kind === 'none') tips.push('Aucun droit ouvert : le patient paie le prix plein. Privilégier génériques et médicaments peu coûteux, et orienter vers l\'ouverture de droits (PUMa, AME, C2S) avec l\'assistante sociale ou la PASS.');
    if (cov.kind === 'ame' && nonReimb > 0) tips.push('Sous AME, ' + r2(nonReimb).toFixed(2).replace('.', ',') + ' € de produits non remboursables restent à sa charge : chercher une alternative remboursée.');
    if (cov.kind === 'regime' && !cov.mutuelle) tips.push('Pas de complémentaire : vérifier l\'éligibilité à la C2S.');
    return { coverage: cov, lines: lines, total: r2(total), insurer: r2(ins), patient: r2(pat), mutuelle: r2(mut), afterMutuelle: r2(after), unknownLines: unknown, tips: tips,
      note: 'Estimation sur les prix de la base officielle, hors honoraires de dispensation (environ 1 € par boîte) et hors franchise annuelle plafonnée. Remboursement à vérifier sur ameli.fr.' };
  }

  /* Ordre de grandeur des autres ordonnances (hors base de prix, à vérifier). Tarifs de secteur 1 arrondis. */
  const ESTIM = [
    [/scanner|\btdm\b|uroscanner/, 80, 150, 'imagerie'], [/\birm\b/, 90, 130, 'imagerie'],
    [/echo|doppler/, 35, 70, 'imagerie'], [/radiograph|\brx\b|mammograph/, 20, 50, 'imagerie'],
    [/\becg\b|electrocardiogramme/, 14, 20, 'imagerie'], [/spirometrie|\befr\b/, 25, 40, 'imagerie'], [/osteodensitometrie|\bdxa\b/, 30, 45, 'imagerie'],
    [/.*/, 5, 40, 'imagerie'],
  ];
  const BIO_PAR_ANALYSE = [2, 12];

  function estimateOrder(o, admin) {
    const cov = coverageOf(admin);
    let lo = 0, hi = 0, unit = '';
    if (o.type === 'bio') { lo = o.items.length * BIO_PAR_ANALYSE[0]; hi = o.items.length * BIO_PAR_ANALYSE[1]; unit = 'selon les analyses (cotation NABM)'; }
    else if (o.type === 'imagerie') {
      o.items.forEach(function (it) { const t = nrm(it.label); const e = ESTIM.find(function (x) { return x[0].test(t); }); lo += e[1]; hi += e[2]; });
    } else if (o.type === 'kine') {
      const n = o.items.reduce(function (s, it) { return s + (Number(it.sessions) || 10); }, 0);
      lo = n * 16; hi = n * 20; unit = 'séance à environ 16 à 20 €';
    } else if (o.type === 'ide') { lo = o.items.length * 4; hi = o.items.length * 15; unit = 'par passage, hors indemnités de déplacement'; }
    else return null;
    const rate = o.type === 'imagerie' ? 0.7 : 0.6;
    let share = null, text;
    if (cov.kind === 'none') text = 'Aucune couverture : montant à la charge du patient.';
    else if (cov.kind === 'ame' || cov.kind === 'c2s') text = (cov.kind === 'ame' ? 'AME' : 'C2S') + ' : pris en charge à 100 % au tarif de la sécurité sociale' + (o.type === 'ide' || o.type === 'kine' ? ' (soins à domicile ou kiné : entente préalable éventuelle).' : ' (hors dépassements).');
    else if (o.ald) text = 'ALD : pris en charge à 100 % pour l\'affection concernée.';
    else text = 'Assurance maladie ' + Math.round(rate * 100) + ' %, le reste à la charge du patient ou de sa complémentaire' + (cov.mutuelle ? '.' : ' (pas de complémentaire notée).');
    return { low: r2(lo), high: r2(hi), unit: unit, coverage: cov, text: text, approx: true, note: 'Ordre de grandeur hors base de prix, à vérifier (tarifs conventionnels de secteur 1, dépassements non inclus).' };
  }

  return { coverageOf: coverageOf, lineCost: lineCost, costRx: costRx, estimateOrder: estimateOrder };
});
