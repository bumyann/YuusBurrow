"""Run from repository root with the Notion export ZIP and pandoc installed."""
import json
import posixpath
import re
import subprocess
import sys
import zipfile
from pathlib import Path

archive = zipfile.ZipFile(sys.argv[1])
manifest = json.loads(archive.read('manifest.json'))
docs = manifest['documents']
routes = {
    'templates/README.md': 'templates',
    'prompts/README.md': 'prompts',
    'prompts/f-a-y-e-advanced-prompts-v1.md': 'faye-v1',
    'prompts/faye-advanced-prompts-v2/README.md': 'faye-v2',
}
for doc in docs:
    path = doc['path']
    routes.setdefault(path, Path(path).stem)
assert len(set(routes.values())) == len(docs) == manifest['page_count']
asset = manifest['assets'][0]['path']
def public_titles(text):
    for version in ('V1', 'V2'):
        text = text.replace(f'F.A.Y.E. Advanced Prompts {version}.', f'F.A.Y.E. OS Advanced Prompts {version}')
    return text

pages = []
for doc in docs:
    path = doc['path']
    group = path.split('/')[0].title()
    route = routes[path]
    body = archive.read(path).decode().split('---\n', 2)[2].lstrip('\n')
    # Keep every byte inside fences out of the Markdown renderer.
    blocks = []
    def capture(match):
        blocks.append(match[1])
        return '\n\nBURROWBLOCK%d\n\n' % len(blocks)
    prose = re.sub(r'^```[^\n]*\n(.*?)^```$', capture, body, flags=re.M | re.S)
    assert len(blocks) == doc['code_blocks']
    prose = re.sub(r'<!-- Notion .*? -->', '', prose)
    def link(match):
        target = match[1]
        if target.startswith(('http://','https://')):
            return match[0]
        dest = posixpath.normpath(posixpath.join(posixpath.dirname(path), target))
        return '](labs/faye.png)' if dest == asset else '](#'+routes[dest]+'/Overview)'
    prose = re.sub(r'\]\(([^)]+)\)', link, prose)
    html = subprocess.check_output(['pandoc','-f','gfm-raw_html','-t','html5','--wrap=none'],
                                   input=prose, text=True)
    assert html.count('<p>BURROWBLOCK') == len(blocks)
    if route in ('faye-v1', 'faye-v2', 'prompts'):
        heading, separator, rest = body.partition('\n')
        body = public_titles(body) if route == 'prompts' else public_titles(heading) + separator + rest
        html = public_titles(html)
    name = public_titles(doc['title']) if doc['parent_path'] else group+' index'
    pages.append(dict(id=route, name=name, group=group, parent=routes.get(doc['parent_path']),
                      html=html, blocks=blocks, source=re.sub(r'<!-- Notion .*? -->', '', body)))
Path('labs/library.json').write_text(json.dumps(pages, ensure_ascii=False, indent=2)+'\n')
Path('labs/faye.png').write_bytes(archive.read(asset))
