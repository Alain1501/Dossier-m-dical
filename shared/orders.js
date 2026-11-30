/*
 * Ordonnances et courriers séparés : biologie, imagerie et explorations, kinésithérapie, soins infirmiers (IDE),
 * lettre au spécialiste. Module pur : classement des propositions de la conduite à tenir, normalisation, texte de la lettre.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMOrders = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TYPES = [
    { id: 'bio', label: 'Biologie', title: 'Ordonnance de biologie', prefix: 'BIO', addLabel: 'Analyse' },
    { id: 'imagerie', label: 'Imagerie et explorations', title: 'Ordonnance d\'imagerie et d\'explorations', prefix: 'IMG', addLabel: 'Examen' },
    { id: 'kine', label: 'Kinésithérapie', title: 'Ordonnance de kinésithérapie', prefix: 'KIN', addLabel: 'Acte' },
    { id: 'ide', label: 'Soins infirmiers', title: 'Ordonnance de soins infirmiers', prefix: 'IDE', addLabel: 'Soin' },
    { id: 'lettre', label: 'Lettre au spécialiste', title: 'Lettre d\'adressage', prefix: 'LET', addLabel: '' },
  ];
  const TYPE_IDS = TYPES.map(function (t) { return t.id; });

  function nrm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  const IMG_RE = /radiograph|\brx\b|echograph|echo-?doppler|doppler|scanner|\btdm\b|\birm\b|mammograph|osteodensitometrie|\bdxa\b|scintigraph|\becg\b|electrocardiogramme|spirometrie|\befr\b|holter|\bmapa\b|epreuve d.effort|fibroscopie|endoscopie|coloscopie|gastroscopie|fond d.oeil|audiogramme|audiometrie|electromyogramme|\bemg\b|electroencephalogramme|\beeg\b|capillaroscopie|uroscanner|elastometrie|fibroscan|anuscopie|polygraphie|polysomnographie/;

  /* Un libellé d'examen relève-t-il de la biologie, de l'imagerie/exploration ou de rien d'autre (bandelette au cabinet) ? */
  function classifyExam(label) {
    const t = nrm(label);
    if (/bandelette|test de diagnostic rapide|\btdr\b|glycemie capillaire/.test(t)) return 'cabinet';
    if (IMG_RE.test(t)) return 'imagerie';
    return 'bio';
  }

  const SPECIALTIES = [
    ['cardiolog', 'Cardiologie'], ['rhumatolog', 'Rhumatologie'], ['dermatolog', 'Dermatologie'], ['endocrino', 'Endocrinologie'],
    ['diabeto', 'Endocrinologie-diabétologie'], ['neurolog', 'Neurologie'], ['psychiatr', 'Psychiatrie'], ['urolog', 'Urologie'],
    ['ophtalmolog', 'Ophtalmologie'], ['orl', 'ORL'], ['gynecolog', 'Gynécologie'], ['pneumolog', 'Pneumologie'],
    ['gastro', 'Hépato-gastro-entérologie'], ['hepato', 'Hépato-gastro-entérologie'], ['nephrolog', 'Néphrologie'],
    ['geriatr', 'Gériatrie'], ['chirurg', 'Chirurgie'], ['proctolog', 'Proctologie'], ['odontolog', 'Chirurgie dentaire'],
    ['hypertensiolog', 'Cardiologie (hypertension)'], ['infectiolog', 'Infectiologie'], ['hematolog', 'Hématologie'],
    ['allergolog', 'Allergologie'], ['pediatr', 'Pédiatrie'], ['oncolog', 'Oncologie'], ['addictolog', 'Addictologie'],
  ];

  function specialtyOf(text) {
    const t = nrm(text);
    for (let i = 0; i < SPECIALTIES.length; i++) {
      const re = SPECIALTIES[i][0] === 'orl' ? /\borl\b/ : new RegExp(SPECIALTIES[i][0]);
      if (re.test(t)) return SPECIALTIES[i][1];
    }
    return '';
  }

  const KINE_RE = /kinesith|reeducation|manoeuvre d.epley|manoeuvre de semont/;
  const IDE_RE = /soins? infirmier|infirmier a domicile|\bide\b|pansement quotidien|pansements? (a|au) domicile|injection (sous-cutanee|intramusculaire) a domicile|prise de sang a domicile|surveillance infirmiere/;

  /* Répartit ce que propose la conduite à tenir (étapes cochées) en ordonnances séparées. */
  /* Prescriptions de kinésithérapie et de soins infirmiers rédigées comme un médecin les écrit (acte, objectif, nombre de séances).
     Elles ne reprennent jamais le texte des fiches : une mention « kinésithérapie » dans une fiche ne suffit pas à la prescrire. */
  const KINE = [
    { re: /vppb|vertige positionnel/, label: 'Kinésithérapie vestibulaire : manœuvre libératoire (Epley ou Semont selon le canal atteint)', sessions: 3, note: 'Vertige positionnel paroxystique bénin. Contrôle après la manœuvre, éviter les mouvements brusques de tête le jour même.' },
    { re: /(lombalgie|lombosciatique|sciatique).*(chronique|subaigu|plus de (4|6|12) semaines|persist)|(chronique|subaigu).*(lombalgie|lombosciatique)/, label: 'Kinésithérapie : rééducation active du rachis lombaire (renforcement, étirements, éducation au mouvement)', sessions: 10, note: 'Lombalgie persistante. Pas de massage passif exclusif, pas d\'agents physiques seuls.' },
    { re: /entorse (de )?(la )?cheville|entorse externe/, label: 'Kinésithérapie : rééducation de cheville (proprioception, renforcement des péroniers, récupération des amplitudes)', sessions: 10, note: 'Entorse de la cheville, rééducation précoce.' },
    { re: /gonarthrose|arthrose (du )?genou/, label: 'Kinésithérapie : renforcement du quadriceps, mobilisation et exercices actifs du genou', sessions: 10, note: 'Gonarthrose, exercice physique en première intention.' },
    { re: /coxarthrose|arthrose (de la )?hanche/, label: 'Kinésithérapie : exercices actifs de la hanche, renforcement musculaire et rééducation à la marche', sessions: 10, note: 'Coxarthrose.' },
    { re: /cervicalgie.*(chronique|persist)|torticolis.*(persist|chronique)/, label: 'Kinésithérapie : rééducation cervicale active (mobilisation, renforcement des fléchisseurs profonds)', sessions: 10, note: 'Cervicalgie persistante.' },
    { re: /capsulite|epaule gelee|tendinopathie (de la )?coiffe|periarthrite scapulo/, label: 'Kinésithérapie : rééducation de l\'épaule (récupération des amplitudes, renforcement de la coiffe)', sessions: 15, note: 'Épaule douloureuse ou raide.' },
    { re: /tendinite|tendinopathie/, label: 'Kinésithérapie : rééducation excentrique et étirements du tendon atteint', sessions: 10, note: 'Tendinopathie.' },
    { re: /chute|troubles? de l.equilibre|marche instable/, label: 'Kinésithérapie : rééducation de l\'équilibre et de la marche, renforcement des membres inférieurs', sessions: 15, note: 'Prévention des chutes chez le sujet âgé.' },
    { re: /bronchiolite/, label: 'Kinésithérapie respiratoire : désencombrement bronchique', sessions: 5, note: 'Bronchiolite du nourrisson, si encombrement gênant (recommandation de la Haute Autorité de santé : pas systématique).' },
    { re: /bpco|insuffisance respiratoire chronique/, label: 'Réadaptation respiratoire : kinésithérapie respiratoire et réentraînement à l\'effort', sessions: 20, note: 'BPCO symptomatique.' },
  ];
  const IDE = [
    { re: /plaie chronique|ulcere (de jambe|veineux|arteriel)|escarre|pied diabetique/, label: 'Soins infirmiers à domicile : pansement de la plaie selon l\'évolution, évaluation de la cicatrisation, surveillance des signes d\'infection', frequency: '3 fois par semaine', duration: '1 mois, à renouveler selon l\'évolution', note: 'Mesurer et noter la plaie à chaque réfection.' },
    { re: /injection (sous.?cutanee|intramusculaire)|insuline|anticoagulant (injectable)?|hbpm|enoxaparine|fondaparinux/, label: 'Soins infirmiers à domicile : administration du traitement injectable prescrit', frequency: 'selon la prescription', duration: 'selon la prescription', note: '' },
    { re: /prise de sang a domicile|bilan a domicile/, label: 'Prélèvement sanguin à domicile', frequency: 'une fois', duration: '', note: 'Patient non déplaçable.' },
  ];

  function deriveOrders(steps, ctx) {
    const out = { bio: [], imagerie: [], kine: [], ide: [], lettre: [] };
    const motifText = nrm((ctx && ctx.motif) || '');
    const seen = {};
    function add(type, label, extra) {
      const k = type + '|' + nrm(label).replace(/\b(12 derivations|de repos|transthoracique|bilateral[es]?|de face et de profil|face et profil)\b/g, '').replace(/\s+/g, ' ').trim();
      if (!label || seen[k]) return;
      if (type === 'lettre' || type === 'imagerie') {
        const cn = function (t) { return nrm(t).replace(/\binjecte\b/g, 'avec injection').replace(/\s+/g, ' ').trim(); };
        const nl = cn(label);
        if (out[type].some(function (x) { const e = cn(x.label); return e.indexOf(nl) === 0 || nl.indexOf(e) === 0; })) return;
      }
      seen[k] = true;
      out[type].push(Object.assign({ label: label }, extra || {}));
    }
    // Ordonnances rédigées par situation (priment sur les catalogues génériques)
    const ex = (ctx && ctx.extra) || null;
    if (ex) {
      ['bio', 'imagerie', 'kine', 'ide', 'lettre'].forEach(function (t) { (ex[t] || []).forEach(function (x) { add(t, x.label, x); }); });
    }
    (steps || []).forEach(function (st) {
      if (!st || st.skipped) return;
      (st.exam || []).forEach(function (e) {
        const c = classifyExam(e);
        if (c === 'bio' || c === 'imagerie') add(c, e, { why: st.title });
      });
      const text = (st.title || '') + ' ' + (st.detail || '');
      const tn = nrm(text);
      if (!/appel du samu|prescrire le 15/.test(tn)) {
        let sp = '';
        if (st.phase === 'orientation' && /^avis |adresser|orientation/.test(nrm(st.title))) sp = specialtyOf(st.title) || specialtyOf(st.detail);
        if (!sp) {
          const re = /(adresser|adressage|orienter|adresse)\s+(?:le patient\s+|la patiente\s+)?([^.;:,]{0,60})/g;
          let m;
          while (!sp && (m = re.exec(tn))) sp = specialtyOf(m[2]);
        }
        if (sp) add('lettre', sp, { why: st.title, note: st.detail || '' });
      }
    });
    KINE.forEach(function (k) { if (!(ex && (ex.kine || []).length) && k.re.test(motifText)) add('kine', k.label, { note: k.note, sessions: k.sessions }); });
    IDE.forEach(function (k) { if (!(ex && (ex.ide || []).length) && k.re.test(motifText)) add('ide', k.label, { note: k.note, frequency: k.frequency, duration: k.duration }); });
    return out;
  }

  function countAll(d) { return TYPE_IDS.reduce(function (n, t) { return n + (d[t] || []).length; }, 0); }

  function typeOf(id) { return TYPES.find(function (t) { return t.id === id; }) || null; }

  let seq = 0;
  function newId() { return 'o' + Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6); }

  /* Reconstruit un enregistrement à partir de la saisie : l'écran n'est jamais cru. */
  function normalize(input, prev) {
    const t = typeOf(input.type || (prev && prev.type));
    if (!t) throw new Error('Type d\'ordonnance inconnu.');
    const p = prev || {};
    const str = function (v, n) { return String(v == null ? '' : v).slice(0, n || 500); };
    const items = (Array.isArray(input.items) ? input.items : []).map(function (x) {
      return {
        id: str(x.id, 40) || newId(), label: str(x.label, 300).trim(), note: str(x.note, 600),
        sessions: x.sessions === '' || x.sessions == null || isNaN(Number(x.sessions)) ? null : Math.max(0, Math.min(200, Math.round(Number(x.sessions)))),
        frequency: str(x.frequency, 120), duration: str(x.duration, 120), ald: !!x.ald,
      };
    }).filter(function (x) { return x.label; });
    const urg = ['normal', 'rapide', 'urgent'].indexOf(input.urgency) >= 0 ? input.urgency : 'normal';
    return {
      id: p.id || str(input.id, 40) || newId(), type: t.id, status: p.status || 'draft', number: p.number || '',
      date: /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : (p.date || ''),
      consultationId: str(input.consultationId != null ? input.consultationId : p.consultationId, 60),
      items: items, clinical: str(input.clinical, 4000), question: str(input.question, 1500),
      specialty: str(input.specialty, 120), recipient: str(input.recipient, 200), urgency: urg,
      body: str(input.body, 8000), fasting: !!input.fasting, site: ['labo', 'domicile'].indexOf(input.site != null ? input.site : p.site) >= 0 ? (input.site != null ? input.site : p.site) : '', ald: !!input.ald,
      createdAt: p.createdAt || '', updatedAt: p.updatedAt || '', issuedAt: p.issuedAt || '', cancelledAt: p.cancelledAt || '', cancelReason: p.cancelReason || '',
    };
  }

  function listOf(items) { return items.map(function (x) { return '- ' + x.label; }).join('\n'); }

  /* Texte de la lettre au confrère, rédigé à partir du dossier. Style : « je », phrases simples, sans deux-points ni point-virgule. */
  function letterBody(o) {
    const lines = [];
    lines.push('Cher confrère, chère consœur,');
    lines.push('');
    lines.push('Je vous adresse ' + (o.patientLabel || (o.sex === 'F' ? 'cette patiente' : 'ce patient')) + (o.question ? ' pour ' + String(o.question).replace(/[.\s]+$/, '').replace(/^pour\s+/i, '') : ' pour avis spécialisé') + '.');
    if (o.urgency === 'urgent') lines.push('La prise en charge me paraît urgente.');
    else if (o.urgency === 'rapide') lines.push('Un rendez-vous rapide me paraît souhaitable.');
    if (o.clinical) { lines.push(''); lines.push(String(o.clinical).trim()); }
    if (o.antecedents) { lines.push(''); lines.push('Antécédents'); lines.push(o.antecedents); }
    if (o.treatments) { lines.push(''); lines.push('Traitement en cours'); lines.push(o.treatments); }
    if (o.allergies) { lines.push(''); lines.push('Allergies'); lines.push(o.allergies); }
    if (o.exams) { lines.push(''); lines.push('Examens réalisés'); lines.push(o.exams); }
    lines.push('');
    lines.push('Je vous remercie de votre aide et reste à votre disposition pour toute information complémentaire.');
    lines.push('');
    lines.push('Bien confraternellement,');
    let out = lines.join('\n');
    if (o.sex === 'M') out = out.replace(/\bla patiente\b/g, 'le patient').replace(/\bLa patiente\b/g, 'Le patient').replace(/\bune patiente\b/g, 'un patient').replace(/\bcette patiente\b/g, 'ce patient').replace(/\bpatiente\b/g, 'patient');
    else if (o.sex === 'F') out = out.replace(/\ble patient\b/g, 'la patiente').replace(/\bLe patient\b/g, 'La patiente').replace(/\bun patient\b/g, 'une patiente').replace(/\bce patient\b/g, 'cette patiente');
    return out;
  }

  return { TYPES: TYPES, TYPE_IDS: TYPE_IDS, typeOf: typeOf, classifyExam: classifyExam, specialtyOf: specialtyOf, deriveOrders: deriveOrders, countAll: countAll, normalize: normalize, letterBody: letterBody, listOf: listOf, newId: newId };
});
