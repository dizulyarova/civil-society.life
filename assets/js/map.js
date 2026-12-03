/* World map: countries shaded by the official number of registered
   organizations, with the number written on each country that is large
   enough on screen. Zooming reveals labels on smaller countries. */
(function (global) {
  const COLORS = ['#81845E', '#96945B', '#AEA356', '#CAB14F', '#E7BE44', '#FFC935']; // one-hue ramp, darker = fewer
  const BREAKS = [1000, 10000, 50000, 200000, 1000000]; // 6 buckets
  const NODATA = 'url(#hatch)';

  function bucket(n) {
    let i = 0;
    while (i < BREAKS.length && n >= BREAKS[i]) i++;
    return i;
  }

  function legendItems() {
    const L = I18N;
    const fmt = (n) => L.compact(n);
    const items = [];
    for (let i = 0; i < COLORS.length; i++) {
      const lo = i === 0 ? 0 : BREAKS[i - 1];
      const hi = BREAKS[i];
      const text = i === 0 ? `< ${fmt(hi)}` : hi ? `${fmt(lo)}–${fmt(hi)}` : `${fmt(lo)}+`;
      items.push({ color: COLORS[i], text });
    }
    return items;
  }

  /* centroid of the largest polygon, so France or the USA are labelled on their mainland */
  function mainPart(feature) {
    const g = feature.geometry;
    if (!g || g.type !== 'MultiPolygon') return feature;
    let best = null, bestA = -1;
    g.coordinates.forEach((poly) => {
      const f = { type: 'Feature', geometry: { type: 'Polygon', coordinates: poly } };
      const a = d3.geoArea(f);
      if (a > bestA) { bestA = a; best = f; }
    });
    return best || feature;
  }

  function render(el, opts) {
    const { world, byNum, onSelect, tooltip } = opts;
    el.innerHTML = '';
    const W = 1000, H = 500;
    const features = topojson.feature(world, world.objects.countries).features
      .filter((f) => f.id !== '010'); // leave Antarctica out
    const projection = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: 'FeatureCollection', features });
    const path = d3.geoPath(projection);

    const svg = d3.select(el).append('svg')
      .attr('viewBox', `0 0 ${W} ${H}`)
      .attr('role', 'img')
      .attr('aria-label', I18N.t('mapTitle'));
    const defs = svg.append('defs');
    const pat = defs.append('pattern').attr('id', 'hatch').attr('width', 5).attr('height', 5)
      .attr('patternUnits', 'userSpaceOnUse').attr('patternTransform', 'rotate(45)');
    pat.append('rect').attr('width', 5).attr('height', 5).attr('fill', '#4F5B38');
    pat.append('rect').attr('width', 1.6).attr('height', 5).attr('fill', '#5E6B45');

    const g = svg.append('g');
    const gC = g.append('g');
    const gL = g.append('g');

    const tip = d3.select(el).append('div').attr('class', 'tip').style('display', 'none');

    gC.selectAll('path').data(features).join('path')
      .attr('class', (d) => 'country' + (byNum[d.id] ? ' has' : ''))
      .attr('d', path)
      .attr('fill', (d) => {
        const c = byNum[d.id];
        return c && c.cso && c.cso.n != null ? COLORS[bucket(c.cso.n)] : NODATA;
      })
      .on('mousemove', function (event, d) {
        const c = byNum[d.id];
        if (!c) { tip.style('display', 'none'); return; }
        const [x, y] = d3.pointer(event, el);
        tip.html(tooltip(c)).style('display', 'block');
        const tw = tip.node().offsetWidth, th = tip.node().offsetHeight;
        const left = Math.min(Math.max(8, x + 14), el.clientWidth - tw - 8);
        const top = y - th - 14 < 8 ? y + 18 : y - th - 14;
        tip.style('left', left + 'px').style('top', top + 'px');
      })
      .on('mouseleave', () => tip.style('display', 'none'))
      .on('click', (event, d) => { if (byNum[d.id]) onSelect(byNum[d.id]); });

    // labels for countries with an official figure
    const labelled = features.filter((d) => byNum[d.id] && byNum[d.id].cso && byNum[d.id].cso.n != null).map((d) => {
      const part = mainPart(d);
      const b = path.bounds(part);
      const c = path.centroid(part);
      const text = I18N.tiny(byNum[d.id].cso.n);
      return { d, x: c[0], y: c[1], w: b[1][0] - b[0][0], h: b[1][1] - b[0][1], text, area: path.area(part) };
    }).filter((l) => isFinite(l.x) && isFinite(l.y));

    const labels = gL.selectAll('text').data(labelled).join('text')
      .attr('class', 'lbl')
      .attr('x', (l) => l.x).attr('y', (l) => l.y)
      .text((l) => l.text);

    const BASE = 9.5; // label size in viewBox units at zoom 1
    function placeLabels(k) {
      const fs = BASE / Math.sqrt(k) ;
      labels
        .attr('font-size', fs)
        .attr('stroke-width', fs * 0.28)
        .classed('hidden', (l) => {
          const need = l.text.length * fs * 0.72 + fs * 0.4;
          return l.w < need || l.h < fs * 1.15;
        });
    }
    placeLabels(1);

    const zoom = d3.zoom()
      .scaleExtent([1, 14])
      .translateExtent([[0, 0], [W, H]])
      .filter((event) => {
        if (event.type === 'wheel') return event.ctrlKey || event.metaKey;
        return !event.button;
      })
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        placeLabels(event.transform.k);
        tip.style('display', 'none');
      });
    svg.call(zoom).on('dblclick.zoom', null);

    const tools = d3.select(el).append('div').attr('class', 'map-tools');
    tools.append('button').attr('type', 'button').attr('aria-label', '+').text('+')
      .on('click', () => svg.transition().duration(300).call(zoom.scaleBy, 1.8));
    tools.append('button').attr('type', 'button').attr('aria-label', '−').text('−')
      .on('click', () => svg.transition().duration(300).call(zoom.scaleBy, 1 / 1.8));
    tools.append('button').attr('type', 'button').text(I18N.t('mapResetZoom'))
      .on('click', () => svg.transition().duration(400).call(zoom.transform, d3.zoomIdentity));

    function focusCountry(num) {
      const f = features.find((x) => x.id === num);
      if (!f) return;
      const [[x0, y0], [x1, y1]] = path.bounds(mainPart(f));
      const k = Math.min(10, 0.6 / Math.max((x1 - x0) / W, (y1 - y0) / H));
      const t = d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.max(1, k)).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      gC.selectAll('path').classed('is-focus', (d) => d.id === num);
      svg.transition().duration(700).call(zoom.transform, t);
    }

    return { focusCountry };
  }

  /* a single country's outline, for the country page */
  function shape(el, world, num) {
    const f = topojson.feature(world, world.objects.countries).features.find((x) => x.id === num);
    if (!f) return;
    const part = mainPart(f);
    const W = 400, H = 400;
    const proj = d3.geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], part);
    const p = d3.geoPath(proj);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="country-shape" aria-hidden="true"><path d="${p(part)}"/></svg>`;
  }

  global.WorldMap = { render, shape, legendItems, COLORS, bucket };
})(window);
