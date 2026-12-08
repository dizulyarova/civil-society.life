/* Router and views. Everything is rendered from three data files:
   data/countries.json (official counts per UN member state),
   data/orgs.json (the catalog of real organizations with their timelines),
   data/world.json (global trends, series, events and the outlook). */
(function () {
  const { t, L } = I18N;
  const app = document.getElementById('app');
  const D = { countries: [], byIso: {}, byNum: {}, orgs: [], byId: {}, world: {}, topo: null, env: { countries: {}, meta: {} } };
  let bornFromRoll = null; // id of the org the roll landed on, to greet the reader
  const catalogState = { q: '', region: '', lens: '', era: '', status: '', sort: 'year' };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const thisYear = new Date().getFullYear();
  const link = (src, label) => {
    if (!src) return '';
    if (typeof src === 'string') return `<a href="${esc(src)}" target="_blank" rel="noopener">${esc(label || t('source'))}</a>`;
    return `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(L(src.title) || label || t('source'))}</a>`;
  };
  const lensColors = (o) => (I18N.LENSES[(o.lens || [])[0]] || I18N.LENSES.tocqueville).c;
  const isLight = (o) => !!(I18N.LENSES[(o.lens || [])[0]] || {}).light;
  const grad = (o, deg = 165) => { const [a, b] = lensColors(o); return `linear-gradient(${deg}deg, ${a} 0%, ${b} 100%)`; };
  const countryName = (iso) => (D.byIso[iso] ? L(D.byIso[iso].name) : iso === 'INT' ? L(I18N.REGIONS.global) : iso);
  const orgCountry = (o) => (o.iso3 === 'INT' ? (o.hq ? `${L(I18N.REGIONS.global)} · ${countryName(o.hq)}` : L(I18N.REGIONS.global)) : countryName(o.iso3));
  const orgRegion = (o) => (o.iso3 === 'INT' ? 'global' : (D.byIso[o.iso3] || {}).bloc);
  const latestMembers = (o) => (o.members && o.members.length ? o.members.reduce((a, b) => (b.y >= a.y ? b : a)) : null);
  const maxMembers = (o) => (o.members && o.members.length ? d3.max(o.members, (m) => m.n) : 0);

  function setTitle(s) { document.title = s ? `${s} · ${t('siteName')}` : t('siteName'); }

  function stars(n, seed) {
    const r = Faces.rng(seed);
    let out = '';
    for (let i = 0; i < n; i++) {
      const s = 18 + Math.floor(r() * 30);
      out += `<span style="position:absolute;left:${(r() * 96).toFixed(1)}%;top:${(r() * 80).toFixed(1)}%;transform:rotate(${Math.floor(r() * 40) - 20}deg)">${Faces.star(s, 'rgba(233,228,201,0.55)')}</span>`;
    }
    return out;
  }

  function faceCount(n) {
    if (!n) return 8;
    return Math.max(6, Math.min(42, Math.round(Math.log10(n + 1) * 7)));
  }
  function niceRound(x) {
    if (x < 10) return Math.max(1, Math.round(x));
    const p = Math.pow(10, Math.floor(Math.log10(x)) - 1);
    return Math.round(x / p) * p;
  }

  /* ---------- cards ---------- */
  function card(o) {
    const m = latestMembers(o);
    const meta = [o.founded + (o.ended ? `–${o.ended}` : ''), m ? `${I18N.compact(m.n)} ${t('members')}` : null].filter(Boolean).join(', ');
    const lens = I18N.LENSES[(o.lens || [])[0]];
    return `<a class="card${o.ended ? ' ended' : ''}" href="#/life/${esc(o.id)}" style="background:${grad(o)}">
      <div class="card-top"><span>${esc(orgCountry(o))}</span>${lens ? `<span>${esc(lens[I18N.lang].short)}</span>` : ''}</div>
      <div class="card-faces">${Faces.crowd(o.id, 3).join('')}</div>
      <div><h3 class="card-title">${esc(L(o.name))}</h3><p class="card-meta">${esc(meta)}</p></div>
    </a>`;
  }

  /* ---------- views ---------- */
  function viewHome() {
    setTitle('');
    const withData = D.countries.filter((c) => c.cso && c.cso.n != null);
    const total = d3.sum(withData, (c) => c.cso.n);
    const crowd = Faces.crowd('hero', 14).join('');
    const pick = d3.shuffle(D.orgs.slice()).slice(0, 12);
    const hl = (D.world.highlights || []).slice(0, 3);

    app.innerHTML = `
      <section class="hero">
        <div class="doodles">${stars(14, 'hero')}</div>
        <div class="hero-grid">
          <div class="hero-num">
            <p class="hero-one">${t('heroOne')}</p>
            <p class="hero-count"><span class="count-up" id="count" data-to="${total}">${I18N.num(total)}</span></p>
          </div>
          <p class="hero-counted">${esc(t('heroCounted', withData.length))}</p>
          <div class="hero-side">
            <p class="lead">${esc(t('heroLead'))}</p>
            <div class="cta">
              <button class="btn btn-main" type="button" id="go-random">${esc(t('ctaRandom'))}</button>
              <a class="btn btn-ghost" href="#/create/KAZ">${esc(t('ctaCreate'))}</a>
            </div>
            <p class="hero-or"><a href="#map-section" id="go-map">${esc(t('ctaCountry'))}</a></p>
            <p class="hero-foot">${esc(t('heroFootnote'))}</p>
          </div>
        </div>
        <div class="hero-crowd">${crowd}</div>
      </section>
      <section class="map-wrap" id="map-section" aria-labelledby="map-title">
        <div class="map-head">
          <h2 id="map-title">${esc(t('mapTitle'))}</h2>
          <label class="sr" for="country-select">${esc(t('mapSelect'))}</label>
          <select id="country-select" class="country-select">
            <option value="">${esc(t('mapSelect'))}…</option>
            ${D.countries.slice().sort((a, b) => L(a.name).localeCompare(L(b.name), I18N.lang)).map((c) => `<option value="${c.iso3}">${esc(L(c.name))}${c.cso && c.cso.n != null ? ` — ${I18N.num(c.cso.n)}` : ''}</option>`).join('')}
          </select>
        </div>
        <div class="map" id="map"></div>
        <div class="legend" aria-label="${esc(t('mapLegend'))}">
          <span>${esc(t('mapLegend'))}:</span>
          ${WorldMap.legendItems().map((i) => `<span class="sw"><i style="background:${i.color}"></i>${esc(i.text)}</span>`).join('')}
          <span class="sw"><i class="none"></i>${esc(t('mapNoData'))}</span>
          <span>${esc(t('mapHint'))}</span>
        </div>
      </section>
      ${pick.length ? `<section class="section">
        <div class="section-head"><h2>${esc(t('navCatalog'))}</h2><p><a href="#/catalog">${esc(t('orgsInCatalog', D.orgs.length))}</a></p></div>
        <div class="cards row">${pick.map(card).join('')}</div>
      </section>` : ''}
      ${hl.length ? `<section class="band olive">
        <div class="section-head"><h2>${esc(t('navWorld'))}</h2><p><a href="#/world">${esc(t('worldTitle'))}</a></p></div>
        <div class="ctx">${hl.map((h) => `<div><b>${esc(L(h.value))}</b><span>${esc(L(h.label))}</span><small>${link(h.src)}</small></div>`).join('')}</div>
      </section>` : ''}`;

    // map
    const mapApi = WorldMap.render(document.getElementById('map'), {
      world: D.topo,
      byNum: D.byNum,
      onSelect: (c) => { location.hash = `#/country/${c.iso3}`; },
      tooltip: (c) => {
        const cs = c.cso;
        const n = cs && cs.n != null ? `<span class="n">${cs.approx ? '≈ ' : ''}${I18N.num(cs.n)}</span><small>${esc(L(cs.what))}${cs.year ? `, ${esc(cs.year)}` : ''}</small>` : `<small>${esc(t('mapNoData'))}</small>`;
        const k = D.orgs.filter((o) => o.iso3 === c.iso3).length;
        return `<strong>${esc(L(c.name))}</strong>${n}${k ? `<small>${esc(t('orgsInCatalog', k))}</small>` : ''}`;
      }
    });
    document.getElementById('country-select').addEventListener('change', (e) => {
      const c = D.byIso[e.target.value];
      if (!c) return;
      mapApi.focusCountry(c.num);
      setTimeout(() => { location.hash = `#/country/${c.iso3}`; }, reduceMotion() ? 0 : 750);
    });
    document.getElementById('go-map').addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('map-section').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
      setTimeout(() => document.getElementById('country-select').focus({ preventScroll: true }), reduceMotion() ? 0 : 500);
    });
    document.getElementById('go-random').addEventListener('click', roll);

    // the hero number counts up once per visit
    const el = document.getElementById('count');
    if (!reduceMotion() && !sessionFlag('counted')) {
      const to = +el.dataset.to;
      const fmt = (v) => I18N.num(Math.round(v));
      d3.select(el).transition().duration(1800).ease(d3.easeCubicOut)
        .tween('text', () => { const i = d3.interpolateNumber(0, to); return (tt) => { el.textContent = fmt(i(tt)); }; });
      sessionFlag('counted', true);
    }
  }

  function sessionFlag(k, v) {
    try {
      if (v === undefined) return sessionStorage.getItem('csl-' + k) === '1';
      sessionStorage.setItem('csl-' + k, '1');
    } catch (e) { return false; }
  }

  /* The roll: faces and names flicker past, slow down, and land on one organization. */
  function roll() {
    if (!D.orgs.length) return;
    const target = D.orgs[Math.floor(Math.random() * D.orgs.length)];
    const ov = document.getElementById('roll');
    const facesEl = document.getElementById('roll-faces');
    const nameEl = document.getElementById('roll-name');
    document.getElementById('roll-label').textContent = t('rolling');
    ov.hidden = false;
    const finish = () => {
      facesEl.innerHTML = Faces.crowd(target.id, 3).join('');
      nameEl.innerHTML = `${esc(L(target.name))}<small>${esc(orgCountry(target))}, ${target.founded}</small>`;
      setTimeout(() => {
        ov.hidden = true;
        bornFromRoll = target.id;
        location.hash = `#/life/${target.id}`;
      }, reduceMotion() ? 600 : 900);
    };
    if (reduceMotion()) { finish(); return; }
    let i = 0;
    const steps = 16;
    const tick = () => {
      const o = D.orgs[Math.floor(Math.random() * D.orgs.length)];
      facesEl.innerHTML = Faces.head(`${o.id}-${i}`);
      nameEl.innerHTML = `${esc(L(o.name))}<small>${esc(orgCountry(o))}, ${o.founded}</small>`;
      i++;
      if (i < steps) setTimeout(tick, 50 + i * i * 2.2);
      else finish();
    };
    tick();
  }

  function viewCatalog() {
    setTitle(t('catalogTitle'));
    const opt = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
    const regionsPresent = [...new Set(D.orgs.map(orgRegion))].filter(Boolean);
    const s = catalogState;
    app.innerHTML = `
      <header class="page-head"><h1>${esc(t('catalogTitle'))}</h1><p>${esc(t('catalogLead'))}</p></header>
      <section class="section" style="padding-top:0.6rem">
        <form class="filters" id="filters" onsubmit="return false">
          <label>${esc(t('search'))}<input type="search" name="q" value="${esc(s.q)}" autocomplete="off"></label>
          <label>${esc(t('filterRegion'))}<select name="region">${opt('', t('all'), s.region)}${Object.keys(I18N.REGIONS).filter((k) => regionsPresent.includes(k)).map((k) => opt(k, L(I18N.REGIONS[k]), s.region)).join('')}</select></label>
          <label>${esc(t('filterLens'))}<select name="lens">${opt('', t('all'), s.lens)}${Object.keys(I18N.LENSES).map((k) => opt(k, I18N.LENSES[k][I18N.lang].name, s.lens)).join('')}</select></label>
          <label>${esc(t('filterEra'))}<select name="era">${opt('', t('all'), s.era)}${I18N.ERAS.map((e) => opt(e.id, e[I18N.lang], s.era)).join('')}</select></label>
          <label>${esc(t('filterStatus'))}<select name="status">${opt('', t('all'), s.status)}${Object.keys(I18N.STATUSES).filter((k) => D.orgs.some((o) => o.status === k)).map((k) => opt(k, L(I18N.STATUSES[k]), s.status)).join('')}</select></label>
          <label>${esc(t('sortBy'))}<select name="sort">${opt('year', t('sortYear'), s.sort)}${opt('name', t('sortName'), s.sort)}${opt('members', t('sortMembers'), s.sort)}</select></label>
        </form>
        <div class="result-line"><span id="found" aria-live="polite"></span><button type="button" class="linkbtn" id="reset">${esc(t('resetFilters'))}</button></div>
        <div class="cards" id="grid"></div>
      </section>`;
    const form = document.getElementById('filters');
    const draw = () => {
      const q = s.q.trim().toLowerCase();
      const era = I18N.ERAS.find((e) => e.id === s.era);
      let list = D.orgs.filter((o) => {
        if (s.region && orgRegion(o) !== s.region) return false;
        if (s.lens && !(o.lens || []).includes(s.lens)) return false;
        if (s.status && o.status !== s.status) return false;
        if (era && (o.founded < era.from || o.founded > era.to)) return false;
        if (q) {
          const hay = [o.name.ru, o.name.en, o.alt, countryName(o.iso3), o.hq ? countryName(o.hq) : ''].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (s.sort === 'name') list.sort((a, b) => L(a.name).localeCompare(L(b.name), I18N.lang));
      else if (s.sort === 'members') list.sort((a, b) => maxMembers(b) - maxMembers(a));
      else list.sort((a, b) => a.founded - b.founded);
      document.getElementById('found').textContent = t('found', list.length);
      document.getElementById('grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty">${esc(t('nothingFound'))}</div>`;
    };
    form.addEventListener('input', (e) => { s[e.target.name] = e.target.value; draw(); });
    document.getElementById('reset').addEventListener('click', () => { Object.assign(s, { q: '', region: '', lens: '', era: '', status: '' }); viewCatalog(); });
    draw();
  }

  function viewLife(id) {
    const o = D.byId[id];
    if (!o) { location.hash = '#/catalog'; return; }
    setTitle(L(o.name));
    const greet = bornFromRoll === id;
    bornFromRoll = null;
    const m = latestMembers(o);
    const nFaces = faceCount(m ? m.n : 0);
    const per = m ? niceRound(m.n / nFaces) : null;
    const end = o.ended || thisYear;
    const age = end - o.founded;
    const c = D.byIso[o.iso3] || D.byIso[o.hq];
    const lensChips = (o.lens || []).map((k) => I18N.LENSES[k] ? `<span class="chip lens" style="background:${I18N.LENSES[k].c[1]}">${esc(I18N.LENSES[k][I18N.lang].name)}</span>` : '').join('');
    const model = I18N.MODELS[o.model];
    const rel = I18N.RELATIONS[o.relation];
    const status = I18N.STATUSES[o.status];
    const list = (arr, fmt) => (arr && arr.length ? `<ul>${arr.map(fmt).join('')}</ul>` : `<small>${esc(t('unknown'))}</small>`);
    const val = (x) => (L(x) ? esc(L(x)) : `<small>${esc(t('unknown'))}</small>`);

    // timeline: the organization's own events, plus catalog orgs born the same year and world events, all in one sequence
    const born = {};
    D.orgs.forEach((x) => { if (x.id !== o.id) (born[x.founded] = born[x.founded] || []).push(x); });
    const evs = (o.timeline || []).slice().sort((a, b) => a.y - b.y);
    // global milestones during its life: at most ten, major ones first, plus what else happened in its founding year
    let worldEv = (D.world.events || []).filter((e) => e.y >= o.founded && e.y <= end);
    if (worldEv.length > 10) {
      const major = worldEv.filter((e) => e.major), rest = worldEv.filter((e) => !e.major);
      worldEv = major.concat(rest).slice(0, 10);
    }
    worldEv = worldEv.concat((D.world.context || []).filter((e) => e.y === o.founded));
    const years = [...new Set([...evs.map((e) => e.y), ...worldEv.map((e) => e.y)])].sort((a, b) => a - b);
    const shownSame = new Set();
    const tl = years.map((y) => {
      const own = evs.filter((e) => e.y === y);
      const w = worldEv.filter((e) => e.y === y);
      const same = (born[y] || []).filter((x) => !shownSame.has(x.id)).slice(0, 4);
      same.forEach((x) => shownSame.add(x.id));
      const ownHtml = own.map((e) => `<p>${esc(L(e.t))}</p>${e.src ? `<div class="src">${link(e.src)}</div>` : ''}`).join('');
      const wHtml = w.map((e) => `<p class="src">${I18N.lang === 'ru' ? 'В мире' : 'Worldwide'}: ${esc(L(e.title))} ${e.src ? `(${link(e.src)})` : ''}</p>`).join('');
      const sameHtml = same.length ? `<div class="same">${esc(t('lifeSameYear'))}: ${same.map((x) => `<a href="#/life/${esc(x.id)}">${esc(L(x.name))}</a>`).join('')}</div>` : '';
      return `<li class="${own.length ? 'key' : ''}"><span class="y">${y}</span><div class="t">${ownHtml}${wHtml}${sameHtml}</div></li>`;
    }).join('');

    const meanwhile = D.orgs.filter((x) => x.id !== o.id && Math.abs(x.founded - o.founded) <= 5).sort((a, b) => Math.abs(a.founded - o.founded) - Math.abs(b.founded - o.founded)).slice(0, 12);
    const outlook = (D.world.outlook || []).filter((x) => !x.lens || !x.lens.length || x.lens.some((l) => (o.lens || []).includes(l))).slice(0, 4);

    app.innerHTML = `
      <section class="life-hero${isLight(o) ? ' light' : ''}" style="background:${grad(o, 170)}">
        <p class="born">${greet ? esc(t('bornAs')) : esc(orgCountry(o))}</p>
        <h1>${esc(L(o.name))}</h1>
        ${o.alt || L(o.summary) ? `<p class="alt">${o.alt ? `<span lang="">${esc(o.alt)}</span>${L(o.summary) ? '. ' : ''}` : ''}${esc(L(o.summary))}</p>` : ''}
        <div class="life-stats">
          <div><b>${o.founded}</b><span>${esc(t('fFounded'))}</span></div>
          <div><b>${o.ended ? o.ended : esc(t('lifeAlive'))}</b><span>${o.ended ? esc(t('fEnded')) : esc(t('lifeAge', age))}</span></div>
          ${m ? `<div><b>${esc(I18N.compact(m.n))}</b><span>${esc(L(m.what) || t('members'))}, ${m.y}</span></div>` : ''}
          <div><b>${esc(orgCountry(o))}</b><span>${esc(t('fCountry'))}</span></div>
        </div>
        <div class="life-actions">
          <button class="btn btn-main" type="button" id="again">${esc(t('rollAgain'))}</button>
          ${c ? `<a class="btn btn-ghost" href="#/country/${c.iso3}">${esc(L(c.name))}</a>` : ''}
          ${c ? `<a class="btn btn-ghost" href="#/create/${c.iso3}?lens=${esc((o.lens || [])[0] || 'tocqueville')}">${esc(t('ctaCreateSimilar'))}</a>` : ''}
        </div>
        <div class="life-crowd">${Faces.crowd(o.id, nFaces).join('')}</div>
        <p class="life-crowd-note">${per ? `${esc(t('peopleNote'))} ${I18N.num(per)} ${esc(t('peopleNote2'))}` : ''}</p>
      </section>

      <div class="life-body">
        <div>
          <h2>${I18N.lang === 'ru' ? 'Паспорт' : 'Profile'}</h2>
          <dl class="facts" style="margin-top:1rem">
            <div><dt>${esc(t('fFounded'))}</dt><dd>${o.founded}${o.ended ? ` — ${o.ended}` : ''}</dd></div>
            <div><dt>${esc(t('fFounders'))}</dt><dd>${val(o.founders)}</dd></div>
            <div><dt>${esc(t('fField'))}</dt><dd>${val(o.field)}</dd></div>
            <div><dt>${esc(t('fLens'))}</dt><dd>${lensChips || `<small>${esc(t('unknown'))}</small>`}</dd></div>
            <div><dt>${esc(t('fModel'))}</dt><dd>${model ? `<strong>${esc(model[I18N.lang][0])}</strong><br><small>${esc(model[I18N.lang][1])}</small>` : `<small>${esc(t('unknown'))}</small>`}</dd></div>
            <div><dt>${esc(t('fRelation'))}</dt><dd>${rel ? esc(L(rel)) : ''}${L(o.relationNote) ? `<br><small>${esc(L(o.relationNote))}</small>` : ''}</dd></div>
            <div><dt>${esc(t('fSupporters'))}</dt><dd>${val(o.supporters)}</dd></div>
            <div><dt>${esc(t('fInterests'))}</dt><dd>${val(o.interests)}</dd></div>
            <div><dt>${esc(t('fMembers'))}</dt><dd>${list((o.members || []).slice().sort((a, b) => a.y - b.y), (x) => `<li><strong>${I18N.num(x.n)}</strong> ${esc(L(x.what))}, ${x.y} ${x.src ? `<small>${link(x.src)}</small>` : ''}</li>`)}</dd></div>
            <div><dt>${esc(t('fBudget'))}</dt><dd>${list((o.budget || []).slice().sort((a, b) => a.y - b.y), (x) => `<li>${esc(L(x.text))}, ${x.y} ${x.src ? `<small>${link(x.src)}</small>` : ''}</li>`)}</dd></div>
            <div><dt>${esc(t('fOpponents'))}</dt><dd>${val(o.opponents)}</dd></div>
            <div><dt>${esc(t('fStatus'))}</dt><dd>${status ? `<strong>${esc(L(status))}</strong>` : ''}${L(o.statusNote) ? `<br><small>${esc(L(o.statusNote))}</small>` : ''}</dd></div>
          </dl>
        </div>
        <div>
          <h2>${esc(t('lifeTimeline'))}</h2>
          <ol class="timeline">${tl}</ol>
        </div>
      </div>

      ${meanwhile.length ? `<section class="band sage">
        <div class="section-head"><h2>${esc(t('lifeMeanwhile'))}</h2><p>${esc(t('lifeMeanwhileLead', o.founded))}</p></div>
        <div class="cards row">${meanwhile.map(card).join('')}</div>
      </section>` : ''}

      <section class="band">
        <h2>${esc(t('lifeTheory'))}</h2>
        ${L(o.theory) ? `<p>${esc(L(o.theory))}</p>` : ''}
        <div class="lens-grid">${Object.keys(I18N.LENSES).map((k) => {
          const on = (o.lens || []).includes(k); const lz = I18N.LENSES[k];
          return `<div class="lens-box${on ? ' on' : ''}${lz.light ? ' light' : ''}"${on ? ` style="background:linear-gradient(160deg, ${lz.c[0]}, ${lz.c[1]})"` : ''}><h3>${esc(lz[I18N.lang].name)}</h3><p>${esc(lz[I18N.lang].text)}</p></div>`;
        }).join('')}</div>
      </section>

      <section class="band olive">
        ${c ? `<h2>${esc(t('lifeCountry'))}: ${esc(L(c.name))}</h2>${countryCtx(c)}` : ''}
        ${outlook.length ? `<h2 style="margin-top:2rem">${esc(t('lifeOutlook'))}</h2><div class="outlook">${outlook.map(outlookCard).join('')}</div>` : ''}
      </section>

      ${(o.sources || []).length ? `<section class="section"><h2>${esc(t('lifeSources'))}</h2><ol class="sources">${o.sources.map((s) => `<li>${link(s)}</li>`).join('')}</ol></section>` : ''}`;
    document.getElementById('again').addEventListener('click', roll);
    window.scrollTo(0, 0);
  }

  function countryCtx(c, skipCount) {
    const cs = c.cso;
    const model = c.l14 && I18N.MODELS[c.l14];
    return `<div class="ctx">
      ${skipCount ? '' : `<div><b>${cs && cs.n != null ? I18N.num(cs.n) : '—'}</b><span>${cs && cs.n != null ? esc(L(cs.what)) : esc(t('countryNoOfficial'))}</span>${cs && cs.n != null ? `<small>${cs.year ? esc(cs.year) + ', ' : ''}${link(cs.url ? { url: cs.url, title: cs.src } : null)}</small>` : ''}</div>`}
      ${c.wgi ? `<div><b>${c.wgi.va != null ? c.wgi.va.toFixed(0) : '—'}</b><span>${esc(t('countryVA'))}</span><small>${esc(t('countryWgiNote'))}</small></div>
      <div><b>${c.wgi.ge != null ? c.wgi.ge.toFixed(0) : '—'}</b><span>${esc(t('countryGE'))}</span><small>${esc(t('countryWgiNote'))}</small></div>` : ''}
      ${model ? `<div><b style="font-size:1.2rem">${esc(model[I18N.lang][0])}</b><span>${esc(t('countryModel'))}</span><small>${esc(model[I18N.lang][1])}</small></div>` : ''}
    </div>`;
  }

  /* "Reviewed Jan 2025 (session 48)" → Russian when needed */
  function uprStatus(s) {
    if (!s || I18N.lang !== 'ru') return s || '';
    const M = { Jan: 'январь', Feb: 'февраль', Mar: 'март', Apr: 'апрель', May: 'май', Jun: 'июнь', Jul: 'июль', Aug: 'август', Sep: 'сентябрь', Oct: 'октябрь', Nov: 'ноябрь', Dec: 'декабрь' };
    return s.replace(/^Reviewed (\w{3}) (\d{4}) \(session (\d+)\)$/, (m, mo, y, n) => `обзор: ${M[mo] || mo} ${y}, ${n}-я сессия`)
      .replace(/^Due Jan–Feb 2027 \(session 54\); last review (\w{3}) (\d{4})$/, (m, mo, y) => `следующий обзор: январь–февраль 2027, 54-я сессия; предыдущий: ${M[mo] || mo} ${y}`)
      .replace(/^Postponed by the HRC \(June 2025\) to session 54, Jan–Feb 2027; last review Jan 2021$/, 'перенесён СПЧ (июнь 2025) на 54-ю сессию, январь–февраль 2027; предыдущий обзор: январь 2021')
      .replace(/^Postponed in 2022 at Ukraine's request; due Jan–Feb 2027 \(session 54\); last review Nov 2017$/, 'перенесён в 2022 году по просьбе Украины; следующий: январь–февраль 2027, 54-я сессия; предыдущий: ноябрь 2017')
      .replace(/^No national report filed; skipped reviews in Nov 2025 and Nov 2026; rescheduled to Jan 2027$/, 'национальный доклад не подан; обзоры в ноябре 2025 и ноябре 2026 пропущены; перенесён на январь 2027');
  }

  function outlookCard(x) {
    const extra = x.kind === 'extrapolation';
    return `<article class="${extra ? 'extra' : ''}">
      <span class="kind">${esc(extra ? t('outlookExtrapolation') : t('outlookAttributed'))}${x.horizon ? `, ${esc(x.horizon)}` : ''}</span>
      <h3>${esc(L(x.title))}</h3>
      <p>${esc(L(x.text))}</p>
      <p class="src">${L(x.by) ? esc(L(x.by)) + '. ' : ''}${(x.src || []).map((s) => link(s)).join(', ')}</p>
    </article>`;
  }


  /* Reading list from Lecture 14 (sources slides 40–41). The short notes say what each work is about. */
  const READINGS = {
    adloff: { s: 'Adloff (2019)', g: 'A', cite: 'Adloff, F. (2019). Civil Society: Theory and Practice. Polity Press.', ru: 'Теории гражданского общества и их применение на практике.', en: 'Theories of civil society and how they apply in practice.' },
    edwards: { s: 'Edwards (2024)', g: 'A', cite: 'Edwards, M. (Ed.). (2024). The Oxford Handbook of Civil Society (2nd ed.). Oxford University Press.', ru: 'Справочник: подходы к гражданскому обществу, его формы и споры о нём.', en: 'A handbook of approaches to civil society, its forms and debates.' },
    putnam2000: { s: 'Putnam (2000)', g: 'A', cite: 'Putnam, R. D. (2000). Bowling Alone: The Collapse and Revival of American Community. Simon & Schuster.', ru: 'Спад участия в ассоциациях в США и понятие социального капитала.', en: 'The decline of associational life in the US and the idea of social capital.' },
    putnam1994: { s: 'Putnam et al. (1994)', g: 'A', cite: 'Putnam, R. D., Leonardi, R., & Nanetti, R. Y. (1994). Making Democracy Work: Civic Traditions in Modern Italy. Princeton University Press.', ru: 'Гражданские традиции и качество региональной власти в Италии.', en: 'Civic traditions and the quality of regional government in Italy.' },
    tocqueville: { s: 'Tocqueville (1835–1840)', g: 'A', cite: 'Tocqueville, A. de (2000 [1835–1840]). Democracy in America. University of Chicago Press.', ru: 'Добровольные ассоциации как школа демократии.', en: 'Voluntary associations as a school of democracy.' },
    ekiert: { s: 'Ekiert & Foa (2017)', g: 'B', cite: 'Ekiert, G., & Foa, R. S. (2017). The weakness of post-communist civil society revisited. European Journal of Political Research, 56(1), 3–23.', ru: 'Пересмотр тезиса о слабости посткоммунистического гражданского общества: страны сильно различаются.', en: 'Revisits the claim that post-communist civil society is weak: countries differ a great deal.' },
    glasius: { s: 'Glasius et al. (2004)', g: 'B', cite: 'Glasius, M., Lewis, D., & Seckinelgin, H. (Eds.). (2004). Exploring Civil Society: Political and Cultural Contexts. Routledge.', ru: 'Гражданское общество в разных политических и культурных контекстах.', en: 'Civil society across political and cultural contexts.' },
    scholte: { s: 'Scholte (2011)', g: 'B', cite: 'Scholte, J. A. (Ed.). (2011). Building Global Democracy? Civil Society and Accountable Global Governance. Cambridge University Press.', ru: 'Гражданское общество и подотчётность глобального управления.', en: 'Civil society and accountable global governance.' },
    youngs: { s: 'Youngs (2015)', g: 'B', cite: 'Youngs, R. (2015). The Puzzle of Non-Western Democracy. Carnegie Endowment for International Peace.', ru: 'Демократия и гражданское участие за пределами западной модели.', en: 'Democracy and civic participation beyond the Western template.' },
    kim: { s: 'Kim & Jeong (2017)', g: 'C', cite: 'Kim, S., & Jeong, J. H. (2017). Historical development of civil society in Korea since 1987. Journal of International and Area Studies, 24(2), 1–14.', ru: 'Развитие гражданского общества Южной Кореи после демократизации 1987 года.', en: 'South Korean civil society after the 1987 democratization.' },
    willis: { s: 'Willis (2019)', g: 'C', cite: 'Willis, C. N. (2019). Democratization and civil society development through the perspectives of Gramsci and Tocqueville in South Korea and Japan. Asian Journal of Comparative Politics.', ru: 'Южная Корея и Япония через призму Грамши и Токвиля.', en: 'South Korea and Japan through the lenses of Gramsci and Tocqueville.' }
  };
  const READ_GROUPS = { A: ['Теоретические основы', 'Theoretical foundations'], B: ['Сравнительный анализ и посткоммунистическое развитие', 'Comparative civil society and post-communist development'], C: ['Гражданское общество в Азии', 'Asian civil society'] };
  const LENS_READ = { tocqueville: ['tocqueville', 'putnam2000', 'putnam1994'], gramsci: ['willis', 'glasius'], corporatist: ['adloff', 'edwards'], thirdsector: ['edwards', 'putnam2000'], dissident: ['ekiert', 'glasius'], gongo: ['youngs', 'glasius'], movement: ['kim', 'edwards'], transnational: ['scholte'] };
  const POSTCOMMUNIST = ['ALB', 'BIH', 'BGR', 'HRV', 'CZE', 'EST', 'HUN', 'LVA', 'LTU', 'MNE', 'MKD', 'POL', 'ROU', 'SRB', 'SVK', 'SVN', 'MNG'];
  function readingsFor(c) {
    const ids = [];
    if (c.iso3 === 'USA') ids.push('tocqueville', 'putnam2000');
    if (c.iso3 === 'ITA') ids.push('putnam1994');
    if (c.iso3 === 'KOR') ids.push('kim', 'willis');
    if (c.iso3 === 'JPN') ids.push('willis');
    if (c.bloc === 'postsoviet' || POSTCOMMUNIST.includes(c.iso3)) ids.push('ekiert');
    if (!['europe', 'nao'].includes(c.bloc)) ids.push('youngs', 'glasius');
    ids.push('edwards', 'adloff');
    return [...new Set(ids)].slice(0, 5);
  }
  const readItem = (id) => { const r = READINGS[id]; return `<li><span class="cite">${esc(r.cite)}</span> <small>${esc(r[I18N.lang])}</small></li>`; };
  const readBlock = (ids, title) => `<div class="readings"><h3>${esc(title || (I18N.lang === 'ru' ? 'Что почитать' : 'Further reading'))}</h3><ul>${ids.map(readItem).join('')}</ul><p class="note">${I18N.lang === 'ru' ? 'Из списка литературы курса (лекция 14).' : 'From the course reading list (Lecture 14).'}</p></div>`;
  const readAll = () => Object.keys(READ_GROUPS).map((g) => `<h3>${esc(READ_GROUPS[g][I18N.lang === 'ru' ? 0 : 1])}</h3><ul class="readings-list">${Object.keys(READINGS).filter((k) => READINGS[k].g === g).map(readItem).join('')}</ul>`).join('');

  function viewCountry(iso) {
    const c = D.byIso[iso];
    if (!c) { location.hash = '#/'; return; }
    setTitle(L(c.name));
    const cs = c.cso;
    const orgs = D.orgs.filter((o) => o.iso3 === iso || o.hq === iso).sort((a, b) => a.founded - b.founded);
    const via = cs && cs.via === 'quoted' ? (I18N.lang === 'ru' ? 'Цифра официального органа, но найдена в пересказе СМИ, НКО или исследователей; первоисточник онлайн не найден.' : 'A figure from an official body, found only as quoted by the media, NGOs or researchers; the original was not found online.')
      : cs && cs.via === 'intergov' ? (I18N.lang === 'ru' ? 'Цифра правительства, приведённая в межправительственном отчёте.' : 'A government figure cited in an intergovernmental report.') : '';
    const partial = (cs && cs.partial) || [];
    const envInner = window.CreateView ? CreateView.envHtml(iso, null, null, { kicker: I18N.lang === 'ru' ? 'Среда для гражданского общества' : 'The environment for civil society', title: I18N.lang === 'ru' ? 'Показатели 2025 года' : 'Indicators for 2025' }) : null;
    const envBlock = envInner ? `<section class="env">${envInner}</section>` : `<section class="section" style="padding-bottom:0"><p class="note">${I18N.lang === 'ru' ? 'V-Dem не измеряет эту страну, поэтому показателей среды здесь нет.' : 'V-Dem does not cover this country, so there are no environment indicators here.'}</p></section>`;
    app.innerHTML = `
      <section class="country-hero">
        <div id="shape"></div>
        <div>
          <p class="region">${esc(L(I18N.REGIONS[c.bloc]))}</p>
          <h1>${esc(L(c.name))}</h1>
        </div>
        <div>
          ${cs && cs.n != null ? `<p class="what">${esc(t('countryOfficial'))}</p>
            <p class="big">${cs.approx ? '≈ ' : ''}${I18N.num(cs.n)}</p>
            <p class="what">${esc(L(cs.what))}${cs.year ? `, ${esc(cs.year)}` : ''}</p>
            <small>${esc(t('countrySource'))}: ${cs.url ? `<a href="${esc(cs.url)}" target="_blank" rel="noopener">${esc(cs.src || cs.url)}</a>` : esc(cs.src || '')}${L(cs.note) ? `. ${esc(L(cs.note))}` : ''}${via ? ` ${esc(via)}` : ''}</small>`
          : `<p class="none">${esc(t('countryNoOfficial'))}</p><small>${esc(t('countryNoOfficialText'))}</small>`}
          <p style="margin-top:1.2rem"><a class="btn btn-main" href="#/create/${c.iso3}">${esc(t('ctaCreateHere'))}</a></p>
          ${partial.length ? `<div style="margin-top:1rem"><p class="what">${I18N.lang === 'ru' ? 'Частичные официальные цифры (не вся страна или не все виды организаций):' : 'Partial official figures (not the whole country or not all kinds of organization):'}</p>${partial.map((p) => `<small style="display:block">${I18N.num(p.n)}: ${esc(L(p.what))}${p.year ? `, ${esc(p.year)}` : ''}. ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.src || p.url)}</a>` : esc(p.src || '')}</small>`).join('')}</div>` : ''}
        </div>
      </section>
      <section class="section">
        ${countryCtx(c, true).replace('class="ctx"', 'class="ctx" style="color:var(--ink);margin-top:0"')}
        ${c.upr ? `<p style="margin-top:1.4rem"><strong>${esc(t('countryUPR'))}:</strong> ${esc(uprStatus(c.upr.status))}. ${['national', 'compilation', 'stakeholders'].filter((k) => c.upr[k]).map((k) => `<a href="https://docs.un.org/en/${esc(c.upr[k])}" target="_blank" rel="noopener">${esc(c.upr[k])}</a>`).join(', ')}</p>` : ''}
        ${cs && cs.series && cs.series.length > 2 ? `<div class="chart-box" style="margin-top:1.6rem;max-width:720px"><h3>${I18N.lang === 'ru' ? 'Динамика официальной цифры' : 'The official figure over time'}</h3><div id="cseries"></div></div>` : ''}
      </section>
      ${envBlock}
      <section class="section">
        <div class="section-head"><h2>${esc(t('countryOrgs'))}</h2></div>
        ${orgs.length ? `<div class="cards">${orgs.map(card).join('')}</div>` : `<div class="empty">${esc(t('countryNoOrgs'))} <button class="linkbtn" type="button" id="rnd">${esc(t('ctaRandom'))}</button></div>`}
        ${readBlock(readingsFor(c))}
      </section>`;
    WorldMap.shape(document.getElementById('shape'), D.topo, c.num);
    if (cs && cs.series && cs.series.length > 2) {
      Charts.line(document.getElementById('cseries'), cs.series.map((p) => ({ x: p.y, y: p.n })), { label: L(c.name) });
    }
    const rnd = document.getElementById('rnd');
    if (rnd) rnd.addEventListener('click', roll);
    window.scrollTo(0, 0);
  }

  function viewWorld() {
    setTitle(t('navWorld'));
    const W = D.world;
    const withData = D.countries.filter((c) => c.cso && c.cso.n != null);
    const series = W.series || {};
    app.innerHTML = `
      <header class="page-head"><h1>${esc(t('worldTitle'))}</h1><p>${esc(t('worldLead'))}</p></header>
      <section class="section" style="padding-top:0.8rem">
        <p><strong>${esc(t('worldCoverage'))}.</strong> ${esc(t('worldCoverageText', withData.length, D.countries.length))}</p>
        <div class="chart-grid">
          <div class="chart-box"><h3>${esc(t('worldCounts'))}</h3><p>${esc(t('worldCountsNote'))}</p><div id="c-top"></div></div>
          ${Object.keys(series).map((k) => `<div class="chart-box"><h3>${esc(L(series[k].title))}</h3><p>${esc(L(series[k].note))} ${(series[k].src || []).map((s) => link(s)).join(', ')}</p><div id="c-${esc(k)}"></div></div>`).join('')}
          ${D.orgs.length ? `<div class="chart-box"><h3>${esc(t('worldDecades'))}</h3><div id="c-dec"></div></div>
          <div class="chart-box"><h3>${esc(t('worldLenses'))}</h3><div id="c-lens"></div></div>` : ''}
        </div>
      </section>
      ${(W.trends || []).length ? `<section class="band sage"><h2>${esc(t('worldTrends'))}</h2><div class="trend-list">${W.trends.map((x) => `<article><h3>${esc(L(x.title))}</h3><p>${esc(L(x.text))}</p><p class="src">${(x.src || []).map((s) => link(s)).join(', ')}</p></article>`).join('')}</div></section>` : ''}
      ${(W.outlook || []).length ? `<section class="band olive"><h2>${esc(t('worldOutlook'))}</h2><div class="outlook">${W.outlook.map(outlookCard).join('')}</div></section>` : ''}
      ${(W.events || []).length ? `<section class="section"><h2>${I18N.lang === 'ru' ? 'Хронология' : 'Timeline'}</h2><ol class="timeline">${W.events.slice().sort((a, b) => a.y - b.y).map((e) => `<li class="key"><span class="y">${e.y}</span><div class="t"><p>${esc(L(e.title))}</p><div class="src">${link(e.src)}</div></div></li>`).join('')}</ol></section>` : ''}`;

    const top = withData.slice().sort((a, b) => b.cso.n - a.cso.n).slice(0, 20);
    Charts.barsH(document.getElementById('c-top'), top.map((c) => ({
      label: L(c.name), value: c.cso.n, valueText: I18N.compact(c.cso.n), href: `#/country/${c.iso3}`,
      tip: `<strong>${esc(L(c.name))}</strong><span class="n">${I18N.num(c.cso.n)}</span><small>${esc(L(c.cso.what))}${c.cso.year ? ', ' + esc(c.cso.year) : ''}</small>`
    })), { label: t('worldCounts') });

    Object.keys(series).forEach((k) => {
      const s = series[k];
      const el = document.getElementById('c-' + k);
      if (s.type === 'bars') {
        Charts.barsH(el, s.bars.map((b) => ({ label: L(b.label), value: b.value, valueText: b.valueText ? L(b.valueText) : I18N.num(b.value), tip: `<strong>${esc(L(b.label))}</strong><span class="n">${esc(b.valueText ? L(b.valueText) : I18N.num(b.value))}</span>${L(b.note) ? `<small>${esc(L(b.note))}</small>` : ''}` })), { left: 150, label: L(s.title) });
      } else {
        Charts.line(el, s.points.map((p) => ({ x: p.x, y: p.y, proj: !!p.proj, note: L(p.note) })), { label: L(s.title), projLabel: L(s.projLabel) || t('outlookExtrapolation') });
      }
    });

    if (D.orgs.length) {
      const byDec = d3.rollup(D.orgs, (v) => v.length, (o) => Math.floor(o.founded / 10) * 10);
      const decs = d3.range(d3.min(byDec.keys()), d3.max(byDec.keys()) + 10, 10);
      Charts.columns(document.getElementById('c-dec'), decs.map((d) => ({ label: `${d}`, value: byDec.get(d) || 0, tip: `<strong>${d}–${d + 9}</strong><span class="n">${byDec.get(d) || 0}</span>` })), { label: t('worldDecades') });
      const byLens = Object.keys(I18N.LENSES).map((k) => ({ k, n: D.orgs.filter((o) => (o.lens || []).includes(k)).length })).sort((a, b) => b.n - a.n);
      Charts.barsH(document.getElementById('c-lens'), byLens.map((x) => ({ label: I18N.LENSES[x.k][I18N.lang].short, value: x.n, valueText: String(x.n), tip: `<strong>${esc(I18N.LENSES[x.k][I18N.lang].name)}</strong><span class="n">${x.n}</span>`, href: '#/catalog' })), { left: 150, label: t('worldLenses') });
    }
    window.scrollTo(0, 0);
  }

  function viewTheory() {
    setTitle(t('navTheory'));
    const ex = (k) => D.orgs.filter((o) => (o.lens || [])[0] === k).slice(0, 4);
    const l14 = D.countries.filter((c) => c.l14);
    app.innerHTML = `
      <header class="page-head"><h1>${esc(t('theoryTitle'))}</h1><p>${esc(t('theoryLead'))}</p></header>
      <section class="section" style="padding-top:0.6rem">
        <div class="lens-grid">${Object.keys(I18N.LENSES).map((k) => {
          const lz = I18N.LENSES[k]; const e = ex(k);
          return `<div class="lens-box on${lz.light ? ' light' : ''}" style="background:linear-gradient(160deg, ${lz.c[0]}, ${lz.c[1]})"><h3>${esc(lz[I18N.lang].name)}</h3><p>${esc(lz[I18N.lang].text)}</p>${e.length ? `<p class="ex">${esc(t('theoryExamples'))}: ${e.map((o) => `<a href="#/life/${esc(o.id)}">${esc(L(o.name))}</a>`).join(', ')}</p>` : ''}${(LENS_READ[k] || []).length ? `<p class="ex">${I18N.lang === 'ru' ? 'Читать' : 'Read'}: ${LENS_READ[k].map((id) => esc(READINGS[id].s)).join('; ')}</p>` : ''}</div>`;
        }).join('')}</div>
      </section>
      <section class="band sage">
        <h2>${esc(t('modelsTitle'))}</h2>
        <dl class="facts" style="margin-top:1rem">${['pluralism', 'corporatist', 'voluntary', 'community', 'mobilization', 'developmental', 'stateled', 'postsoviet'].map((k) => {
          const m = I18N.MODELS[k]; const cs = l14.filter((c) => c.l14 === k);
          return `<div><dt>${esc(m[I18N.lang][0])}</dt><dd>${esc(m[I18N.lang][1])}${cs.length ? `<br><small>${cs.map((c) => `<a href="#/country/${c.iso3}">${esc(L(c.name))}</a>`).join(', ')}</small>` : ''}</dd></div>`;
        }).join('')}</dl>
      </section>
      <section class="section readings-all">
        <h2>${I18N.lang === 'ru' ? 'Литература' : 'Reading list'}</h2>
        <p class="note">${I18N.lang === 'ru' ? 'Список литературы лекции 14 курса.' : 'The Lecture 14 reading list.'}</p>
        ${readAll()}
      </section>`;
    window.scrollTo(0, 0);
  }

  const ABOUT = {
    ru: `
      <h2>Цифры на карте</h2>
      <ul>
        <li>Число на стране — это только официальная цифра: государственный реестр, статистическая служба, ответ министра парламенту или межправительственный отчёт, который ссылается на данные правительства (например, оценки ФАТФ и MONEYVAL).</li>
        <li>Если такая цифра нашлась только в пересказе СМИ, на странице страны это сказано отдельно.</li>
        <li>Страны считают разное: все некоммерческие юрлица, только благотворительные организации, только НПО в реестре иностранной помощи, или только тех, кто сдал отчётность. Поэтому у каждой цифры подписано, что именно считается, и указан год.</li>
        <li>Если официальной цифры нет, страна заштрихована. Оценки НКО и исследователей мы сознательно не подставляем.</li>
      </ul>
      <h2>Каталог организаций</h2>
      <ul>
        <li>В каталоге только реальные организации и движения. Год основания, участники, бюджет и события подтверждены ссылками на первоисточники, официальные документы или авторитетные исследования.</li>
        <li>Тип по теории и модель отношений с государством — это наша аналитическая разметка по материалам курса (лекции 3, 5 и 14), а не самоописание организаций.</li>
        <li>Персонажи нарисованы условно и не изображают реальных людей.</li>
      </ul>
      <h2>Тренды и прогноз</h2>
      <ul>
        <li>Тренды взяты из данных ООН, ОЭСР, Всемирного банка и крупных исследовательских проектов (V-Dem, CIVICUS Monitor, Johns Hopkins). У каждого утверждения есть ссылка.</li>
        <li>Прогнозы разделены на «вывод источника» (сценарии и прогнозы, опубликованные организациями) и «нашу экстраполяцию» (простое продление ряда). Экстраполяция — не предсказание.</li>
      </ul>
      <h2>«Создать гражданское общество»</h2>
      <ul>
        <li>Среда страны — реальные данные: индикаторы V-Dem v16 за 2025 год (свобода объединений, выборы, суды, местная власть, коррупция, контроль над НКО, репрессии, собрания, цензура, консультации, участие людей в НКО, участие женщин, свобода религиозных организаций, массовая мобилизация, индекс гражданского общества 2000–2025) и ВВП на душу населения по данным Всемирного банка. Факторы сгруппированы по лекции 14: институты, экономика, культура и социальный капитал.</li>
        <li>Жизнь организации в 2027–2036 годах — вероятностная модель. Шансы каждого события мы рассчитываем из этих индикаторов и выбора пользователя (тип, сфера, деньги, стратегия). Веса — наши допущения, а не прогноз V-Dem. Модель показывает логику среды, а не судьбу конкретной организации.</li>
        <li>Рядом с событиями модели показаны реальные случаи из каталога с источниками.</li>
      </ul>
      <h2>Данные</h2>
      <p>Все данные лежат в открытом виде в папке <code>data/</code> репозитория: <code>countries.json</code>, <code>orgs.json</code>, <code>world.json</code>, <code>env.json</code>. Показатели WGI — Всемирный банк, выпуск 2025 года. Документы УПО — сайт ООН.</p>`,
    en: `
      <h2>Numbers on the map</h2>
      <ul>
        <li>The number on a country is an official figure only: a government registry, a statistical office, a minister’s answer to parliament, or an intergovernmental report citing government data (for example FATF and MONEYVAL evaluations).</li>
        <li>Where the figure was found only as quoted by the media, the country page says so.</li>
        <li>Countries count different things: all non-profit legal entities, only charities, only NGOs on a foreign-aid register, or only those that filed reports. Each figure therefore states what is counted and its year.</li>
        <li>Where there is no official figure, the country is hatched. We deliberately do not substitute estimates by NGOs or researchers.</li>
      </ul>
      <h2>The catalog</h2>
      <ul>
        <li>The catalog lists only real organizations and movements. Founding years, membership, budgets and events are backed by links to primary sources, official documents or authoritative research.</li>
        <li>The theoretical type and the relationship model are our analytical tagging based on the course material (Lectures 3, 5 and 14), not the organizations’ self-descriptions.</li>
        <li>The characters are illustrative and do not depict real people.</li>
      </ul>
      <h2>Trends and outlook</h2>
      <ul>
        <li>Trends come from the UN, OECD, World Bank and major research projects (V-Dem, CIVICUS Monitor, Johns Hopkins). Every claim has a link.</li>
        <li>Forecasts are split into the “source’s conclusion” (scenarios and projections published by organizations) and “our extrapolation” (a simple extension of a series). An extrapolation is not a prediction.</li>
      </ul>
      <h2>“Create a civil society”</h2>
      <ul>
        <li>The country environment is real data: V-Dem v16 indicators for 2025 (freedom of association, elections, courts, local government, corruption, control over CSOs, repression, assembly, censorship, consultation, people’s involvement in CSOs, women’s participation, freedom of religious organizations, mass mobilization, the core civil society index 2000–2025) and World Bank GDP per capita. The factors are grouped as in Lecture 14: institutions, economy, culture and social capital.</li>
        <li>The organization’s life in 2027–2036 is a probabilistic model. The odds of each event come from these indicators and the visitor’s choices (type, cause, money, strategy). The weights are our assumptions, not a V-Dem forecast. The model shows the logic of an environment, not the fate of any real organization.</li>
        <li>Real cases from the catalog, with sources, are shown next to the modelled events.</li>
      </ul>
      <h2>Data</h2>
      <p>All data is open in the repository’s <code>data/</code> folder: <code>countries.json</code>, <code>orgs.json</code>, <code>world.json</code>, <code>env.json</code>. WGI indicators are from the World Bank’s 2025 release. UPR documents are from the UN.</p>`
  };

  function viewAbout() {
    setTitle(t('navAbout'));
    const src = D.world.sources || [];
    app.innerHTML = `<header class="page-head"><h1>${esc(t('aboutTitle'))}</h1></header>
      <section class="prose">${ABOUT[I18N.lang]}
      ${src.length ? `<h2>${esc(t('lifeSources'))}</h2><ol class="sources">${src.map((s) => `<li>${link(s)}</li>`).join('')}</ol>` : ''}
      <h2>${I18N.lang === 'ru' ? 'Литература' : 'Reading list'}</h2>${readAll()}</section>`;
    window.scrollTo(0, 0);
  }

  /* ---------- chrome, router, boot ---------- */
  function chrome() {
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    const b = document.getElementById('lang');
    b.querySelector('span').textContent = t('langSwitch');
    b.setAttribute('aria-label', t('langSwitchLabel'));
    const foot = document.querySelector('.foot');
    foot.innerHTML = I18N.lang === 'ru'
      ? '<p>Учебный проект курса «Гражданское общество в Казахстане», КазНУ им. аль-Фараби, 2026. Только официальные данные и проверяемые источники — см. <a href="#/about">Источники</a>.</p>'
      : '<p>A study project for the course “Civil Society in Kazakhstan”, Al-Farabi Kazakh National University, 2026. Official data and checkable sources only — see <a href="#/about">Sources</a>.</p>';
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    if (h === 'map-section') return; // in-page anchor
    const [name, arg] = h.split('/');
    document.querySelectorAll('.nav a').forEach((a) => {
      const cur = (a.dataset.route === 'home' && (name === '' || name === 'country')) || a.dataset.route === name;
      if (cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    chrome();
    if (name === 'catalog') viewCatalog();
    else if (name === 'life' && arg) viewLife(decodeURIComponent(arg));
    else if (name === 'country' && arg) viewCountry(arg.toUpperCase());
    else if (name === 'world') viewWorld();
    else if (name === 'theory') viewTheory();
    else if (name === 'about') viewAbout();
    else if (name === 'create') CreateView.render(app, h.slice('create/'.length) || '');
    else if (name === 'random') { viewHome(); roll(); }
    else viewHome();
    if (name && name !== 'random') app.focus({ preventScroll: true });
  }

  async function load() {
    const get = (u) => fetch(u, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
    const [countries, orgs, world, env, topo] = await Promise.all([
      get('data/countries.json').catch(() => get('data/countries.base.json')),
      get('data/orgs.json').catch(() => []),
      get('data/world.json').catch(() => ({})),
      get('data/env.json').catch(() => ({ countries: {}, meta: {} })),
      get('data/world-50m.json')
    ]);
    D.countries = countries; D.orgs = orgs; D.world = world; D.env = env; D.topo = topo;
    countries.forEach((c) => { D.byIso[c.iso3] = c; D.byNum[c.num] = c; });
    orgs.forEach((o) => { D.byId[o.id] = o; });
  }

  window.CSL = { D, card, esc, link, roll };

  document.getElementById('lang').addEventListener('click', () => {
    I18N.set(I18N.lang === 'ru' ? 'en' : 'ru');
    route();
  });
  window.addEventListener('hashchange', route);

  load().then(route).catch((e) => {
    console.error(e);
    app.innerHTML = `<p class="error">${esc(t('loadError'))}</p>`;
  });
})();
