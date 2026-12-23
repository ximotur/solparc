"""Munta SolParc des de src/: solparc.html (Claude) i gh/solparc-github (GitHub Pages)."""
import hashlib, subprocess, sys
R='/home/claude/'; rd=lambda p: open(R+'src/'+p).read()
for f in ('suncalc.js','app.js','solparc-supabase.js'):
    r=subprocess.run(['node','--check',R+'src/'+f],capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[:1500])
S='<script id="%s" type="application/json">%s</script>\n'
core='<style>\n'+rd('style.css')+'</style>\n\n'+rd('body.html')+'\n'+S%('libData',rd('libs.json'))+S%('amenData',rd('amen.json'))+S%('osmData',rd('parks.json'))+'<script>\n'+rd('suncalc.js')+'</script>\n<script>\n'+rd('app.js')+'</script>\n'
open(R+'solparc.html','w').write(rd('head.art.html')+core)
G=R+'gh/solparc-github/'; open(G+'index.html','w').write(rd('head.gh.html')+core+rd('tail.gh.html'))
for f in ('solparc-supabase.js','privacitat.html'): open(G+f,'w').write(rd(f))
h=hashlib.sha256()
for f in ('index.html','carrers.json','manifest.webmanifest','solparc-supabase.js','privacitat.html'): h.update(open(G+f,'rb').read())
v=h.hexdigest()[:12]; open(G+'sw.js','w').write(rd('sw.template.js').replace('__VERSION__',v)); print('ok',v,len(core))
