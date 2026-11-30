/*
 * Contrôle de cohérence d'une ordonnance avec le motif : repère la ligne sans rapport avec la situation reconnue
 * ou qui n'est pas le traitement de première intention des fiches, et propose le traitement recommandé.
 * Avis d'aide seulement : le médecin décide.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { require('./care'); module.exports = factory(require('./care')); }
  else factory(root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || C.reviewRx) return C;
  const nrm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };

  /* Familles de substances : pour reconnaître une même classe sans dépendre du code ATC (absent de la base pour la plupart des médicaments). */
  const FAMILIES = [
    ['abx', 'penicillines', /amoxicilline|ampicilline|oxacilline|cloxacilline|benzylpenicilline|phenoxymethylpenicilline|penicilline|piperacilline|ticarcilline|clavulan/],
    ['abx', 'macrolides', /azithromycine|clarithromycine|erythromycine|josamycine|spiramycine|roxithromycine|pristinamycine/],
    ['abx', 'quinolones', /ciprofloxacine|ofloxacine|levofloxacine|moxifloxacine|norfloxacine/],
    ['abx', 'cephalosporines', /cef|ceph/],
    ['abx', 'tetracyclines', /doxycycline|minocycline|lymecycline|tetracycline/],
    ['abx', 'autres antibiotiques', /fosfomycine|nitrofurantoine|trimethoprime|sulfamethoxazole|metronidazole|clindamycine|gentamicine|rifampicine|fusidique|pivmecillinam|cotrimoxazole/],
    ['ains', 'ains', /ibuprofene|ketoprofene|diclofenac|naproxene|flurbiprofene|acide niflumique|nimesulide|piroxicam|meloxicam|celecoxib|etoricoxib|indometacine|acide mefenamique|aceclofenac|alminoprofene/],
    ['cortico', 'corticoides', /prednisone|prednisolone|methylprednisolone|betamethasone|dexamethasone|cortancyl|hydrocortisone|cortisone/],
    ['psy', 'benzodiazepines', /diazepam|alprazolam|lorazepam|bromazepam|zolpidem|zopiclone|clonazepam|oxazepam|tetrazepam|clorazepate|prazepam|loprazolam|lormetazepam|nordazepam|clobazam|buspirone|hydroxyzine/],
    ['opioide', 'opioides', /tramadol|codeine|morphine|oxycodone|opium|nalbuphine|buprenorphine|fentanyl|dihydrocodeine/],
    ['antitussif', 'antitussifs', /pholcodine|dextromethorphane|oxomemazine|noscapine|ambroxol|acetylcysteine|carbocisteine|bromhexine|erdosteine|codethyline|pentoxyverine|clobutinol/],
    ['ipp', 'ipp', /omeprazole|esomeprazole|pantoprazole|lansoprazole|rabeprazole/],
    ['antihistaminique', 'antihistaminiques', /cetirizine|loratadine|desloratadine|bilastine|levocetirizine|fexofenadine|rupatadine|ebastine|mizolastine|alimemazine|dexchlorpheniramine/],
    ['statine', 'statines', /atorvastatine|simvastatine|rosuvastatine|pravastatine|fluvastatine|ezetimibe/],
    ['antalgique', 'antalgiques de palier 1', /paracetamol|nefopam|aspirine|acide acetylsalicylique/],
  ];
  const CLASS_MSG = {
    abx: ['un antibiotique', 'Une antibiothérapie n\'est pas recommandée dans cette situation (virale ou non bactérienne), sauf complication ou surinfection documentée.'],
    cortico: ['un corticoïde par voie générale', 'La corticothérapie générale n\'est pas recommandée dans cette situation.'],
    ains: ['un anti-inflammatoire non stéroïdien', 'Les AINS ne sont pas recommandés dans cette situation (risque digestif, rénal et cardiovasculaire sans bénéfice démontré).'],
    psy: ['un anxiolytique ou hypnotique', 'Les benzodiazépines et apparentés ne sont pas recommandés ici (dépendance, chutes, troubles cognitifs).'],
    opioide: ['un opioïde', 'Un opioïde n\'est pas indiqué en première intention dans cette situation.'],
    antitussif: ['un antitussif ou mucolytique', 'Les antitussifs et mucolytiques n\'ont pas d\'efficacité démontrée et exposent à des effets indésirables, surtout chez l\'enfant.'],
    ipp: ['un inhibiteur de la pompe à protons', 'L\'IPP n\'est pas justifié sans indication (reflux, protection gastrique d\'un traitement à risque, ulcère).'],
  };
  function familyOf(text) {
    const t = nrm(text);
    return FAMILIES.find(function (f) { return f[2].test(t); }) || null;
  }
  const ALWAYS_OK = /paracetamol/;

  /* lines : [{ id, name, substances: [..], atc }] ; opts.atcOf(sub) facultatif ; opts.motif, opts.diagnosis */
  C.reviewRx = function (patient, lines, opts) {
    const o = opts || {};
    const motif = [o.motif, o.diagnosis].filter(Boolean).join(' ').trim();
    const out = { evaluated: false, motif: motif, situations: [], expected: [], items: [] };
    if (!motif) { out.message = 'Reliez l\'ordonnance à une consultation avec un motif pour contrôler sa cohérence.'; return out; }
    let r;
    try { r = C.evaluate(patient, { motif: motif, today: o.today }); } catch (e) { out.message = 'Contrôle indisponible.'; return out; }
    out.situations = r.situations.map(function (s) { return { id: s.id, label: s.label, lib: s.lib, libLabel: s.libLabel }; });
    if (!r.situations.length) { out.message = 'Aucune conduite préparée pour ce motif : cohérence non évaluable.'; return out; }
    out.evaluated = true;
    const lib = out.situations.find(function (s) { return s.lib; }) || {};
    out.expected = r.prescriptions.map(function (x) {
      return { sub: x.sub || '', strength: x.strength || '', form: x.form || '', label: x.label, text: x.text || '', lib: x.lib || lib.lib, libLabel: x.libLabel || lib.libLabel };
    });
    const trait = r.steps.filter(function (s) { return s.phase === 'traitement' && !s.skipped; }).slice(0, 3).map(function (s) { return { title: s.title, detail: s.detail || '' }; });
    out.fiche = trait;
    const habitual = ((patient && patient.treatments) || []).filter(function (t) { return !t.stopped && t.drug; })
      .map(function (t) { return nrm([t.drug].concat(t.substances || []).join(' ')); });
    const expFam = out.expected.map(function (e) { const f = familyOf(e.sub + ' ' + e.label); return f ? f[0] : ''; });

    (lines || []).forEach(function (l) {
      const subs = nrm((l.substances || []).join(' ') + ' ' + (l.name || ''));
      if (!subs.trim()) return;
      const fam = familyOf(subs);
      if (ALWAYS_OK.test(subs)) { out.items.push({ lineId: l.id, name: l.name, status: 'ok' }); return; }
      const hit = out.expected.findIndex(function (e) { return e.sub && subs.indexOf(nrm(e.sub)) >= 0; });
      if (hit >= 0) {
        const e0 = out.expected[hit];
        const assoc = (l.substances || []).length > 1 && (l.substances || []).some(function (x) { return nrm(x).indexOf(nrm(e0.sub)) < 0; });
        if (assoc) {
          out.items.push({ lineId: l.id, name: l.name, status: 'class', level: 'warning',
            title: 'Association non nécessaire : la recommandation vise la substance seule',
            detail: 'Pour « ' + motif + ' », les recommandations proposent ' + e0.label + (e0.text ? ' (' + e0.text + ')' : '') + '. ' + l.name + ' associe ' + (l.substances || []).join(' et ').toLowerCase() + ' : spectre élargi sans justification dans cette situation, sauf échec ou facteur de risque documenté.',
            propose: [e0] });
          return;
        }
        out.items.push({ lineId: l.id, name: l.name, status: 'ok', match: e0.label }); return;
      }
      if (habitual.some(function (h) { return (l.substances || []).some(function (s) { return h.indexOf(nrm(s).split(' ')[0]) >= 0; }); })) {
        out.items.push({ lineId: l.id, name: l.name, status: 'habitual' }); return;
      }
      const sameClass = fam ? out.expected.findIndex(function (e, i) { return expFam[i] && expFam[i] === fam[0]; }) : -1;
      if (sameClass >= 0) {
        const e = out.expected[sameClass];
        out.items.push({ lineId: l.id, name: l.name, status: 'class', level: 'warning',
          title: 'Pas le traitement de première intention des recommandations',
          detail: 'Pour « ' + motif + ' », les recommandations proposent ' + e.label + (e.text ? ' (' + e.text + ')' : '') + '. Vous avez prescrit ' + l.name + '. Sauf raison particulière (allergie, résistance, échec), préférer la première intention.',
          propose: [e] });
        return;
      }
      const cls = fam && CLASS_MSG[fam[0]] ? [null, CLASS_MSG[fam[0]][0], CLASS_MSG[fam[0]][1]] : null;
      const lead = cls ? 'Ligne sans rapport avec la situation : ' + cls[1] + ' pour « ' + motif + ' ».' : 'Ligne sans rapport avec le motif « ' + motif + ' » ni avec les traitements habituels du patient.';
      out.items.push({ lineId: l.id, name: l.name, status: 'unrelated', level: cls ? 'danger' : 'warning',
        title: lead,
        detail: (cls ? cls[2] + ' ' : '') + (out.expected.length ? 'Traitement recommandé : ' + out.expected.map(function (e) { return e.label; }).join(', ') + '.' : 'Les recommandations ne prévoient pas de médicament systématique (mesures non médicamenteuses, antalgique si besoin).'),
        propose: out.expected });
    });
    return out;
  };
  return C;
});
