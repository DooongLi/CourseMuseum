"""Monotone slide alignment with manually verified (page, second) anchors."""
import json, math, collections, re, bisect, sys
from pathlib import Path
from polish import polish
def words(text):
    stop=set('the for that with are this and from about can will what into just well has how now not you going have was all when one our use here some which like those these very would there your they then want because see think something let going also really than more stanford lecture text self'.split())
    return {re.sub('(ing|es|s)$','',s) for s in re.findall('[a-z]{3,}',text.lower()) if s not in stop}

def align(slides,rows):
    # Use a duration prior plus the rare terms shared with the visible slide.
    m,n=len(slides),len(rows)
    if not m or not n:raise ValueError('Empty interval between anchors')
    if m==1:return [rows]
    if m>n:return [rows[i*n//m:max(i*n//m+1,(i+1)*n//m)] for i in range(m)]
    df=collections.Counter(w for page in slides for w in page)
    cues=[words(x[1]) for x in rows]
    avg=n/m
    scores={0:0}
    trace=[]
    for i,terms in enumerate(slides):
        weights={w:math.log((m+1)/df[w])*(1.65 if i and w not in slides[i-1] else 1) for w in terms}
        acc=[0]
        for cue in cues:
            acc.append(acc[-1]+min(3.5,sum(weights[w] for w in terms & cue)/4))
        next_scores={}
        back={}
        radius=math.ceil(max(6,n*.21))
        ends=range(max(i+1,round((i+1)*avg)-radius),min(n-m+i+1,round((i+1)*avg)+radius)+1)
        for end in ([n] if i==m-1 else ends):
            best=-math.inf
            for start in range(max(0,end-math.ceil(4*avg)),end):
                if start not in scores:continue
                value=scores[start]+acc[end]-acc[start]-.98*((end-start)/avg-1)**2
                if value>best:best=value;back[end]=start
            if end in back:next_scores[end]=best-.08*((end-(i+1)*avg)/max(avg,n*.05))**2
        scores=next_scores
        trace.append(back)
    end=n
    pages=[]
    for step in trace[::-1]:
        pages.append(rows[step[end]:end])
        end=step[end]
    return pages[::-1]

def split(pages,rows,anchors):
    stamps=[r[0] for r in rows]
    assert stamps==sorted(stamps)
    bounds=[(0,0)]
    for page,time in anchors:
        if page==1:continue
        idx=max(0,bisect.bisect_right(stamps,time)-1)
        if page<=bounds[-1][0]+1 or page>len(pages) or idx<=bounds[-1][1]:raise ValueError((page,time,bounds[-1]))
        bounds.append((page-1,idx))
    bounds.append((len(pages),len(rows)))
    out=[]
    for (p,a),(q,b) in zip(bounds,bounds[1:]):out.extend(align(pages[p:q],rows[a:b]))
    restored=[]
    for chunk in out:
        assert chunk
        for row in chunk:
            if not restored or row is not restored[-1]:restored.append(row)
    assert restored==rows and len(out)==len(pages)
    return out

def build(site,config):
    slides={}
    for line in (site/'source/pages.txt').read_text().splitlines():
        key,_,text=line.partition(' ')
        slides[key]=words(text)
    decks=json.loads((site/'source/decks.json').read_text())
    assert len(decks)==len(config)
    result=[]
    for n,(desc,deck) in enumerate(zip(config,decks),1):
        key=desc['key']
        src=json.loads(Path(key+'.pairs.json').read_text())
        assert src['id']==desc['id'] and re.fullmatch(r'[\w-]{11}',src['id'])
        raw=json.loads(Path(key+'.panel.json').read_text())
        assert raw['id']==src['id']
        assert ' '.join(x[1] for x in src['groups'])==' '.join(x[1] for x in raw['cues'])
        rows=[]
        for t,en,zh in src['groups']:
            zh=desc.get('corrections',{}).get(str(t),polish(en,zh))
            if not zh.strip() or not en.strip():raise ValueError((key,t,en))
            rows.append([t,en,zh])
        pages=split([slides[f'{n}-{p+1}'] for p in range(len(deck['heights']))],rows,desc.get('anchors',[]))
        result.append(pages)
        print(key,len(pages),len(rows),rows[-1][0])
    return result
def write(dest,data,ids):
    with open(dest,'w') as f:
        print('const lectureIds = '+json.dumps(ids)+'\nconst bilingual = [',file=f)
        for i,pages in enumerate(data,1):
            print(' [',file=f)
            for p,group in enumerate(pages,1):
                print(f'  [ // {i}-{p}',file=f)
                for row in group:print('   '+json.dumps(row,ensure_ascii=False)+',',file=f)
                print('  ],',file=f)
            print(' ],',file=f)
        print(']',file=f)
if __name__=='__main__':
    site=Path(sys.argv[1])
    config=json.loads((site/'source/videos.json').read_text())
    write(site/'bilingual.js',build(site,config),[v['id'] for v in config])
