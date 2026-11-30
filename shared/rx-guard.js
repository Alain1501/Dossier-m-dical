/*
 * Garde-fous d'ordonnance : erreurs accidentelles (dose aberrante, durée aberrante, doublon de classe),
 * contre-indications selon le terrain (antécédents, biologie, grossesse, âge, poids) et interactions.
 * Ces règles s'ajoutent à celles de rules.js ; elles tournent côté serveur à la validation.
 * Les alertes « danger » bloquent la validation tant que le médecin ne les a pas justifiées.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const C = require('./care');
    require('./care-dict'); require('./care-rules');
    module.exports = factory(require('./rules'), C, require('./posology'));
  } else factory(root.DMRules, root.DMCare, root.DMPoso);
})(typeof self !== 'undefined' ? self : this, function (R, C, P) {
  'use strict';
  if (!R || !C || !P) return null;
  if (R._guardLoaded) return R;
  R._guardLoaded = true;
  const norm = R.norm;

  /* ---------- Étiquettes d'un médicament ---------- */
  const EXTRA = {
    macrolide: /clarithromycine|erythromycine|azithromycine|josamycine|spiramycine|roxithromycine/,
    fluoroquinolone: /floxacine/,
    azole: /fluconazole|itraconazole|voriconazole|miconazole|ketoconazole|posaconazole/,
    metronidazole: /metronidazole|ornidazole|secnidazole|tinidazole/,
    cotrimoxazole: /sulfamethoxazole|trimethoprime|cotrimoxazole/,
    amiodarone: /amiodarone|dronedarone/,
    triptan: /triptan/,
    tramadol: /tramadol|codeine/,
    potassium: /chlorure de potassium|kaleorid|diffu k|potassium/,
    penicilline: /amoxicilline|ampicilline|oxacilline|cloxacilline|flucloxacilline|piperacilline|penicilline|pivmecillinam|ticarcilline|clavulanique/,
    cephalosporine: /\bcef[a-z]+|cepha/,
    nitrofurantoine: /nitrofurantoine/,
    colchicine: /colchicine/,
    gemfibrozil: /gemfibrozil/,
    icalcique_nondhp: /verapamil|diltiazem/,
    sulfamide_antibio: /sulfamethoxazole|sulfadiazine/,
    rifampicine: /rifampicine|rifadine|rifater|rimifon/,
    millepertuis: /millepertuis/,
    clopidogrel: /clopidogrel|plavix/,
    omeprazole: /omeprazole|esomeprazole/,
    calcium: /calcium|orocal|cacit|caltrate/,
    qt: /citalopram|escitalopram|haloperidol|ondansetron|domperidone|hydroxyzine|methadone|sotalol/,
    aspirine_antalg: /acide acetylsalicylique|aspirine/,
  };

  function lineText(line) {
    const subs = R.substanceKeys(line).join(' ');
    return norm(R.lineName(line) + ' ' + subs);
  }
  function tagsOfText(text) {
    const tags = {};
    const DR = C._registry.DRUGS;
    Object.keys(DR).forEach(function (cls) { if (DR[cls].re.test(text)) tags[cls] = true; });
    Object.keys(EXTRA).forEach(function (t) { if (EXTRA[t].test(text)) tags[t] = true; });
    return tags;
  }

  /* ---------- Dose journalière d'une substance ---------- */
  function dailyMg(line, sub) {
    const s = line.schedule;
    if (!s) return null;
    const d = P.dailyQty(s);
    if (d == null) return null;
    const u = P.UNITS[s.unit];
    if (u && u.kind === 'mass') return d * u.mg;
    const st = P.parseStrength(sub), ref = P.parseRef(sub && sub.r);
    if (!st || !ref) return null;
    const su = P.UNITS[st.unit];
    if (!su || su.kind !== 'mass') return null;
    return (d / ref.qty) * st.value * su.mg;
  }

  const MAXDOSE = [
    [/paracetamol/, 4000, 'paracétamol'], [/ibuprofene/, 2400, 'ibuprofène'], [/ketoprofene/, 300, 'kétoprofène'],
    [/diclofenac/, 150, 'diclofénac'], [/naproxene/, 1500, 'naproxène'], [/amoxicilline/, 6000, 'amoxicilline'],
    [/metformine/, 3000, 'metformine'], [/tramadol/, 400, 'tramadol'], [/codeine/, 240, 'codéine'],
    [/atorvastatine/, 80, 'atorvastatine'], [/simvastatine/, 40, 'simvastatine'], [/rosuvastatine/, 40, 'rosuvastatine'],
    [/bisoprolol/, 20, 'bisoprolol'], [/amlodipine/, 10, 'amlodipine'], [/ramipril/, 10, 'ramipril'], [/perindopril/, 10, 'périndopril'],
    [/zolpidem/, 10, 'zolpidem'], [/zopiclone/, 7.5, 'zopiclone'], [/alprazolam/, 4, 'alprazolam'], [/lorazepam/, 7.5, 'lorazépam'],
    [/colchicine/, 3, 'colchicine'], [/levothyroxine/, 0.4, 'lévothyroxine'], [/spironolactone/, 400, 'spironolactone'],
    [/furosemide/, 600, 'furosémide'], [/allopurinol/, 900, 'allopurinol'], [/gabapentine/, 3600, 'gabapentine'],
    [/pregabaline/, 600, 'prégabaline'], [/sertraline/, 200, 'sertraline'], [/escitalopram/, 20, 'escitalopram'],
    [/citalopram/, 40, 'citalopram'], [/paroxetine/, 50, 'paroxétine'], [/venlafaxine/, 375, 'venlafaxine'],
    [/mirtazapine/, 45, 'mirtazapine'], [/hydroxyzine/, 100, 'hydroxyzine'], [/metoclopramide/, 30, 'métoclopramide'],
    [/domperidone/, 30, 'dompéridone'], [/omeprazole|esomeprazole|pantoprazole|lansoprazole|rabeprazole/, 80, 'inhibiteur de la pompe à protons'],
    [/ciprofloxacine/, 1500, 'ciprofloxacine'], [/levofloxacine/, 1000, 'lévofloxacine'], [/cefpodoxime/, 800, 'céfpodoxime'],
    [/nitrofurantoine/, 300, 'nitrofurantoïne'], [/doxycycline/, 200, 'doxycycline'],
  ];
  const MAXKG = [[/paracetamol/, 60], [/ibuprofene/, 30], [/amoxicilline/, 150]];
  const MAXOLD = [[/citalopram/, 20, 'citalopram'], [/hydroxyzine/, 50, 'hydroxyzine'], [/zolpidem/, 5, 'zolpidem'], [/zopiclone/, 3.75, 'zopiclone']];
  const MAXNAME_EXCLUDE = { citalopram: /escitalopram/ };

  function ctxOf(c) {
    return C.buildContext(c.patient, { today: c.today });
  }

  function a(id, severity, title, detail) { return { id: id, severity: severity, title: title, detail: detail }; }

  /* ---------- Règle 1 : doses et durées aberrantes ---------- */
  R.register({
    id: 'guard-dose',
    label: 'Dose ou durée aberrante',
    check: function (c) {
      const out = [];
      const line = c.line;
      const ctx = ctxOf(c);
      const subs = (line.drug && line.drug.s) || [];
      subs.forEach(function (sub, i) {
        const n = norm(sub.n);
        const mg = dailyMg(line, sub);
        if (mg == null) return;
        const shown = Math.round(mg * 100) / 100;
        const txt = shown >= 1000 ? (shown / 1000).toString().replace('.', ',') + ' g' : shown.toString().replace('.', ',') + ' mg';
        MAXDOSE.forEach(function (m) {
          if (!m[0].test(n)) return;
          if (MAXNAME_EXCLUDE[m[2]] && MAXNAME_EXCLUDE[m[2]].test(n)) return;
          if (mg > m[1] * 1.0001 && !ctx.child) out.push(a('max-' + i + '-' + m[2], 'danger', 'Dose journalière trop élevée : ' + m[2], 'La posologie saisie donne ' + txt + ' par jour pour ' + m[2] + ', au-dessus du maximum usuel (' + (m[1] >= 1000 ? m[1] / 1000 + ' g' : m[1] + ' mg') + ' par jour). Vérifiez le nombre de prises et le dosage.'));
        });
        if (ctx.senior) MAXOLD.forEach(function (m) {
          if (m[0].test(n) && !(MAXNAME_EXCLUDE[m[2]] && MAXNAME_EXCLUDE[m[2]].test(n)) && mg > m[1] * 1.0001) out.push(a('old-' + i + '-' + m[2], 'warning', 'Dose maximale du sujet âgé dépassée : ' + m[2], txt + ' par jour chez un patient de ' + ctx.years + ' ans (maximum conseillé ' + m[1] + ' mg par jour après 65 ans).'));
        });
        if (/paracetamol/.test(n) && ctx.weight && ctx.weight.value < 50 && !ctx.child && mg > 3000) out.push(a('para-poids', 'warning', 'Paracétamol : poids ' + String(ctx.weight.value).replace('.', ',') + ' kg', 'Chez un adulte de moins de 50 kg, la dose maximale est de 3 g par jour (60 mg/kg/j).'));
        if (/paracetamol/.test(n) && mg > 3000 && (ctx.has('cirrhose') || ctx.has('ethylisme'))) out.push(a('para-foie', 'warning', 'Paracétamol : terrain hépatique ou alcool', 'Maladie hépatique ou mésusage d\'alcool noté : 2 à 3 g par jour au maximum.'));
        if (ctx.child && ctx.weight) {
          MAXKG.forEach(function (m) {
            if (!m[0].test(n)) return;
            const lim = m[1] * ctx.weight.value;
            if (mg > lim * 1.0001) out.push(a('kg-' + i, 'danger', 'Dose par kilo dépassée : ' + sub.n, txt + ' par jour pour ' + String(ctx.weight.value).replace('.', ',') + ' kg (' + Math.round(mg / ctx.weight.value) + ' mg/kg/j, maximum ' + m[1] + ' mg/kg/j). Poids du ' + C.frDate(ctx.weight.date) + '.'));
          });
        }
      });
      const s = line.schedule;
      if (s && s.durationDays) {
        const tags = tagsOfText(lineText(line));
        if (s.durationDays > 365) out.push(a('duree-longue', 'warning', 'Durée supérieure à un an', 'La durée saisie est de ' + s.durationDays + ' jours : la prescription est limitée à 12 mois, renouvelable.'));
        if (tags.antibiotique && s.durationDays > 14) out.push(a('duree-atb', 'warning', 'Antibiotique pendant plus de 14 jours', 'Durée saisie : ' + s.durationDays + ' jours. Peu d\'indications justifient plus de 14 jours : vérifiez la durée.'));
        if (tags.benzodiazepine && s.durationDays > 84) out.push(a('duree-bzd', 'warning', 'Benzodiazépine au-delà de 12 semaines', 'Durée maximale réglementaire de 12 semaines (4 semaines pour un hypnotique). Prévoir un plan d\'arrêt.'));
        if (tags.ains && s.durationDays > 10) out.push(a('duree-ains', 'info', 'AINS plus de 10 jours', 'Cure courte à privilégier ; réévaluer l\'indication.'));
        if (tags.corticoide && s.durationDays > 14) out.push(a('duree-cortico', 'info', 'Corticoïde plus de 14 jours', 'Prévoir surveillance (glycémie, tension, ostéoporose) et décroissance progressive si nécessaire.'));
        if (tags.opioide && s.durationDays > 28) out.push(a('duree-opioide', 'warning', 'Opioïde plus de 28 jours', 'Réévaluer le bénéfice, rechercher un mésusage, prévoir un plan d\'arrêt.'));
      }
      if (line.boxes != null && line.boxes > 12 && line.kind !== 'free') out.push(a('boites', 'warning', 'Nombre de boîtes élevé : ' + line.boxes, 'Vérifiez qu\'il ne s\'agit pas d\'une erreur de saisie.'));
      return out;
    },
  });

  /* ---------- Règle 2 : terrain du patient ---------- */
  R.register({
    id: 'guard-terrain',
    label: 'Contre-indication selon le terrain',
    check: function (c) {
      const out = [];
      const ctx = ctxOf(c);
      const t = tagsOfText(lineText(c.line));
      const k = ctx.bio('k');
      const e = ctx.egfr && ctx.egfr.months < 12 ? ctx.egfr : null;
      const dfgTxt = e ? 'DFG ' + Math.round(e.value) + ' mL/min (' + C.frDate(e.date) + ')' : '';
      if (t.ains) {
        const why = C.ainsReasons ? C.ainsReasons(ctx) : [];
        if (why.length) {
          const grave = ctx.takes('avk') || ctx.takes('aod') || (e && e.value < 30) || ctx.has('ic') || ctx.pregnant || ctx.has('ulcere') || ctx.takes('lithium');
          out.push(a('ains', grave ? 'danger' : 'warning', 'AINS à éviter chez ce patient', why.join(' ; ') + '. Préférer le paracétamol ; sinon dose minimale, durée la plus courte.'));
        }
        if (ctx.child && ctx.months != null && ctx.months < 3) out.push(a('ains-nourrisson', 'danger', 'AINS avant 3 mois', 'Les AINS ne sont pas indiqués avant 3 mois.'));
        if (ctx.has('asthme')) out.push(a('ains-asthme', 'info', 'AINS et asthme', 'Les AINS peuvent déclencher une crise chez certains asthmatiques.'));
      }
      if (t.aspirine_antalg && ctx.child && ctx.years < 16) out.push(a('aspirine-enfant', 'warning', 'Aspirine chez l\'enfant', 'Risque de syndrome de Reye : éviter en cas de fièvre virale.'));
      if (t.metformine && e) {
        if (e.value < 30) out.push(a('metf30', 'danger', 'Metformine contre-indiquée', dfgTxt + ' : contre-indiquée sous 30 mL/min.'));
        else if (e.value < 45) out.push(a('metf45', 'warning', 'Metformine : 1 g par jour au maximum', dfgTxt + '.'));
      }
      if ((t.iec || t.ara2 || t.arni || t.antialdo)) {
        if (ctx.pregnant) out.push(a('raas-grossesse', 'danger', 'IEC, sartan ou antialdostérone pendant la grossesse', 'Contre-indiqué aux 2e et 3e trimestres et à éviter avant.'));
        if (k && k.months < 6 && k.value != null) {
          if (k.value >= 5.5) out.push(a('raas-k', 'danger', 'Potassium élevé : ' + String(k.value).replace('.', ',') + ' mmol/L', 'Kaliémie du ' + C.frDate(k.date) + '. Éviter d\'initier ou d\'augmenter ce traitement.'));
          else if (k.value >= 5) out.push(a('raas-k5', 'warning', 'Potassium limite : ' + String(k.value).replace('.', ',') + ' mmol/L', 'Kaliémie du ' + C.frDate(k.date) + ' : contrôle à 1 semaine après l\'initiation ou l\'augmentation.'));
        }
        if (e && e.value < 30 && t.antialdo) out.push(a('antialdo-dfg', 'danger', 'Antialdostérone avec DFG bas', dfgTxt + ' : risque majeur d\'hyperkaliémie.'));
        else if (e && e.value < 30) out.push(a('raas-dfg', 'warning', 'IEC ou sartan avec DFG bas', dfgTxt + ' : surveiller créatinine et kaliémie.'));
      }
      if (t.statine && ctx.pregnant) out.push(a('statine-grossesse', 'danger', 'Statine pendant la grossesse', 'Contre-indiquée pendant la grossesse et l\'allaitement.'));
      if (t.bbloquant && ctx.has('asthme')) out.push(a('bb-asthme', 'warning', 'Bêtabloquant et asthme', 'Peut aggraver l\'asthme : cardiosélectif seulement si indispensable, avis spécialisé.'));
      if (t.triptan && (ctx.has('coronaropathie') || ctx.has('avc') || ctx.has('aomi'))) out.push(a('triptan-cv', 'danger', 'Triptan et maladie vasculaire', 'Contre-indiqué en cas de coronaropathie, d\'AVC ou d\'artériopathie.'));
      if (t.triptan && ctx.sbp && ctx.sbp.value >= 160) out.push(a('triptan-hta', 'warning', 'Triptan et pression artérielle élevée', 'Dernière PA systolique ' + ctx.sbp.value + ' mmHg : contre-indiqué si HTA non contrôlée.'));
      if (t.nitrofurantoine && e && e.value < 45) out.push(a('nitro-dfg', 'danger', 'Nitrofurantoïne contre-indiquée', dfgTxt + ' : contre-indiquée sous 45 mL/min.'));
      if (t.fluoroquinolone) {
        if (ctx.years >= 60 && ctx.takes('corticoide')) out.push(a('fq-cortico', 'warning', 'Fluoroquinolone avec corticoïde', 'Risque de rupture tendineuse, surtout après 60 ans.'));
        if (ctx.has('epilepsie')) out.push(a('fq-epilepsie', 'warning', 'Fluoroquinolone et épilepsie', 'Abaisse le seuil épileptogène.'));
        if (ctx.child) out.push(a('fq-enfant', 'warning', 'Fluoroquinolone chez l\'enfant', 'Réservée aux situations sans alternative.'));
        if (ctx.pregnant) out.push(a('fq-grossesse', 'warning', 'Fluoroquinolone et grossesse', 'À éviter pendant la grossesse.'));
      }
      if (t.tramadol && ctx.child && ctx.years < 12) out.push(a('opioide-enfant', 'danger', 'Codéine ou tramadol avant 12 ans', 'Contre-indiqués avant 12 ans.'));
      if (t.tramadol && ctx.has('epilepsie')) out.push(a('tramadol-epilepsie', 'warning', 'Tramadol et épilepsie', 'Risque de convulsions.'));
      if (t.benzodiazepine && ctx.years >= 65) out.push(a('bzd-age', 'warning', 'Benzodiazépine après 65 ans', 'Risque de chute, de confusion et de somnolence : durée la plus courte, demi-dose.'));
      if (t.benzodiazepine && (ctx.has('saos') || ctx.has('bpco'))) out.push(a('bzd-resp', 'warning', 'Benzodiazépine et insuffisance respiratoire ou apnées', 'Risque de dépression respiratoire.'));
      if (t.anticholinergique && (ctx.has('glaucome') || ctx.has('demence'))) out.push(a('anticho-terrain', 'warning', 'Anticholinergique : terrain à risque', ctx.has('glaucome') ? 'Glaucome : risque de crise de fermeture d\'angle.' : 'Troubles cognitifs : aggravation possible.'));
      if (t.corticoide && (ctx.has('dt1') || ctx.has('dt2'))) out.push(a('cortico-diabete', 'info', 'Corticoïde chez un diabétique', 'Prévoir une surveillance glycémique renforcée.'));
      if (t.thm && (ctx.hadPast('thrombose') || ctx.hadPast('cancer-sein'))) out.push(a('thm-ci', 'danger', 'Traitement hormonal et antécédent thromboembolique ou cancer du sein', 'Contre-indication habituelle : avis spécialisé.'));
      if (t.contraceptif && (ctx.hadPast('thrombose') || ctx.has('avc') || ctx.has('coronaropathie') || (ctx.smoker && ctx.years >= 35) || ctx.has('cancer-sein'))) out.push(a('cop-ci', 'danger', 'Contraception hormonale : contre-indication possible', 'Antécédent thromboembolique, maladie vasculaire, tabac après 35 ans ou cancer du sein : privilégier une méthode non œstrogénique.'));
      if (ctx.pregnant) {
        if (t.avk || t.methotrexate || t.lithium) out.push(a('gross-' + (t.avk ? 'avk' : t.methotrexate ? 'mtx' : 'li'), 'danger', 'Médicament à risque pendant la grossesse', 'Grossesse notée : avis spécialisé avant toute prescription.'));
        if (t.antibiotique || t.antiepileptique || t.isrs || t.benzodiazepine || t.fluoroquinolone) out.push(a('gross-verif', 'warning', 'Grossesse : vérifier la compatibilité', 'Vérifier la compatibilité de ce médicament avec la grossesse (CRAT : lecrat.fr).'));
      }
      if (ctx.breastfeeding && (t.methotrexate || t.lithium || t.opioide)) out.push(a('allaitement', 'warning', 'Allaitement : médicament à risque', 'Vérifier le passage dans le lait (CRAT : lecrat.fr).'));
      if (ctx.years >= 75 && (t.alphabloquant || t.antipsychotique)) out.push(a('age-75', 'info', 'Médicament à risque après 75 ans', 'Hypotension orthostatique, chutes (alpha-bloquant) ou mortalité accrue (antipsychotique) : indication à justifier.'));
      return out;
    },
  });

  /* ---------- Règle 3 : allergies croisées ---------- */
  const ALLERGY_FAMILIES = [
    { allergy: /penicill|amoxicill|ampicill|beta.?lactamine|augmentin|clavulan/, drug: 'penicilline', name: 'pénicillines', sev: 'danger' },
    { allergy: /penicill|amoxicill|ampicill|beta.?lactamine/, drug: 'cephalosporine', name: 'céphalosporines', sev: 'warning', note: 'allergie croisée possible avec les pénicillines (environ 2 %), plus faible avec les céphalosporines récentes (céfpodoxime, ceftriaxone)' },
    { allergy: /cephalospor|cefa|cefu|ceft|cefp/, drug: 'cephalosporine', name: 'céphalosporines', sev: 'danger' },
    { allergy: /sulfamide|sulfamethoxazole|bactrim|cotrimoxazole/, drug: 'cotrimoxazole', name: 'sulfamides antibiotiques', sev: 'danger' },
    { allergy: /macrolide|erythromycine|clarithromycine|azithromycine/, drug: 'macrolide', name: 'macrolides', sev: 'danger' },
    { allergy: /quinolone|floxacine/, drug: 'fluoroquinolone', name: 'fluoroquinolones', sev: 'danger' },
    { allergy: /\bains\b|anti.?inflammatoire|ibuprofene|aspirine|acide acetylsalicylique|diclofenac|ketoprofene/, drug: 'ains', name: 'AINS', sev: 'danger' },
    { allergy: /aspirine|acide acetylsalicylique/, drug: 'aspirine_antalg', name: 'aspirine', sev: 'danger' },
    { allergy: /codeine|morphin|opioide|opiace|tramadol/, drug: 'opioide', name: 'opioïdes', sev: 'warning' },
  ];
  R.register({
    id: 'guard-allergie-famille',
    label: 'Allergie à une famille de médicaments',
    check: function (c) {
      const out = [];
      const t = tagsOfText(lineText(c.line));
      const items = (c.patient.allergies && c.patient.allergies.items) || [];
      const direct = R.RULES.filter(function (r) { return r.id === 'allergy'; }).reduce(function (acc, r) { return acc.concat(r.check(c) || []); }, []).map(function (x) { return x.id; });
      items.forEach(function (al, i) {
        const an = norm(al.substance);
        if (an.length < 3 || direct.indexOf(String(i)) >= 0) return;
        ALLERGY_FAMILIES.forEach(function (f, j) {
          if (f.allergy.test(an) && t[f.drug]) {
            out.push(a(i + '-' + j, f.sev, 'Allergie notée (' + al.substance + ') : ' + f.name, 'Ce médicament appartient à la famille des ' + f.name + (f.note ? ' : ' + f.note : '') + '.' + (al.reaction ? ' Réaction notée : ' + al.reaction + '.' : '')));
          }
        });
      });
      return out;
    },
  });

  /* ---------- Règle 4 : doublons de classe ---------- */
  const SINGLE_CLASS = ['ains', 'ipp', 'statine', 'benzodiazepine', 'isrs', 'bbloquant', 'iec', 'ara2', 'thiazidique', 'diuretique-anse', 'icalcique', 'opioide', 'antiagregant', 'corticoide', 'levothyroxine', 'antipsychotique', 'insuline', 'sulfamide', 'glp1', 'antiepileptique'];
  const CLASS_LABEL = { ains: 'AINS', ipp: 'IPP', statine: 'statines', benzodiazepine: 'benzodiazépines', isrs: 'ISRS', bbloquant: 'bêtabloquants', iec: 'IEC', ara2: 'sartans', thiazidique: 'thiazidiques', 'diuretique-anse': 'diurétiques de l\'anse', icalcique: 'inhibiteurs calciques', opioide: 'opioïdes', antiagregant: 'antiagrégants', corticoide: 'corticoïdes', levothyroxine: 'lévothyroxine', antipsychotique: 'antipsychotiques', insuline: 'insulines', sulfamide: 'sulfamides hypoglycémiants', glp1: 'agonistes GLP-1', antiepileptique: 'antiépileptiques' };
  R.register({
    id: 'guard-classe',
    label: 'Deux médicaments de la même classe',
    check: function (c) {
      const out = [];
      const mine = tagsOfText(lineText(c.line));
      const mineKeys = R.substanceKeys(c.line);
      c.lines.forEach(function (o) {
        if (o.id === c.line.id || o.id < c.line.id) return;
        const ot = tagsOfText(lineText(o));
        const common = SINGLE_CLASS.filter(function (cl) { return mine[cl] && ot[cl]; });
        const okeys = R.substanceKeys(o);
        const sameSub = mineKeys.some(function (x) { return okeys.indexOf(x) >= 0; });
        if (common.length && !sameSub) out.push(a('cl-' + o.id, 'warning', 'Deux ' + CLASS_LABEL[common[0]] + ' sur la même ordonnance', '« ' + R.lineName(c.line) + ' » et « ' + R.lineName(o) + ' » appartiennent à la même classe : association rarement justifiée.'));
      });
      R.activeTreatments(c.patient, c.today).forEach(function (tr, i) {
        const tt = tagsOfText(norm([tr.drug].concat(tr.substances || []).join(' ')));
        const trKeys = (tr.substances || []).map(norm);
        const sameSub = mineKeys.some(function (x) { return trKeys.indexOf(x) >= 0; });
        const common = SINGLE_CLASS.filter(function (cl) { return mine[cl] && tt[cl]; });
        if (common.length && !sameSub) out.push(a('clh-' + i, 'warning', CLASS_LABEL[common[0]] + ' déjà dans le traitement habituel', 'Le traitement habituel contient déjà « ' + (tr.drug || '') + ' » de la même classe.'));
      });
      return out;
    },
  });

  /* ---------- Règle 5 : interactions ---------- */
  const INTERACTIONS = [
    ['avk', 'ains', 'danger', 'AVK et AINS', 'Risque hémorragique majeur. Association à éviter.'],
    ['aod', 'ains', 'warning', 'Anticoagulant oral direct et AINS', 'Risque hémorragique accru.'],
    ['avk', 'antiagregant', 'warning', 'AVK et antiagrégant', 'Risque hémorragique : association à justifier (stent, syndrome coronarien récent).'],
    ['avk', 'macrolide', 'warning', 'AVK et macrolide', 'Augmentation de l\'INR : contrôle sous 3 à 5 jours.'],
    ['avk', 'fluoroquinolone', 'warning', 'AVK et fluoroquinolone', 'Augmentation de l\'INR : contrôle sous 3 à 5 jours.'],
    ['avk', 'azole', 'danger', 'AVK et antifongique azolé', 'Augmentation importante de l\'INR : association déconseillée.'],
    ['avk', 'metronidazole', 'danger', 'AVK et métronidazole', 'Augmentation importante de l\'INR : association déconseillée.'],
    ['avk', 'cotrimoxazole', 'danger', 'AVK et cotrimoxazole', 'Augmentation importante de l\'INR : association déconseillée.'],
    ['avk', 'amiodarone', 'warning', 'AVK et amiodarone', 'Augmentation de l\'INR : surveillance renforcée.'],
    ['iec', 'ara2', 'danger', 'IEC et sartan', 'Double blocage du système rénine-angiotensine : à éviter (insuffisance rénale, hyperkaliémie).'],
    ['iec', 'arni', 'danger', 'IEC et sacubitril-valsartan', 'Contre-indiqué (angio-œdème) : respecter 36 heures d\'intervalle.'],
    ['ara2', 'arni', 'danger', 'Sartan et sacubitril-valsartan', 'Association contre-indiquée.'],
    ['iec', 'antialdo', 'warning', 'IEC et antialdostérone', 'Risque d\'hyperkaliémie : ionogramme à 1 semaine.'],
    ['ara2', 'antialdo', 'warning', 'Sartan et antialdostérone', 'Risque d\'hyperkaliémie : ionogramme à 1 semaine.'],
    ['iec', 'potassium', 'warning', 'IEC et potassium', 'Risque d\'hyperkaliémie.'],
    ['ara2', 'potassium', 'warning', 'Sartan et potassium', 'Risque d\'hyperkaliémie.'],
    ['iec', 'cotrimoxazole', 'warning', 'IEC et cotrimoxazole', 'Risque d\'hyperkaliémie.'],
    ['ara2', 'cotrimoxazole', 'warning', 'Sartan et cotrimoxazole', 'Risque d\'hyperkaliémie.'],
    ['lithium', 'ains', 'danger', 'Lithium et AINS', 'Augmentation de la lithémie : association déconseillée.'],
    ['lithium', 'iec', 'warning', 'Lithium et IEC', 'Augmentation de la lithémie : surveillance.'],
    ['lithium', 'ara2', 'warning', 'Lithium et sartan', 'Augmentation de la lithémie : surveillance.'],
    ['lithium', 'thiazidique', 'danger', 'Lithium et diurétique thiazidique', 'Augmentation de la lithémie : association déconseillée.'],
    ['ipde5', 'nitre', 'danger', 'Inhibiteur de la PDE5 et dérivé nitré', 'Hypotension sévère : association contre-indiquée.'],
    ['statine', 'macrolide', 'warning', 'Statine et macrolide', 'Risque de rhabdomyolyse (clarithromycine, érythromycine surtout) : suspendre la statine pendant le traitement.'],
    ['statine', 'azole', 'warning', 'Statine et antifongique azolé', 'Risque de rhabdomyolyse.'],
    ['statine', 'gemfibrozil', 'danger', 'Statine et gemfibrozil', 'Risque majeur de rhabdomyolyse : association contre-indiquée.'],
    ['isrs', 'tramadol', 'warning', 'ISRS et tramadol', 'Risque de syndrome sérotoninergique et de convulsions.'],
    ['isrs', 'triptan', 'info', 'ISRS et triptan', 'Risque de syndrome sérotoninergique, faible : surveiller.'],
    ['isrs', 'avk', 'warning', 'ISRS et AVK', 'Risque hémorragique accru.'],
    ['isrs', 'aod', 'warning', 'ISRS et anticoagulant oral direct', 'Risque hémorragique accru.'],
    ['isrs', 'ains', 'warning', 'ISRS et AINS', 'Risque hémorragique digestif : protection gastrique.'],
    ['isrs', 'antiagregant', 'warning', 'ISRS et antiagrégant', 'Risque hémorragique digestif.'],
    ['benzodiazepine', 'opioide', 'danger', 'Benzodiazépine et opioïde', 'Risque de dépression respiratoire et de sédation profonde : association à éviter.'],
    ['methotrexate', 'ains', 'warning', 'Méthotrexate et AINS', 'Toxicité hématologique accrue.'],
    ['methotrexate', 'cotrimoxazole', 'danger', 'Méthotrexate et cotrimoxazole', 'Toxicité hématologique grave : association contre-indiquée.'],
    ['colchicine', 'macrolide', 'danger', 'Colchicine et macrolide', 'Risque de toxicité de la colchicine : association déconseillée.'],
    ['digoxine', 'amiodarone', 'warning', 'Digoxine et amiodarone', 'Augmentation de la digoxinémie : réduire la dose.'],
    ['bbloquant', 'icalcique_nondhp', 'danger', 'Bêtabloquant et vérapamil ou diltiazem', 'Risque de bradycardie et de bloc : association déconseillée.'],
    ['corticoide', 'ains', 'warning', 'Corticoïde et AINS', 'Risque d\'ulcère et d\'hémorragie digestive.'],
    ['corticoide', 'fluoroquinolone', 'warning', 'Corticoïde et fluoroquinolone', 'Risque de rupture tendineuse.'],
    ['aod', 'antiagregant', 'warning', 'Anticoagulant oral direct et antiagrégant', 'Risque hémorragique : association à justifier.'],
    ['aod', 'macrolide', 'warning', 'Anticoagulant oral direct et macrolide', 'Augmentation possible de l\'exposition à l\'anticoagulant (clarithromycine) : prudence.'],
    ['aod', 'azole', 'warning', 'Anticoagulant oral direct et antifongique azolé', 'Augmentation de l\'exposition à l\'anticoagulant : association à éviter ou à adapter.'],
    ['aod', 'rifampicine', 'danger', 'Anticoagulant oral direct et rifampicine', 'Baisse de l\'efficacité anticoagulante : association déconseillée.'],
    ['avk', 'rifampicine', 'warning', 'AVK et rifampicine', 'Baisse de l\'INR : surveillance étroite.'],
    ['avk', 'millepertuis', 'danger', 'AVK et millepertuis', 'Baisse de l\'INR : association contre-indiquée.'],
    ['aod', 'millepertuis', 'danger', 'Anticoagulant oral direct et millepertuis', 'Baisse de l\'efficacité : association contre-indiquée.'],
    ['contraceptif', 'rifampicine', 'warning', 'Contraceptif hormonal et rifampicine', 'Inducteur enzymatique : efficacité contraceptive diminuée, méthode non hormonale (DIU cuivre).'],
    ['contraceptif', 'millepertuis', 'warning', 'Contraceptif hormonal et millepertuis', 'Efficacité contraceptive diminuée.'],
    ['contraceptif', 'anticonvulsivant-inducteur', 'warning', 'Contraceptif hormonal et antiépileptique inducteur', 'Efficacité contraceptive diminuée : contraception non hormonale ou DIU.'],
    ['ains', 'iec', 'warning', 'AINS et IEC', 'Risque d\'insuffisance rénale aiguë et baisse de l\'effet antihypertenseur, surtout avec un diurétique (triple association).'],
    ['ains', 'ara2', 'warning', 'AINS et sartan', 'Risque d\'insuffisance rénale aiguë et baisse de l\'effet antihypertenseur.'],
    ['ains', 'thiazidique', 'warning', 'AINS et diurétique thiazidique', 'Risque d\'insuffisance rénale aiguë et baisse de l\'effet diurétique.'],
    ['ains', 'diuretique-anse', 'warning', 'AINS et diurétique de l\'anse', 'Risque d\'insuffisance rénale aiguë et baisse de l\'effet diurétique.'],
    ['ains', 'antialdo', 'warning', 'AINS et antialdostérone', 'Risque d\'hyperkaliémie et d\'insuffisance rénale.'],
    ['ains', 'antiagregant', 'warning', 'AINS et antiagrégant', 'Risque hémorragique digestif ; l\'ibuprofène peut diminuer l\'effet antiagrégant de l\'aspirine.'],
    ['ains', 'fluoroquinolone', 'info', 'AINS et fluoroquinolone', 'Risque accru de convulsions.'],
    ['clopidogrel', 'omeprazole', 'warning', 'Clopidogrel et oméprazole ou ésoméprazole', 'Baisse de l\'effet antiagrégant : préférer le pantoprazole.'],
    ['ipp', 'methotrexate', 'warning', 'Inhibiteur de la pompe à protons et méthotrexate', 'Augmentation de la toxicité du méthotrexate à forte dose.'],
    ['methotrexate', 'penicilline', 'warning', 'Méthotrexate et pénicilline', 'Diminution de l\'élimination du méthotrexate : toxicité hématologique.'],
    ['levothyroxine', 'fer', 'warning', 'Lévothyroxine et fer', 'Diminution de l\'absorption : espacer d\'au moins 4 heures.'],
    ['levothyroxine', 'calcium', 'warning', 'Lévothyroxine et calcium', 'Diminution de l\'absorption : espacer d\'au moins 4 heures.'],
    ['levothyroxine', 'ipp', 'info', 'Lévothyroxine et inhibiteur de la pompe à protons', 'Absorption diminuée : TSH à contrôler.'],
    ['bisphosphonate', 'calcium', 'warning', 'Bisphosphonate et calcium', 'Diminution de l\'absorption : prendre le bisphosphonate à jeun, calcium à distance (au moins 30 minutes à 2 heures).'],
    ['bisphosphonate', 'fer', 'warning', 'Bisphosphonate et fer', 'Diminution de l\'absorption : espacer les prises.'],
    ['bisphosphonate', 'ains', 'info', 'Bisphosphonate oral et AINS', 'Risque d\'irritation digestive haute.'],
    ['fluoroquinolone', 'fer', 'info', 'Fluoroquinolone et fer', 'Chélation : espacer d\'au moins 2 heures.'],
    ['fluoroquinolone', 'calcium', 'info', 'Fluoroquinolone et calcium', 'Chélation : espacer d\'au moins 2 heures.'],
    ['sulfamide', 'azole', 'warning', 'Sulfamide hypoglycémiant et antifongique azolé', 'Risque d\'hypoglycémie sévère.'],
    ['sulfamide', 'fluoroquinolone', 'warning', 'Sulfamide hypoglycémiant et fluoroquinolone', 'Risque de dysglycémie : surveiller la glycémie.'],
    ['sulfamide', 'cotrimoxazole', 'warning', 'Sulfamide hypoglycémiant et cotrimoxazole', 'Risque d\'hypoglycémie.'],
    ['insuline', 'bbloquant', 'info', 'Insuline et bêtabloquant', 'Les signes adrénergiques de l\'hypoglycémie peuvent être masqués.'],
    ['sulfamide', 'bbloquant', 'info', 'Sulfamide hypoglycémiant et bêtabloquant', 'Les signes adrénergiques de l\'hypoglycémie peuvent être masqués.'],
    ['isrs', 'tamoxifene', 'warning', 'ISRS et tamoxifène', 'La paroxétine et la fluoxétine inhibent l\'activation du tamoxifène (CYP2D6) : préférer la sertraline ou l\'escitalopram.'],
    ['isrs', 'antidepresseur-autre', 'warning', 'ISRS et autre antidépresseur', 'Risque de syndrome sérotoninergique.'],
    ['antidepresseur-autre', 'tramadol', 'warning', 'Antidépresseur et tramadol', 'Risque de syndrome sérotoninergique et de convulsions.'],
    ['opioide', 'antipsychotique', 'info', 'Opioïde et antipsychotique', 'Sédation et hypotension additives.'],
    ['benzodiazepine', 'antipsychotique', 'info', 'Benzodiazépine et antipsychotique', 'Sédation additive.'],
    ['qt', 'macrolide', 'warning', 'Médicament allongeant le QT et macrolide', 'Risque de torsades de pointes : ECG et kaliémie.'],
    ['qt', 'fluoroquinolone', 'warning', 'Médicament allongeant le QT et fluoroquinolone', 'Risque de torsades de pointes : ECG et kaliémie.'],
    ['qt', 'amiodarone', 'warning', 'Médicament allongeant le QT et amiodarone', 'Risque de torsades de pointes : ECG et kaliémie.'],
    ['macrolide', 'fluoroquinolone', 'warning', 'Macrolide et fluoroquinolone', 'Cumul d\'allongement du QT.'],
    ['amiodarone', 'fluoroquinolone', 'warning', 'Amiodarone et fluoroquinolone', 'Risque de torsades de pointes.'],
    ['amiodarone', 'macrolide', 'warning', 'Amiodarone et macrolide', 'Risque de torsades de pointes.'],
    ['amiodarone', 'bbloquant', 'warning', 'Amiodarone et bêtabloquant', 'Risque de bradycardie et de bloc auriculo-ventriculaire.'],
    ['digoxine', 'macrolide', 'warning', 'Digoxine et macrolide', 'Augmentation de la digoxinémie : surveillance.'],
    ['digoxine', 'icalcique_nondhp', 'warning', 'Digoxine et vérapamil ou diltiazem', 'Augmentation de la digoxinémie et bradycardie.'],
    ['digoxine', 'thiazidique', 'warning', 'Digoxine et diurétique thiazidique', 'L\'hypokaliémie favorise la toxicité digitalique : kaliémie.'],
    ['digoxine', 'diuretique-anse', 'warning', 'Digoxine et diurétique de l\'anse', 'L\'hypokaliémie favorise la toxicité digitalique : kaliémie.'],
    ['ipde5', 'alphabloquant', 'warning', 'Inhibiteur de la PDE5 et alphabloquant', 'Risque d\'hypotension orthostatique : débuter à faible dose.'],
    ['statine', 'amiodarone', 'info', 'Statine et amiodarone', 'Simvastatine limitée à 20 mg par jour.'],
    ['statine', 'icalcique_nondhp', 'info', 'Statine et vérapamil ou diltiazem', 'Simvastatine limitée à 10 à 20 mg par jour.'],
    ['lithium', 'antipsychotique', 'info', 'Lithium et antipsychotique', 'Risque de neurotoxicité : surveillance clinique.'],
    ['colchicine', 'statine', 'info', 'Colchicine et statine', 'Risque de myopathie : surveiller les douleurs musculaires.'],
    ['colchicine', 'azole', 'danger', 'Colchicine et antifongique azolé', 'Risque de toxicité de la colchicine : association déconseillée.'],
    ['allopurinol', 'penicilline', 'info', 'Allopurinol et amoxicilline', 'Risque accru d\'éruption cutanée.'],
    ['metformine', 'corticoide', 'info', 'Metformine et corticoïde', 'Hyperglycémie sous corticoïde : adapter la surveillance glycémique.'],
  ];
  R.register({
    id: 'guard-interaction',
    label: 'Interaction médicamenteuse',
    check: function (c) {
      const out = [];
      const mine = tagsOfText(lineText(c.line));
      const others = [];
      c.lines.forEach(function (o) { if (o.id !== c.line.id) others.push({ tags: tagsOfText(lineText(o)), name: R.lineName(o), where: 'ordonnance', id: o.id }); });
      R.activeTreatments(c.patient, c.today).forEach(function (tr, i) {
        others.push({ tags: tagsOfText(norm([tr.drug].concat(tr.substances || []).join(' '))), name: tr.drug || 'traitement habituel', where: 'traitement habituel', id: 'h' + i });
      });
      const seen = {};
      INTERACTIONS.forEach(function (it, n) {
        others.forEach(function (o) {
          const hit = (mine[it[0]] && o.tags[it[1]]) || (mine[it[1]] && o.tags[it[0]]);
          if (!hit) return;
          if (o.where === 'ordonnance' && o.id < c.line.id) return; // une seule alerte par paire de lignes
          const key = it[3] + ':' + o.id;
          if (seen[key]) return;
          seen[key] = true;
          out.push(a(n + '-' + o.id, it[2], 'Interaction : ' + it[3], '« ' + R.lineName(c.line) + ' » avec « ' + o.name + ' » (' + o.where + '). ' + it[4]));
        });
      });
      return out;
    },
  });

  /* ---------- Règle 6 : adaptation à la fonction rénale ---------- */
  const RENAL = [
    [/colchicine/, 60, 'colchicine', 'Réduire la dose (toxicité neuromusculaire).'],
    [/aciclovir|valaciclovir/, 60, 'aciclovir', 'Adapter la dose à la clairance.'],
    [/gabapentine|pregabaline/, 60, 'gabapentinoïde', 'Adapter la dose à la clairance (sédation, confusion).'],
    [/ciprofloxacine|levofloxacine|ofloxacine/, 30, 'fluoroquinolone', 'Adapter la posologie.'],
    [/cotrimoxazole|sulfamethoxazole/, 30, 'cotrimoxazole', 'Réduire de moitié si clairance 15 à 30 ; éviter sous 15.'],
    [/tramadol/, 30, 'tramadol', 'Espacer les prises.'],
    [/enoxaparine/, 30, 'énoxaparine', 'Réduire la dose sous 30 mL/min.'],
    [/allopurinol/, 60, 'allopurinol', 'Doses progressives, adaptées à la clairance.'],
    [/sitagliptine|vildagliptine|saxagliptine/, 45, 'inhibiteur de la DPP-4', 'Adapter la dose à la clairance.'],
    [/amoxicilline|cefpodoxime|cefuroxime|cefixime|ceftriaxone/, 30, 'bêtalactamine', 'Espacer les prises sous 30 mL/min (voir la fiche d\'adaptation des antibiotiques).'],
    [/metoclopramide/, 60, 'métoclopramide', 'Réduire la dose de moitié sous 60 mL/min.'],
  ];
  R.register({
    id: 'guard-renal',
    label: 'Adaptation à la fonction rénale',
    check: function (c) {
      const ctx = ctxOf(c);
      const e = ctx.egfr && ctx.egfr.months < 12 ? ctx.egfr : null;
      if (!e) return [];
      const text = lineText(c.line);
      const out = [];
      RENAL.forEach(function (r, i) {
        if (r[0].test(text) && e.value < r[1]) out.push(a('rein-' + i, 'warning', 'Adapter à la fonction rénale : ' + r[2], 'DFG ' + Math.round(e.value) + ' mL/min (' + C.frDate(e.date) + '). ' + r[3]));
      });
      return out;
    },
  });

  return R;
});
