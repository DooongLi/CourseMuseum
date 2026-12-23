// A lecture is stored once, in page order. Manual anchors are local to this browser.
const pairedReader=(()=>{
 let active=false, follow=true, current
 const format=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(pad).join(':')
 function data(){
  if(current?.lecture===n)return current
  const pages=bilingual[n-1],rows=[],starts=[]
  for(const group of pages){
   const overlap=rows.length&&rows.at(-1)[0]===group[0][0]&&rows.at(-1)[1]===group[0][1]
   starts.push(rows.length-(overlap?1:0))
   rows.push(...group.slice(overlap?1:0))
  }
  starts.push(rows.length)
  const key='course:anchors:v1:'+lectureIds[n-1]
  let edits={}
  try{
   const saved=JSON.parse(localStorage.getItem(key)||'{}')
   for(const [p,t] of Object.entries(saved)){
    const index=rows.findIndex(row=>row[0]===t)
    if(+p>1&&+p<=pages.length&&index>0)edits[p]=index
   }
  }catch{}
  current={lecture:n,rows,base:starts,edits,key}
  recalc()
  return current
 }
 function recalc(){
  const {base,edits}=current
  const pos=base.slice(),end=pos.length-1
  // Keep untouched pages fixed where possible. Only redistribute a crossed boundary.
  const pins=[[0,0],...Object.entries(edits).map(([p,k])=>[+p-1,k]),[end,pos[end]]]
  for(let a=1;a<pins.length;a++){
   const [lo,start]=pins[a-1],[hi,stop]=pins[a]
   pos[lo]=start
   for(let j=lo+1;j<hi;j++){
    pos[j]=stop-start>=hi-lo?Math.min(stop-(hi-j),Math.max(start+j-lo,base[j])):start+Math.floor((stop-start)*(j-lo)/(hi-lo))
   }
  }
  current.pos=pos
 }
 function setStart(index){
  const {rows,edits,key}=data()
  const hint=$('#alignHint')
  if(page===1){hint.textContent='首页固定从头开始，请在第 2 页设起点。';return}
  if(index!=null&&(index<page-1||rows.length-index<counts[n-1]-page+1||
   Object.entries(edits).some(([p,i])=>+p!==page&&((+p<page?index-i:i-index)<Math.abs(page-p))))){
   hint.textContent='请为相邻页面留出字幕，或先撤销冲突页的起点。';return
  }
  if(index==null)delete edits[page]
  else edits[page]=index
  recalc()
  let saved=true
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(edits).map(([p,k])=>[p,rows[k][0]]))))}catch{saved=false}
  follow=true
  sync()
  if(!saved)hint.textContent='浏览器未允许保存，校正仅本次有效。'
 }
 function pair([t,en,zh],i,edit){
  const line=document.createElement('div')
  const a=document.createElement('a')
  a.href='https://www.youtube.com/watch?v='+lectureIds[n-1]+'&t='+Math.floor(t)+'s'
  a.target='_blank';a.rel='noopener';a.textContent=format(t);a.title='播放原视频'
  const cn=document.createElement('p'),original=document.createElement('p')
  cn.textContent=zh;original.lang='en';original.textContent=en
  line.append(a,cn,original)
  if(edit){
   const change=document.createElement('button')
   change.textContent='设为本页开头'
   change.onclick=()=>setStart(i)
   line.append(change)
  }
  return line
 }
 function sync(){
  const panel=$('#pairedPanel')
  if(!panel||typeof bilingual==='undefined'||!bilingual[n-1])return
  const {rows,pos,edits}=data(),start=pos[page-1],end=Math.max(start+1,pos[page])
  const list=panel.querySelector('.lines')
  const label=counts[n-1]===1?'整讲字幕':('P.'+page+' · '+(edits[page]!=null?'已校正':'估算位置'))
  $('#alignHint').textContent=label+' · '+format(rows[start][0])
  if(mode==='单页'){
   list.replaceChildren(...rows.slice(start,end).map(row=>pair(row)))
   list.scrollTop=0
  }else{
   panel.classList.toggle('first-page',page===1)
  $('#followCues').textContent=follow?'暂停跟随':'跟随本页'
   $('#followCues').setAttribute('aria-pressed',follow)
   $('#undoStart').disabled=edits[page]==null
   for(const el of list.querySelectorAll('.matched'))el.classList.remove('matched')
   for(let i=start;i<end;i++)list.children[i].classList.add('matched')
   if(follow)list.scrollTop=list.children[start].offsetTop
  }
 }
 function mount(){
  if(typeof bilingual==='undefined'||!bilingual[n-1]||mode==='原 PDF')return
  const sheet=$('.sheet')
  if(mode==='连续'){
   const toggle=document.createElement('button')
   toggle.id='pairToggle';toggle.textContent='字幕对照'
   toggle.setAttribute('aria-pressed',active)
   $('.modes').after(toggle)
   toggle.onclick=()=>{
    active=!active;follow=true
    const s=$('.sheet'),top=s.scrollTop-s.children[page-1].offsetTop
    const ratio=top/s.children[page-1].offsetHeight
    toggle.setAttribute('aria-pressed',active)
    if(active)open(s)
    else{
     const grid=$('#pairedGrid')
     grid.replaceWith(s)
    }
    s.scrollTop=s.children[page-1].offsetTop+ratio*s.children[page-1].offsetHeight
    sync()
   }
   if(!active)return
  }
  open(sheet)
 }
 function open(sheet){
  const side=mode==='连续'
  const panel=document.createElement('div')
  panel.id='pairedPanel'
  panel.innerHTML='<div class="row"><strong>中英字幕</strong><small id="alignHint"></small></div>'+
    (side?'<div class="row actions"><button id="followCues"></button><button id="undoStart">撤销本页校正</button><button id="saveText">下载双语稿</button></div>':'')+
    '<div class="lines" tabindex="0" aria-label="中英字幕"></div><small>'+(side?'滚动字幕可暂停跟随 · 校正仅保存在本机 · ':'')+'中文机翻校订 · 点击时间回放</small>'
  if(!side){sheet.after(panel);return}
  const grid=document.createElement('div')
  grid.id='pairedGrid'
  sheet.before(grid)
  grid.append(sheet,panel)
  const list=panel.querySelector('.lines')
  list.append(...data().rows.map((row,i)=>pair(row,i,counts[n-1]>1)))
  $('#followCues').onclick=()=>{follow=!follow;sync()}
  $('#undoStart').onclick=()=>setStart(null)
  $('#saveText').onclick=()=>{
   const a=document.createElement('a')
   const text=data().rows.map(([t,en,zh])=>[format(t),zh,en].join('\n')).join('\n\n')
   a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
   a.download=lectureIds[n-1]+'.zh-en.txt';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  function pause(){if(follow){follow=false;sync()}}
  for(const ev of ['wheel','touchmove','keydown'])list.addEventListener(ev,pause,{passive:true})
  list.addEventListener('pointerdown',e=>{if(e.target===list)pause()})
 }
 function close(){active=false;follow=true}
 return {mount,sync,close,format}
})()
