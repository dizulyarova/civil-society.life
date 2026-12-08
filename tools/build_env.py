"""Build data/env.json: the country environment used by the "Create a civil society" simulator.
Sources: V-Dem v16 (vdemdata R package on GitHub, data through 2025); World Bank GDP (NY.GDP.MKTP.CD) and
population (SP.POP.TOTL) via the datasets/gdp and datasets/population mirrors on GitHub."""
import json, math, os, sys
import pandas as pd

# usage: python3 tools/build_env.py <vdem.RData from github.com/vdeminstitute/vdemdata> <gdp.csv from github.com/datasets/gdp> <population.csv from github.com/datasets/population>
import pyreadr  # pip install pyreadr
REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
base = json.load(open(f'{REPO}/data/countries.json'))
isos = [c['iso3'] for c in base]
_v = list(pyreadr.read_r(sys.argv[1]).values())[0]
_tags = ['v2cseeorgs', 'v2csreprss', 'v2cscnsult', 'v2csprtcpt', 'v2caassemb', 'v2mecenefm', 'v2csrlgrep', 'v2csgender', 'v2juhcind', 'v2cagenmob']
d = _v[_v.year >= 2000][['country_name', 'country_text_id', 'year', 'v2x_regime', 'v2x_frassoc_thick', 'v2xel_frefair', 'v2x_jucon', 'v2xel_locelec', 'v2x_corr', 'v2xcs_ccsi', 'v2x_cspart', 'v2x_civlib', 'v2x_libdem'] + [t + '_osp' for t in _tags]]
gdp = pd.read_csv(sys.argv[2])
pop = pd.read_csv(sys.argv[3])

def r(x, n=3):
    return None if x is None or (isinstance(x, float) and math.isnan(x)) else round(float(x), n)

latest = d[d.year == 2025].set_index('country_text_id')
OSP = {'v2cseeorgs_osp': 'entry', 'v2csreprss_osp': 'repress', 'v2cscnsult_osp': 'consult', 'v2csprtcpt_osp': 'particip',
       'v2caassemb_osp': 'assembly', 'v2mecenefm_osp': 'censor', 'v2csrlgrep_osp': 'relig', 'v2csgender_osp': 'women',
       'v2juhcind_osp': 'court', 'v2cagenmob_osp': 'mobil'}
IDX = {'v2x_frassoc_thick': 'assoc', 'v2xel_frefair': 'elect', 'v2x_jucon': 'jucon', 'v2xel_locelec': 'local',
       'v2x_corr': 'corr', 'v2xcs_ccsi': 'ccsi', 'v2x_cspart': 'cspart', 'v2x_civlib': 'civlib', 'v2x_libdem': 'libdem'}

# percentile of the core civil society index among countries in 2025
ccsi_rank = latest['v2xcs_ccsi'].rank(pct=True)

out = {'meta': {
    'vdem': {'title': 'V-Dem Dataset v16 (2026), Coppedge et al., V-Dem Institute', 'url': 'https://www.v-dem.net/data/the-v-dem-dataset/', 'year': 2025},
    'gdp': {'title': 'World Bank: GDP (current US$) NY.GDP.MKTP.CD and population SP.POP.TOTL', 'url': 'https://data.worldbank.org/indicator/NY.GDP.MKTP.CD'}
}, 'countries': {}}
missing = []
for iso in isos:
    e = {}
    if iso in latest.index:
        row = latest.loc[iso]
        e['regime'] = int(row['v2x_regime']) if not pd.isna(row['v2x_regime']) else None
        for k, v in IDX.items(): e[v] = r(row[k])
        for k, v in OSP.items(): e[v] = r(row[k], 2)
        e['ccsiPct'] = r(ccsi_rank.loc[iso], 3)
        s = d[d.country_text_id == iso].set_index('year')
        e['ccsiSeries'] = [[int(y), r(s.loc[y, 'v2xcs_ccsi'])] for y in range(2000, 2026) if y in s.index and not pd.isna(s.loc[y, 'v2xcs_ccsi'])]
        for y in (2015, 2005):
            if y in s.index:
                e[f'ccsi{y}'] = r(s.loc[y, 'v2xcs_ccsi']); e[f'assoc{y}'] = r(s.loc[y, 'v2x_frassoc_thick'])
                e[f'repress{y}'] = r(s.loc[y, 'v2csreprss_osp'], 2)
    else:
        missing.append(iso)
    g = gdp[(gdp['Country Code'] == iso)].sort_values('Year')
    p = pop[(pop['Country Code'] == iso)].sort_values('Year')
    if len(g) and len(p):
        yr = int(min(g.Year.max(), p.Year.max()))
        gv = g[g.Year == yr].Value; pv = p[p.Value.notna() & (p.Year == yr)].Value
        if len(gv) and len(pv):
            e['gdppc'] = round(float(gv.iloc[0]) / float(pv.iloc[0])); e['gdpYear'] = yr; e['pop'] = int(pv.iloc[0])
    if e: out['countries'][iso] = e
json.dump(out, open(f'{REPO}/data/env.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('countries with V-Dem:', sum(1 for v in out['countries'].values() if 'ccsi' in v), 'missing V-Dem:', missing)
print('with GDP pc:', sum(1 for v in out['countries'].values() if 'gdppc' in v))
k = out['countries']['KAZ']; print({x: k[x] for x in k if x != 'ccsiSeries'})
