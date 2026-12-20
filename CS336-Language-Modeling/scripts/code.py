from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
import re,textwrap,sys
fm.registerFont(TTFont('Mono','/System/Library/Fonts/Menlo.ttc'))
fm.registerFont(TTFont('Unicode','/Library/Fonts/Arial Unicode.ttf'))
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
for f in sorted(Path('lectures').glob('lecture_??.py')):
 c=Canvas(str(out/f.with_suffix('.pdf').name),pagesize=(820,740))
 y=0
 def start():
  global y
  if y!=0:c.showPage()
  c.setFillColorRGB(.06,.17,.26);c.rect(0,696,820,44,fill=1,stroke=0)
  c.setFont('Helvetica-Bold',14);c.setFillColorRGB(1,1,1)
  c.drawString(24,712,'STANFORD    /    CS336     +     Spring 2026        /        Percy Liang      /      '+f.name)
  c.drawRightString(794,712,str(c.getPageNumber()))
  y=670
 for n,line in enumerate(f.read_text().splitlines(),1):
  if y<40 or (line.startswith('def ') and y<140):start()
  for j,s in enumerate(textwrap.wrap(line,102,replace_whitespace=False,subsequent_indent='      ') or ['']):
   if y<30:start()
   c.setFillColorRGB(.48,.54,.6);c.setFont('Mono',9)
   if not j:c.drawRightString(46,y,str(n))
   c.setFillColorRGB(*((.02,.37,.36) if 'text(' in line or line.strip().startswith('#') else (.62,.16,.09) if line.startswith(('class ','def ')) else (.07,.14,.23)))
   font='Mono' if s.isascii() else 'Unicode'
   c.setFont(font,min(12,740*12/max(1,fm.stringWidth(s,font,12))));c.drawString(58,y,s);y-=17
  m=re.search(r'^\s*image\(["\x27](images/[^"\x27]+)',line)
  if m and (p:=Path('lectures')/m[1]).is_file() and p.suffix.lower() in ['.jpg','.png','.jpeg','.webp']:
   im=ImageReader(str(p));w,h=im.getSize();r=min(720/w,345/h)
   if y<h*r+30:start()
   c.drawImage(im,58,y-h*r,w*r,h*r,mask='auto');y-=h*r+22
 c.save()
