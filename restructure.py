import os, re, shutil
SITE_BASE='https://andrey1286.github.io/my-personal-hub-v2'
ARTICLES=['GB.html','dislipidemia.html','gdm-diabet.html','glp.html','imt.html','iron.html','macronutri.html','muscles.html','nutrition-diabetes.html','oteki.html','pitanie.html','psy.html','riski.html','vakcina.html','vitaminy.html']
for d in ['articles','data','docs']: os.makedirs(d,exist_ok=True)
for f in ARTICLES: shutil.move(f,'articles/'+f)
for f in ['materials.json','search-keywords.json']: shutil.move(f,'data/'+f)
for f in ['offer.pdf','perekus.pdf']: shutil.move(f,'docs/'+f)
shutil.move('psy-data.js','js/psy-data.js')
for f in ['CNAME','yandex_4689ef1ad2a266b6.html','zen_bPC1WEzql1w4tK2dBCYjirzKZMgZsIgbIt9A1lRXYHzhZb2zPyIpORdcrlyHy81A.html']:
    if os.path.exists(f): os.remove(f)
for f in ['index.html','about.html','services.html','404.html']:
    t=open(f,encoding='utf-8').read()
    for a in ARTICLES: t=t.replace(a,'articles/'+a)
    t=t.replace('offer.pdf','docs/offer.pdf')
    t=t.replace('https://pystogov-doc.ru',SITE_BASE)
    t=re.sub(r'\s*<meta name="yandex-verification" content="[^"]*" />','',t)
    open(f,'w',encoding='utf-8').write(t)
for f in ARTICLES:
    t=open('articles/'+f,encoding='utf-8').read()
    for pfx in ['css/','js/','images/','manifest.json','favicon.ico','apple-touch-icon.png','molecule.png','index.html','about.html','services.html','offer.pdf','perekus.pdf']:
        t=t.replace(pfx,'../'+pfx)
    t=t.replace('"psy-data.js"','"../js/psy-data.js"')
    open('articles/'+f,'w',encoding='utf-8').write(t)
for f in ['data/materials.json','data/search-keywords.json']:
    t=open(f,encoding='utf-8').read()
    for a in ARTICLES: t=re.sub(r'(?<![/\w])'+a,'articles/'+a,t)
    t=t.replace('perekus.pdf','docs/perekus.pdf').replace('offer.pdf','docs/offer.pdf')
    open(f,'w',encoding='utf-8').write(t)
t=open('js/materials.js',encoding='utf-8').read()
t=t.replace("'materials.json'","'data/materials.json'").replace("'search-keywords.json'","'data/search-keywords.json'")
open('js/materials.js','w',encoding='utf-8').write(t)
t=open('manifest.json',encoding='utf-8').read(); t=t.replace('"start_url": "/"','"start_url": "./"'); open('manifest.json','w',encoding='utf-8').write(t)
t=open('robots.txt',encoding='utf-8').read(); t=t.replace('https://pystogov-doc.ru',SITE_BASE); open('robots.txt','w',encoding='utf-8').write(t)
t=open('sitemap.xml',encoding='utf-8').read(); t=t.replace('https://pystogov-doc.ru',SITE_BASE)
for a in ARTICLES: t=re.sub(r'(?<![/\w])'+a+'</loc>','articles/'+a+'</loc>',t)
open('sitemap.xml','w',encoding='utf-8').write(t)
for f in ['scripts/update_article_dates.py','.github/workflows/update-article-dates.yml']:
    if os.path.exists(f):
        t=open(f,encoding='utf-8').read()
        for a in ARTICLES: t=t.replace("'"+a+"'","'articles/"+a+"'").replace('"'+a+'"','"articles/'+a+'"')
        open(f,'w',encoding='utf-8').write(t)
open('README.md','w',encoding='utf-8').write('# Личный сайт (структурированная версия)\n\nКлон сайта my-personal-hub с удобной структурой каталогов.\n\n## Структура\n- `index.html`, `about.html`, `services.html`, `404.html` — служебные страницы в корне\n- `articles/` — статьи и интерактивные материалы\n- `css/`, `js/`, `images/` — стили, скрипты и графика\n- `data/` — материалы (`materials.json`) и поисковые ключи (`search-keywords.json`)\n- `docs/` — документы (оферта, памятка)\n- `scripts/` — вспомогательный скрипт обновления дат\n- `.github/workflows/` — автоматическое обновление дат статей\n')
print('РЕСТРУКТУРИЗАЦИЯ ЗАВЕРШЕНА')
