"""Web ön izlemesini claude.ai artifact olarak yayınlamaya hazırlar.

Kullanım (app klasöründe):  npx expo export --platform web && python3 scripts/build-preview.py <çıktı-klasörü>
Sayfa bir alt yoldan sunulduğu için dosya yolları göreli yapılır ve router'ın "/" görmesi sağlanır.
"""
import glob, os, shutil, sys

out = sys.argv[1]
shutil.rmtree(out, ignore_errors=True)
shutil.copytree('dist', out)
os.chdir(out)
os.remove('metadata.json') if os.path.exists('metadata.json') else None
os.rename('_expo', 'expo')  # "_" ile başlayan yollar artifact sunucusunda ayrılmış
inj = ("<script>(function(){try{var b=document.createElement('base');"
       "b.href=location.href.split(/[?#]/)[0].replace(/[^/]*$/,'');document.head.appendChild(b);"
       "history.replaceState(null,'','/');}catch(e){}})();</script>")
h = open('index.html').read().replace('<html lang="en">', '<html lang="tr">')
h = h.replace('<meta charset="utf-8" />', '<meta charset="utf-8" />\n    ' + inj)
h = h.replace('href="/favicon.ico"', 'href="./favicon.ico"').replace('src="/_expo/', 'src="./expo/')
open('index.html', 'w').write(h)
for f in glob.glob('expo/static/js/web/*.js'):
    s = open(f).read().replace('"/_expo/', '"./expo/').replace('"/assets/', '"./assets/')
    open(f, 'w').write(s)
print('hazır:', out)
