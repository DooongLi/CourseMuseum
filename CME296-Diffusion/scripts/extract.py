import pypdfium2 as pdf,glob,re,sys
for i,file in enumerate(sorted(glob.glob('slides/*.pdf')),1):
 d=pdf.PdfDocument(file)
 for j,p in enumerate(d,1):
  key=f'{i}-{j}'
  s=p.get_textpage().get_text_bounded()
  print(key,' '.join(s.split()))
  if 'all' in sys.argv or key in sys.argv:
   p.render(scale=1400/p.get_width()).to_pil().save('pages/'+key+'.jpg',quality=86)
