from pathlib import Path
import base64,re,mimetypes
root=Path(__file__).resolve().parents[1]
def content(p):return (root/p).read_text()
def uri(p):return 'data:'+mimetypes.guess_type(p)[0]+';base64,'+base64.b64encode((root/p).read_bytes()).decode()
s=content('index.html')
s=re.sub(r'<link rel="preload"[^>]*>','',s)
css=re.sub(r'url\((assets/[^)]+)\)',lambda m:'url('+uri(m[1])+')',content('style.css'))
s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="app.js" defer></script>','')
s=re.sub('((?:data-)?src(?:set)?=")(assets/[^"]+)(")',lambda m:m[1]+uri(m[2])+m[3],s)
js=content('app.js')
for a in ['assets/atlas.webp','assets/atlas-small.webp','assets/episode.webp','assets/kabel.webp','lab/three.min.js','lab/model.js']:
 js=js.replace("'"+a+"'","'"+uri(a)+"'")
s=s.replace('</body>','<script>'+js+'</script></body>')
Path('Zidan-Preview-V3.html').write_text(s)
