/*
 * Propositions de traitement tirées du dossier : motif, antécédents, biologie (DFG, potassium, HbA1c, ferritine, LDL),
 * traitements en cours, grossesse, âge, poids. Doses issues des fiches de la bibliothèque ; à valider par le médecin.
 * Chaque proposition : { label, text, note, sub, strength, posoInput } (sub + strength servent à retrouver le médicament dans la base).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care-dict'); require('./care-rules'); require('./care-rules2'); require('./care-situations'); require('./care-symptoms'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C._suggest) return C;
  C._suggest = true;

  const fmt = function (n) { return String(Math.round(n * 100) / 100).replace('.', ','); };
  const dfg = function (ctx) { return ctx.egfr && ctx.egfr.months < 12 ? ctx.egfr.value : null; };
  const lab = function (ctx, code, months) { const r = ctx.bio(code); return r && r.value != null && r.months < (months || 12) ? r : null; };
  const has = function (ctx, tags) { return tags.some(function (t) { return ctx.has(t); }); };
  const takes = function (ctx, cls) { return cls.some(function (c) { return ctx.takes(c); }); };

  /* ---------- Hypertension ---------- */
  C.addSuggestion('hta-consult', function (ctx) {
    if (ctx.child) return [];
    const out = [];
    const d = dfg(ctx), k = lab(ctx, 'k', 6);
    const raasOk = !(d != null && d < 30) && !(k && k.value > 5.5) && !ctx.pregnant && !ctx.childbearing;
    const why = [];
    if (ctx.pregnant || ctx.childbearing) why.push('IEC et sartans contre-indiqués pendant la grossesse (femme en âge de procréer : contraception nécessaire)');
    if (d != null && d < 30) why.push('DFG ' + Math.round(d) + ' : IEC et sartans à éviter sans avis néphrologique');
    if (k && k.value > 5.5) why.push('potassium ' + fmt(k.value) + ' mmol/L : IEC et sartans à éviter tant que non corrigé');
    const hasRaas = takes(ctx, ['iec', 'ara2']), hasCa = takes(ctx, ['icalcique']), hasThz = takes(ctx, ['thiazidique']);
    const n = [hasRaas, hasCa, hasThz].filter(Boolean).length;
    const pa = ctx.sbp && ctx.sbp.months != null ? ctx.sbp : ctx.sbp;
    const high = !pa || pa.value >= 140;
    if (!high && n) return [];
    const prio = has(ctx, ['dt1', 'dt2', 'irc']) || (lab(ctx, 'acr', 12) && lab(ctx, 'acr', 12).value >= 3);
    if (n === 0) {
      if (raasOk) out.push({ label: 'Ramipril 5 mg', text: '1 comprimé par jour (2,5 mg pour débuter chez le sujet âgé ou fragile)', sub: 'ramipril', strength: '5 mg', posoInput: '1 x 1/j pendant 3 mois', note: (prio ? 'Priorité aux IEC ou sartans (diabète ou maladie rénale). ' : '') + 'Contrôler créatinine et kaliémie à 1-2 semaines. Existe en association fixe avec l\'amlodipine (une seule prise).' });
      out.push({ label: 'Amlodipine 5 mg', text: '1 comprimé par jour', sub: 'amlodipine', strength: '5 mg', posoInput: '1 x 1/j pendant 3 mois', note: 'Bithérapie de référence : IEC ou sartan + inhibiteur calcique (moins d\'œdèmes). Cible 120-129/70-79 sous 3 mois.' });
      if (why.length) out.push({ label: 'Pas d\'IEC ni de sartan', text: why.join(' ; '), note: 'Monothérapie par inhibiteur calcique ou avis spécialisé.', kind: 'info' });
    } else if (n < 3) {
      if (!hasRaas && raasOk) out.push({ label: 'Ramipril 5 mg', text: 'Ajouter un IEC : 1 comprimé par jour', sub: 'ramipril', strength: '5 mg', posoInput: '1 x 1/j pendant 3 mois', note: 'Contrôler créatinine et kaliémie à 1-2 semaines.' });
      if (!hasCa) out.push({ label: 'Amlodipine 5 mg', text: 'Ajouter un inhibiteur calcique : 1 comprimé par jour', sub: 'amlodipine', strength: '5 mg', posoInput: '1 x 1/j pendant 3 mois', note: ctx.takes('ains') ? 'Œdèmes possibles.' : '' });
      if (!hasThz && !ctx.has('goutte') && (k == null || k.value >= 3.5)) out.push({ label: 'Indapamide 1,5 mg LP', text: 'Ajouter un diurétique apparenté aux thiazidiques : 1 comprimé par jour le matin', sub: 'indapamide', strength: '1,5 mg', posoInput: '1 x 1/j pendant 3 mois', note: 'Ionogramme à 2 semaines (kaliémie, natrémie).' });
      if (!hasThz && ctx.has('goutte')) out.push({ label: 'Thiazidique déconseillé', text: 'Goutte notée : éviter le diurétique thiazidique.', kind: 'info' });
    } else {
      out.push({ label: 'Hypertension résistante', text: 'Trithérapie en place et PA non contrôlée : avis spécialisé, vérifier l\'observance et les mesures hygiéno-diététiques, envisager la spironolactone', note: (k && k.value >= 4.5 ? 'Potassium ' + fmt(k.value) + ' : prudence. ' : '') + 'Contrôler kaliémie et créatinine.', kind: 'info' });
    }
    return out;
  });

  /* ---------- Diabète ---------- */
  C.addSuggestion('diabete-consult', function (ctx) {
    if (ctx.child || !has(ctx, ['dt2'])) return [];
    const out = [];
    const d = dfg(ctx), hb = lab(ctx, 'hba1c', 6);
    const target = ctx.years >= 75 || (d != null && d < 30) ? 8 : 7;
    const off = hb && hb.value > target;
    const risk = has(ctx, ['irc', 'ic', 'coronaropathie', 'avc', 'aomi']) || (lab(ctx, 'acr', 12) && lab(ctx, 'acr', 12).value >= 3);
    if (!ctx.takes('metformine') && (d == null || d >= 30)) {
      out.push({ label: 'Metformine 500 mg', text: d != null && d < 45 ? '1 comprimé 2 fois par jour au repas (1 g/jour au maximum, DFG ' + Math.round(d) + ')' : '1 comprimé au repas, à augmenter progressivement jusqu\'à 2 g/jour', sub: 'metformine', strength: '500 mg', posoInput: '1 x 2/j pendant 3 mois', note: 'À maintenir au long cours ; suspendre sous 30 mL/min et en cas de déshydratation.' });
    }
    if (d != null && d < 30 && ctx.takes('metformine')) out.push({ label: 'Metformine à suspendre', text: 'DFG ' + Math.round(d) + ' : la metformine doit être suspendue sous 30 mL/min.', kind: 'info' });
    if ((risk || off) && !ctx.takes('isglt2') && (d == null || d >= 20)) {
      out.push({ label: 'Dapagliflozine 10 mg', text: '1 comprimé par jour le matin', sub: 'dapagliflozine', strength: '10 mg', posoInput: '1 x 1/j pendant 3 mois', note: (risk ? 'Indiqué d\'emblée en cas de maladie rénale, d\'insuffisance cardiaque ou de risque cardiovasculaire élevé. ' : 'HbA1c ' + fmt(hb.value) + ' % au-dessus de la cible de ' + target + ' %. ') + 'Risque de mycose génitale ; suspendre en cas de maladie aiguë (acidocétose).' });
    } else if (off && ctx.takes('isglt2') && !ctx.takes('glp1')) {
      out.push({ label: 'Ajouter un AR GLP-1', text: 'HbA1c ' + fmt(hb.value) + ' % sous iSGLT2' + (ctx.bmi && ctx.bmi >= 30 ? ' avec IMC ' + ctx.bmi : '') + ' : association à un AR GLP-1 (± GIP).', kind: 'info' });
    }
    if (takes(ctx, ['sulfamide', 'glinide']) && (ctx.years >= 75 || (d != null && d < 45))) out.push({ label: 'Sulfamide à réévaluer', text: 'Risque d\'hypoglycémie élevé (âge ou DFG bas) : envisager de le substituer.', kind: 'info' });
    return out;
  });

  /* ---------- Dépression ---------- */
  C.addSuggestion('psy', function (ctx) {
    if (!/depress|moral|tristesse|idees noires|humeur|burn out|epuisement/.test(ctx.motifText || '') || ctx.child) return [];
    const heart = has(ctx, ['ic', 'coronaropathie', 'fa']) || takes(ctx, ['amiodarone']);
    const notes = [];
    if (takes(ctx, ['avk', 'aod', 'antiagregant', 'ains'])) notes.push('risque hémorragique avec ' + ['avk', 'aod', 'antiagregant', 'ains'].filter(function (c) { return ctx.takes(c); }).map(function (c) { return ctx.drugName(c); }).join(', '));
    if (takes(ctx, ['opioide'])) notes.push('tramadol ou opioïde : syndrome sérotoninergique possible');
    if (takes(ctx, ['thiazidique', 'diuretique-anse']) || ctx.years >= 75) notes.push('ionogramme à 2-4 semaines (hyponatrémie)');
    if (ctx.pregnant) notes.push('grossesse : sertraline possible');
    const note = 'Réévaluer à 2-4 semaines (risque suicidaire en début de traitement), traitement poursuivi 6 à 12 mois. ' + (notes.length ? 'À vérifier : ' + notes.join(' ; ') + '.' : '');
    if (ctx.senior || heart || ctx.pregnant) return [{ label: 'Sertraline 50 mg', text: '1 comprimé par jour pendant le repas (25 mg en début chez le sujet fragile)', sub: 'sertraline', strength: '50 mg', posoInput: '1 x 1/j pendant 3 mois', note: 'Première ligne après 65 ans, sûre en cas d\'insuffisance cardiaque. ' + note }];
    return [
      { label: 'Sertraline 50 mg', text: '1 comprimé par jour pendant le repas, à augmenter selon la réponse (200 mg au maximum)', sub: 'sertraline', strength: '50 mg', posoInput: '1 x 1/j pendant 3 mois', note: note },
      { label: 'Escitalopram 10 mg', text: '1 comprimé par jour (20 mg au maximum)', sub: 'escitalopram', strength: '10 mg', posoInput: '1 x 1/j pendant 3 mois', note: 'Peu d\'interactions ; allonge le QTc. ' + note },
    ];
  });

  /* ---------- Diarrhée ---------- */
  C.addSuggestion('diarrhee', function (ctx) {
    return [{ label: 'Soluté de réhydratation orale (SRO)', kind: 'free', text: '1 sachet dilué selon la notice, à boire en petites quantités répétées, à volonté', note: 'Pas d\'antidiarrhéique ni d\'antiémétique en routine' + (ctx.child ? '. Remboursé jusqu\'à 5 ans.' : '.') }];
  });

  /* ---------- Contraception ---------- */
  C.addSuggestion('contraception', function (ctx) {
    if (!ctx.female) return [];
    const ci = (ctx.smoker && ctx.years >= 35) || has(ctx, ['hta', 'thrombose', 'avc', 'coronaropathie', 'migraine', 'cancer-sein']) || ctx.family.thrombose || (ctx.bmi && ctx.bmi >= 30);
    if (ci) return [{ label: 'Désogestrel 75 µg (progestatif seul)', text: '1 comprimé par jour, en continu, à heure fixe', sub: 'desogestrel', strength: '75', posoInput: '1 x 1/j pendant 3 mois', note: 'Contraception progestative : pas de sur-risque veineux ni artériel. Le DIU (cuivre ou lévonorgestrel) ou l\'implant sont aussi à proposer.' }];
    return [{ label: 'Pilule œstroprogestative de 2e génération', kind: 'free', text: 'Lévonorgestrel 150 µg + éthinylestradiol 30 µg : 1 comprimé par jour pendant 21 jours, arrêt 7 jours (ou en continu selon la spécialité)', note: 'Lévonorgestrel ou norgestimate en première intention. Contrôle de la PA à 3 mois. Les DIU et l\'implant restent des options.' }];
  });

  /* ---------- Fatigue ---------- */
  C.addSuggestion('fatigue', function (ctx) { return ferRx(ctx); });

  function ferRx(ctx) {
    const f = lab(ctx, 'ferr', 6);
    if (!f || f.value >= 30) return [];
    const hb = lab(ctx, 'hb', 6);
    return [{ label: 'Fer par voie orale', text: '1 comprimé de 80 mg de fer par jour, à distance des repas, pendant 3 mois puis contrôle de la ferritine', sub: 'fer', strength: '80', posoInput: '1 x 1/j pendant 3 mois', note: 'Ferritine ' + fmt(f.value) + ' µg/L' + (hb ? ', hémoglobine ' + fmt(hb.value) + ' g/dL' : '') + '. Chercher la cause (saignement digestif ou gynécologique, maladie cœliaque) ; endoscopies si ≥ 50 ans ou homme.', scope: 'dossier' }];
  }

  /* ---------- Selon le dossier, quel que soit le motif ---------- */
  C.addSuggestion('*', function (ctx) {
    const out = ferRx(ctx);
    const sec = ctx.has('coronaropathie') || ctx.has('avc') || ctx.has('aomi');
    const ldl = lab(ctx, 'ldl', 12);
    if (sec && !ctx.takes('statine') && !ctx.child) {
      out.push({ label: 'Atorvastatine 40 mg', text: '1 comprimé par jour, le soir', sub: 'atorvastatine', strength: '40 mg', posoInput: '1 x 1/j pendant 3 mois', note: 'Prévention secondaire : statine de haute intensité, cible de LDL < 0,55 g/L' + (ldl ? ' (dernier LDL ' + fmt(ldl.value) + ' g/L)' : '') + '. Contrôler ALAT et CPK si symptômes.', scope: 'dossier' });
    }
    return out;
  });

  return C;
});
