"""Build offline previews. Run from repository root with an external output directory."""
import base64
import json
import re
import sys
from pathlib import Path

out = Path(sys.argv[1]).resolve()
if out.is_relative_to(Path.cwd()):
    sys.exit("Choose an output directory outside the repository.")
out.mkdir(parents=True, exist_ok=True)

def uri(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()

fonts = Path('fonts/type.css').read_text()
for path in Path('fonts').glob('*.woff2'):
    fonts = fonts.replace(path.name, uri(path, 'font/woff2'))
licenses = ''.join(p.read_text() for p in sorted(Path('fonts').glob('*LICENSE.txt')))

def build(name, inventory=None):
    quest = inventory is not None
    folder = Path('apps/burrow-quest' if quest else 'labs')
    html = (folder / 'index.html' if quest else Path('burrowlabs.html')).read_text()
    css = (folder / ('quest.css' if quest else 'style.css')).read_text()
    js = (folder / ('quest.js' if quest else 'app.js')).read_text()
    if quest:
        data = json.dumps(json.loads(inventory.read_text())).replace('<', r'\u003c')
        js = js.replace("await (await fetch('defaults.json')).json()", 'JSON.parse('+json.dumps(data)+')')
        if name.endswith('Personal'):
            js = js.replace("'burrow-quest-v1'", "'quest-personal-2026-12'")
        html = html.replace('rabbit.png', uri(folder/'rabbit.png','image/png'))
    else:
        library = (folder/'library.json').read_text().replace('labs/faye.png', uri(folder/'faye.png','image/png'))
        js = js.replace("await (await fetch('labs/library.json')).json()",
                        'JSON.parse('+json.dumps(library).replace('<', r'\u003c')+')')
        for path in (folder/'pixel').glob('*.png'):
            data = uri(path,'image/png')
            css = css.replace('pixel/'+path.name,data)
            html = html.replace(str(path),data)
    html = re.sub('<link rel="stylesheet"[^>]*>', '', html)
    html = re.sub('<a href="[^"]*">[^<]*Yuu’s Burrow</a>', '<span>Offline</span>', html)
    html = html.replace('</head>', '<style>'+fonts+css+'</style><!--'+licenses+'--></head>')
    html = re.sub('<script type="module" src="[^"]+">',lambda _: '<script type="module">'+js,html)
    (out/(name+'.html')).write_text(html)

build('BurrowLabs')
build('Burrow-Quest',Path('apps/burrow-quest/defaults.json'))
if len(sys.argv)>2:
    build('Burrow-Quest-Personal',Path(sys.argv[2]))
