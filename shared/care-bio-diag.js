/*
 * Diagnostic à partir du laboratoire : un résultat anormal déclenche la conduite de la fiche correspondante,
 * sans qu'un motif de consultation soit saisi. Chaque item renvoie à la fiche d'origine.
 * Seuils issus des fiches RecoMédicales ; à valider par le médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._bioDiag) return C;
  C._bioDiag = true;
  const R = 'recommandations/';
  const norm = C.norm;
  const fmt = function (v) { return String(Math.round(v * 100) / 100).replace('.', ','); };
  const pos = function (r) { return !!r && /posit|reactif|detecte|presen/.test(norm(r.qual || '')) && !/non reactif|indetect|non detecte/.test(norm(r.qual || '')); };
  const src = function (r) { return r.label + ' du ' + C.frDate(r.date); };

  C.addRule({
    id: 'bio-diag', lib: null,
    run: function (ctx, K) {
      const recent = function (code, months) { const r = ctx.bio(code); return r && r.months != null && r.months <= (months || 12) ? r : null; };
      const man = function (list) { return list.every(function (t) { return !ctx.has(t) && !ctx.hadPast(t); }); };
      const add = function (label, tag, extra) { return { type: 'antecedent', category: 'Médical', label: label, status: 'Actif', start: String(ctx.today).slice(0, 4) }; };

      // Hypercalcémie (calcémie corrigée par l'albumine)
      const ca = recent('ca', 6);
      if (ca && ca.value != null) {
        const alb = recent('alb', 6);
        const corr = alb && alb.value != null ? ca.value + 0.025 * (40 - alb.value) : ca.value;
        if (corr > 2.6) K.alert(corr > 3 ? 'danger' : 'warning', 'Hypercalcémie : calcémie ' + (alb ? 'corrigée ' : '') + fmt(corr) + ' mmol/L', (corr > 3 ? 'Plus de 3 mmol/L : urgence vitale, ECG, hydratation, hospitalisation. ' : 'Entre 2,6 et 3 mmol/L asymptomatique : bilan ambulatoire. ') + 'PTH, phosphorémie, créatininémie, vitamine D ; rechercher hyperparathyroïdie primaire (première cause), cancer, médicaments (thiazidique, lithium, vitamine D, calcium)' + (ctx.takes('thiazidique') ? ' : thiazidique en cours' : '') + '.', { because: src(ca), key: 'diag-ca', lib: R + 'hypercalcemie', libLabel: 'Hypercalcémie' });
      }
      // Hyperferritinémie
      const fe = recent('ferr', 12);
      if (fe && fe.value != null && fe.value > (ctx.female ? 200 : 300)) {
        const cst = recent('cst', 12);
        K.alert('warning', 'Hyperferritinémie : ' + fmt(fe.value) + ' µg/L', 'Causes fréquentes : syndrome métabolique, alcool, inflammation, transfusions, hémochromatose HFE. Bilan : NFS, CRP, bilan hépatique et lipidique, glycémie, CPK ; si négatif, coefficient de saturation de la transferrine à jeun' + (cst ? ' (déjà dosé : ' + fmt(cst.value) + ' %' + (cst.value > (ctx.female ? 45 : 50) ? ', supérieur au seuil de 45 % chez la femme et 50 % chez l\'homme : avis hépato-gastroentérologique et génétique' : '') + ')' : '') + '. Pas de supplémentation en fer.', { because: src(fe), key: 'diag-ferr', lib: R + 'hyperferritinemie', libLabel: 'Hyperferritinémie' });
      }
      // Polyglobulie
      const ht = recent('ht', 6);
      if (ht && ht.value != null && ht.value > (ctx.female ? 48 : 52)) K.alert('warning', 'Polyglobulie : hématocrite ' + fmt(ht.value) + ' %', 'Confirmer à distance, rechercher tabac, apnées du sommeil, hypoxie, testostérone, tumeur ; maladie de Vaquez si persistance après 50 ans. Bilan : NFS, frottis, ferritine, bilan rénal et hépatique, calcémie, EPO ; avis hématologique.', { because: src(ht), key: 'diag-ht', lib: R + 'polyglobulie', libLabel: 'Polyglobulie' });
      // Éosinophilie
      const eo = recent('pne', 6);
      if (eo && eo.value != null && eo.value >= 0.5) K.alert(eo.value > 1.5 ? 'warning' : 'info', (eo.value > 1.5 ? 'Hyperéosinophilie : ' : 'Éosinophilie : ') + fmt(eo.value) + ' G/L', 'Causes fréquentes : atopie et parasitoses (helminthes). Sans atopie franche : NFS répétées, CRP, frottis, bilans hépatique et rénal, bilan parasitaire ; traitement d\'épreuve antihelminthique puis contrôle (albendazole 400 mg/j 1 à 3 jours puis à J15). Persistance : hématologue ou interniste.', { because: src(eo), key: 'diag-eos', lib: R + 'hypereosinophilie', libLabel: 'Hyperéosinophilie' });
      // Gamma-GT
      const gg = recent('ggt', 12);
      if (gg && gg.flag === 'high') K.info('Gamma-GT élevées : ' + fmt(gg.value) + ' UI/L', 'Causes : alcool, médicaments, stéatose métabolique, maladies hépatiques et biliaires. Bilan : NFS, bilan hépatique, ferritine, AgHBs, sérologie VHC, glycémie à jeun, bilan lipidique, échographie abdominale. Si bilan négatif : contrôle semestriel du bilan hépatique pendant 1 à 2 ans.', { because: src(gg), key: 'diag-ggt', lib: R + 'augmentation-gamma-gt', libLabel: 'Gamma-GT augmentées' });
      // Triglycérides
      const tg = recent('tg', 12);
      if (tg && tg.value != null && tg.value > 2) K.alert(tg.value > 8.8 ? 'danger' : 'warning', 'Hypertriglycéridémie : ' + fmt(tg.value) + ' g/L', (tg.value > 8.8 ? 'Plus de 8,8 g/L : risque de pancréatite aiguë, avis spécialisé rapide. ' : '') + 'Évaluation du risque cardiovasculaire, mesures diététiques (régime méditerranéen, alcool et sucres réduits), TSH, créatinine, ALAT, CPK. Statine si triglycérides persistants au-delà de 2 g/L ; les fibrates ne réduisent pas le LDL.', { because: src(tg), key: 'diag-tg', lib: R + 'hypertriglyceridemie', libLabel: 'Hypertriglycéridémie' });
      // PSA selon l'âge
      const psa = recent('psa', 24);
      if (psa && psa.value != null && ctx.male && ctx.years >= 40) {
        const v = psa.value;
        const low = ctx.years < 50 ? 1 : 2;
        let msg, sev = 'info';
        if (v > 10) { msg = 'PSA > 10 µg/L : avis urologique.'; sev = 'warning'; }
        else if (v >= 3) { msg = 'PSA de 3 à 10 µg/L : refaire le dosage à 4 semaines (fluctuations de 15 %) ; si le second dosage reste entre 3 et 20, avis urologique (score et IRM prostatique).'; sev = 'warning'; }
        else if (v >= low) msg = 'PSA entre ' + low + ' et 3 µg/L : répéter le dosage à 2 ans, toucher rectal.';
        else msg = 'PSA bas pour l\'âge (< ' + low + ' µg/L) : répéter à 8 ans.';
        K.info('PSA ' + fmt(v) + ' µg/L : conduite à tenir', msg + ' Toute anomalie au toucher rectal impose un avis urologique. Détection proposée après information éclairée.', { because: src(psa), key: 'diag-psa', severity: sev, lib: R + 'cancer-prostate', libLabel: 'Cancer de la prostate' });
      }
      // Sérologies et antécédents à ajouter
      const vih = ctx.bio('vih');
      if (pos(vih)) {
        K.alert('danger', 'Sérologie VIH positive', 'Confirmer sur un second prélèvement (charge virale), orienter vers l\'infectiologue en urgence relative, annonce adaptée. Maladie à signalement obligatoire et ALD n° 7. Dépister les partenaires, bilan des autres IST, vaccinations.', { because: src(vih), key: 'diag-vih', lib: R + 'vih-sida', libLabel: 'VIH' });
        if (man(['vih'])) K.info('Antécédent à ajouter ? Infection VIH', 'Sérologie positive notée au dossier sans antécédent correspondant.', { because: src(vih), key: 'diag-vih-atcd', suggest: add('Infection VIH') });
      }
      const hbs = ctx.bio('aghbs');
      if (pos(hbs)) {
        K.alert('warning', 'AgHBs positif', 'Hépatite B : ADN du VHB, ALAT, AgHBe, fibrose non invasive, sérologies VHC, VIH et delta, avis hépatologique, vaccination de l\'entourage. L\'hépatite B aiguë est à signalement obligatoire. ALD n° 6 si hépatite active.', { because: src(hbs), key: 'diag-vhb', lib: R + 'hepatite-b', libLabel: 'Hépatite B' });
        if (man(['hepatite-b'])) K.info('Antécédent à ajouter ? Hépatite B', 'AgHBs positif sans antécédent correspondant.', { because: src(hbs), key: 'diag-vhb-atcd', suggest: add('Hépatite B chronique') });
      }
      const vhc = ctx.bio('vhc');
      if (pos(vhc)) {
        K.alert('warning', 'Sérologie VHC positive', 'Demander l\'ARN du VHC : positif, hépatite C active guérissable (antiviral à action directe 8 à 12 semaines, prescriptible par tout médecin hors cirrhose et co-infection). Dépister VHB et VIH, mesurer la fibrose, ALD n° 6.', { because: src(vhc), key: 'diag-vhc', lib: R + 'hepatite-c', libLabel: 'Hépatite C' });
        if (man(['hepatite-c'])) K.info('Antécédent à ajouter ? Hépatite C', 'Sérologie VHC positive sans antécédent correspondant.', { because: src(vhc), key: 'diag-vhc-atcd', suggest: add('Hépatite C') });
      }
      const sy = ctx.bio('syph');
      if (pos(sy)) K.alert('warning', 'Sérologie syphilis positive', 'Distinguer syphilis active et cicatrice sérologique : TPHA/VDRL, examen clinique, antécédent de traitement. Syphilis récente : benzathine benzylpénicilline 2,4 MU IM, dépistage VIH et autres IST, traitement des partenaires.', { because: src(sy), key: 'diag-syph', lib: R + 'syphilis', libLabel: 'Syphilis' });
    },
  });

  return C;
});
