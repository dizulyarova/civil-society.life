# Жизнь гражданского общества · The life of a civil society

Интерактивный сайт о гражданских обществах мира по образцу 1in8b.life: вместо случайного человека вы «рождаетесь» реальной организацией гражданского общества и проживаете её историю год за годом.

- **Карта** — сколько организаций официально зарегистрировано в каждой стране-члене ООН. Только государственные реестры, статистика, ответы министров и межправительственные отчёты; где официальной цифры нет, страна заштрихована.
- **Каталог** — реальные организации и движения разных эпох и регионов: год основания, основатели, тип по теории (токвилевская ассоциация, грамшианская контргегемония, корпоратизм, третий сектор, диссиденты, ГОНГО, движение, транснациональная адвокация), отношения с государством, кто финансирует, чьи интересы представляет, участники, бюджет, противники и хронология событий со ссылками.
- **Создать** — пользователь создаёт своё гражданское общество: выбирает страну, тип по теории, сферу, источники денег и стратегию. Сайт показывает реальную среду страны по факторам лекции 14 (институты, гражданское пространство, экономика, культура и социальный капитал; V-Dem v16 за 2025 год и Всемирный банк), затем проживает десять лет организации (2027–2036) в вероятностной модели и тысячу вариантов её судьбы. Рядом — реальные прецеденты из каталога.
- **Мир сейчас** — тренды гражданского пространства, хронология и прогноз; опубликованные сценарии отделены от нашей экстраполяции.
- **Теории** — восемь теоретических линз и модели отношений государства и гражданского общества (лекции 3, 5 и 14 курса).

Учебный проект курса «Гражданское общество в Казахстане», КазНУ им. аль-Фараби, 2026.

---

An interactive site about the world's civil societies, modelled on 1in8b.life: instead of a random person, you are “born” as a real civil society organization and live its history year by year. Map of official registration counts per UN member state, a catalog of real organizations with sourced timelines, global trends and a labelled outlook. Russian and English.

## Run locally

The site is static. Any web server works:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk will not load the data files.

## Data

| File | What it holds |
|---|---|
| `data/countries.json` | 193 UN member states: official CSO count (`cso`: figure, year, what is counted, source URL, how it was obtained), World Bank WGI percentiles, UPR documents, Lecture 14 model |
| `data/orgs.json` | The catalog: one object per organization with a bilingual life card, members, budget and a sourced timeline |
| `data/world.json` | Headline figures, series (ECOSOC consultative status, CIVICUS ratings), trends, global timeline, outlook, key sources |
| `data/env.json` | Country environment for the simulator: V-Dem v16 (2025) civil-society and institutional indicators with 2005/2015 values for trends, World Bank GDP per capita. Built by `tools/build_env.py` |
| `data/world-50m.json` | Country shapes (Natural Earth via world-atlas, public domain) |

Every figure and event carries a source link. Theoretical types and relationship models are analytical tags based on the course material, not the organizations' self-descriptions. Characters are generated illustrations and do not depict real people.

## Built with

Vanilla JavaScript, [D3](https://d3js.org/) and [topojson-client](https://github.com/topojson/topojson-client) (ISC), fonts Unbounded and Onest (SIL Open Font License), self-hosted so the site makes no third-party requests.
