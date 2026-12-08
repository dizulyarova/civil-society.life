/* Interface strings and the shared vocabulary (theory lenses, state models,
   relations with the state) in Russian and English. Data files carry their
   own {ru, en} pairs; this file only covers the interface. */
(function (global) {
  const STR = {
    ru: {
      siteName: 'Жизнь гражданского общества',
      navMap: 'Карта',
      navCatalog: 'Каталог',
      navCreate: 'Создать',
      ctaCreate: 'Создать своё гражданское общество',
      ctaCreateHere: 'Создать организацию в этой стране',
      ctaCreateSimilar: 'Создать похожую',
      navWorld: 'Мир сейчас',
      navTheory: 'Теории',
      navAbout: 'Источники',
      langSwitch: 'EN',
      langSwitchLabel: 'Switch to English',

      heroOne: '1 из',
      heroCounted: (n) => `зарегистрированных организаций гражданского общества — сумма официальных цифр по ${n} ${plural(n, 'стране', 'странам', 'странам')}`,
      heroLead: 'Родитесь случайной реальной организацией и проживите её историю год за годом — или создайте свою в любой стране и посмотрите, что с ней станет в 2027–2036 годах.',
      heroFootnote: 'Цифры взяты только из государственных реестров, статистических служб и межправительственных отчётов. Страны считают по-разному и в разные годы, поэтому сумма — ориентир, а не перепись.',
      ctaRandom: 'Родиться случайной организацией',
      ctaCountry: 'Или выбрать страну на карте',
      mapSelect: 'Выбрать страну',
      mapTitle: 'Сколько организаций официально зарегистрировано в каждой стране',
      mapHint: 'Приблизить: кнопка «+», щипок или Ctrl + колесо мыши. Нажмите на страну, чтобы открыть её.',
      mapNoData: 'Нет официальных данных',
      mapLegend: 'Зарегистрировано организаций',
      mapYear: 'год',
      mapOpen: 'Открыть страну',
      mapResetZoom: 'Весь мир',
      orgsInCatalog: (n) => `${n} ${plural(n, 'организация', 'организации', 'организаций')} в каталоге`,

      rolling: 'Выбираем, кем вы родитесь…',
      bornAs: 'Вы родились как',
      rollAgain: 'Родиться ещё раз',

      catalogTitle: 'Каталог гражданских обществ',
      catalogLead: 'Реальные организации и движения с документированной историей. Отфильтруйте по региону, теоретическому типу или эпохе.',
      search: 'Поиск по названию или стране',
      filterRegion: 'Регион',
      filterLens: 'Тип',
      filterEra: 'Эпоха',
      filterStatus: 'Судьба',
      all: 'Все',
      sortBy: 'Порядок',
      sortYear: 'По году основания',
      sortName: 'По названию',
      sortMembers: 'По числу участников',
      found: (n) => `${n} ${plural(n, 'организация', 'организации', 'организаций')}`,
      nothingFound: 'Под эти фильтры ничего не подходит. Сбросьте один из них.',
      resetFilters: 'Сбросить фильтры',

      fFounded: 'Год основания',
      fEnded: 'Конец',
      fCountry: 'Страна',
      fFounders: 'Основатели',
      fLens: 'Тип по теории',
      fModel: 'Модель отношений',
      fRelation: 'Отношения с государством',
      fSupporters: 'Кто поддерживает и финансирует',
      fInterests: 'Чьи интересы представляет',
      fMembers: 'Участники и сторонники',
      fBudget: 'Финансы и бюджет',
      fOpponents: 'Кто против',
      fStatus: 'Что с ней сейчас',
      fField: 'Сфера',
      unknown: 'нет надёжных данных',
      lifeTimeline: 'Жизнь год за годом',
      lifeMeanwhile: 'В это же время родились',
      lifeMeanwhileLead: (y) => `Организации из каталога, основанные в пределах пяти лет от ${y} года.`,
      lifeSameYear: 'в этот год',
      lifeTheory: 'Как её читают разные теории',
      lifeCountry: 'Страна вокруг неё',
      lifeOutlook: 'Что дальше с такими организациями',
      lifeSources: 'Источники',
      lifeAge: (n) => `${n} ${plural(n, 'год', 'года', 'лет')}`,
      lifeAlive: 'действует',
      peopleNote: 'Персонажи нарисованы условно: каждое лицо — около',
      peopleNote2: 'участников',

      countryOfficial: 'Официально зарегистрировано',
      countryNoOfficial: 'Официальной цифры нет',
      countryNoOfficialText: 'Мы не нашли государственного реестра, статистики или межправительственного отчёта с общим числом организаций для этой страны. Оценки НКО и исследователей сюда сознательно не включены.',
      countryWhat: 'Что считается',
      countrySource: 'Источник',
      countryModel: 'Модель по лекции 14',
      countryVA: 'Право голоса и подотчётность',
      countryGE: 'Эффективность государства',
      countryWgiNote: 'Всемирный банк, WGI (перцентиль 0–100, данные за 2024 год)',
      countryUPR: 'Универсальный периодический обзор ООН',
      countryOrgs: 'Организации этой страны в каталоге',
      countryNoOrgs: 'Для этой страны в каталоге пока нет организаций. Можно родиться случайной организацией из другой страны.',
      countryRegion: 'Регион',

      worldTitle: 'Что происходит с гражданским обществом в мире',
      worldLead: 'Тренды по данным межправительственных организаций и крупных исследовательских проектов. Прогнозы подписаны: где это вывод источника, а где наша экстраполяция.',
      worldCounts: 'Где больше всего зарегистрированных организаций',
      worldCountsNote: 'Официальные цифры, разные годы и определения. Показаны 20 крупнейших.',
      worldDecades: 'Когда родились организации каталога',
      worldLenses: 'Типы организаций в каталоге',
      worldTrends: 'Главные тренды',
      worldOutlook: 'Прогноз',
      outlookAttributed: 'Вывод источника',
      outlookExtrapolation: 'Наша экстраполяция',
      worldCoverage: 'Покрытие данных',
      worldCoverageText: (a, b) => `Официальная цифра найдена для ${a} из ${b} стран-членов ООН.`,

      theoryTitle: 'Восемь способов прочитать одну организацию',
      theoryLead: 'Каждая карточка в каталоге помечена одним или несколькими теоретическими типами. Здесь — что за ними стоит и кто из каталога лучше всего их показывает.',
      theoryExamples: 'Примеры из каталога',
      modelsTitle: 'Модели отношений государства и гражданского общества',

      aboutTitle: 'Как собраны данные',
      backToMap: 'К карте',
      openLife: 'Прожить её жизнь',
      members: 'участников',
      since: 'с',
      year: 'год',
      source: 'источник',
      noScript: 'Для карты и каталога нужен JavaScript.',
      loadError: 'Не удалось загрузить данные. Обновите страницу; если ошибка повторится, откройте сайт через веб-сервер, а не как локальный файл.'
    },
    en: {
      siteName: 'The life of a civil society',
      navMap: 'Map',
      navCatalog: 'Catalog',
      navCreate: 'Create',
      ctaCreate: 'Create your own civil society',
      ctaCreateHere: 'Create an organization in this country',
      ctaCreateSimilar: 'Create a similar one',
      navWorld: 'The world now',
      navTheory: 'Theories',
      navAbout: 'Sources',
      langSwitch: 'RU',
      langSwitchLabel: 'Переключить на русский',

      heroOne: '1 in',
      heroCounted: (n) => `registered civil society organizations — the sum of official figures for ${n} ${n === 1 ? 'country' : 'countries'}`,
      heroLead: 'Be born as a random real organization and live its history year by year, or create your own in any country and see what becomes of it in 2027–2036.',
      heroFootnote: 'Figures come only from government registries, statistical offices and intergovernmental reports. Countries count differently and in different years, so the total is a guide, not a census.',
      ctaRandom: 'Be born as a random organization',
      ctaCountry: 'Or choose a country on the map',
      mapSelect: 'Choose a country',
      mapTitle: 'How many organizations each country has officially registered',
      mapHint: 'Zoom with the + button, a pinch or Ctrl + scroll. Select a country to open it.',
      mapNoData: 'No official data',
      mapLegend: 'Registered organizations',
      mapYear: 'year',
      mapOpen: 'Open country',
      mapResetZoom: 'Whole world',
      orgsInCatalog: (n) => `${n} ${n === 1 ? 'organization' : 'organizations'} in the catalog`,

      rolling: 'Choosing who you will be born as…',
      bornAs: 'You were born as',
      rollAgain: 'Be born again',

      catalogTitle: 'Catalog of civil societies',
      catalogLead: 'Real organizations and movements with a documented history. Filter by region, theoretical type or era.',
      search: 'Search by name or country',
      filterRegion: 'Region',
      filterLens: 'Type',
      filterEra: 'Era',
      filterStatus: 'Fate',
      all: 'All',
      sortBy: 'Order',
      sortYear: 'By founding year',
      sortName: 'By name',
      sortMembers: 'By number of participants',
      found: (n) => `${n} ${n === 1 ? 'organization' : 'organizations'}`,
      nothingFound: 'Nothing matches these filters. Clear one of them.',
      resetFilters: 'Clear filters',

      fFounded: 'Founded',
      fEnded: 'Ended',
      fCountry: 'Country',
      fFounders: 'Founders',
      fLens: 'Theoretical type',
      fModel: 'Relationship model',
      fRelation: 'Relationship with the state',
      fSupporters: 'Who supports and funds it',
      fInterests: 'Whose interests it represents',
      fMembers: 'Members and supporters',
      fBudget: 'Finances and budget',
      fOpponents: 'Who opposes it',
      fStatus: 'Where it stands now',
      fField: 'Field',
      unknown: 'no reliable data',
      lifeTimeline: 'Its life, year by year',
      lifeMeanwhile: 'Born around the same time',
      lifeMeanwhileLead: (y) => `Catalog organizations founded within five years of ${y}.`,
      lifeSameYear: 'that year',
      lifeTheory: 'How different theories read it',
      lifeCountry: 'The country around it',
      lifeOutlook: 'What comes next for organizations like this',
      lifeSources: 'Sources',
      lifeAge: (n) => `${n} ${n === 1 ? 'year' : 'years'}`,
      lifeAlive: 'active',
      peopleNote: 'The characters are illustrative: each face stands for about',
      peopleNote2: 'participants',

      countryOfficial: 'Officially registered',
      countryNoOfficial: 'No official figure',
      countryNoOfficialText: 'We found no government registry, statistic or intergovernmental report giving a total number of organizations for this country. Estimates by NGOs and researchers are deliberately left out.',
      countryWhat: 'What is counted',
      countrySource: 'Source',
      countryModel: 'Model from Lecture 14',
      countryVA: 'Voice and accountability',
      countryGE: 'Government effectiveness',
      countryWgiNote: 'World Bank WGI (percentile rank 0–100, 2024 data)',
      countryUPR: 'UN Universal Periodic Review',
      countryOrgs: 'Organizations from this country in the catalog',
      countryNoOrgs: 'The catalog has no organizations from this country yet. You can be born as a random organization from elsewhere.',
      countryRegion: 'Region',

      worldTitle: 'What is happening to civil society worldwide',
      worldLead: 'Trends from intergovernmental bodies and major research projects. Forecasts are labelled: either the source’s own conclusion or our extrapolation.',
      worldCounts: 'Where the most organizations are registered',
      worldCountsNote: 'Official figures, different years and definitions. The 20 largest are shown.',
      worldDecades: 'When the catalog’s organizations were born',
      worldLenses: 'Types of organization in the catalog',
      worldTrends: 'Main trends',
      worldOutlook: 'Outlook',
      outlookAttributed: 'Source’s conclusion',
      outlookExtrapolation: 'Our extrapolation',
      worldCoverage: 'Data coverage',
      worldCoverageText: (a, b) => `An official figure was found for ${a} of ${b} UN member states.`,

      theoryTitle: 'Eight ways to read one organization',
      theoryLead: 'Every card in the catalog is tagged with one or more theoretical types. Here is what stands behind each, and which catalog entries show it best.',
      theoryExamples: 'Examples from the catalog',
      modelsTitle: 'Models of state–civil society relations',

      aboutTitle: 'How the data was collected',
      backToMap: 'Back to the map',
      openLife: 'Live its life',
      members: 'participants',
      since: 'since',
      year: 'year',
      source: 'source',
      noScript: 'The map and catalog need JavaScript.',
      loadError: 'The data could not be loaded. Reload the page; if it happens again, open the site through a web server rather than as a local file.'
    }
  };

  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  /* Theoretical lenses (see the "Theories" page). Colours feed the card gradients. */
  const LENSES = {
    tocqueville: {
      light: true,
      c: ['#F2BF3D', '#E58A3A'],
      ru: { name: 'Токвилевская ассоциация', short: 'Ассоциация', text: 'Добровольное объединение граждан, которое учит самоуправлению и сдерживает государство снизу. Токвиль, Патнэм: школа демократии и социальный капитал.' },
      en: { name: 'Tocquevillian association', short: 'Association', text: 'A voluntary association of citizens that teaches self-government and checks the state from below. Tocqueville, Putnam: a school of democracy and a store of social capital.' }
    },
    gramsci: {
      c: ['#D9653B', '#8E2F2A'],
      ru: { name: 'Грамшианская контргегемония', short: 'Контргегемония', text: 'Гражданское общество как поле борьбы за согласие: одни организации воспроизводят господствующие идеи, другие строят альтернативный проект. Грамши, Кокс.' },
      en: { name: 'Gramscian counter-hegemony', short: 'Counter-hegemony', text: 'Civil society as a battlefield for consent: some organizations reproduce ruling ideas, others build an alternative project. Gramsci, Cox.' }
    },
    corporatist: {
      c: ['#7E8C5C', '#2B3520'],
      ru: { name: 'Корпоратистский партнёр', short: 'Корпоратизм', text: 'Признанная государством организация, которая монопольно представляет функциональную группу и договаривается за неё. Шмиттер: государственный и социетальный корпоратизм.' },
      en: { name: 'Corporatist partner', short: 'Corporatism', text: 'A state-recognized organization that represents a functional group on a near-monopoly basis and bargains on its behalf. Schmitter: state and societal corporatism.' }
    },
    thirdsector: {
      c: ['#8DB36F', '#3F6B43'],
      ru: { name: 'Третий сектор, поставщик услуг', short: 'Третий сектор', text: 'Некоммерческая организация, которая оказывает услуги там, где не справляются рынок и государство. Саламон: «партнёрство третьей стороны», риск зависимости от контрактов.' },
      en: { name: 'Third-sector service provider', short: 'Third sector', text: 'A non-profit that delivers services where market and state fall short. Salamon: “third-party government”, with the risk of contract dependence.' }
    },
    dissident: {
      c: ['#4F7FC4', '#22396A'],
      ru: { name: 'Диссидентская «антиполитика»', short: 'Диссиденты', text: 'Жизнь «в правде» вне официальных институтов: параллельный полис, правозащита, свидетельство. Гавел, Конрад, Михник.' },
      en: { name: 'Dissident “antipolitics”', short: 'Dissidents', text: 'Living “in truth” outside official institutions: the parallel polis, human rights work, bearing witness. Havel, Konrád, Michnik.' }
    },
    gongo: {
      c: ['#A39F86', '#55533F'],
      ru: { name: 'ГОНГО, организация от государства', short: 'ГОНГО', text: 'Формально неправительственная, по сути созданная или управляемая государством. Занимает место независимых групп и транслирует позицию власти.' },
      en: { name: 'GONGO, state-made organization', short: 'GONGO', text: 'Formally non-governmental, in practice created or steered by the state. It occupies the space of independent groups and voices the official line.' }
    },
    movement: {
      light: true,
      c: ['#F2CBE2', '#D383B3'],
      ru: { name: 'Социальное движение', short: 'Движение', text: 'Сеть людей и групп, которая мобилизуется ради перемен через протест и кампании. Тилли, Тэрроу: репертуары действия и политические возможности.' },
      en: { name: 'Social movement', short: 'Movement', text: 'A network of people and groups mobilizing for change through protest and campaigns. Tilly, Tarrow: repertoires of contention and political opportunity.' }
    },
    transnational: {
      c: ['#4F93BF', '#2A5288'],
      ru: { name: 'Транснациональная адвокация', short: 'Транснациональная', text: 'Сеть, которая действует поверх границ и давит на государства через международные нормы — «эффект бумеранга» Кек и Сиккинк.' },
      en: { name: 'Transnational advocacy', short: 'Transnational', text: 'A network acting across borders that pressures states through international norms — Keck and Sikkink’s “boomerang effect”.' }
    }
  };

  /* Models of state–civil society relations (Lectures 5 and 14). */
  const MODELS = {
    pluralism: { ru: ['Либерально-плюралистическая', 'Много конкурирующих организаций, влияние через лоббирование и адвокацию, высокая автономия.'], en: ['Liberal-pluralist', 'Many competing organizations, influence through lobbying and advocacy, high autonomy.'] },
    corporatist: { ru: ['Корпоратистская', 'Ограниченное число признанных организаций с институционализированным доступом к решениям.'], en: ['Corporatist', 'A limited number of recognized organizations with institutionalized access to decisions.'] },
    corp_societal: { ru: ['Социетальный корпоратизм', 'Автономные организации интересов ведут переговоры с государством на равных.'], en: ['Societal corporatism', 'Autonomous interest organizations bargain with the state on negotiated terms.'] },
    corp_state: { ru: ['Государственный корпоратизм', 'Государство решает, кто законно представляет интерес, и контролирует ресурсы.'], en: ['State corporatism', 'The state decides who legitimately represents an interest and controls the resources.'] },
    voluntary: { ru: ['Добровольческий сектор', 'Благотворительность и волонтёрство как партнёр государства в услугах, с договорённостями вроде Compact.'], en: ['Voluntary sector', 'Charities and volunteering as the state’s partner in services, with arrangements such as the Compact.'] },
    community: { ru: ['Общинная', 'Много местных ассоциаций, мало крупных независимых адвокационных НКО.'], en: ['Community-based', 'Many local associations, few large independent advocacy NGOs.'] },
    mobilization: { ru: ['Мобилизационная', 'Гражданское общество выросло из протеста и демократизации и остаётся сильным на улице.'], en: ['Mobilizational', 'Civil society grew out of protest and democratization and remains strong in the street.'] },
    developmental: { ru: ['Девелопменталистская', 'Организации допускаются как партнёры в развитии и услугах, но не как политическая сила.'], en: ['Developmental', 'Organizations are admitted as partners in development and services, not as a political force.'] },
    stateled: { ru: ['Государственно-управляемая', 'Государство задаёт рамки, финансирует лояльных и ограничивает критиков.'], en: ['State-led', 'The state sets the frame, funds the loyal and restricts critics.'] },
    postsoviet: { ru: ['Постсоветская гибридная', 'Сильная зависимость от внешних доноров, всплески мобилизации, борьба вокруг законов об «иностранных агентах».'], en: ['Post-Soviet hybrid', 'Heavy reliance on foreign donors, bursts of mobilization, struggles over “foreign agent” laws.'] },
    transnational: { ru: ['Транснациональная', 'Действует поверх границ через международные нормы и институты.'], en: ['Transnational', 'Acts across borders through international norms and institutions.'] }
  };

  const RELATIONS = {
    autonomous: { ru: 'Автономна', en: 'Autonomous' },
    partner: { ru: 'Партнёр государства', en: 'Partner of the state' },
    coopted: { ru: 'Кооптирована', en: 'Co-opted' },
    adversarial: { ru: 'В конфликте с властью', en: 'In conflict with the authorities' },
    repressed: { ru: 'Под репрессиями', en: 'Under repression' },
    statecreated: { ru: 'Создана государством', en: 'Created by the state' },
    mixed: { ru: 'Меняются со временем', en: 'Changing over time' }
  };

  const STATUSES = {
    active: { ru: 'Действует', en: 'Active' },
    liquidated: { ru: 'Ликвидирована по решению властей', en: 'Liquidated by the authorities' },
    banned: { ru: 'Запрещена', en: 'Banned' },
    dissolved: { ru: 'Самораспустилась', en: 'Dissolved itself' },
    transformed: { ru: 'Превратилась в другую структуру', en: 'Transformed into something else' },
    exile: { ru: 'Работает в изгнании', en: 'Working in exile' },
    dormant: { ru: 'Неактивна', en: 'Inactive' }
  };

  const REGIONS = {
    europe: { ru: 'Европа', en: 'Europe' },
    postsoviet: { ru: 'Постсоветское пространство', en: 'Post-Soviet states' },
    eastasia: { ru: 'Восточная и Юго-Восточная Азия', en: 'East and Southeast Asia' },
    southasia: { ru: 'Южная Азия', en: 'South Asia' },
    mena: { ru: 'Ближний Восток и Северная Африка', en: 'Middle East and North Africa' },
    ssa: { ru: 'Африка южнее Сахары', en: 'Sub-Saharan Africa' },
    latam: { ru: 'Латинская Америка и Карибы', en: 'Latin America and the Caribbean' },
    nao: { ru: 'Северная Америка, Австралия и Новая Зеландия', en: 'North America, Australia and New Zealand' },
    pacific: { ru: 'Тихоокеанские острова', en: 'Pacific islands' },
    global: { ru: 'Международные', en: 'International' }
  };

  const ERAS = [
    { id: 'pre1900', from: -Infinity, to: 1899, ru: 'До 1900', en: 'Before 1900' },
    { id: '1900', from: 1900, to: 1944, ru: '1900–1944', en: '1900–1944' },
    { id: '1945', from: 1945, to: 1988, ru: '1945–1988', en: '1945–1988' },
    { id: '1989', from: 1989, to: 2007, ru: '1989–2007', en: '1989–2007' },
    { id: '2008', from: 2008, to: Infinity, ru: 'С 2008', en: 'Since 2008' }
  ];

  let lang = 'ru';
  try {
    const saved = localStorage.getItem('csl-lang');
    if (saved === 'en' || saved === 'ru') lang = saved;
  } catch (e) { /* storage unavailable: keep default */ }

  const I18N = {
    get lang() { return lang; },
    set(l) {
      lang = l;
      try { localStorage.setItem('csl-lang', l); } catch (e) { /* ignore */ }
      document.documentElement.lang = l;
    },
    t(key, ...args) {
      const v = STR[lang][key] ?? STR.ru[key] ?? key;
      return typeof v === 'function' ? v(...args) : v;
    },
    /* pick the current language from a {ru, en} pair, falling back to the other */
    L(obj) {
      if (obj == null) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] ?? obj.ru ?? obj.en ?? '';
    },
    num(n) {
      return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US').format(n);
    },
    compact(n) {
      if (n == null) return '';
      if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + (lang === 'ru' ? ' млн' : 'M');
      if (n >= 1e4) return Math.round(n / 1e3) + (lang === 'ru' ? ' тыс' : 'k');
      if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + (lang === 'ru' ? ' тыс' : 'k');
      return String(n);
    },
    /* compact label without spaces for the map */
    tiny(n) {
      if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
      if (n >= 1e3) return (n >= 1e4 ? Math.round(n / 1e3) : (n / 1e3).toFixed(1).replace(/\.0$/, '')) + 'k';
      return String(n);
    },
    LENSES, MODELS, RELATIONS, STATUSES, REGIONS, ERAS, plural
  };
  document.documentElement.lang = lang;
  global.I18N = I18N;
})(window);
