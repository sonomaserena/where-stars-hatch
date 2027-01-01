"""Build directory projections from room records and the pinned studio manifest."""
import json
from html import escape
from pathlib import Path

out = Path('dist')
sections = {
    'review': ('Ready for review', 'Work awaiting your eye', '#e8bd77'),
    'people': ('Characters', 'Player, residents and companions', '#c96872'),
    'places': ('Places & scenery', 'Buildings, flora, props and sky', '#91aa78'),
    'materials': ('Materials', 'The spice drawer · reusable textures', '#87bdbd'),
    'archive': ('Accepted archive', 'Approved comparisons and references', '#a99bc9')
}
# Approval references are from main:design/decisions.md, ahead of branch notes.
catalog = [
    ('people','doll','Player doll','Test model'),
    ('people','birdsong','With Mrs. Birdsong','Lighting comparison'),
    ('people','gardener/','The Gardener','Accepted · D-146'),
    ('people','juniper/','Juniper','Accepted · D-150'),
    ('places','cottage','Cottage & Starpost','Accepted · D-134 · Earlier rounds superseded'),
    ('places','moon-garden/','Moon Garden','Accepted · D-144'),
    ('places','nest','The Nest','Accepted exterior'),
    ('places','trees','Trees and bushes','Accepted · D-115'),
    ('places','sky','Sky & planets','Accepted · D-122'),
    ('places','things','Everything','Props & meadow study'),
    ('materials','cloths','Cloths','Accepted textures · D-111')
]
shared = len(catalog)
for item in json.loads(Path('characters/catalog.json').read_text()):
    catalog.append(('people','characters/'+item['id']+'/',item['name'],item['status']))

def links(group, records, prefix=''):
    result = ''
    for section, route, name, status in records:
        if group != section and not (group == 'archive' and status.startswith(('Accepted','Superseded'))
                                     or group == 'review' and status == 'Ready for review'):
            continue
        href = route if route.endswith('/') else 'stage?view='+route
        result += f'<a href="{prefix}{href}">{escape(name)}<small>{escape(status)}</small></a>'
    return result

html = ''
for group, (title, hint, trim) in sections.items():
    rows = links(group, catalog[:shared]) or '<p>Nothing waiting for review.</p>'
    html += f'<details id="{group}" style="--trim:{trim}"><summary>{title}<small>{hint}</small></summary>{rows}</details>\n'
(out/'index.html').write_text(Path('directory.html').read_text().replace('<!--sections-->',html))
private = {key:links(key,catalog[shared:]) for key in sections}
private['people'] += '<a href="characters/">All character studios ›</a>'
(out/'characters/list.json').write_text(json.dumps(private))
index = out/'characters/index.html'
index.write_text(index.read_text().replace('<!--room-->',links('people',catalog[:shared],'../')))

views = {}
for _, route, name, status in catalog[:shared]:
    if route.endswith('/'):
        page = out/route/'index.html'
        page.write_text(page.read_text().replace('‹ Room','‹ Back').replace('</small>',f' · {status}</small>',1))
    else:
        views[route] = [name,status]
stage = Path('page.html').read_text().replace('/*VIEWS*/',json.dumps(views))
(out/'stage.html').write_text(stage)
(out/'test.html').write_text(stage.replace('/*TEST*/','window.__TEST=1'))
