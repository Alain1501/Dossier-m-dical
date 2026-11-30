/*
 * Lecture des comptes rendus (imagerie, spécialistes, hospitalisation) : type, date, conclusion,
 * et suggestions d'antécédents. Les suggestions ne sont jamais ajoutées sans validation du médecin.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMDocParse = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function norm(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9/.%\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const KINDS = [
    { kind: 'Imagerie', re: /\b(radiographie|radio du|scanner|tomodensitometrie|tdm|irm|imagerie par resonance|echographie|echo[- ]doppler|doppler|mammographie|scintigraphie|tep|pet scan|ostéodensitométrie|osteodensitometrie|coroscanner|angioscanner|arthroscanner|uroscanner)\b/, title: /(angioscanner[a-z\- ]*|coroscanner|scanner [a-z\- ]{3,40}|tdm [a-z\- ]{3,40}|irm [a-z\- ]{3,40}|echographie [a-z\- ]{3,40}|echo[- ]doppler [a-z\- ]{3,40}|radiographie [a-z\- ]{3,40}|mammographie[a-z\- ]*|scintigraphie [a-z\- ]{3,40}|osteodensitometrie[a-z\- ]*)/ },
    { kind: 'Compte rendu', re: /\b(compte rendu d hospitalisation|crh|sejour|hospitalise|lettre de liaison|motif d hospitalisation|date d entree|date de sortie)\b/, title: /(compte rendu d hospitalisation|lettre de liaison)/ },
    { kind: 'Compte rendu', re: /\b(compte rendu operatoire|anatomo|anatomopathologie|histologi|biopsie|cytologie|electrocardiogramme|ecg|holter|echocardiographie|echographie cardiaque|epreuve d effort|spirometrie|exploration fonctionnelle respiratoire|efr|fibroscopie|coloscopie|endoscopie|audiogramme|fond d oeil|consultation de cardiologie|consultation d endocrinologie)\b/, title: /(compte rendu operatoire|anatomopathologie|coloscopie|fibroscopie[a-z\- ]*|echocardiographie[a-z\- ]*|holter[a-z\- ]*|epreuve d effort|spirometrie|efr|fond d oeil)/ },
    { kind: 'Courrier', re: /\b(cher confrere|chere consoeur|cher docteur|chere collegue|cher collegue|je vous remercie de m avoir adresse|j ai recu en consultation|j ai vu en consultation)\b/, title: /(consultation de [a-z\-]+)/ },
    { kind: 'Bilan biologique', re: /\b(hemoglobine|creatinine|leucocytes|glycemie|hba1c|cholesterol|tsh|ferritine|bilan sanguin)\b/ },
  ];

  /* Dates : jj/mm/aaaa, jj.mm.aaaa, jj-mm-aaaa. */
  function dates(text, todayIso) {
    const out = [];
    const re = /\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})\b/g;
    let m;
    while ((m = re.exec(text))) {
      const d = +m[1], mo = +m[2], y = +m[3];
      if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1990) continue;
      const iso = y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      if (todayIso && iso > todayIso) continue;
      out.push({ iso: iso, index: m.index, ctx: text.slice(Math.max(0, m.index - 40), m.index) });
    }
    return out;
  }

  function pickDate(text, birthDate, todayIso) {
    const ds = dates(text, todayIso).filter(function (d) { return d.iso !== birthDate; });
    if (!ds.length) return '';
    const pref = ds.find(function (d) { return /(examen|realise|effectue|date|le|compte rendu|sortie|consultation)[^0-9]{0,15}$/i.test(norm(d.ctx)); });
    return (pref || ds[0]).iso;
  }

  function conclusion(text) {
    const re = /(conclusions?|en resume|au total|impression|synthese|diagnostic retenu|diagnostics? de sortie)\s*:?\s*/i;
    const flat = text.replace(/\r/g, '');
    const m = re.exec(flat);
    if (!m) return '';
    let rest = flat.slice(m.index + m[0].length);
    const stop = /\n\s*(?:traitements? (?:de sortie|habituel|à la sortie|a la sortie|d'entrée|d'entree)|ordonnance de sortie|traitement à poursuivre|traitement a poursuivre|suivi|conclusions?|modalites de sortie|conduite a tenir)\b|\n\s*\n|\n(?:[A-ZÉÈ][A-ZÉÈ \-']{6,}\s*:?)\s*\n|(?:cordialement|confraternellement|dr\.? |docteur )/i;
    const e = stop.exec(rest);
    if (e && e.index > 3) rest = rest.slice(0, e.index);
    return rest.replace(/\s+/g, ' ').trim().slice(0, 700);
  }

  /* Séjour : « du jj/mm/aaaa au jj/mm/aaaa », « entrée le », « sortie le ». */
  function stay(text, todayIso) {
    const t = norm(text);
    const D = '(\\d{1,2}[\\/.\\-]\\d{1,2}[\\/.\\-]\\d{4})';
    const iso = function (x) {
      const m = /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/.exec(x || '');
      if (!m) return '';
      const mo = +m[2], d = +m[1];
      if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
      const r = m[3] + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      return todayIso && r > todayIso ? '' : r;
    };
    let from = '', to = '', m;
    if ((m = new RegExp('du ' + D + ' au ' + D).exec(t))) { from = iso(m[1]); to = iso(m[2]); }
    if (!from && (m = new RegExp('(?:date d entree|entree|admis[a-z]* le|hospitalis[a-z]* le)[^0-9]{0,15}' + D).exec(t))) from = iso(m[1]);
    if (!to && (m = new RegExp('(?:date de sortie|sortie|sorti[a-z]* le)[^0-9]{0,15}' + D).exec(t))) to = iso(m[1]);
    return from || to ? { from: from, to: to } : null;
  }

  /* Traitements cités dans un bloc « traitement de sortie / habituel / ordonnance » : lignes avec dose. */
  function treatments(text) {
    const flat = String(text).replace(/\r/g, '');
    const re = /(traitements? (?:de sortie|habituel|[àa] la sortie|d'entr[ée]e|[àa] poursuivre)|ordonnance de sortie|traitement en cours)\s*:?\s*/ig;
    const out = [];
    const seen = {};
    let m;
    while ((m = re.exec(flat))) {
      let rest = flat.slice(m.index + m[0].length);
      const e = /\n\s*\n|\n\s*(?:conclusions?|suivi|diagnostics?|examens?|modalites|surveillance|cordialement)\b/i.exec(rest);
      if (e) rest = rest.slice(0, e.index);
      rest.slice(0, 1500).split(/\n|;|\s[-•]\s|•/).forEach(function (seg) {
        seg = seg.replace(/^[\s\-•*\d.)]+/, '').trim();
        const d = /^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'\- ]{2,40}?)\s+(\d+[,.]?\d*\s?(?:mg|µg|mcg|g|ui|ml)(?:\s?\/\s?\d+[,.]?\d*\s?(?:mg|g|ml))?)\s*(.{0,60})$/i.exec(seg);
        if (!d) return;
        const drug = d[1].trim();
        const key = norm(drug);
        if (seen[key] || key.length < 4) return;
        seen[key] = 1;
        out.push({ drug: drug, dosage: d[2].replace(/\s+/g, ' '), posoInput: d[3].replace(/[.,;]+$/, '').trim() });
      });
    }
    return out;
  }

  /* Dictionnaire d'antécédents : [expression sur texte normalisé, catégorie, intitulé] */
  const ATCD = [
    [/fibrillation (auriculaire|atriale)|\bacfa\b/, 'Médical', 'Fibrillation atriale'],
    [/infarctus du myocarde|syndrome coronarien aigu|\bsca st\b|\bidm\b/, 'Médical', 'Infarctus du myocarde'],
    [/stent|angioplastie coronar/, 'Chirurgical', 'Angioplastie coronaire avec stent'],
    [/pontage (aorto|coronar)/, 'Chirurgical', 'Pontage coronarien'],
    [/insuffisance cardiaque|fevg (alteree|reduite|effondree)|cardiomyopathie dilatee/, 'Médical', 'Insuffisance cardiaque'],
    [/cardiopathie ischemique|coronaropathie|maladie coronar/, 'Médical', 'Maladie coronaire'],
    [/hypertension arterielle|\bhta\b/, 'Médical', 'Hypertension artérielle'],
    [/diabete (de )?type 2|diabete non insulino|\bdt2\b/, 'Médical', 'Diabète de type 2'],
    [/diabete (de )?type 1|\bdt1\b/, 'Médical', 'Diabète de type 1'],
    [/\bbpco\b|bronchopneumopathie chronique/, 'Médical', 'BPCO'],
    [/\basthme\b/, 'Médical', 'Asthme'],
    [/insuffisance renale chronique|maladie renale chronique|\bmrc\b|\birc\b/, 'Médical', 'Maladie rénale chronique'],
    [/embolie pulmonaire/, 'Médical', 'Embolie pulmonaire'],
    [/thrombose veineuse profonde|phlebite|\btvp\b/, 'Médical', 'Thrombose veineuse profonde'],
    [/accident vasculaire cerebral|\bavc\b|infarctus cerebral|\bait\b|accident ischemique transitoire/, 'Médical', 'AVC ou AIT'],
    [/steatose hepatique|\bnash\b|\bnafld\b|\bmash\b/, 'Médical', 'Stéatose hépatique'],
    [/cirrhose/, 'Médical', 'Cirrhose'],
    [/hepatite b\b/, 'Médical', 'Hépatite B'],
    [/hepatite c\b/, 'Médical', 'Hépatite C'],
    [/\bvih\b|infection par le vih/, 'Médical', 'Infection par le VIH'],
    [/epilepsie/, 'Médical', 'Épilepsie'],
    [/hypothyroidie/, 'Médical', 'Hypothyroïdie'],
    [/hyperthyroidie|maladie de basedow/, 'Médical', 'Hyperthyroïdie'],
    [/syndrome d apnees? (obstructives? )?du sommeil|\bsaos\b/, 'Médical', 'Apnées du sommeil'],
    [/osteoporose/, 'Médical', 'Ostéoporose'],
    [/\bgoutte\b|hyperuricemie/, 'Médical', 'Goutte'],
    [/polyarthrite rhumatoide/, 'Médical', 'Polyarthrite rhumatoïde'],
    [/maladie de crohn/, 'Médical', 'Maladie de Crohn'],
    [/rectocolite hemorragique|\brch\b/, 'Médical', 'Rectocolite hémorragique'],
    [/stenose aortique|retrecissement aortique/, 'Médical', 'Sténose aortique'],
    [/anevrisme de l aorte|anevrisme aortique/, 'Médical', 'Anévrisme de l’aorte'],
    [/nodule pulmonaire|nodule[s]? (du|de l|des) (lobe|poumon|segment|apex|lingula)|micronodule/, 'Médical', 'Nodule pulmonaire (à surveiller)'],
    [/fevg ?(de |a |=|:)? ?([1-3][0-9]|40)\b|cardiopathie dilatee|cardiopathie hypokinetique/, 'Médical', 'Insuffisance cardiaque à fraction d\'éjection réduite'],
    [/insuffisance (mitrale|aortique|tricuspide)|retrecissement (aortique|mitral)|valvulopathie/, 'Médical', 'Valvulopathie'],
    [/emphyseme/, 'Médical', 'Emphysème'],
    [/(acr|bi[- ]?rads) ?[45]\b/, 'Médical', 'Lésion mammaire suspecte (ACR 4 ou 5, à explorer)'],
    [/nodule thyroidien|goitre/, 'Médical', 'Nodule thyroïdien ou goitre (à surveiller)'],
    [/hernie discale/, 'Médical', 'Hernie discale'],
    [/lithiase (biliaire|vesiculaire)|calculs? (biliaires?|vesiculaires?)/, 'Médical', 'Lithiase biliaire'],
    [/lithiase (urinaire|renale)|calcul renal/, 'Médical', 'Lithiase urinaire'],
    [/hyperplasie benigne de la prostate|adenome de la prostate|\bhbp\b/, 'Médical', 'Hypertrophie bénigne de la prostate'],
    [/endometriose/, 'Médical', 'Endométriose'],
    [/depression|episode depressif/, 'Psychiatrique', 'Dépression'],
    [/trouble bipolaire/, 'Psychiatrique', 'Trouble bipolaire'],
    [/schizophrenie/, 'Psychiatrique', 'Schizophrénie'],
    [/appendicectomie/, 'Chirurgical', 'Appendicectomie'],
    [/cholecystectomie/, 'Chirurgical', 'Cholécystectomie'],
    [/hysterectomie/, 'Chirurgical', 'Hystérectomie'],
    [/thyroidectomie/, 'Chirurgical', 'Thyroïdectomie'],
    [/mastectomie|tumorectomie/, 'Chirurgical', 'Chirurgie mammaire'],
    [/colectomie|sigmoidectomie|hemicolectomie/, 'Chirurgical', 'Colectomie'],
    [/prothese (totale )?de (hanche|genou)|arthroplastie/, 'Chirurgical', 'Prothèse articulaire'],
    [/cesarienne/, 'Obstétrical', 'Césarienne'],
    [/prostatectomie/, 'Chirurgical', 'Prostatectomie'],
    [/nephrectomie/, 'Chirurgical', 'Néphrectomie'],
    [/splenectomie/, 'Chirurgical', 'Splénectomie'],
    [/maladie de parkinson|syndrome parkinsonien/, 'Médical', 'Maladie de Parkinson'],
    [/maladie d alzheimer|demence (de type alzheimer|degenerative|vasculaire|mixte)|troubles neurocognitifs majeurs/, 'Médical', 'Démence'],
    [/sclerose en plaques/, 'Médical', 'Sclérose en plaques'],
    [/spondylarthrite/, 'Médical', 'Spondylarthrite'],
    [/rhumatisme psoriasique/, 'Médical', 'Rhumatisme psoriasique'],
    [/psoriasis/, 'Médical', 'Psoriasis'],
    [/lupus erythemateux|\blupus\b/, 'Médical', 'Lupus'],
    [/drepanocytose/, 'Médical', 'Drépanocytose'],
    [/thalassemie/, 'Médical', 'Thalassémie'],
    [/mucoviscidose/, 'Médical', 'Mucoviscidose'],
    [/hemophilie/, 'Médical', 'Hémophilie'],
    [/fibrillation (auriculaire|atriale)|\bfa\b (paroxystique|persistante|permanente)|acfa/, 'Médical', 'Fibrillation atriale'],
    [/arteriopathie (oblit[eé]rante )?des membres inferieurs|\baomi\b/, 'Médical', 'Artériopathie des membres inférieurs'],
    [/stenose (carotidienne|de la carotide)/, 'Médical', 'Sténose carotidienne'],
    [/bloc auriculo ?ventriculaire|\bbav\b/, 'Médical', 'Bloc auriculo-ventriculaire'],
    [/pacemaker|stimulateur cardiaque/, 'Chirurgical', 'Pose de pacemaker'],
    [/remplacement valvulaire|prothese valvulaire/, 'Chirurgical', 'Remplacement valvulaire'],
    [/glaucome/, 'Médical', 'Glaucome'],
    [/degenerescence maculaire|\bdmla\b/, 'Médical', 'DMLA'],
    [/cataracte/, 'Médical', 'Cataracte'],
    [/migraine/, 'Médical', 'Migraine'],
    [/fibromyalgie/, 'Médical', 'Fibromyalgie'],
    [/hemochromatose/, 'Médical', 'Hémochromatose'],
    [/hepatite auto ?immune|cholangite biliaire primitive|cholangite sclerosante/, 'Médical', 'Hépatopathie auto-immune ou cholestatique'],
    [/pancreatite chronique/, 'Médical', 'Pancréatite chronique'],
    [/maladie coeliaque/, 'Médical', 'Maladie cœliaque'],
    [/hernie hiatale|reflux gastro/, 'Médical', 'Reflux gastro-œsophagien'],
    [/ulcere (gastrique|duodenal)/, 'Médical', 'Ulcère gastro-duodénal'],
    [/diverticulose|diverticulite/, 'Médical', 'Diverticulose'],
    [/polypes? (colique|du colon|adenomateux)|adenome colique/, 'Médical', 'Polypes coliques (surveillance par coloscopie)'],
    [/hyperparathyroidie/, 'Médical', 'Hyperparathyroïdie'],
    [/insuffisance surrenal/, 'Médical', 'Insuffisance surrénalienne'],
    [/syndrome des ovaires polykystiques|\bsopk\b/, 'Médical', 'SOPK'],
    [/fibrome uterin|myome/, 'Médical', 'Fibrome utérin'],
    [/pre ?eclampsie/, 'Obstétrical', 'Pré-éclampsie'],
    [/diabete gestationnel/, 'Obstétrical', 'Diabète gestationnel'],
    [/trouble de l alimentation|anorexie mentale|boulimie/, 'Psychiatrique', 'Trouble du comportement alimentaire'],
    [/trouble anxieux|anxiete generalisee|trouble panique/, 'Psychiatrique', 'Trouble anxieux'],
    [/(trouble|syndrome) de stress post ?traumatique|\bsspt\b|\btspt\b/, 'Psychiatrique', 'Trouble de stress post-traumatique'],
    [/(alcoolodependance|usage nocif d alcool|trouble de l usage de l alcool)/, 'Addiction', 'Trouble de l’usage de l’alcool'],
    [/trouble de l usage du cannabis|dependance au cannabis/, 'Addiction', 'Trouble de l’usage du cannabis'],
    [/tuberculose/, 'Infectieux', 'Tuberculose'],
    [/syphilis/, 'Infectieux', 'Syphilis'],
    [/pose de prothese|osteosynthese/, 'Chirurgical', 'Chirurgie orthopédique (osteosynthèse ou prothèse)'],
    [/hernie inguinale/, 'Médical', 'Hernie inguinale'],
    [/amygdalectomie/, 'Chirurgical', 'Amygdalectomie'],
    [/pose de defibrillateur|defibrillateur implantable/, 'Chirurgical', 'Défibrillateur implanté'],
    [/embolie pulmonaire/, 'Médical', 'Embolie pulmonaire'],
    [/syndrome des anti ?phospholipides/, 'Médical', 'Syndrome des antiphospholipides'],
    [/hypertension (arterielle )?pulmonaire/, 'Médical', 'Hypertension pulmonaire'],
    [/fracture (du col|de l extremite superieure) du femur|fracture ostéoporotique|tassement vertebral/, 'Médical', 'Fracture ostéoporotique'],
  ];
  const CANCERS = /(adenocarcinome|carcinome|cancer|neoplasie|tumeur maligne|lymphome|melanome|leucemie)\s*(?:de la |du |de l |des |d |de |epidermoide |canalaire |lobulaire |urothelial |hepatocellulaire )?\s*(sein|colon|colorectal|rectum|poumon|prostate|rein|vessie|thyroide|estomac|pancreas|foie|ovaire|uterus|col de l uterus|endometre|peau|oesophage|testicule|cerveau)?/;

  const NEG = /(pas|absence|aucun|aucune|sans|ni|exclu|exclue|elimine|negatif|negative|non|jamais|ecarte|ecartee|indemne|risque)\s+(?:\w+\s+){0,5}$|\b(pas|sans) d?(e )?(signe|argument|notion|antecedent)s? (?:\w+\s+){0,3}$|\bantecedents? familiaux?[^.]{0,60}$|\bsi\s+(?:\w+\s+){0,4}$|\b(suspicion|evoquer|evoque|a eliminer|eliminer|probable|possible|doute)\b[^.]{0,30}$/;

  /* Texte normalisé avec correspondance des positions vers le texte d'origine (pour citer le passage tel quel). */
  function normMap(text) {
    let out = '';
    const map = [];
    let lastSpace = true;
    for (let i = 0; i < text.length; i++) {
      let ch = text[i].normalize('NFD').charAt(0).toLowerCase();
      if (ch === '’' || ch === "'") ch = ' ';
      if (!/[a-z0-9\/.%\-]/.test(ch)) ch = ' ';
      if (ch === ' ') { if (lastSpace) continue; lastSpace = true; } else lastSpace = false;
      out += ch; map.push(i);
    }
    return { n: out, map: map };
  }

  function suggestions(text) {
    const nm = normMap(text), n = nm.n;
    const out = [];
    const seen = {};
    function snippet(idx, len) {
      const a = nm.map[Math.max(0, idx - 30)] || 0, e = nm.map[Math.min(nm.map.length - 1, idx + len + 50)] || text.length;
      return text.slice(a, e).replace(/\s+/g, ' ').trim();
    }
    /* Premier passage non nié de l'expression. */
    function firstPositive(re) {
      const g = new RegExp(re.source, 'g');
      let m;
      while ((m = g.exec(n))) {
        if (!NEG.test(n.slice(Math.max(0, m.index - 70), m.index))) return m;
        if (m[0].length === 0) g.lastIndex++;
      }
      return null;
    }
    ATCD.forEach(function (a) {
      const m = firstPositive(a[0]);
      if (m && !seen[a[2]]) { seen[a[2]] = true; out.push({ category: a[1], label: a[2], evidence: snippet(m.index, m[0].length) }); }
    });
    const c = firstPositive(CANCERS);
    if (c) {
      const where = c[2] || '';
      const kind = /lymphome/.test(c[1]) ? 'Lymphome' : /melanome/.test(c[1]) ? 'Mélanome' : /leucemie/.test(c[1]) ? 'Leucémie' : 'Cancer';
      const fem = /^(prostate|vessie|thyroide|peau)$/.test(where);
      const prep = !where ? '' : /^(sein|colon|poumon|rein|foie|cerveau|rectum|colorectal|testicule|pancreas|estomac|oesophage)$/.test(where) ? ' du ' : /^(ovaire|uterus|endometre)$/.test(where) ? ' de l’' : ' de la ';
      const label = kind + (where ? prep + (fem || prep === ' de l’' ? where : where) : ' (siège à préciser)');
      if (!seen[label]) out.push({ category: 'Médical', label: label, evidence: snippet(c.index, c[0].length) });
    }
    return out;
  }

  function guessKind(text) {
    const n = norm(text.slice(0, 6000));
    for (let i = 0; i < KINDS.length; i++) {
      if (KINDS[i].re.test(n)) {
        const t = KINDS[i].title ? KINDS[i].title.exec(n) : null;
        return { kind: KINDS[i].kind, title: t ? t[1].replace(/\s+/g, ' ').trim() : '' };
      }
    }
    return { kind: 'Autre', title: '' };
  }

  /* lines : lignes du document ; opts : { birthDate, today } */
  function parse(lines, opts) {
    const o = opts || {};
    const text = (Array.isArray(lines) ? lines.join('\n') : String(lines || ''));
    const k = guessKind(text);
    const title = k.title ? (k.title.replace(/\s+(realise|effectue|le|du|date|de la|au|a|pour)\b.*$/, '').trim().replace(/^./, function (c) { return c.toUpperCase(); })) : '';
    return {
      kind: k.kind, title: title, date: pickDate(text, o.birthDate, o.today), conclusion: conclusion(text),
      suggestions: suggestions(text), treatments: treatments(text), stay: stay(text, o.today), chars: text.length,
    };
  }

  return { parse: parse, suggestions: suggestions, conclusion: conclusion, treatments: treatments, pickDate: pickDate, guessKind: guessKind, norm: norm };
});
