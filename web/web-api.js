/* Pont entre l'interface et le moteur (Web Worker) : remplace l'API de la version de bureau. */
(function () {
  'use strict';
  const BASE = new URL('../', document.currentScript.src).href;   // racine du site
  const worker = new Worker(BASE + 'web/worker.js');
  const pending = {}; let seq = 0;
  let ready = null;
  let lockCb = null;
  const stat = { writes: 0, lastExport: 0 };

  worker.onmessage = async function (ev) {
    const m = ev.data;
    if (m.rpc) {
      try { const v = await handleRpc(m.name, m.payload); worker.postMessage({ rpcResult: m.rpc, value: v }); }
      catch (e) { worker.postMessage({ rpcResult: m.rpc, error: e.message || String(e) }); }
      return;
    }
    const p = pending[m.id]; if (!p) return; delete pending[m.id];
    if (m.ok) p.resolve(m.value); else { const e = new Error(m.error.message); e.code = m.error.code; p.reject(e); }
  };
  worker.onerror = function (e) { console.error('Moteur :', e.message); };
  function send(msg, transfer) { return new Promise(function (resolve, reject) { const id = ++seq; pending[id] = { resolve: resolve, reject: reject }; worker.postMessage(Object.assign({ id: id }, msg), transfer || []); }); }
  ready = send({ op: 'init', cfg: { root: BASE } });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* facultatif */ }

  /* ---------- lecture des PDF (pdf.js, texte uniquement) ---------- */
  function loadScript(src) { return new Promise(function (res, rej) { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Chargement impossible : ' + src)); }; document.head.appendChild(s); }); }
  let pdfReady = null;
  function pdfjs() {
    if (!pdfReady) pdfReady = loadScript(BASE + 'web/pdfjs/pdf.min.js').then(function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = BASE + 'web/pdfjs/pdf.worker.min.js'; return window.pdfjsLib; });
    return pdfReady;
  }
  function itemsToLines(items) {
    const rows = [];
    items.forEach(function (it) {
      if (!it.str || !it.str.trim()) { if (!it.str) return; }
      const x = it.transform[4], y = it.transform[5];
      const h = Math.abs(it.height || it.transform[3] || 8) || 8;
      let row = rows.find(function (r) { return Math.abs(r.y - y) <= Math.max(2, h * 0.35); });
      if (!row) { row = { y: y, items: [] }; rows.push(row); }
      row.items.push({ x: x, w: it.width || 0, s: it.str, h: h });
    });
    rows.sort(function (a, b) { return b.y - a.y; });
    return rows.map(function (r) {
      r.items.sort(function (a, b) { return a.x - b.x; });
      let line = '', end = null;
      r.items.forEach(function (it) {
        if (end != null) {
          const gap = it.x - end;
          const charW = it.w && it.s.length ? it.w / it.s.length : it.h * 0.5;
          if (gap > charW * 2.2) line += '  ';
          else if (gap > charW * 0.25 && !/\s$/.test(line) && !/^\s/.test(it.s)) line += ' ';
        }
        line += it.s; end = it.x + it.w;
      });
      return line.replace(/\s+$/, '');
    }).filter(function (l) { return l.trim().length; });
  }
  let packP = null;
  function loadPack() {
    if (packP) return packP;
    packP = fetch(BASE + 'web/pdfjs/data.pack').then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      const hl = new DataView(buf).getUint32(0, true);
      const idx = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
      const base = 4 + hl;
      function get(kind, name) {
        const e = idx[kind][name]; if (!e) throw new Error('Police ou table de caractères absente : ' + name);
        return new Uint8Array(buf, base + e[0], e[1]);
      }
      return {
        CMap: class { constructor() {} async fetch(o) { return { cMapData: get('c', o.name + '.bcmap'), compressionType: 1 }; } },
        Font: class { constructor() {} async fetch(o) { return get('f', o.filename); } }
      };
    });
    return packP;
  }
  async function readDoc(p) {
    const head = String.fromCharCode.apply(null, Array.prototype.slice.call(p.bytes.subarray(0, 5)));
    if (head.indexOf('%PDF') !== 0) throw new Error('Version en ligne : les images et photos ne sont pas encore lues (pas de reconnaissance de caractères). Utilisez un PDF avec texte ou saisissez les valeurs à la main.');
    const lib = await pdfjs();
    const pk = await loadPack();
    const doc = await lib.getDocument({ data: p.bytes, isEvalSupported: false, disableFontFace: true, verbosity: 0, cMapPacked: true, CMapReaderFactory: pk.CMap, StandardFontDataFactory: pk.Font }).promise;
    const lines = []; let chars = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i); const tc = await page.getTextContent(); const ls = itemsToLines(tc.items);
      ls.forEach(function (l) { chars += l.replace(/\s/g, '').length; }); lines.push.apply(lines, ls); page.cleanup();
    }
    const pages = doc.numPages; await doc.destroy();
    if (chars < 80) throw new Error('Ce PDF est un scan (image) : la reconnaissance de caractères n\'est pas encore disponible dans la version en ligne. Utilisez un PDF avec texte ou saisissez les valeurs à la main.');
    return { lines: lines, method: 'texte', pages: pages };
  }
  async function handleRpc(name, payload) { if (name === 'readDoc') return readDoc(payload); throw new Error('Appel inconnu.'); }

  /* ---------- fichiers : choix, envoi, téléchargement ---------- */
  function pick(accept, multiple) {
    return new Promise(function (resolve) {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.multiple = !!multiple; inp.style.display = 'none';
      let done = false;
      inp.addEventListener('change', function () { done = true; resolve(Array.from(inp.files)); inp.remove(); });
      inp.addEventListener('cancel', function () { if (!done) resolve([]); inp.remove(); });
      document.body.appendChild(inp); inp.click();
    });
  }
  async function putFile(file) {
    const buf = await file.arrayBuffer();
    const path = '/upload/' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) + '/' + file.name.replace(/[\/\\]/g, '_');
    await send({ op: 'put', path: path, bytes: buf }, [buf]);
    return path;
  }
  async function getBytes(path) { return send({ op: 'get', path: path }); }
  function download(name, bytes, type) {
    const url = URL.createObjectURL(new Blob([bytes], { type: type || 'application/octet-stream' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  const DOC_ACCEPT = '.pdf,.jpg,.jpeg,.png,.tif,.tiff,.doc,.docx,.txt,.dcm';
  const SCAN_ACCEPT = '.pdf,.png,.jpg,.jpeg,.tif,.tiff';
  const call = async function (name, args) { await ready; return send({ op: 'call', name: name, args: args || [] }); };

  const dialogs = {
    async docsPickAndAdd(pid, meta) { const fs = await pick(DOC_ACCEPT, true); const out = []; for (const f of fs) out.push(await call('docsAdd', [pid, meta, await putFile(f)])); return out; },
    async bioPickAndRead(pid) {
      const fs = await pick(SCAN_ACCEPT, true); const out = [];
      for (const f of fs) { try { const doc = await call('docsAdd', [pid, { kind: 'Bilan biologique', title: 'Bilan biologique' }, await putFile(f)]); out.push(await call('bioRead', [pid, doc.id])); } catch (e) { out.push({ fileName: f.name, error: e.message, results: [], warnings: [] }); } }
      return out;
    },
    async docsPickAndRead(pid, meta) {
      const fs = await pick(SCAN_ACCEPT, true); const out = [];
      for (const f of fs) { try { const doc = await call('docsAdd', [pid, Object.assign({ kind: 'Compte rendu' }, meta || {}), await putFile(f)]); const read = await call('docRead', [pid, doc.id]); out.push(Object.assign({ doc: doc }, read)); } catch (e) { out.push({ fileName: f.name, error: e.message, suggestions: [], warnings: [] }); } }
      return out;
    },
    async docsOpen(pid, docId) {
      const p = await call('docsDecryptToTemp', [pid, docId]); const bytes = await getBytes(p);
      const name = p.split('/').pop(); const type = /\.pdf$/i.test(name) ? 'application/pdf' : /\.(png|jpe?g)$/i.test(name) ? 'image/' + (/png$/i.test(name) ? 'png' : 'jpeg') : 'application/octet-stream';
      if (type === 'application/octet-stream') download(name, bytes, type);
      else window.open(URL.createObjectURL(new Blob([bytes], { type: type })), '_blank');
      await call('cleanTemp', []); return { ok: true };
    },
    async backupExportDialog() {
      const path = '/tmp/sauvegarde.dmbackup'; await call('backupExport', [path]);
      const bytes = await getBytes(path); await send({ op: 'del', path: path });
      download('sauvegarde-dossier-medical-' + new Date().toISOString().slice(0, 10) + '.dmbackup', bytes);
      stat.lastExport = stat.writes; try { if (window.DMGate) window.DMGate.signalSave(); } catch (e) { /* ignoré */ } return { ok: true, path: 'Téléchargements' };
    },
    async backupPickFile() { const fs = await pick('.dmbackup', false); if (!fs.length) return null; return putFile(fs[0]); },
    async drugsImportDialog() { throw new Error('Version en ligne : la base des médicaments est fournie et mise à jour avec le site.'); },
    async libraryOpenFile(name) { if (!/^[\w.-]+\.pdf$/i.test(String(name))) throw new Error('Fichier non autorisé.'); window.open(BASE + 'library/print/' + encodeURIComponent(name), '_blank'); return { ok: true }; },
    async openExternal(url) { const u = new URL(String(url)); if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('Adresse non autorisée.'); window.open(u.href, '_blank', 'noopener'); return { ok: true }; },
    async appInfo() { return { version: 'en ligne', platform: 'web', dataDir: 'ce navigateur (chiffré)' }; },
    async updatePickAndInstall() { return { ok: false, error: 'Version en ligne : la mise à jour est automatique.' }; },
  };
  const MUTATING = /^(patients(Save|Delete)|docs|bio(Save|Delete)|rx(Save|Validate|Cancel|Delete|Purge)|order|settingsSave|vaultCreate)/;
  const api = {};
  ['vaultStatus', 'vaultCreate', 'vaultUnlock', 'vaultLock', 'vaultChangePassword', 'settingsGet', 'settingsSave', 'patientsList', 'patientsGet', 'patientsSave', 'patientsDelete', 'docsRemove', 'auditList', 'backupImport', 'drugsStatus', 'drugsSearch', 'drugsGet', 'drugsGenerics', 'drugsDownload', 'llmStatus', 'llmChoose', 'llmDownload', 'llmProgress', 'llmTest', 'llmInterpret', 'llmExtract', 'llmReview', 'llmDraft', 'llmBioMap', 'llmBioRead', 'llmDocRead', 'llmSupervise', 'llmBioComment', 'libraryStatus', 'libraryFacets', 'librarySearch', 'libraryPage', 'libraryData', 'libraryPrefs', 'libraryPrefsSave', 'bioRead', 'bioSave', 'bioDelete', 'rxCommon', 'rxCommonForget', 'drugsResolve', 'followups', 'followupSnooze', 'docRead', 'rxPreview', 'rxSave', 'rxValidate', 'rxCancel', 'rxDelete', 'rxPurge', 'rxDuplicate', 'rxMarkPrinted', 'orderSave', 'orderIssue', 'orderCancel', 'orderDelete', 'orderMarkPrinted'].forEach(function (n) {
    api[n] = async function () { const v = await call(n, Array.prototype.slice.call(arguments)); if (MUTATING.test(n)) stat.writes++; return v; };
  });
  Object.keys(dialogs).forEach(function (n) { api[n] = dialogs[n]; });
  api.onLockRequest = function (cb) { lockCb = cb; };

  /* ---------- Mémoire locale : mot de passe mémorisé et fichier de sauvegarde automatique ---------- */
  function idb() { return new Promise(function (ok, ko) { const r = indexedDB.open('dm-local', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); }; }); }
  async function kvGet(k) { const d = await idb(); return new Promise(function (ok, ko) { const t = d.transaction('kv').objectStore('kv').get(k); t.onsuccess = function () { ok(t.result); }; t.onerror = function () { ko(t.error); }; }); }
  async function kvSet(k, v) { const d = await idb(); return new Promise(function (ok, ko) { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function () { ok(); }; t.onerror = function () { ko(t.error); }; }); }
  async function kvDel(k) { const d = await idb(); return new Promise(function (ok, ko) { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = function () { ok(); }; t.onerror = function () { ko(t.error); }; }); }
  let remembered = false;
  async function rememberedPassword() {
    try {
      const r = await kvGet('remember'); if (!r) return null;
      return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.iv }, r.key, r.ct));
    } catch (e) { return null; }
  }
  api.rememberedPassword = rememberedPassword;
  api.isRemembered = function () { return remembered; };
  api.rememberSet = async function (pass, on) {
    if (!on || !pass) { await kvDel('remember'); remembered = false; return false; }
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(pass));
    await kvSet('remember', { key: key, iv: iv, ct: ct }); remembered = true; return true;
  };
  const rawStatus = api.vaultStatus, rawUnlock = api.vaultUnlock;
  api.vaultStatus = async function () {
    let st = await rawStatus();
    if (st.exists && !st.unlocked) {
      const pw = await rememberedPassword();
      if (pw) { try { await rawUnlock(pw); remembered = true; st = await rawStatus(); } catch (e) { /* mot de passe changé : on le redemande */ } }
    } else if (st.unlocked) { try { remembered = !!(await kvGet('remember')); } catch (e) { /* ignoré */ } }
    return st;
  };

  let fileHandle = null, handleLoaded = false, autoTimer = null, lastAuto = 0;
  async function loadHandle() { if (!handleLoaded) { try { fileHandle = (await kvGet('backupHandle')) || null; lastAuto = Number(localStorage.getItem('dm.auto.last') || 0); } catch (e) { fileHandle = null; } handleLoaded = true; } return fileHandle; }
  async function granted(ask) {
    if (!fileHandle) return false;
    const o = { mode: 'readwrite' };
    try { if (await fileHandle.queryPermission(o) === 'granted') return true; if (ask && await fileHandle.requestPermission(o) === 'granted') return true; } catch (e) { /* ignoré */ }
    return false;
  }
  async function writeAuto() {
    await loadHandle();
    if (!fileHandle || !(await granted(false))) return false;
    const path = '/tmp/auto.dmbackup';
    await call('backupExport', [path]);
    const bytes = await getBytes(path); await send({ op: 'del', path: path });
    const w = await fileHandle.createWritable(); await w.write(bytes); await w.close();
    stat.lastExport = stat.writes; lastAuto = Date.now(); try { localStorage.setItem('dm.auto.last', String(lastAuto)); } catch (e) { /* ignoré */ }
    try { if (window.DMGate) window.DMGate.signalSave(); } catch (e) { /* ignoré */ }
    return true;
  }
  function scheduleAuto() { if (autoTimer) clearTimeout(autoTimer); autoTimer = setTimeout(function () { writeAuto().catch(function () {}); }, 4000); }
  api.autoBackupStatus = async function () {
    const supported = !!window.showSaveFilePicker; await loadHandle();
    return { supported: supported, configured: !!fileHandle, name: fileHandle ? fileHandle.name : '', granted: await granted(false), last: lastAuto || null };
  };
  api.autoBackupChoose = async function () {
    fileHandle = await window.showSaveFilePicker({ suggestedName: 'dossier-medical.dmbackup', types: [{ description: 'Sauvegarde chiffrée Dossier Médical', accept: { 'application/octet-stream': ['.dmbackup'] } }] });
    handleLoaded = true; await kvSet('backupHandle', fileHandle);
    if (!(await granted(true))) throw new Error('Autorisation refusée.');
    await writeAuto(); return { ok: true };
  };
  api.autoBackupResume = async function () { await loadHandle(); if (!(await granted(true))) throw new Error('Autorisation refusée.'); await writeAuto(); return { ok: true }; };
  api.autoBackupIgnore = async function () { lastAuto = Date.now(); try { localStorage.setItem('dm.auto.last', String(lastAuto)); } catch (e) { /* ignoré */ } };
  api.autoBackupCheck = async function () {
    await loadHandle(); if (!fileHandle || !(await granted(false))) return null;
    try { const f = await fileHandle.getFile(); if (f.size > 0 && f.lastModified > lastAuto + 60000) return { newer: true, when: f.lastModified }; } catch (e) { /* ignoré */ }
    return null;
  };
  api.autoBackupLoad = async function (pw) {
    await loadHandle(); const f = await fileHandle.getFile(); const buf = await f.arrayBuffer();
    const path = '/upload/auto-' + Date.now() + '/sauvegarde.dmbackup'; await send({ op: 'put', path: path, bytes: buf }, [buf]);
    await call('backupImport', [path, pw]); lastAuto = Date.now(); try { localStorage.setItem('dm.auto.last', String(lastAuto)); } catch (e) { /* ignoré */ }
    return { ok: true };
  };
  ['patientsSave', 'patientsDelete', 'docsRemove', 'bioSave', 'bioDelete', 'rxSave', 'rxValidate', 'rxCancel', 'rxDelete', 'rxPurge', 'orderSave', 'orderIssue', 'orderCancel', 'orderDelete', 'settingsSave'].forEach(function (n) {
    const f = api[n]; api[n] = async function () { const v = await f.apply(null, arguments); scheduleAuto(); return v; };
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (autoTimer) clearTimeout(autoTimer); writeAuto().catch(function () {}); } });
  api.isWeb = true;
  window.api = api;

  /* Avertit avant de quitter si des modifications n'ont pas été sauvegardées dans un fichier */
  window.addEventListener('beforeunload', function (e) {
    if (stat.writes > stat.lastExport) { e.preventDefault(); e.returnValue = 'Pensez à enregistrer une sauvegarde chiffrée sur votre ordinateur (menu Plus, Sauvegarde) avant de quitter.'; return e.returnValue; }
  });
  window.addEventListener('pagehide', function () { if (!remembered) { try { api.vaultLock(); } catch (e) { /* ignoré */ } } });
})();
