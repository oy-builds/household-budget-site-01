/* Rumah Tangga — hand-rolled SVG charts. No libraries, no network.
   donutChart(parts) builds a spending donut; barChart(rows) builds a
   grouped income-vs-spending bar chart. Both return an SVG string. */

function donutChart(parts, size) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, thick = 34;
  if (total <= 0) {
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="100%" role="img" aria-label="No spending yet">'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#ece5d2" stroke-width="' + thick + '"/>'
      + '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="15" fill="#6b7263">No spending yet</text></svg>';
  }
  let offset = 25; // start at the top
  let arcs = '';
  for (const p of parts) {
    if (p.value <= 0) continue;
    const frac = p.value / total;
    const len = frac * 100;
    arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color
      + '" stroke-width="' + thick + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (100 - len).toFixed(2)
      + '" stroke-dashoffset="' + offset.toFixed(2) + '" pathLength="100"/>';
    offset -= len;
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="100%" style="max-width:' + size + 'px" role="img" aria-label="Donut chart of spending by category">'
    + arcs
    + '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" fill="#6b7263">Total spent</text>'
    + '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="17" font-weight="bold" fill="#22301f">'
    + formatRupiah(total) + '</text></svg>';
}

function barChart(rows, opts) {
  const w = (opts && opts.width) || 760;
  const h = (opts && opts.height) || 300;
  const padL = 64, padB = 30, padT = 14, padR = 10;
  const max = Math.max.apply(null, rows.map(r => Math.max(r.income, r.spending)).concat([1]));
  const innerW = w - padL - padR, innerH = h - padT - padB;
  const slot = innerW / rows.length;
  const barW = Math.min(30, slot / 3.4);
  let out = '<div class="chart-wrap"><svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Bar chart of income versus spending by month">';
  // gridlines + y labels (in millions)
  const step = niceStep(max);
  for (let v = 0; v <= max; v += step) {
    const y = padT + innerH - (v / max) * innerH;
    out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e3dac7" stroke-width="1"/>'
      + '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#6b7263">' + (v / 1000000) + 'jt</text>';
  }
  rows.forEach((r, i) => {
    const x = padL + i * slot + slot / 2;
    const ih = (r.income / max) * innerH;
    const sh = (r.spending / max) * innerH;
    out += '<rect x="' + (x - barW - 3).toFixed(1) + '" y="' + (padT + innerH - ih).toFixed(1) + '" width="' + barW + '" height="' + ih.toFixed(1) + '" rx="3" fill="#1e5c3f"><title>' + r.month + ' income ' + formatRupiah(r.income) + '</title></rect>'
      + '<rect x="' + (x + 3).toFixed(1) + '" y="' + (padT + innerH - sh).toFixed(1) + '" width="' + barW + '" height="' + sh.toFixed(1) + '" rx="3" fill="#d97706"><title>' + r.month + ' spending ' + formatRupiah(r.spending) + '</title></rect>'
      + '<text x="' + x.toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="12" fill="#22301f">' + r.month + '</text>';
  });
  out += '</svg></div>'
    + '<p class="hint"><span style="color:#1e5c3f">\u25a0</span> Income &nbsp; <span style="color:#d97706">\u25a0</span> Spending</p>';
  return out;
}

function niceStep(max) {
  const raw = max / 4;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}
// formatRupiah lives in app.js; the charts call it at render time, after
// all three scripts have loaded.
