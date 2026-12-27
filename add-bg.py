import os
changed = []
for root, dirs, files in os.walk('.'):
    if '.git' in root: continue
    for fn in files:
        if not fn.endswith('.html'): continue
        p = os.path.join(root, fn)
        t = open(p, encoding='utf-8').read()
        if 'living-bg' in t: continue
        rel = os.path.relpath(p, '.')
        src = 'js/living-bg.js?v=1' if os.path.dirname(rel) == '' else '../js/living-bg.js?v=1'
        tag = '<script src="' + src + '" defer></script>\n'
        idx = t.rfind('</body>')
        if idx == -1:
            print('нет </body>:', rel); continue
        open(p, 'w', encoding='utf-8').write(t[:idx] + tag + t[idx:])
        changed.append(rel)
print('обновлено:', len(changed))
print('\n'.join(changed))
