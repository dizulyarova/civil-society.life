/* Small single-series charts for the "World now" page. Each chart is one hue
   (identity is carried by text labels, not colour), thin marks with rounded
   data ends, recessive axes, and a hover tooltip. */
(function (global) {
  const INK = '#3A2620', SOFT = '#6A5850', GRID = 'rgba(58,38,32,0.12)', BAR = '#5E6B45', BAR_HI = '#2B3520', SURF = '#E9ECDB';

  function tipFor(el) {
    el.style.position = 'relative';
    let t = el.querySelector('.tip');
    if (!t) { t = document.createElement('div'); t.className = 'tip'; t.style.display = 'none'; el.appendChild(t); }
    return {
      show(html, x, y) {
        t.innerHTML = html; t.style.display = 'block';
        const left = Math.min(Math.max(4, x + 12), el.clientWidth - t.offsetWidth - 4);
        t.style.left = left + 'px'; t.style.top = Math.max(0, y - t.offsetHeight - 10) + 'px';
      },
      hide() { t.style.display = 'none'; }
    };
  }

  /* a bar path with 4px rounding only at the data end (right side) */
  function hbar(x, y, w, h, r = 4) {
    if (w <= 0) return '';
    r = Math.min(r, w, h / 2);
    return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
  }
  function vbar(x, y, w, h, r = 4) {
    if (h <= 0) return '';
    r = Math.min(r, h, w / 2);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }

  /* Horizontal ranked bars. rows: [{label, value, valueText, tip, href}] */
  function barsH(el, rows, opts = {}) {
    el.innerHTML = '';
    const tip = tipFor(el);
    const W = 640, rowH = 22, gap = 6, left = opts.left || 170, right = 70;
    const H = rows.length * (rowH + gap) + 8;
    const max = d3.max(rows, (r) => r.value) || 1;
    const x = d3.scaleLinear().domain([0, max]).range([0, W - left - right]);
    const svg = d3.select(el).append('svg').attr('class', 'chart').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', opts.label || '');
    const g = svg.selectAll('g.r').data(rows).join('g').attr('class', 'r').attr('transform', (d, i) => `translate(0,${i * (rowH + gap) + 4})`);
    g.append('text').attr('x', left - 10).attr('y', rowH / 2).attr('text-anchor', 'end').attr('dominant-baseline', 'central')
      .text((d) => d.label.length > 24 ? d.label.slice(0, 23) + '…' : d.label);
    g.append('path').attr('d', (d) => hbar(left, 2, Math.max(2, x(d.value)), rowH - 4)).attr('fill', BAR);
    g.append('text').attr('class', 'val').attr('x', (d) => left + x(d.value) + 6).attr('y', rowH / 2).attr('dominant-baseline', 'central').text((d) => d.valueText);
    // hit area larger than the bar
    g.append('rect').attr('x', 0).attr('y', -gap / 2).attr('width', W).attr('height', rowH + gap).attr('fill', 'transparent')
      .style('cursor', (d) => d.href ? 'pointer' : 'default')
      .on('mousemove', function (event, d) {
        d3.select(this.parentNode).select('path').attr('fill', BAR_HI);
        const [px, py] = d3.pointer(event, el); tip.show(d.tip, px, py);
      })
      .on('mouseleave', function () { d3.select(this.parentNode).select('path').attr('fill', BAR); tip.hide(); })
      .on('click', (event, d) => { if (d.href) location.hash = d.href; });
  }

  /* Vertical columns. rows: [{label, value, tip}] */
  function columns(el, rows, opts = {}) {
    el.innerHTML = '';
    const tip = tipFor(el);
    const W = 640, H = 260, m = { t: 14, r: 8, b: 30, l: 34 };
    const x = d3.scaleBand().domain(rows.map((r) => r.label)).range([m.l, W - m.r]).paddingInner(0.18);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.value) || 1]).nice().range([H - m.b, m.t]);
    const svg = d3.select(el).append('svg').attr('class', 'chart').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', opts.label || '');
    svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
      .attr('x1', m.l).attr('x2', W - m.r).attr('y1', (d) => y(d)).attr('y2', (d) => y(d)).attr('stroke', GRID);
    svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
      .attr('x', m.l - 6).attr('y', (d) => y(d)).attr('text-anchor', 'end').attr('dominant-baseline', 'central').attr('fill', SOFT).text((d) => d);
    const every = Math.ceil(rows.length / 12);
    svg.append('g').selectAll('text').data(rows).join('text')
      .attr('x', (d) => x(d.label) + x.bandwidth() / 2).attr('y', H - m.b + 16).attr('text-anchor', 'middle').attr('fill', SOFT)
      .text((d, i) => (i % every === 0 ? d.label : ''));
    const g = svg.append('g').selectAll('g').data(rows).join('g');
    g.append('path').attr('d', (d) => vbar(x(d.label), y(d.value), x.bandwidth(), H - m.b - y(d.value))).attr('fill', BAR);
    g.append('rect').attr('x', (d) => x(d.label) - 2).attr('width', x.bandwidth() + 4).attr('y', m.t).attr('height', H - m.b - m.t).attr('fill', 'transparent')
      .on('mousemove', function (event, d) {
        d3.select(this.parentNode).select('path').attr('fill', BAR_HI);
        const [px, py] = d3.pointer(event, el); tip.show(d.tip, px, py);
      })
      .on('mouseleave', function () { d3.select(this.parentNode).select('path').attr('fill', BAR); tip.hide(); });
  }

  /* One line over time; points with proj:true are drawn dashed as a projection. */
  function line(el, pts, opts = {}) {
    el.innerHTML = '';
    const tip = tipFor(el);
    const W = 640, H = 280, m = { t: 16, r: 16, b: 30, l: 48 };
    const x = d3.scaleLinear().domain(d3.extent(pts, (p) => p.x)).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, d3.max(pts, (p) => p.y) || 1]).nice().range([H - m.b, m.t]);
    const fmt = opts.fmt || ((v) => I18N.num(v));
    const svg = d3.select(el).append('svg').attr('class', 'chart').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', opts.label || '');
    svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
      .attr('x1', m.l).attr('x2', W - m.r).attr('y1', (d) => y(d)).attr('y2', (d) => y(d)).attr('stroke', GRID);
    svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
      .attr('x', m.l - 6).attr('y', (d) => y(d)).attr('text-anchor', 'end').attr('dominant-baseline', 'central').attr('fill', SOFT).text((d) => I18N.compact(d));
    svg.append('g').selectAll('text').data(x.ticks(6)).join('text')
      .attr('x', (d) => x(d)).attr('y', H - m.b + 18).attr('text-anchor', 'middle').attr('fill', SOFT).text((d) => d);
    const real = pts.filter((p) => !p.proj);
    const lastReal = real[real.length - 1];
    const proj = [lastReal, ...pts.filter((p) => p.proj)];
    const L = d3.line().x((p) => x(p.x)).y((p) => y(p.y));
    svg.append('path').attr('d', L(real)).attr('fill', 'none').attr('stroke', BAR).attr('stroke-width', 2).attr('stroke-linejoin', 'round');
    if (proj.length > 1) {
      svg.append('path').attr('d', L(proj)).attr('fill', 'none').attr('stroke', BAR).attr('stroke-width', 2).attr('stroke-dasharray', '5 5');
      const pl = proj[proj.length - 1];
      svg.append('text').attr('x', x(pl.x) - 4).attr('y', y(pl.y) - 12).attr('text-anchor', 'end').attr('fill', SOFT).text(opts.projLabel || '');
    }
    svg.append('g').selectAll('circle').data(pts).join('circle')
      .attr('cx', (p) => x(p.x)).attr('cy', (p) => y(p.y)).attr('r', 4)
      .attr('fill', (p) => (p.proj ? SURF : BAR)).attr('stroke', (p) => (p.proj ? BAR : SURF)).attr('stroke-width', 2);
    const cross = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', INK).attr('stroke-opacity', 0.3).style('display', 'none');
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('mousemove', function (event) {
        const [mx] = d3.pointer(event, this);
        const xv = x.invert(mx);
        const p = pts.reduce((a, b) => (Math.abs(b.x - xv) < Math.abs(a.x - xv) ? b : a));
        cross.attr('x1', x(p.x)).attr('x2', x(p.x)).style('display', null);
        const box = el.getBoundingClientRect(), sb = svg.node().getBoundingClientRect();
        const sx = (x(p.x) / W) * sb.width + (sb.left - box.left), sy = (y(p.y) / H) * sb.height + (sb.top - box.top);
        tip.show(`<strong>${p.x}</strong><span class="n">${fmt(p.y)}</span>${p.proj ? `<small>${opts.projLabel || ''}</small>` : ''}${p.note ? `<small>${p.note}</small>` : ''}`, sx, sy);
      })
      .on('mouseleave', () => { cross.style('display', 'none'); tip.hide(); });
  }

  global.Charts = { barsH, columns, line };
})(window);
