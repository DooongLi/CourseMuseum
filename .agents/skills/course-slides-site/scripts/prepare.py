"""Create a new, movable site from ordered course decks."""
import sys,shutil,json,tempfile,subprocess
from pathlib import Path
import pypdfium2 as pdf
if len(sys.argv)<3: sys.exit("prepare.py NEW_SITE DECK [DECK ...]")
site=Path(sys.argv[1]).resolve()
sources=[Path(x).resolve(strict=True) for x in sys.argv[2:]]
if site.exists(): sys.exit("Choose an unused output path to protect existing files.")
decks=[]
for folder in ['pages','slides','source']:
 (site/folder).mkdir(parents=True,exist_ok=True)
with (site/'source/pages.txt').open('w',encoding='utf8') as log:
 for i,src in enumerate(sources,1):
  dest=site/f'slides/lecture{i}.pdf'
  if src.suffix.lower()=='.pdf':
   shutil.copyfile(src,dest)
  elif src.suffix.lower() in ('.ppt','.pptx'):
   office=shutil.which('soffice') or shutil.which('libreoffice') or '/Applications/LibreOffice.app/Contents/MacOS/soffice'
   if not Path(office).exists():sys.exit('PDF export needed for '+src.name)
   with tempfile.TemporaryDirectory() as temp:
    tmp=Path(temp)
    subprocess.run([office,'-env:UserInstallation='+(tmp/'profile').as_uri(),'--headless','--convert-to','pdf','--outdir',temp,str(src)],check=True,timeout=240)
    shutil.copyfile(tmp/(src.stem+'.pdf'),dest)
  else:sys.exit('Unsupported format '+src.name)
  heights=[]
  with pdf.PdfDocument(dest) as doc:
   for j in range(len(doc)):
    p=doc[j]
    t=p.get_textpage()
    print(f'{i}-{j+1}', ' '.join(t.get_text_bounded().split()),file=log)
    t.close()
    bitmap=p.render(scale=1400/p.get_width())
    im=bitmap.to_pil().convert('RGB')
    im.save(site/f'pages/{i}-{j+1}.jpg',quality=88)
    heights.append(round(1400*im.height/im.width))
    bitmap.close()
    p.close()
  if not heights:sys.exit('Empty deck')
  decks.append(dict(file=src.name,heights=heights))
  print(i,src.name,len(heights),flush=True)
(site/'source/decks.json').write_text(json.dumps(decks,ensure_ascii=False),encoding='utf8')
