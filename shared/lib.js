/* Fonctions pures partagées entre l'interface et le processus principal (testées sous Node). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DMLib = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function pad(n, w) { return String(n).padStart(w || 2, '0'); }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseISO(s) {
    if (typeof s !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }

  function formatDateFR(s) {
    const p = parseISO(s);
    return p ? pad(p.d) + '/' + pad(p.m) + '/' + p.y : (s || '');
  }

  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  /* Âge exact entre une date de naissance et une date de référence (ISO). */
  function computeAge(birthISO, refISO) {
    const b = parseISO(birthISO);
    const r = parseISO(refISO || todayISO());
    if (!b || !r) return null;
    let tm = (r.y - b.y) * 12 + (r.m - b.m);
    if (r.d < b.d) tm -= 1;
    if (tm < 0) return null;
    const ay = b.y + Math.floor((b.m - 1 + tm) / 12);
    const am = ((b.m - 1 + tm) % 12) + 1;
    const ad = Math.min(b.d, daysInMonth(ay, am));
    const DAY = 86400000;
    const days = Math.round((Date.UTC(r.y, r.m - 1, r.d) - Date.UTC(ay, am - 1, ad)) / DAY);
    const totalDays = Math.round((Date.UTC(r.y, r.m - 1, r.d) - Date.UTC(b.y, b.m - 1, b.d)) / DAY);
    return { years: Math.floor(tm / 12), months: tm % 12, days: days, totalMonths: tm, totalDays: totalDays };
  }

  function plural(n, one, many) { return n + ' ' + (n > 1 ? many : one); }

  function ageLabel(age) {
    if (!age) return '';
    if (age.totalMonths < 1) return plural(age.totalDays, 'jour', 'jours');
    if (age.totalMonths < 24) return age.totalMonths + ' mois';
    if (age.years < 6 && age.months > 0) return plural(age.years, 'an', 'ans') + ' ' + age.months + ' mois';
    return plural(age.years, 'an', 'ans');
  }

  function isMinor(birthISO, refISO) {
    const a = computeAge(birthISO, refISO);
    return !!a && a.years < 18;
  }

  /* Section pédiatrique renforcée avant 16 ans. */
  function isEnhancedPediatric(birthISO, refISO) {
    const a = computeAge(birthISO, refISO);
    return !!a && a.years < 16;
  }

  function num(v) {
    if (v === '' || v == null) return null;
    const n = Number(v);
    return isFinite(n) ? n : null;
  }

  function bmi(weightKg, heightCm) {
    const w = num(weightKg), h = num(heightCm);
    if (!w || !h || w <= 0 || h <= 0) return null;
    return Math.round((w / Math.pow(h / 100, 2)) * 10) / 10;
  }

  /* CKD-EPI 2021 (adulte, sans coefficient ethnique). Créatinine en µmol/L. */
  function egfrCkdEpi2021(creatUmolL, ageYears, sex) {
    const c = num(creatUmolL);
    if (!c || c <= 0 || ageYears == null || ageYears < 18) return null;
    let kappa, alpha, fem;
    if (sex === 'Féminin') { kappa = 0.7; alpha = -0.241; fem = 1.012; }
    else if (sex === 'Masculin') { kappa = 0.9; alpha = -0.302; fem = 1; }
    else return null;
    const scr = c / 88.4; // mg/dL
    const v = 142 * Math.pow(Math.min(scr / kappa, 1), alpha) * Math.pow(Math.max(scr / kappa, 1), -1.2) *
      Math.pow(0.9938, ageYears) * fem;
    return Math.round(v);
  }

  /* Schwartz « bedside » (enfant de 1 à 17 ans). Créatinine en µmol/L, taille en cm. */
  function egfrSchwartz(creatUmolL, heightCm, ageYears) {
    const c = num(creatUmolL), h = num(heightCm);
    if (!c || !h || c <= 0 || h <= 0 || ageYears == null || ageYears < 1 || ageYears >= 18) return null;
    return Math.round((0.413 * h) / (c / 88.4));
  }

  /* DFG d'une mesure selon l'âge à la date de la mesure. */
  function computeEgfr(measure, identity) {
    if (!measure || !identity || !identity.birthDate) return null;
    const age = computeAge(identity.birthDate, measure.date || todayISO());
    if (!age) return null;
    if (age.years >= 18) {
      const v = egfrCkdEpi2021(measure.creatinine, age.years, identity.sex);
      return v == null ? null : { value: v, method: 'CKD-EPI 2021' };
    }
    const v = egfrSchwartz(measure.creatinine, measure.height, age.years);
    return v == null ? null : { value: v, method: 'Schwartz' };
  }

  /* Clé de contrôle du NIR (numéro de sécurité sociale), Corse comprise. */
  function nirValid(input) {
    const s = String(input || '').replace(/\s+/g, '').toUpperCase();
    if (s.length !== 15) return false;
    const body = s.slice(0, 13).replace('2A', '19').replace('2B', '18');
    if (!/^\d{13}$/.test(body) || !/^\d{2}$/.test(s.slice(13))) return false;
    const key = parseInt(s.slice(13), 10);
    return 97 - Number(BigInt(body) % 97n) === key;
  }

  function normalizeText(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').trim();
  }

  function displayName(identity) {
    const i = identity || {};
    const last = (i.usageName || i.birthName || '').toUpperCase();
    return (last + ' ' + (i.firstNames || '')).trim();
  }

  function genId() {
    const bytes = new Uint8Array(12);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else require('crypto').randomFillSync(bytes);
    return Array.prototype.map.call(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  function validatePatient(p) {
    const errs = [];
    const i = (p && p.identity) || {};
    if (!String(i.birthName || '').trim()) errs.push('Le nom de naissance est obligatoire.');
    if (!String(i.firstNames || '').trim()) errs.push('Le prénom est obligatoire.');
    if (!i.sex) errs.push('Le sexe est obligatoire.');
    if (!i.birthDate) errs.push('La date de naissance est obligatoire.');
    else if (!parseISO(i.birthDate)) errs.push('La date de naissance est invalide.');
    else if (i.birthDate > todayISO()) errs.push('La date de naissance est dans le futur.');
    return errs;
  }

  /* Texte d'examen clinique généré à partir du mode « appareil par appareil ». */
  function buildExamSummary(defs, state) {
    const lines = [];
    (defs || []).forEach(function (d) {
      const s = state && state[d.key];
      if (!s || !s.state) return;
      const detail = s.detail ? String(s.detail).trim() : '';
      if (s.state === 'normal') lines.push(d.label + ' : ' + d.normal + (detail ? ' ' + detail : ''));
      else lines.push(d.label + ' : anormal' + (detail ? '. ' + detail : ''));
    });
    return lines.join('\n');
  }

  function examText(exam, defs) {
    if (!exam) return '';
    if (exam.mode === 'appareils') return exam.summary || buildExamSummary(defs, exam.systems);
    return exam.text || '';
  }

  function sortByDateDesc(arr, key) {
    return (arr || []).slice().sort(function (a, b) {
      return String(b[key || 'date'] || '').localeCompare(String(a[key || 'date'] || ''));
    });
  }

  function isOverdue(dateISO) {
    return !!parseISO(dateISO) && dateISO < todayISO();
  }

  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }

  return {
    pad: pad, todayISO: todayISO, parseISO: parseISO, formatDateFR: formatDateFR,
    computeAge: computeAge, ageLabel: ageLabel, isMinor: isMinor, isEnhancedPediatric: isEnhancedPediatric,
    bmi: bmi, egfrCkdEpi2021: egfrCkdEpi2021, egfrSchwartz: egfrSchwartz, computeEgfr: computeEgfr,
    nirValid: nirValid, normalizeText: normalizeText, displayName: displayName, genId: genId,
    validatePatient: validatePatient, buildExamSummary: buildExamSummary, examText: examText,
    sortByDateDesc: sortByDateDesc, isOverdue: isOverdue, clone: clone,
  };
});
