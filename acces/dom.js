window.h = function (tag, attrs) {
  const el = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) { const v = attrs[k]; if (v == null || v === false) return; if (k === 'class') el.className = v; else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else if (k === 'value') el.value = v; else el.setAttribute(k, v === true ? '' : v); });
  Array.prototype.slice.call(arguments, 2).forEach(function add(c) { if (c == null || c === false) return; if (Array.isArray(c)) return c.forEach(add); el.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return el;
};
