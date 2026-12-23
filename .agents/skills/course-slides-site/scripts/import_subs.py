"""Normalize static English VTT/SRT cues to panel format. Review rolling captions separately."""
from pathlib import Path
import json,re,sys,html
key,video,file=sys.argv[1:]
if not re.fullmatch(r'[\w-]+',key) or not re.fullmatch(r'[\w-]{11}',video):raise ValueError('Check key or id')
rows=[]
for b in re.split(r'\n[ \t]*\n',Path(file).read_text(encoding='utf-8-sig')):
    m=re.search(r'^(?:(\d+):)?(\d\d):(\d\d)[.,](\d+)\s+-->[^\n]*\n(.+)',b,re.M|re.S)
    if not m:continue
    h,mi,s,ms,text=m.groups()
    t=int(h or 0)*3600+int(mi)*60+int(s)+float('0.'+ms)
    text=' '.join(html.unescape(re.sub('<[^>]+>','',text)).split())
    if text:rows.append([t,text])
if not rows or any(a[0]>b[0] for a,b in zip(rows,rows[1:])):raise ValueError('Empty or unsorted captions')
with open(key+'.panel.json','x',encoding='utf-8') as f:json.dump(dict(id=video,cues=rows),f,ensure_ascii=False)
print(len(rows),rows[0][0],rows[-1][0])
