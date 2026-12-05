# Builds index.html (the game served by GitHub Pages) from src/game.html, src/shim.js and the current quests.json.
# Run from the repository root:  python3 build.py
import json, os

here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'src', 'game.html'), encoding='utf-8').read()
shim = open(os.path.join(here, 'src', 'shim.js'), encoding='utf-8').read()
shop = open(os.path.join(here, 'src', 'shop.js'), encoding='utf-8').read()  # the OOTD town's clothing shop and fitting room
seed = json.load(open(os.path.join(here, 'quests.json'), encoding='utf-8'))

assert shim.count('__SEED__') == 1
shim = shim.replace('__SEED__', json.dumps(seed, ensure_ascii=False).replace('<', '\\u003c'))

head = ('<title>PLNT 퀘스트 월드</title>\n'
        '<link rel="manifest" href="manifest.webmanifest">\n'
        '<meta name="theme-color" content="#0f1020">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n'
        '<link rel="apple-touch-icon" href="icon-192.png">\n'
        '<link rel="icon" href="icon-192.png">')
assert src.count('<title>PLNT 퀘스트 월드</title>') == 1
out = src.replace('<title>PLNT 퀘스트 월드</title>', head, 1)

key = '\n<script>\n(function(){\n"use strict";'
assert out.count(key) == 1
out = out.replace(key, '\n<script>\n' + shim + '</script>\n<script>\n' + shop + '</script>\n<script>\n(function(){\n"use strict";', 1)
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(out)
print('built index.html', len(out))
