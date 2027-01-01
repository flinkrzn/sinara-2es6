"""Pack the game as a single offline page. No server, remote resources or publishing."""
from pathlib import Path
from base64 import b64encode
import re, json,sys
base=Path(__file__).parent
read=lambda name:(base/name).read_text()
def embed(m):
 return '<style>'+read(m[1])+'</style>'
page=re.sub(r'<link rel="stylesheet" href="([a-z]+\.css)[^"]*">',embed,read('index.html'))
js=read('game.js')
for module in ['safety.mjs','railway.mjs','materials.js','traction.mjs','route.js']:
 source=read(module)
 uri='data:text/javascript;base64,'+b64encode(source.encode()).decode()
 js=re.sub(r"'\./"+re.escape(module)+r"(?:\?[^']*)?'",lambda _:"'"+uri+"'",js)
clips={f.stem:'data:audio/mpeg;base64,'+b64encode(f.read_bytes()).decode() for f in base.glob('*.mp3')}
js='const offlineAudio='+json.dumps(clips)+';\n'+js.replace("'./'+n+'.mp3'","offlineAudio[n]")
page=page[:page.index('<script src=three.js>')]+'<script>'+read('three.js').replace('</script','<\\/script')+'</script><script type="module">'+js+'</script></html>'
Path(sys.argv[1] if len(sys.argv)>1 else 'Sinara.html').write_text(page)
