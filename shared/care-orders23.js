/* Suivi automatique tiré du dossier : bilans de surveillance dus selon les traitements en cours et les maladies chroniques.
 * Un bilan n'est proposé que s'il est absent ou plus ancien que le délai usuel. Délais et examens : connaissances de référence,
 * hors fiche, à valider par le médecin. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./care'), require('./care-orders1'));
  else factory(root.DMCare, root.DMCare);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  if (!C || !C.addDossierOrders || C._orders23) return C;
  C._orders23 = true;
  const H = 'hors fiche, à valider';
  /* classe de traitement ou maladie → examens : [libellé, code biologique suivi, délai en mois] */
  const TRT = {
    metformine: [['Créatinine avec DFG CKD-EPI', 'dfg', 12], ['HbA1c', 'hba1c', 6]],
    sulfamide: [['HbA1c', 'hba1c', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    insuline: [['HbA1c', 'hba1c', 4], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    isglt2: [['HbA1c', 'hba1c', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 6]],
    glp1: [['HbA1c', 'hba1c', 6]],
    idpp4: [['HbA1c', 'hba1c', 6]],
    statine: [['Bilan lipidique (EAL)', 'ldl', 12], ['ASAT, ALAT', 'alat', 12]],
    ezetimibe: [['Bilan lipidique (EAL)', 'ldl', 12]],
    fibrate: [['Bilan lipidique (EAL)', 'ldl', 12], ['ASAT, ALAT', 'alat', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    levothyroxine: [['TSH', 'tsh', 12]],
    antithyroidien: [['TSH', 'tsh', 3], ['NFS', 'hb', 3], ['ASAT, ALAT', 'alat', 3]],
    iec: [['Ionogramme sanguin', 'k', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    ara2: [['Ionogramme sanguin', 'k', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    arni: [['Ionogramme sanguin', 'k', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 6]],
    antialdo: [['Ionogramme sanguin', 'k', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 6]],
    thiazidique: [['Ionogramme sanguin', 'na', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    'diuretique-anse': [['Ionogramme sanguin', 'na', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 6]],
    digoxine: [['Ionogramme sanguin', 'k', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 6]],
    amiodarone: [['TSH', 'tsh', 6], ['ASAT, ALAT', 'alat', 6]],
    avk: [['INR', 'inr', 1]],
    aod: [['Créatinine avec DFG CKD-EPI', 'dfg', 12], ['NFS', 'hb', 12]],
    allopurinol: [['Uricémie', 'urate', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    methotrexate: [['NFS', 'hb', 3], ['ASAT, ALAT', 'alat', 3], ['Créatinine avec DFG CKD-EPI', 'dfg', 3]],
    bisphosphonate: [['Calcémie', 'ca', 12], ['25-OH vitamine D', 'vitd', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12]],
    antipsychotique: [['Glycémie à jeun', 'glyc', 12], ['Bilan lipidique (EAL)', 'ldl', 12], ['NFS', 'hb', 12], ['Ionogramme sanguin', 'na', 12], ['ASAT, ALAT', 'alat', 12]],
    antiepileptique: [['NFS', 'hb', 12], ['ASAT, ALAT', 'alat', 12], ['Ionogramme sanguin', 'na', 12]],
    lithium: [['Créatinine avec DFG CKD-EPI', 'dfg', 6], ['TSH', 'tsh', 6], ['Calcémie', 'ca', 12]],
    thm: [],
  };
  const COND = {
    dt2: [['HbA1c', 'hba1c', 4], ['Rapport albuminurie/créatininurie', 'acr', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12], ['Bilan lipidique (EAL)', 'ldl', 12]],
    dt1: [['HbA1c', 'hba1c', 4], ['Rapport albuminurie/créatininurie', 'acr', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12], ['TSH', 'tsh', 12]],
    hta: [['Ionogramme sanguin', 'k', 12], ['Créatinine avec DFG CKD-EPI', 'dfg', 12], ['Glycémie à jeun', 'glyc', 36]],
    irc: [['Créatinine avec DFG CKD-EPI', 'dfg', 6], ['Rapport albuminurie/créatininurie', 'acr', 6], ['NFS', 'hb', 12], ['Ionogramme sanguin', 'k', 6], ['Calcémie', 'ca', 12]],
    ic: [['Ionogramme sanguin', 'k', 6], ['Créatinine avec DFG CKD-EPI', 'dfg', 6], ['NFS', 'hb', 12]],
    dyslipidemie: [['Bilan lipidique (EAL)', 'ldl', 12]],
    hypothyroidie: [['TSH', 'tsh', 12]],
    obesite: [['Glycémie à jeun', 'glyc', 36], ['Bilan lipidique (EAL)', 'ldl', 36]],
    cirrhose: [['NFS', 'plq', 6], ['TP, TCA', 'tp', 6], ['ASAT, ALAT, GGT, PAL, bilirubine', 'alat', 6]],
  };
  const NOTE = function (c, code, months) { return c.bio(code) ? 'Dernier résultat il y a ' + C.agoText(c.bio(code).months) + ', contrôle tous les ' + months + ' mois.' : 'Aucun résultat dans le dossier, contrôle tous les ' + months + ' mois.'; };

  C.addDossierOrders(function (c) {
    if (c.child || c.infant) return {};
    const bio = [], seen = {};
    const add = function (list, why, kind) {
      list.forEach(function (e) {
        if (seen[e[0]]) return;
        if (!c.bioDue(e[1], e[2])) return;
        seen[e[0]] = true;
        bio.push({ label: e[0], source: H, urgency: 'routine', frequency: 'tous les ' + e[2] + ' mois', note: 'Suivi de ' + why + '. ' + NOTE(c, e[1], e[2]) });
      });
    };
    Object.keys(TRT).forEach(function (cls) { if (c.takes(cls) && TRT[cls].length) add(TRT[cls], cls === 'thm' ? 'traitement' : c.drugName(cls) || cls); });
    Object.keys(COND).forEach(function (tag) { if (c.has(tag)) add(COND[tag], (c.condLabel(tag) || tag).toLowerCase()); });
    const out = {};
    if (bio.length) out.bio = bio;
    if ((c.has('dt2') || c.has('dt1')) && !c.child) {
      const fo = c.lastScreening ? c.lastScreening(/fond|retin|ophtalm/) : null;
      if (!fo || c.monthsSince(fo.date) >= 24) out.imagerie = [{ label: 'Rétinographie ou fond d\'œil', source: H, urgency: 'routine', frequency: 'tous les 2 ans', note: 'Dépistage de la rétinopathie diabétique, ' + (fo ? 'dernier examen du ' + C.frDate(fo.date) : 'aucun examen noté dans le dossier') + '.' }];
    }
    if (c.takes('antipsychotique') && c.bioDue('qtc', 12)) out.imagerie = (out.imagerie || []).concat([{ label: 'Électrocardiogramme 12 dérivations', source: H, urgency: 'routine', frequency: 'tous les ans', note: 'Surveillance du QT sous antipsychotique.' }]);
    return out;
  });
  return C;
});
