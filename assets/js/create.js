/* "Create your own civil society": the visitor picks a country, a type, a cause, money and a
   strategy. The page first shows the real environment of that country, organized by the factors
   from Lecture 14 (institutions, civic space, economy, culture and social capital), using V-Dem v16
   (2025) and World Bank data. Then it simulates ten years of the organization's life (2027–2036).
   The environment is data; the yearly events are a probabilistic model built on that data, and the
   page says so. Real precedents from the catalog are shown next to simulated events. */
(function (global) {
  const H = () => global.CSL; // helpers exported by app.js
  const T = (ru, en) => (I18N.lang === 'ru' ? ru : en);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt1 = (v) => (v == null ? '—' : I18N.lang === 'ru' ? v.toFixed(1).replace('.', ',') : v.toFixed(1));
  const pct = (v) => Math.round(v * 100);
  const fmt2 = (v) => (v == null ? '—' : I18N.lang === 'ru' ? v.toFixed(2).replace('.', ',') : v.toFixed(2));
  const START = 2027, YEARS = 10, RUNS = 1000;

  /* ---------- vocabulary ---------- */
  const FIELDS = {
    rights: { s: 1.0, ru: 'Права человека и верховенство права', en: 'Human rights and the rule of law' },
    elections: { s: 1.0, ru: 'Наблюдение за выборами и антикоррупция', en: 'Election monitoring and anti-corruption' },
    media: { s: 0.9, ru: 'Свобода слова и независимые медиа', en: 'Free speech and independent media' },
    minority: { s: 0.85, ru: 'Права меньшинств и языковые права', en: 'Minority and language rights' },
    labour: { s: 0.7, ru: 'Права работников', en: 'Workers’ rights' },
    gender: { s: 0.65, ru: 'Права женщин и гендерное равенство', en: 'Women’s rights and gender equality' },
    ecology: { s: 0.6, ru: 'Экология', en: 'Environment' },
    urban: { s: 0.4, ru: 'Местное сообщество и городская среда', en: 'Local community and urban life' },
    education: { s: 0.35, ru: 'Образование и молодёжь', en: 'Education and youth' },
    culture: { s: 0.3, ru: 'Культура и наследие', en: 'Culture and heritage' },
    business: { s: 0.2, ru: 'Бизнес и профессиональные интересы', en: 'Business and professional interests' },
    social: { s: 0.15, ru: 'Социальные услуги, здоровье, благотворительность', en: 'Social services, health, charity' }
  };
  const FUNDS = {
    members: { ru: 'Взносы и пожертвования граждан', en: 'Members’ dues and citizens’ donations' },
    state: { ru: 'Государственные гранты и соцзаказ', en: 'Government grants and contracts' },
    foreign: { ru: 'Международные доноры', en: 'International donors' },
    business: { ru: 'Бизнес и корпоративная ответственность', en: 'Business and corporate giving' },
    services: { ru: 'Платные услуги', en: 'Fee-based services' }
  };
  const STRATS = {
    cooperate: { ru: ['Сотрудничать с государством', 'Общественные советы, госзаказ, совместные программы'], en: ['Cooperate with the state', 'Advisory councils, government contracts, joint programmes'] },
    critical: { ru: ['Критический партнёр', 'Мониторинг, адвокация, обращения в суд'], en: ['Critical partner', 'Monitoring, advocacy, going to court'] },
    protest: { ru: ['Открытая конфронтация', 'Протесты, публичные кампании, давление'], en: ['Open confrontation', 'Protests, public campaigns, pressure'] }
  };
  /* how much a type multiplies the political sensitivity of its cause */
  const LENS_SENS = { dissident: 1.25, gramsci: 1.15, movement: 1.1, transnational: 1.05, tocqueville: 1, corporatist: 0.8, thirdsector: 0.85, gongo: 0.1 };

  /* V-Dem answer scales (codebook v16), translated */
  const LEVELS = {
    entry: { max: 4, ru: ['монопольный контроль государства', 'существенный контроль', 'умеренный контроль', 'минимальный контроль', 'без ограничений'], en: ['state monopoly', 'substantial control', 'moderate control', 'minimal control', 'unconstrained'] },
    repress: { max: 4, ru: ['жёсткие', 'существенные', 'умеренные', 'слабые', 'нет'], en: ['severe', 'substantial', 'moderate', 'weak', 'none'] },
    assembly: { max: 4, ru: ['никогда не разрешают', 'разрешают редко', 'разрешают иногда', 'в основном разрешают', 'почти всегда разрешают и защищают'], en: ['never allowed', 'rarely allowed', 'sometimes allowed', 'mostly allowed', 'almost always allowed and protected'] },
    censor: { max: 4, ru: ['прямая и постоянная', 'косвенная, но постоянная', 'прямая, только по чувствительным темам', 'косвенная, только по чувствительным темам', 'практически нет'], en: ['direct and routine', 'indirect but routine', 'direct, limited to sensitive issues', 'indirect, limited to sensitive issues', 'almost none'] },
    consult: { max: 2, ru: ['власть не советуется с НКО', 'советуется иногда', 'крупные НКО признаны участниками политики'], en: ['government does not consult CSOs', 'consults them sometimes', 'major CSOs are recognized stakeholders'] },
    particip: { max: 3, ru: ['объединения в основном созданы государством, участие не вполне добровольное', 'добровольные НКО есть, но активны в них немногие', 'много разных НКО, но вовлечённость людей минимальна', 'много разных НКО, и участвовать в них — норма'], en: ['associations are mostly state-sponsored and participation is not fully voluntary', 'voluntary CSOs exist but few people are active in them', 'many diverse CSOs but minimal popular involvement', 'many diverse CSOs and taking part is normal'] },
    court: { max: 4, ru: ['всегда', 'обычно', 'примерно в половине случаев', 'редко', 'никогда'], en: ['always', 'usually', 'about half the time', 'seldom', 'never'] },
    women: { max: 4, ru: ['почти всегда', 'часто', 'примерно в половине случаев', 'редко', 'почти никогда'], en: ['almost always', 'frequently', 'about half the time', 'rarely', 'almost never'] },
    relig: { max: 4, ru: ['жёсткие', 'существенные', 'умеренные', 'слабые', 'нет'], en: ['severe', 'substantial', 'moderate', 'weak', 'none'] },
    mobil: { max: 4, ru: ['практически не было', 'несколько небольших', 'много небольших', 'несколько крупных и небольших', 'много крупных и небольших'], en: ['virtually none', 'several small ones', 'many small ones', 'several large and small ones', 'many large and small ones'] }
  };
  const REGIMES = { ru: ['закрытая автократия', 'электоральная автократия', 'электоральная демократия', 'либеральная демократия'], en: ['closed autocracy', 'electoral autocracy', 'electoral democracy', 'liberal democracy'] };
  const level = (k, v) => { const L = LEVELS[k]; if (v == null) return '—'; return L[I18N.lang][Math.round(clamp(v, 0, L.max))]; };
  const scaleTxt = (k, v) => `${level(k, v)} (${fmt1(v)} ${T('из', 'of')} ${LEVELS[k].max})`;

  /* ---------- environment ---------- */
  function norm(e) {
    const n4 = (v) => (v == null ? 0.5 : clamp(v / 4));
    const g = e.gdppc ? clamp((Math.log10(e.gdppc) - 2.7) / 2.3) : 0.5;
    return {
      assoc: e.assoc ?? 0.5, elect: e.elect ?? 0.5, jucon: e.jucon ?? 0.5, local: e.local ?? 0.5, acc: 1 - (e.corr ?? 0.5),
      entry: n4(e.entry), rep: n4(e.repress), asm: n4(e.assembly), cens: n4(e.censor), cons: clamp((e.consult ?? 1) / 2),
      part: clamp((e.particip ?? 1.5) / 3), women: n4(e.women), relig: n4(e.relig), mobil: n4(e.mobil), court: n4(e.court), g,
      regime: e.regime ?? 1,
      dRep: e.repress2015 != null && e.repress != null ? (e.repress - e.repress2015) / 4 : 0,
      dCcsi: e.ccsi2015 != null && e.ccsi != null ? e.ccsi - e.ccsi2015 : 0
    };
  }

  /* which factors matter for each type, and in which direction (weights sum to 1) */
  const CLIMATE = {
    tocqueville: { assoc: 0.2, part: 0.25, local: 0.2, entry: 0.15, g: 0.1, rep: 0.1 },
    gramsci: { rep: 0.2, cens: 0.2, asm: 0.15, part: 0.15, assoc: 0.15, elect: 0.15 },
    corporatist: { cons: 0.35, elect: 0.15, local: 0.1, entry: 0.15, g: 0.1, acc: 0.15 },
    thirdsector: { cons: 0.2, g: 0.25, entry: 0.2, acc: 0.2, local: 0.15 },
    dissident: { rep: 0.3, court: 0.2, asm: 0.15, cens: 0.15, assoc: 0.2 },
    gongo: { notEntry: 0.3, cons: 0.3, notElect: 0.2, g: 0.2 },
    movement: { asm: 0.3, rep: 0.25, mobil: 0.15, cens: 0.15, elect: 0.15 },
    transnational: { rep: 0.3, entry: 0.2, cens: 0.15, court: 0.15, assoc: 0.2 }
  };
  const FACTOR_NAME = { // [ru strength, en strength, ru weakness, en weakness]
    assoc: ['свобода объединений', 'freedom of association', 'ограничения на объединения', 'limits on association'],
    part: ['вовлечённость людей в НКО', 'people’s involvement in CSOs', 'низкая вовлечённость людей в НКО', 'low involvement in CSOs'],
    local: ['выборная местная власть', 'elected local government', 'слабое местное самоуправление', 'weak local self-government'],
    entry: ['свобода создавать НКО', 'freedom to set up CSOs', 'контроль государства над созданием НКО', 'state control over setting up CSOs'],
    g: ['доходы населения', 'income level', 'низкие доходы населения', 'low incomes'],
    rep: ['отсутствие репрессий против НКО', 'absence of repression of CSOs', 'репрессии против НКО', 'repression of CSOs'],
    cens: ['свобода СМИ', 'media freedom', 'цензура СМИ', 'media censorship'],
    asm: ['свобода собраний', 'freedom of assembly', 'ограничения собраний', 'limits on assembly'],
    elect: ['честные выборы', 'free and fair elections', 'несвободные выборы', 'unfree elections'],
    cons: ['власть советуется с НКО', 'government consults CSOs', 'власть не советуется с НКО', 'government does not consult CSOs'],
    acc: ['низкая коррупция', 'low corruption', 'коррупция', 'corruption'],
    court: ['независимость суда', 'court independence', 'зависимые суды', 'dependent courts'],
    mobil: ['традиция массовых протестов', 'tradition of mass mobilization', 'мало массовых протестов', 'little mass mobilization'],
    notEntry: ['контроль государства над НКО', 'state control over CSOs', 'НКО свободны от государства', 'CSOs are free of the state'],
    notElect: ['слабая политическая конкуренция', 'weak political competition', 'сильная политическая конкуренция', 'strong political competition']
  };

  function climate(E, lens, field) {
    const w = CLIMATE[lens];
    const val = (k) => (k === 'notEntry' ? 1 - E.entry : k === 'notElect' ? 1 - E.elect : E[k]);
    let c = 0; const parts = [];
    Object.keys(w).forEach((k) => { c += w[k] * val(k); parts.push({ k, d: w[k] * (val(k) - 0.5) }); });
    const s = sens(lens, field);
    c = clamp(c - s * (1 - E.rep) * 0.3);
    parts.sort((a, b) => b.d - a.d);
    return { c, plus: parts.filter((p) => p.d > 0.01).slice(0, 2), minus: parts.filter((p) => p.d < -0.01).slice(-2).reverse() };
  }
  const sens = (lens, field) => clamp((FIELDS[field] || FIELDS.social).s * (LENS_SENS[lens] ?? 1));
  function verdict(c) {
    if (c >= 0.65) return [T('благоприятная', 'favourable'), 'good'];
    if (c >= 0.45) return [T('смешанная', 'mixed'), 'mid'];
    if (c >= 0.25) return [T('сложная', 'difficult'), 'hard'];
    return [T('враждебная', 'hostile'), 'bad'];
  }

  /* ---------- the simulation ---------- */
  function shares(funds) {
    const f = funds.length ? funds : ['members'];
    const s = { members: 0, state: 0, foreign: 0, business: 0, services: 0 };
    if (f.length === 1) s[f[0]] = 1; else { s[f[0]] = 0.6; s[f[1]] = 0.4; }
    return s;
  }

  function simulate(cfg, E, seed, narrate) {
    const rnd = Faces.rng(String(seed));
    const { lens, field, strat } = cfg;
    const sh = shares(cfg.funds);
    const s = sens(lens, field);
    const gongo = lens === 'gongo';
    const stratP = gongo ? 0.1 : { cooperate: 0.35, critical: 1, protest: 1.6 }[strat];
    const avail = {
      members: 0.15 + 0.45 * E.part + 0.4 * E.g,
      state: clamp((0.2 + 0.5 * E.cons + 0.3 * E.g) * (1 - 0.8 * s * (1 - E.rep)) * ({ cooperate: 1, critical: 0.75, protest: 0.3 }[strat]) * (gongo ? 1.4 : 1)),
      foreign: (0.25 + 0.55 * (1 - E.g)) * 0.75 * (E.rep < 0.6 ? 0.6 + 0.4 * E.rep : 1),
      business: (0.15 + 0.55 * E.g) * (1 - 0.7 * s * (1 - E.rep)),
      services: (0.2 + 0.5 * E.g) * (['thirdsector', 'tocqueville', 'corporatist'].includes(lens) ? 1 : 0.5)
    };
    const fund = Object.keys(sh).reduce((a, k) => a + sh[k] * avail[k], 0);
    const divers = cfg.funds.length > 1 ? 1 : 0;
    const foreignRisk = sh.foreign * (1 - E.rep) * (E.rep < 0.6 ? 1.5 : 1);
    let m = lens === 'movement' ? 40 : 12, b = clamp(fund * 0.75), p = 0, inf = 0.03, rep = 0.3;
    let a = clamp(1 - 0.6 * sh.state * (1 - 0.5 * E.assoc) - 0.25 * sh.foreign - (gongo ? 0.6 : 0) - (strat === 'cooperate' ? 0.05 : 0));
    let regTries = 0;
    let status = 'active', registered = false, lowYears = 0, councils = 0, cooptSaid = false, labelSaid = false;
    const ev = [];
    const add = (y, cat, tone, extra) => { if (narrate) ev.push({ y, cat, tone, ...extra }); };

    for (let k = 0; k < YEARS && (status === 'active' || status === 'unregistered'); k++) {
      const y = START + k;
      let n = 0;
      // 1. registration
      if (!registered && status === 'active') {
        const pReg = gongo ? 1 : clamp(0.35 + 0.65 * E.entry) * (1 - 0.35 * s * (1 - E.entry));
        const r = rnd();
        if (r < pReg) {
          registered = true;
          add(y, r > pReg * 0.7 && E.entry < 0.6 ? 'regSlow' : 'regOk', r > pReg * 0.7 && E.entry < 0.6 ? 'mid' : 'good');
        } else if (regTries >= 1 && ['movement', 'dissident', 'gramsci'].includes(lens)) {
          status = 'unregistered'; add(y, 'regInformal', 'bad');
        } else add(y, 'regDenied', 'bad');
        regTries++; n++;
      }
      // 2. money
      if (sh.foreign > 0 && k <= 1 && rnd() < 0.4 * sh.foreign) { b = clamp(b - 0.18 * sh.foreign); add(y, 'donorCut', 'bad'); n++; }
      else if (rnd() < 0.35 + 0.4 * fund) {
        const src = pick(rnd, sh);
        b = clamp(b + 0.12 * avail[src]);
        if (src === 'state' && avail.state > 0.25) { add(y, 'stateMoney', 'good'); a = clamp(a - (E.elect < 0.5 ? 0.05 : 0.02)); n++; }
        else if (src === 'foreign') { add(y, 'grant', 'good'); n++; }
        else if (src === 'members') { add(y, 'crowd', 'good'); n++; }
        else if (src === 'business' && avail.business > 0.3) { add(y, 'csr', 'good'); n++; }
        else if (src === 'services') { add(y, 'services', 'good'); n++; }
      }
      b = clamp(b + 0.05 * (fund - b));
      // 3. people
      const growth = (0.04 + 0.33 * E.part + 0.2 * b + 0.15 * rep) * (lens === 'movement' ? 0.3 + rnd() * 2.2 : 0.6 + rnd() * 0.8) * (status === 'unregistered' ? 0.7 : 1);
      const before = m; m = Math.max(5, Math.round(m * (1 + growth)));
      [100, 1000, 10000, 100000].forEach((th) => { if (before < th && m >= th) { add(y, 'grow', 'good', { n: th }); n++; } });
      // 4. access to the state
      if (!gongo && strat !== 'protest' && councils < 2 && E.cons > 0.2 && rnd() < 0.15 + 0.4 * E.cons) {
        councils++; inf = clamp(inf + 0.07); if (strat === 'cooperate' && E.elect < 0.5) a = clamp(a - 0.04);
        add(y, 'council', 'mid'); n++;
      }
      // 5. pressure
      const pr = clamp(Math.pow(1 - E.rep, 1.2) * (0.1 + 0.9 * Math.pow(s, 1.3)) * stratP * (1 + 1.2 * foreignRisk) * (1 + Math.max(0, -E.dRep) * 2) * (status === 'unregistered' ? 1.4 : 1) * (inf > 0.3 ? 1.2 : 1), 0, 0.8);
      if (rnd() < pr) {
        const L = Math.min(4, E.rep * 4 + (1 - s) * 2); // V-Dem repression targets oppositional groups: low-sensitivity causes meet milder sanctions
        let cat, sev;
        if (sh.foreign > 0 && !labelSaid && L < 3 && rnd() < 0.5) { cat = 'label'; sev = 0.35; labelSaid = true; }
        else if (L >= 3.4) { cat = 'smear'; sev = 0.1; }
        else if (L >= 2.5) { cat = rnd() < 0.5 ? 'fine' : 'gongo'; sev = 0.25; }
        else if (L >= 1.5) { cat = rnd() < 0.5 ? 'fine' : 'detain'; sev = 0.4; }
        else { cat = 'arrest'; sev = 0.6; }
        p += sev; add(y, cat, 'bad'); n++;
        if (E.part > 0.5) rep = clamp(rep + 0.05);
        if (E.jucon > 0.55 && rnd() < E.jucon * 0.7) { p = Math.max(0, p - 0.3); add(y, 'courtWin', 'good'); n++; }
        else if (p > 0.6) {
          const hz = (L >= 3 ? 0.01 : L >= 2 ? 0.045 : L >= 1.5 ? 0.12 : L >= 1 ? 0.25 : 0.42) * (1 - 0.6 * E.jucon) * ({ cooperate: 0.5, critical: 1, protest: 1.25 }[strat]) * (status === 'unregistered' ? 1.3 : 1);
          if (rnd() < hz) {
            if (L < 1.5 && ['dissident', 'transnational', 'movement', 'gramsci'].includes(lens) && strat !== 'cooperate' && rnd() < 0.4) { status = 'exile'; add(y, 'exile', 'bad'); }
            else { status = 'liquidated'; add(y, 'liquidated', 'bad'); }
            n++; break;
          }
        }
      }
      // 6. street
      if ((strat === 'protest' || lens === 'movement') && rnd() < 0.6) {
        if (E.asm >= 0.6) { m = Math.round(m * 1.15); inf = clamp(inf + 0.04); add(y, 'protestOk', 'good'); }
        else { p += 0.2; add(y, 'protestBan', 'bad'); }
        n++;
      }
      // 7. influence
      const stratInf = strat === 'cooperate' ? (E.cons > 0.4 ? 1.1 : 0.6) : strat === 'critical' ? 1 : (E.asm > 0.6 && E.elect > 0.5 ? 1.25 : 0.45);
      const pInf = (0.1 + 0.45 * E.cons + 0.25 * E.elect + 0.2 * E.jucon) * stratInf * (0.4 + 0.6 * b) * (m > 500 ? 1.2 : 1) * (gongo ? 0.8 : 1);
      if (rnd() < pInf * 0.5) { inf = clamp(inf + 0.12); add(y, 'policyWin', 'good'); n++; }
      // 8. co-optation drift (Lecture 14, slide 32)
      if (sh.state >= 0.6 && E.elect < 0.5) a = clamp(a - 0.03);
      if (!cooptSaid && a < 0.35 && !gongo) { cooptSaid = true; add(y, 'coopt', 'mid'); n++; }
      // 9. capacity
      if (b < 0.12) lowYears++; else lowYears = 0;
      if (lowYears >= 3) { status = 'dormant'; add(y, 'dormant', 'bad'); n++; break; }
      // most new organizations fade: founders burn out, especially when money is short
      if (k >= 2 && rnd() < 0.012 + 0.035 * (1 - b)) { status = 'dormant'; add(y, 'burnout', 'bad'); n++; break; }
      if (!n) add(y, 'quiet', 'mid');
    }
    const alive = status === 'active' || status === 'unregistered';
    const dims = {
      autonomy: a,
      represent: clamp(0.15 + 0.12 * Math.log10(m) + 0.3 * sh.members - 0.2 * sh.foreign - (gongo ? 0.3 : 0)),
      capacity: alive ? b : b * 0.3,
      sustain: alive ? clamp(0.45 * b + 0.25 * divers + 0.3 * (1 - clamp(p))) : 0.05,
      account: clamp(0.25 + 0.4 * sh.members + 0.35 * E.acc - (gongo ? 0.2 : 0)),
      influence: inf
    };
    let outcome = status;
    if (alive) outcome = a < 0.35 ? 'coopted' : b < 0.3 ? 'struggling' : 'independent';
    return { ev, m, outcome, dims, status };
  }
  function pick(rnd, sh) {
    let r = rnd(), acc = 0;
    for (const k of Object.keys(sh)) { acc += sh[k]; if (r <= acc && sh[k] > 0) return k; }
    return Object.keys(sh).find((k) => sh[k] > 0);
  }

  /* ---------- narrative ---------- */
  function eventText(e, ctx) {
    const { name, cname, env, iso, E } = ctx;
    const kz = iso === 'KAZ';
    const why = {
      entry: `V-Dem 2025: ${T('контроль над созданием НКО', 'control over CSO entry')} — ${scaleTxt('entry', env.entry)}`,
      repress: `V-Dem 2025: ${T('репрессии против НКО', 'repression of CSOs')} — ${scaleTxt('repress', env.repress)}`,
      consult: `V-Dem 2025: ${T('консультации с НКО', 'CSO consultation')} — ${scaleTxt('consult', env.consult)}`,
      assembly: `V-Dem 2025: ${T('свобода собраний', 'freedom of assembly')} — ${scaleTxt('assembly', env.assembly)}`,
      particip: `V-Dem 2025: ${T('участие в НКО', 'participation in CSOs')} — ${scaleTxt('particip', env.particip)}`,
      court: `V-Dem 2025: ${T('высший суд решает так, как хочет власть', 'the high court rules as the government wishes')} — ${scaleTxt('court', env.court)}`,
      aid: T('ОЭСР: официальная помощь развитию в 2025 году упала на 23,1% — крупнейшее падение в истории', 'OECD: official development aid fell 23.1% in 2025, the largest drop on record'),
      slide32: T('Лекция 14: организации, зависящие от госконтрактов, с трудом критикуют тех, кто их финансирует', 'Lecture 14: organizations living on government contracts find it hard to criticize their funders'),
      gdp: env.gdppc ? T(`ВВП на душу населения: ${I18N.num(env.gdppc)} $ (Всемирный банк, ${env.gdpYear})`, `GDP per capita: $${I18N.num(env.gdppc)} (World Bank, ${env.gdpYear})`) : ''
    };
    const X = {
      regOk: [T(`«${name}» зарегистрирована без проблем.`, `“${name}” is registered without trouble.`), why.entry],
      regSlow: [T(`Регистрация затянулась: несколько раз просили переделать устав, но в итоге «${name}» зарегистрировали.`, `Registration drags on: the charter has to be redone several times, but “${name}” is registered in the end.`), why.entry],
      regDenied: [T('В регистрации отказали. Придётся подавать снова в следующем году.', 'Registration is refused. You will have to apply again next year.'), why.entry],
      regInformal: [T('Зарегистрироваться не удалось — вы работаете как неформальная инициатива. Это свободнее, но риск выше: без юрлица нет банковского счёта и защиты.', 'Registration fails, so you work as an informal initiative. It is freer but riskier: no legal entity means no bank account and less protection.'), why.entry],
      donorCut: [T('Международный донор сворачивает программу в регионе — грант на следующий год не продлён.', 'An international donor winds down its regional programme; next year’s grant is not renewed.'), why.aid],
      stateMoney: [kz ? T('Вы выиграли государственный социальный заказ. Деньги стабильные, но отчётность — перед министерством.', 'You win a state social order contract. The money is steady, but you now report to the ministry.') : T('Вы получили государственный грант. Деньги стабильные, но отчитываться приходится перед ведомством.', 'You win a government grant. The money is steady, but you now report to the agency.'), why.consult],
      grant: [T('Международный фонд выделил грант на проект.', 'An international foundation funds a project.'), why.aid],
      crowd: [T('Сбор пожертвований и членские взносы закрыли бюджет года.', 'Donations and membership dues cover the year’s budget.'), why.particip],
      csr: [T('Компания поддержала вашу программу в рамках корпоративной ответственности.', 'A company backs your programme as part of its corporate giving.'), why.gdp],
      services: [T('Платные услуги начали приносить стабильный доход.', 'Fee-based services start bringing in steady income.'), why.gdp],
      grow: [T(`Число участников и сторонников превысило ${I18N.num(e.n)}.`, `Members and supporters pass ${I18N.num(e.n)}.`), why.particip],
      council: [kz ? T('Вас пригласили в общественный совет при министерстве. Голос есть, но решения остаются за министерством.', 'You are invited onto a ministry’s public council. You have a voice, but the ministry still decides.') : T('Вас включили в консультативный совет при правительстве. Голос есть, но решения остаются за властью.', 'You join a government advisory council. You have a voice, but the authorities still decide.'), kz ? T('МКИ РК (2025–2026): в Казахстане 264 общественных совета — 36 республиканских и 228 местных', 'Kazakhstan’s Ministry of Culture and Information (2025–26): 264 public councils, 36 national and 228 local') + '; ' + why.consult : why.consult],
      smear: [T('Провластные СМИ публикуют материал против вас, но последствий нет.', 'Pro-government media run a hit piece, with no further consequences.'), why.repress],
      fine: [T('Проверка, затем штраф и приостановка работы на несколько месяцев.', 'An inspection, then a fine and a suspension for several months.'), why.repress],
      gongo: [T('Власти создают «параллельную» организацию с похожим названием, и гранты уходят ей.', 'The authorities set up a look-alike organization, and the grants go to it.'), why.repress],
      detain: [T('Двух активистов задержали на несколько суток после публичной акции.', 'Two activists are detained for several days after a public action.'), why.repress],
      arrest: [T('Против руководителя возбуждено уголовное дело.', 'A criminal case is opened against your leader.'), why.repress],
      label: [T('Из-за иностранного финансирования вас внесли в реестр «получающих иностранные деньги» — теперь каждую публикацию нужно маркировать.', 'Because of foreign funding you are placed on a register of foreign-funded groups, and every publication must carry a label.'), why.repress + '; ' + T('ICNL: законы об «иностранном влиянии» распространяются', 'ICNL: “foreign influence” laws are spreading')],
      courtWin: [T('Суд отменил санкции — независимые суды работают на вас.', 'A court overturns the sanctions: independent courts work in your favour.'), why.court],
      liquidated: [T(`Суд ликвидировал «${name}».`, `A court liquidates “${name}”.`), why.repress + '; ' + why.court],
      exile: [T('Руководство уехало из страны и продолжает работу в изгнании.', 'The leadership leaves the country and continues in exile.'), why.repress],
      protestOk: [T('Ваша акция собрала много людей и прошла без задержаний.', 'Your rally draws a big crowd and passes without arrests.'), why.assembly],
      protestBan: [T('Акцию не согласовали; участников задержали.', 'The rally is not authorized; participants are detained.'), why.assembly],
      policyWin: [T('Ваше предложение учли в решении власти.', 'The authorities adopt your proposal.'), why.consult],
      coopt: [T('Бюджетные деньги стали основным доходом. Критиковать тех, кто платит, всё труднее — организация незаметно превращается в подрядчика.', 'Government money is now your main income. Criticizing your funder gets harder, and you are quietly turning into a contractor.'), why.slide32],
      dormant: [T('Денег нет третий год подряд. Сотрудники ушли, организация «засыпает».', 'No money for a third year in a row. Staff leave, and the organization goes dormant.'), why.gdp],
      burnout: [T('Основатели выгорели, новых лидеров не нашлось — организация остановилась. Так заканчивают многие: в Казахстане из 23 335 зарегистрированных НПО активны 18 204, в Грузии из 34 599 — только 3 760.', 'The founders burn out and no new leaders step up, so the organization stops. Many end this way: of 23,335 registered NGOs in Kazakhstan 18,204 are active; in Georgia only 3,760 of 34,599.'), T('официальные данные Минкультуры РК (2023) и Geostat (2026), см. страницы стран', 'official data from Kazakhstan’s Ministry of Culture (2023) and Geostat (2026); see the country pages')],
      quiet: [T('Спокойный год: проекты, отчёты, поиск денег.', 'A quiet year: projects, reports, fundraising.'), '']
    };
    return X[e.cat] || ['', ''];
  }

  const PRECEDENT_KEYS = {
    fine: ['штраф', 'налог', 'приостанов', 'fine', 'tax', 'suspend'],
    label: ['иностранн', 'агент', 'foreign agent', 'foreign-agent', 'foreign funding'],
    liquidated: ['ликвид', 'liquidat'],
    detain: ['задерж', 'detain'],
    arrest: ['арест', 'приговор', 'осужд', 'arrest', 'sentenced', 'convicted'],
    exile: ['эмигр', 'изгнан', 'exile'],
    council: ['общественн', 'совет', 'форум', 'council', 'forum'],
    protestBan: ['разогна', 'дубин', 'dispers'],
    gongo: ['гонго', 'gongo', 'государством создан']
  };
  function precedent(iso, cat, used) {
    const keys = PRECEDENT_KEYS[cat];
    if (!keys) return null;
    for (const o of H().D.orgs.filter((x) => x.iso3 === iso)) {
      for (const t of (o.timeline || [])) {
        const txt = ((t.t && t.t.ru) || '') + ' ' + ((t.t && t.t.en) || '');
        const low = txt.toLowerCase();
        const id = o.id + t.y;
        const lifted = cat !== 'council' && ['снима', 'отмен', 'оправда', 'dropped', 'overturn', 'lifted', 'acquit'].some((k) => low.includes(k));
        if (!used.has(id) && !lifted && keys.some((k) => low.includes(k))) { used.add(id); return { o, t }; }
      }
    }
    return null;
  }

  const OUTCOMES = {
    independent: { c: '#5E6B45', ru: ['Жива и независима', 'Организация работает и сама определяет свои приоритеты.'], en: ['Alive and independent', 'The organization works and sets its own priorities.'] },
    coopted: { c: '#B0578B', ru: ['Жива, но кооптирована', 'Работает, но зависит от государства и редко его критикует.'], en: ['Alive but co-opted', 'It works but depends on the state and rarely criticizes it.'] },
    struggling: { c: '#E7BE44', ru: ['Еле держится', 'Работает, но денег и людей мало.'], en: ['Barely holding on', 'It works, but money and people are short.'] },
    dormant: { c: '#A39F86', ru: ['Заснула', 'Работа остановилась из-за нехватки денег.'], en: ['Dormant', 'Work stopped for lack of money.'] },
    exile: { c: '#4F7FC4', ru: ['В изгнании', 'Работает из-за рубежа.'], en: ['In exile', 'It works from abroad.'] },
    liquidated: { c: '#8E2F2A', ru: ['Закрыта властями', 'Ликвидирована судом или запрещена.'], en: ['Closed by the authorities', 'Liquidated by a court or banned.'] }
  };
  const DIMS = {
    autonomy: ['Автономия', 'Autonomy', 'Может ли действовать независимо от власти и элит?', 'Can it act independently of government and elites?'],
    represent: ['Репрезентативность', 'Representativeness', 'Отражает ли интересы людей, а не доноров?', 'Does it reflect people’s interests, not donors’?'],
    capacity: ['Организационная ёмкость', 'Organizational capacity', 'Хватает ли денег, людей, экспертизы?', 'Enough money, people, expertise?'],
    sustain: ['Устойчивость', 'Sustainability', 'Сможет ли работать долго?', 'Can it last?'],
    account: ['Подотчётность', 'Accountability', 'Отчитывается ли перед членами и теми, кому помогает?', 'Is it accountable to members and beneficiaries?'],
    influence: ['Влияние на политику', 'Policy influence', 'Меняет ли решения власти?', 'Does it change government decisions?']
  };

  /* ---------- view ---------- */
  const state = { iso: 'KAZ', lens: 'thirdsector', field: 'social', funds: ['members'], strat: 'critical', name: '', seed: 1 };

  function parseArg(arg) {
    if (!arg) return;
    const [iso, q] = arg.split('?');
    if (iso && H().D.byIso[iso.toUpperCase()]) state.iso = iso.toUpperCase();
    if (q) new URLSearchParams(q).forEach((v, k) => {
      if (k === 'lens' && I18N.LENSES[v]) state.lens = v;
      if (k === 'field' && FIELDS[v]) state.field = v;
      if (k === 'strat' && STRATS[v]) state.strat = v;
      if (k === 'fund') state.funds = v.split(',').filter((x) => FUNDS[x]).slice(0, 2);
      if (k === 'name') state.name = v.slice(0, 80);
      if (k === 'seed') state.seed = parseInt(v, 10) || 1;
    });
  }

  function render(app, arg) {
    const { D, esc } = H();
    parseArg(arg);
    document.title = `${T('Создать гражданское общество', 'Create a civil society')} · ${I18N.t('siteName')}`;
    const countries = D.countries.slice().sort((a, b) => I18N.L(a.name).localeCompare(I18N.L(b.name), I18N.lang));
    const lensCards = Object.keys(I18N.LENSES).map((k) => {
      const lz = I18N.LENSES[k];
      return `<label class="pick lens-pick${lz.light ? ' light' : ''}" style="--a:${lz.c[0]};--b:${lz.c[1]}"><input type="radio" name="lens" value="${k}"${state.lens === k ? ' checked' : ''}><span><b>${esc(lz[I18N.lang].short)}</b><small>${esc(lz[I18N.lang].name)}</small></span></label>`;
    }).join('');
    app.innerHTML = `
      <header class="page-head create-head">
        <h1>${T('Создайте своё гражданское общество', 'Create your own civil society')}</h1>
        <p>${T('Выберите страну, тип организации, дело, деньги и стратегию. Сначала вы увидите реальную среду страны, затем проживёте десять лет жизни организации — с 2027 по 2036 год.', 'Choose a country, a type of organization, a cause, money and a strategy. First you see the country’s real environment, then you live ten years of the organization’s life, from 2027 to 2036.')}</p>
      </header>
      <form class="builder" id="builder" onsubmit="return false">
        <fieldset class="step">
          <legend><span class="n">1</span>${T('Где', 'Where')}</legend>
          <label class="fld">${T('Страна', 'Country')}
            <select name="iso">${countries.map((c) => `<option value="${c.iso3}"${c.iso3 === state.iso ? ' selected' : ''}>${esc(I18N.L(c.name))}${D.env.countries[c.iso3] && D.env.countries[c.iso3].ccsi != null ? '' : ' — ' + T('нет данных V-Dem', 'no V-Dem data')}</option>`).join('')}</select>
          </label>
          <label class="fld">${T('Название организации', 'Name of your organization')}
            <input name="name" type="text" maxlength="80" value="${esc(state.name)}" placeholder="${T('Например, «Чистый город»', 'For example, “Clean City”')}">
          </label>
        </fieldset>
        <fieldset class="step">
          <legend><span class="n">2</span>${T('Что', 'What')}</legend>
          <p class="hint">${T('Тип по теории', 'Theoretical type')}</p>
          <div class="picks lens-picks">${lensCards}</div>
          <label class="fld">${T('Дело, ради которого вы объединяетесь', 'The cause you organize for')}
            <select name="field">${Object.keys(FIELDS).map((k) => `<option value="${k}"${state.field === k ? ' selected' : ''}>${esc(FIELDS[k][I18N.lang])}</option>`).join('')}</select>
          </label>
        </fieldset>
        <fieldset class="step">
          <legend><span class="n">3</span>${T('Как', 'How')}</legend>
          <p class="hint">${T('Откуда деньги — одно или два источника', 'Where the money comes from — one or two sources')}</p>
          <div class="picks chips">${Object.keys(FUNDS).map((k) => `<label class="pick chip-pick"><input type="checkbox" name="fund" value="${k}"${state.funds.includes(k) ? ' checked' : ''}><span>${esc(FUNDS[k][I18N.lang])}</span></label>`).join('')}</div>
          <p class="hint">${T('Отношения с государством', 'Relationship with the state')}</p>
          <div class="picks strat-picks">${Object.keys(STRATS).map((k) => `<label class="pick strat-pick"><input type="radio" name="strat" value="${k}"${state.strat === k ? ' checked' : ''}><span><b>${esc(STRATS[k][I18N.lang][0])}</b><small>${esc(STRATS[k][I18N.lang][1])}</small></span></label>`).join('')}</div>
        </fieldset>
      </form>
      <section class="env" id="env" aria-live="polite"></section>
      <div class="create-go"><button class="btn btn-main big" type="button" id="go">${T('Создать и прожить 2027–2036', 'Create it and live 2027–2036')}</button></div>
      <section id="life" class="sim"></section>`;

    const form = document.getElementById('builder');
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'fund') {
        const on = [...form.querySelectorAll('input[name=fund]:checked')].map((x) => x.value);
        if (on.length > 2) { t.checked = false; return; }
        state.funds = on;
      } else if (t.name) state[t.name] = t.value;
      document.getElementById('life').innerHTML = '';
      drawEnv();
    });
    form.addEventListener('input', (e) => { if (e.target.name === 'name') state.name = e.target.value; });
    document.getElementById('go').addEventListener('click', () => run(true));
    drawEnv();
    window.scrollTo(0, 0);
  }

  /* the country's environment, organized by the Lecture 14 factors; null when V-Dem does not cover it */
  function envHtml(iso, lens, field, opts = {}) {
    const { D, esc } = H();
    const c = D.byIso[iso];
    const env = D.env.countries[iso] || {};
    if (!c || env.ccsi == null) return null;
    lens = lens || 'tocqueville'; field = field || 'social';
    const E = norm(env);
    const cl = climate(E, lens, field);
    const [vtxt, vcls] = verdict(cl.c);
    const lz = I18N.LENSES[lens][I18N.lang];
    const cso = c.cso && c.cso.n != null ? c.cso : null;
    const density = cso && env.pop ? (cso.n / env.pop) * 10000 : null;
    const model = c.l14 && I18N.MODELS[c.l14];
    const arrow = (now, then, max = 1) => {
      if (now == null || then == null) return '';
      const d = (now - then) / max;
      if (Math.abs(d) < 0.02) return `<span class="tr flat">${T('без изменений с 2015 г.', 'unchanged since 2015')}</span>`;
      return d > 0 ? `<span class="tr up">${T('лучше, чем в 2015 г.', 'better than in 2015')}</span>` : `<span class="tr down">${T('хуже, чем в 2015 г.', 'worse than in 2015')}</span>`;
    };
    const gauge = (label, v, max, txt, extra = '', lect = '') => `
      <div class="g">
        <div class="g-top"><span>${label}${lect ? `<small>${lect}</small>` : ''}</span></div>
        <div class="bar" role="img" aria-label="${esc(label)}: ${fmt1(v)} / ${max}"><i style="width:${clamp(v / max) * 100}%"></i></div>
        <p>${txt}${extra ? ' ' + extra : ''}</p>
      </div>`;
    const idx = (label, v, txt, extra, lect) => gauge(label, v ?? 0, 1, `${txt} (${v == null ? '—' : fmt2(v)} ${T('из', 'of')} 1)`, extra, lect);

    const climateBox = opts.climate ? `<div class="climate ${vcls}">
          <p>${T(`Среда для типа «${esc(lz.short)}» в сфере «${esc(FIELDS[field].ru.toLowerCase())}»`, `Climate for the type “${esc(lz.short)}” working on ${esc(FIELDS[field].en.toLowerCase())}`)}</p>
          <b>${pct(cl.c)}<span>/100</span></b>
          <strong>${vtxt}</strong>
          <small>${cl.plus.length ? T('Помогает', 'Helps') + ': ' + cl.plus.map((x) => FACTOR_NAME[x.k][I18N.lang === 'ru' ? 0 : 1]).join(', ') + '. ' : ''}${cl.minus.length ? T('Мешает', 'Hurts') + ': ' + cl.minus.map((x) => FACTOR_NAME[x.k][I18N.lang === 'ru' ? 2 : 3]).join(', ') + '.' : ''}</small>
        </div>` : '';
    const spark = sparkline(env.ccsiSeries || []);
    const sameType = D.orgs.filter((o) => o.iso3 === iso);
    return `
      <div class="env-head">
        <div>
          <p class="env-kicker">${opts.kicker || T('Среда, в которую вы попадаете', 'The environment you are entering')}</p>
          <h2>${opts.title || esc(I18N.L(c.name)) + ', 2025'}</h2>
          <p>${T('Режим по классификации V-Dem', 'Regime, V-Dem classification')}: <b>${REGIMES[I18N.lang][env.regime] || '—'}</b>. ${T('Индекс гражданского общества', 'Core civil society index')}: <b>${fmt2(env.ccsi)}</b> — ${env.ccsiPct >= 0.995 ? T('один из самых высоких в мире', 'among the highest in the world') : T(`выше, чем у ${pct(env.ccsiPct)}% стран`, `higher than ${pct(env.ccsiPct)}% of countries`)}.</p>
        </div>
        ${climateBox}
      </div>
      <div class="env-trend">
        <div><h3>${T('Тенденция', 'Trend')}</h3><p>${T('Индекс гражданского общества V-Dem, 2000–2025', 'V-Dem core civil society index, 2000–2025')}</p></div>
        ${spark}
        <p class="tr-note">${env.ccsi2015 != null ? `2015: ${fmt2(env.ccsi2015)} → 2025: ${fmt2(env.ccsi)}` : ''} ${arrow(env.ccsi, env.ccsi2015)}</p>
      </div>
      <div class="env-grid">
        <section class="factor">
          <h3>${T('Институты и автономия', 'Institutions and autonomy')}</h3>
          <p class="lect">${T('Лекция 14, слайд 30', 'Lecture 14, slide 30')}</p>
          ${idx(T('Свобода объединений', 'Freedom of association'), env.assoc, T('конституционные гарантии на практике', 'constitutional guarantees in practice'), arrow(env.assoc, env.assoc2015))}
          ${idx(T('Честные выборы', 'Free and fair elections'), env.elect, T('политическая конкуренция', 'political competition'))}
          ${gauge(T('Независимость высшего суда', 'High court independence'), env.court, 4, T('по важным для власти делам решает так, как хочет власть', 'in cases that matter to the government, rules as it wishes') + ': ' + scaleTxt('court', env.court))}
          ${idx(T('Выборная местная власть', 'Elected local government'), env.local, T('децентрализация', 'decentralization'))}
          ${idx(T('Свобода от коррупции', 'Freedom from corruption'), env.corr != null ? 1 - env.corr : null, T('административная подотчётность', 'administrative accountability'))}
        </section>
        <section class="factor">
          <h3>${T('Гражданское пространство сейчас', 'Civic space now')}</h3>
          <p class="lect">${T('Лекция 14, слайды 30 и 35–36', 'Lecture 14, slides 30 and 35–36')}</p>
          ${gauge(T('Свобода создавать НКО', 'Freedom to set up CSOs'), env.entry, 4, T('контроль государства', 'state control') + ': ' + scaleTxt('entry', env.entry))}
          ${gauge(T('Отсутствие репрессий против НКО', 'Absence of repression of CSOs'), env.repress, 4, T('репрессии', 'repression') + ': ' + scaleTxt('repress', env.repress), arrow(env.repress, env.repress2015, 4))}
          ${gauge(T('Свобода мирных собраний', 'Freedom of peaceful assembly'), env.assembly, 4, scaleTxt('assembly', env.assembly))}
          ${gauge(T('Свобода СМИ от цензуры', 'Media freedom from censorship'), env.censor, 4, T('цензура', 'censorship') + ': ' + scaleTxt('censor', env.censor))}
          ${gauge(T('Консультации власти с НКО', 'Government consultation of CSOs'), env.consult, 2, scaleTxt('consult', env.consult))}
        </section>
        <section class="factor">
          <h3>${T('Экономика и деньги', 'Economy and money')}</h3>
          <p class="lect">${T('Лекция 14, слайды 31–32', 'Lecture 14, slides 31–32')}</p>
          <div class="stat"><b>${env.gdppc ? '$' + I18N.num(env.gdppc) : '—'}</b><span>${T('ВВП на душу населения', 'GDP per capita')}, ${env.gdpYear || ''} (${T('Всемирный банк', 'World Bank')})</span></div>
          <div class="stat"><b>${cso ? (cso.approx ? '≈ ' : '') + I18N.num(cso.n) : '—'}</b><span>${cso ? esc(I18N.L(cso.what)) + (cso.year ? ', ' + esc(cso.year) : '') : T('официальной цифры по НКО нет', 'no official CSO figure')}</span></div>
          ${density ? `<div class="stat"><b>${fmt1(density)}</b><span>${T('зарегистрированных организаций на 10 000 жителей', 'registered organizations per 10,000 people')}</span></div>` : ''}
          <p class="note">${T('Мировой фон: в 2025 году помощь развитию упала на 23,1% (ОЭСР), так что организациям на донорских деньгах сейчас тяжелее всего.', 'Global backdrop: development aid fell 23.1% in 2025 (OECD), so donor-funded organizations are hit hardest right now.')}</p>
        </section>
        <section class="factor">
          <h3>${T('Культура и социальный капитал', 'Culture and social capital')}</h3>
          <p class="lect">${T('Лекция 14, слайды 33–34', 'Lecture 14, slides 33–34')}</p>
          ${gauge(T('Вовлечённость людей в НКО', 'People’s involvement in CSOs'), env.particip, 3, scaleTxt('particip', env.particip))}
          ${gauge(T('Участие женщин в НКО', 'Women’s participation in CSOs'), env.women, 4, T('женщинам мешают участвовать', 'women are prevented from taking part') + ': ' + scaleTxt('women', env.women))}
          ${gauge(T('Свобода религиозных организаций', 'Freedom of religious organizations'), env.relig, 4, T('репрессии', 'repression') + ': ' + scaleTxt('relig', env.relig))}
          ${gauge(T('Массовая мобилизация в 2025 году', 'Mass mobilization in 2025'), env.mobil, 4, T('протестов и акций', 'protest events') + ': ' + scaleTxt('mobil', env.mobil))}
          ${model ? `<p class="note"><b>${T('Модель по лекции 14', 'Lecture 14 model')}: ${esc(model[I18N.lang][0])}.</b> ${esc(model[I18N.lang][1])}</p>` : ''}
        </section>
      </div>
      ${opts.catalog && sameType.length ? `<div class="env-real"><h3>${T('Реальные организации этой страны в каталоге', 'Real organizations from this country in the catalog')}</h3><div class="cards row">${sameType.map(H().card).join('')}</div></div>` : ''}
      <p class="src-line">${T('Источники', 'Sources')}: <a href="${D.env.meta.vdem.url}" target="_blank" rel="noopener">${esc(D.env.meta.vdem.title)}</a>; <a href="${D.env.meta.gdp.url}" target="_blank" rel="noopener">${esc(D.env.meta.gdp.title)}</a>.</p>`;
  }

  function drawEnv() {
    const { D, esc } = H();
    const el = document.getElementById('env');
    const go = document.getElementById('go');
    const html = envHtml(state.iso, state.lens, state.field, { climate: true, catalog: true });
    if (!html) {
      const c = D.byIso[state.iso];
      el.innerHTML = `<div class="empty">${T(`V-Dem не измеряет ${esc(I18N.L(c.name))}, поэтому честно описать среду мы не можем. Выберите другую страну.`, `V-Dem does not cover ${esc(I18N.L(c.name))}, so we cannot describe its environment honestly. Pick another country.`)}</div>`;
      go.disabled = true; return;
    }
    go.disabled = false;
    el.innerHTML = html;
  }

  function sparkline(series) {
    if (series.length < 2) return '';
    const W = 320, Hh = 70, pad = 6;
    const xs = series.map((p) => p[0]), ys = series.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const X = (x) => pad + ((x - x0) / (x1 - x0 || 1)) * (W - 2 * pad);
    const Y = (y) => Hh - pad - y * (Hh - 2 * pad);
    const d = series.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
    const last = series[series.length - 1];
    return `<svg class="spark" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${T('Индекс гражданского общества', 'Core civil society index')} ${x0}–${x1}">
      <line x1="${pad}" x2="${W - pad}" y1="${Y(0.5)}" y2="${Y(0.5)}" class="mid"/>
      <path d="${d}"/><circle cx="${X(last[0])}" cy="${Y(last[1])}" r="4"/>
      <text x="${pad}" y="${Hh - 1}">${x0}</text><text x="${W - pad}" y="${Hh - 1}" text-anchor="end">${x1}</text></svg>`;
  }

  function run(scroll) {
    const { D, esc, link } = H();
    const env = D.env.countries[state.iso];
    if (!env || env.ccsi == null) return;
    const E = norm(env);
    const c = D.byIso[state.iso];
    const name = (state.name || '').trim() || T('Ваша организация', 'Your organization');
    const cfg = { lens: state.lens, field: state.field, funds: state.funds.length ? state.funds : ['members'], strat: state.strat };
    state.seed = Math.floor(Math.random() * 1e6);
    const life = simulate(cfg, E, state.seed, true);
    // a thousand lives with the same choices
    const counts = {}; let membersAll = [];
    for (let i = 0; i < RUNS; i++) { const r = simulate(cfg, E, `${state.seed}-${i}`, false); counts[r.outcome] = (counts[r.outcome] || 0) + 1; membersAll.push(r.m); }
    membersAll.sort((a, b) => a - b);
    const lz = I18N.LENSES[state.lens];
    const ctx = { name: esc(name), cname: I18N.L(c.name), env, iso: state.iso, E };
    const used = new Set();
    const byYear = {};
    life.ev.forEach((e) => { (byYear[e.y] = byYear[e.y] || []).push(e); });
    const years = Object.keys(byYear).map(Number).sort((a, b) => a - b);
    const outcome = OUTCOMES[life.outcome];
    const params = new URLSearchParams({ lens: state.lens, field: state.field, fund: cfg.funds.join(','), strat: state.strat });
    if (state.name) params.set('name', state.name);
    const share = `${location.origin}${location.pathname}#/create/${state.iso}?${params}`;
    const tips = advice(life, cfg, E);
    const outlook = (D.world.outlook || []).filter((x) => (x.lens || []).includes(state.lens)).slice(0, 3);
    const strats = Object.keys(STRATS).filter((k) => k !== state.strat);

    const el = document.getElementById('life');
    el.innerHTML = `
      <div class="sim-hero${lz.light ? ' light' : ''}" style="background:linear-gradient(165deg, ${lz.c[0]}, ${lz.c[1]})">
        <p class="born">${T('Вы создали', 'You created')}</p>
        <h2>${esc(name)}</h2>
        <p class="alt">${esc(lz[I18N.lang].name)}, ${esc(FIELDS[state.field][I18N.lang].toLowerCase())}. ${esc(ctx.cname)}, ${START}.</p>
        <div class="life-crowd small">${Faces.crowd(name + state.seed, Math.max(4, Math.min(28, Math.round(Math.log10(life.m + 1) * 6)))).join('')}</div>
      </div>
      <div class="sim-body">
        <div>
          <h2>${T('Жизнь год за годом', 'Its life, year by year')}</h2>
          <p class="note">${T('Это одна из возможных жизней. События вероятностные: их шансы рассчитаны по реальным индикаторам страны выше. Рядом — реальные случаи из каталога, если такие были.', 'This is one possible life. Events are probabilistic: their odds are computed from the country’s real indicators above. Real cases from the catalog are shown alongside where they exist.')}</p>
          <ol class="timeline sim-tl">${years.map((y) => `<li class="key"><span class="y">${y}</span><div class="t">${byYear[y].map((e) => {
            const [txt, why] = eventText(e, ctx);
            const pr = e.tone === 'bad' || e.cat === 'council' ? precedent(state.iso, e.cat, used) : null;
            return `<p class="ev ${e.tone}">${txt}</p>${why ? `<p class="src">${esc(why)}</p>` : ''}${pr ? `<p class="prec">${T('Так было на самом деле', 'This really happened')}: <a href="#/life/${esc(pr.o.id)}">${esc(I18N.L(pr.o.name))}</a>, ${pr.t.y}. ${esc(I18N.L(pr.t.t))}</p>` : ''}`;
          }).join('')}</div></li>`).join('')}</ol>
        </div>
        <aside>
          <div class="outcome" style="--oc:${outcome.c}">
            <p>${T('Итог к', 'Where it stands in')} ${START + YEARS - 1}</p>
            <b>${esc(outcome[I18N.lang][0])}</b>
            <span>${esc(outcome[I18N.lang][1])}</span>
            <span>${T('Участников и сторонников', 'Members and supporters')}: <b>${I18N.num(life.m)}</b></span>
          </div>
          <h3>${T('Насколько она эффективна', 'How effective it is')}</h3>
          <p class="note">${T('Шесть измерений из лекции 14 (слайд 37), модельная оценка 0–100', 'Six dimensions from Lecture 14 (slide 37), modelled score 0–100')}</p>
          <div class="dims">${Object.keys(DIMS).map((k) => `<div class="dim"><span>${DIMS[k][I18N.lang === 'ru' ? 0 : 1]}<small>${DIMS[k][I18N.lang === 'ru' ? 2 : 3]}</small></span><div class="bar"><i style="width:${pct(life.dims[k])}%"></i></div><b>${pct(life.dims[k])}</b></div>`).join('')}</div>
        </aside>
      </div>
      <section class="band sage">
        <h2>${T(`Тысяча жизней с тем же выбором`, `A thousand lives with the same choices`)}</h2>
        <p>${T(`Мы прожили вашу организацию ${I18N.num(RUNS)} раз в той же стране с тем же типом, деньгами и стратегией. Так распределились итоги к ${START + YEARS - 1} году:`, `We lived your organization ${I18N.num(RUNS)} times in the same country with the same type, money and strategy. Here is how the outcomes in ${START + YEARS - 1} were distributed:`)}</p>
        <div class="mc" role="img" aria-label="${T('Распределение исходов', 'Distribution of outcomes')}">${Object.keys(OUTCOMES).filter((k) => counts[k]).map((k) => `<i style="flex:${counts[k]};background:${OUTCOMES[k].c}" title="${esc(OUTCOMES[k][I18N.lang][0])}: ${pct(counts[k] / RUNS)}%"></i>`).join('')}</div>
        <ul class="mc-legend">${Object.keys(OUTCOMES).filter((k) => counts[k]).map((k) => `<li><i style="background:${OUTCOMES[k].c}"></i>${esc(OUTCOMES[k][I18N.lang][0])}: <b>${pct(counts[k] / RUNS)}%</b></li>`).join('')}</ul>
        <p class="note">${T(`Медиана участников через десять лет: ${I18N.num(membersAll[Math.floor(RUNS / 2)])}.`, `Median membership after ten years: ${I18N.num(membersAll[Math.floor(RUNS / 2)])}.`)}</p>
        <div class="rerun">
          <button class="btn btn-ink" type="button" data-again>${T('Прожить ещё раз', 'Live it again')}</button>
          ${strats.map((k) => `<button class="btn btn-line" type="button" data-strat="${k}">${T('Попробовать', 'Try')}: ${esc(STRATS[k][I18N.lang][0].toLowerCase())}</button>`).join('')}
        </div>
      </section>
      <section class="band">
        <h2>${T('Что повысило бы шансы', 'What would improve the odds')}</h2>
        <ul class="tips">${tips.map((x) => `<li>${x}</li>`).join('')}</ul>
        ${outlook.length ? `<h3 style="margin-top:1.6rem">${T('Что говорят прогнозы о таких организациях', 'What forecasts say about organizations like this')}</h3><div class="outlook">${outlook.map((x) => `<article><span class="kind">${esc(x.horizon || '')}</span><h3>${esc(I18N.L(x.title))}</h3><p>${esc(I18N.L(x.text))}</p><p class="src">${(x.src || []).map((s) => link(s)).join(', ')}</p></article>`).join('')}</div>` : ''}
      </section>
      <section class="section method">
        <h2>${T('Как это устроено', 'How it works')}</h2>
        <p>${T('Среда — реальные данные: V-Dem v16 (оценки за 2025 год) и Всемирный банк. Каждое событие в жизни организации — случайный исход с вероятностью, которую мы рассчитали из этих индикаторов, вашей сферы, типа, источников денег и стратегии. Например, риск давления растёт, когда V-Dem фиксирует репрессии против НКО, когда сфера политически чувствительна и когда деньги иностранные. Шанс попасть в консультативный совет растёт там, где власть советуется с НКО. Веса — наши допущения по материалам лекции 14, а не прогноз V-Dem. Поэтому игра показывает логику среды, а не судьбу конкретной организации.', 'The environment is real data: V-Dem v16 (2025 estimates) and the World Bank. Every event in the organization’s life is a random outcome whose probability we compute from these indicators, your cause, type, money and strategy. For example, the risk of pressure rises where V-Dem records repression of CSOs, where the cause is politically sensitive and where the money is foreign. The chance of joining an advisory council rises where the government consults CSOs. The weights are our assumptions based on Lecture 14, not a V-Dem forecast. So the game shows the logic of an environment, not the fate of any real organization.')}</p>
        <p><a href="${esc(share)}">${T('Ссылка на эти настройки', 'Link to these settings')}</a></p>
      </section>`;
    el.querySelector('[data-again]').addEventListener('click', () => run(true));
    el.querySelectorAll('[data-strat]').forEach((b) => b.addEventListener('click', () => {
      state.strat = b.dataset.strat;
      const r = document.querySelector(`input[name=strat][value=${state.strat}]`); if (r) r.checked = true;
      drawEnv(); run(true);
    }));
    // reveal the years one after another: the page's one orchestrated moment
    const items = el.querySelectorAll('.sim-tl > li');
    if (!reduceMotion()) items.forEach((li, i) => { li.style.animationDelay = `${i * 180}ms`; li.classList.add('reveal'); });
    if (scroll) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function advice(life, cfg, E) {
    const out = [];
    const sh = shares(cfg.funds);
    if (cfg.funds.length < 2) out.push(T('Разнообразьте источники денег. Лекция 14 (слайд 32): устойчивость и независимость — не одно и то же, и устойчивее те, у кого несколько источников.', 'Diversify your money. Lecture 14 (slide 32): sustainability is not the same as independence, and organizations with several sources are more resilient.'));
    if (sh.state >= 0.6) out.push(T('Госденьги дают стабильность, но снижают автономию. Держите долю бюджета от государства ниже половины и заранее договоритесь о праве на публичную критику.', 'Government money brings stability but costs autonomy. Keep the state’s share below half and agree on your right to public criticism up front.'));
    if (sh.foreign > 0 && E.rep < 0.6) out.push(T('В этой стране иностранное финансирование — повод для давления. Опора на местные пожертвования и членские взносы снижает риск.', 'In this country foreign funding invites pressure. Relying on local donations and membership dues lowers the risk.'));
    if (sh.foreign > 0) out.push(T('Донорские деньги в мире сокращаются (ОЭСР: −23,1% в 2025 году). Планируйте бюджет на случай, если грант не продлят.', 'Donor money is shrinking worldwide (OECD: −23.1% in 2025). Budget for the grant not being renewed.'));
    if (E.part < 0.5) out.push(T('Людей в НКО мало вовлечено. Начните с локальных дел и соседских связей: связующий социальный капитал (bridging) растёт из совместных практических задач.', 'Few people take part in CSOs here. Start with local, practical work: bridging social capital grows out of shared practical tasks.'));
    if (cfg.strat === 'protest' && E.asm < 0.6) out.push(T('Здесь собрания часто запрещают. Кампании онлайн, петиции и коалиции с другими организациями дают влияние при меньшем риске.', 'Assemblies are often banned here. Online campaigns, petitions and coalitions with other organizations bring influence at lower risk.'));
    if (cfg.strat === 'cooperate' && E.elect < 0.5) out.push(T('Участие в советах не равно влиянию (лекция 14, слайд 23). Требуйте письменных ответов на ваши рекомендации.', 'A seat on a council is not the same as influence (Lecture 14, slide 23). Ask for written responses to your recommendations.'));
    if (E.jucon > 0.55) out.push(T('Суды здесь относительно независимы — стратегическая литигация может защитить вас лучше, чем публичная конфронтация.', 'Courts here are relatively independent: strategic litigation can protect you better than public confrontation.'));
    if (life.dims.represent < 0.4) out.push(T('Повышайте репрезентативность: членство, общие собрания, отчёт перед теми, ради кого вы работаете.', 'Raise representativeness: membership, general meetings, reporting to the people you work for.'));
    return out.slice(0, 5);
  }

  global.CreateView = { render, envHtml, _simulate: simulate, _norm: norm };
})(window);
