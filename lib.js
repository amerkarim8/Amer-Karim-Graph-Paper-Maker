(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PaperLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function fin(x) { return typeof x === 'number' && isFinite(x); }

  // A sheet of graph paper in millimetres, with the axes where the student wants them.
  function sheet(opts) {
    opts = opts || {};
    var widthMm = fin(opts.widthMm) ? opts.widthMm : 180;
    var heightMm = fin(opts.heightMm) ? opts.heightMm : 240;
    var minor = fin(opts.minorMm) ? opts.minorMm : 2;   // smallest square
    var major = fin(opts.majorMm) ? opts.majorMm : 10;  // heavier line every so often
    var originX = fin(opts.originX) ? opts.originX : 0; // where the y axis sits, in mm from the left
    var originY = fin(opts.originY) ? opts.originY : 0; // where the x axis sits, in mm from the bottom
    var stepX = fin(opts.stepX) ? opts.stepX : 10;      // units per major square on x
    var stepY = fin(opts.stepY) ? opts.stepY : 10;
    if (!(widthMm > 0 && widthMm <= 500)) return { ok: false, reason: 'The width must be between 0 and 500 mm.' };
    if (!(heightMm > 0 && heightMm <= 500)) return { ok: false, reason: 'The height must be between 0 and 500 mm.' };
    if (!(minor > 0) || minor > 20) return { ok: false, reason: 'The smallest square must be between 0 and 20 mm.' };
    if (!(major > 0) || major > 100) return { ok: false, reason: 'The heavy line spacing must be between 0 and 100 mm.' };
    if (major < minor) return { ok: false, reason: 'The heavy lines cannot be closer together than the small squares.' };
    if (Math.abs(major / minor - Math.round(major / minor)) > 1e-9) return { ok: false, reason: 'The heavy line spacing must be a whole number of small squares.' };
    if (originX < 0 || originX > widthMm || originY < 0 || originY > heightMm) return { ok: false, reason: 'The axes have to sit inside the sheet.' };
    if (!(stepX > 0) || !(stepY > 0)) return { ok: false, reason: 'The numbers on the axes must go up by more than zero.' };

    var minorLines = [], majorLines = [], i;
    for (i = 0; i <= widthMm + 1e-9; i += minor) minorLines.push({ x: Math.round(i * 1000) / 1000 });
    for (i = 0; i <= heightMm + 1e-9; i += minor) minorLines.push({ y: Math.round(i * 1000) / 1000 });
    var perMajor = Math.round(major / minor);
    for (i = 0; i * major <= widthMm + 1e-9; i++) majorLines.push({ x: Math.round(i * major * 1000) / 1000 });
    for (i = 0; i * major <= heightMm + 1e-9; i++) majorLines.push({ y: Math.round(i * major * 1000) / 1000 });
    // numbers along the axes, counted in major squares from the origin
    var xTicks = [], yTicks = [], k;
    for (k = 0; originX + k * major <= widthMm + 1e-9; k++) xTicks.push({ mm: Math.round((originX + k * major) * 1000) / 1000, label: k * stepX });
    for (k = 1; originX - k * major >= -1e-9; k++) xTicks.push({ mm: Math.round((originX - k * major) * 1000) / 1000, label: -k * stepX });
    for (k = 0; originY + k * major <= heightMm + 1e-9; k++) yTicks.push({ mm: Math.round((originY + k * major) * 1000) / 1000, label: k * stepY });
    for (k = 1; originY - k * major >= -1e-9; k++) yTicks.push({ mm: Math.round((originY - k * major) * 1000) / 1000, label: -k * stepY });
    return {
      ok: true, widthMm: widthMm, heightMm: heightMm, minor: minor, major: major,
      origin: { x: originX, y: originY }, stepX: stepX, stepY: stepY,
      minorLines: minorLines, majorLines: majorLines,
      xTicks: xTicks.sort(function (a, b) { return a.mm - b.mm; }),
      yTicks: yTicks.sort(function (a, b) { return a.mm - b.mm; })
    };
  }

  // The sheet as an SVG string, in millimetres, ready to print.
  function toSvg(s, opts) {
    if (!s || !s.ok) return null;
    opts = opts || {};
    var label = opts.label === false ? false : true;
    var W = s.widthMm, H = s.heightMm, out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + 'mm" height="' + H + 'mm" viewBox="0 0 ' + W + ' ' + H + '">');
    out.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/>');
    var i, y;
    for (i = 0; i < s.minorLines.length; i++) {
      var l = s.minorLines[i];
      if (l.x !== undefined) out.push('<line x1="' + l.x + '" y1="0" x2="' + l.x + '" y2="' + H + '" stroke="#d6dbe6" stroke-width="0.15"/>');
      else out.push('<line x1="0" y1="' + (H - l.y) + '" x2="' + W + '" y2="' + (H - l.y) + '" stroke="#d6dbe6" stroke-width="0.15"/>');
    }
    for (i = 0; i < s.majorLines.length; i++) {
      var m = s.majorLines[i];
      if (m.x !== undefined) out.push('<line x1="' + m.x + '" y1="0" x2="' + m.x + '" y2="' + H + '" stroke="#9aa3b5" stroke-width="0.3"/>');
      else out.push('<line x1="0" y1="' + (H - m.y) + '" x2="' + W + '" y2="' + (H - m.y) + '" stroke="#9aa3b5" stroke-width="0.3"/>');
    }
    // the axes themselves
    out.push('<line x1="' + s.origin.x + '" y1="0" x2="' + s.origin.x + '" y2="' + H + '" stroke="#111" stroke-width="0.5"/>');
    out.push('<line x1="0" y1="' + (H - s.origin.y) + '" x2="' + W + '" y2="' + (H - s.origin.y) + '" stroke="#111" stroke-width="0.5"/>');
    if (label) {
      for (i = 0; i < s.xTicks.length; i++) {
        var t = s.xTicks[i];
        if (t.label === 0) continue;
        out.push('<text x="' + t.mm + '" y="' + (H - s.origin.y + 4) + '" font-size="2.6" font-family="sans-serif" text-anchor="middle">' + t.label + '</text>');
      }
      for (i = 0; i < s.yTicks.length; i++) {
        y = s.yTicks[i];
        if (y.label === 0) continue;
        out.push('<text x="' + (s.origin.x + 1.5) + '" y="' + (H - y.mm - 1) + '" font-size="2.6" font-family="sans-serif">' + y.label + '</text>');
      }
    }
    out.push('</svg>');
    return out.join('');
  }

  return { sheet: sheet, toSvg: toSvg };
});