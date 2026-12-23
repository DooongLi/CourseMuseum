const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),counts=decks.map(x=>x.heights.length)
const last=lessons.length, appendix=last+1, storage='course:'+meta.id
const modal=$('#modal')
let n,d,done=[],page,resumeReader
try{done=JSON.parse(localStorage.getItem(storage)||'[]')}catch{}
function sidebar(){
 $('aside').innerHTML='<div class="progress"><div class="row">学习进度 <small>'+done.length+' / '+last+' 讲</small></div><progress value="'+done.length+'" max="'+last+'"></progress></div>'+lessons.map((l,i)=>(l.group?'<b>'+l.group+'</b>':'')+'<a class="'+(n===i+1?'active':'')+'" href="#'+(i+1)+'"><small>'+pad(i+1)+'</small>'+l.title+(done.includes(i+1)?' ✓':'')+'</a>').join('')+'<b>参考资料</b><a class="'+(n===appendix?'active':'')+'" href="#'+appendix+'"><small> '+pad(appendix)+'</small>背景知识与推导</a>'
}
function refLink(id){
 const t=topics[id]
 return '<a href="#'+appendix+'-'+id+'" onclick="if(modal.open)modal.close()">'+id+' · '+(t.label||t.title)+'</a>'
}
function background(s){
 return '<div class="references"><strong>背景知识</strong>'+s.refs.map(refLink).join('')+'</div>'
}
function appendixEntry(t){
 const x=t.lecture&&lessons[t.lecture-1].parts[t.part].body.find(x=>x.id===t.id)
 const back=x?'<a href="#'+t.lecture+'-'+t.id+'">← 返回 '+t.lecture+'.'+(t.part+1)+' 原公式</a>':''
 const steps=t.steps.map(line=>line.display?'<div class="expr">'+line.display+'</div>':'<p>'+line.text.split(/(<[^>]+>|<span class="katex">.*?<\/span>)/g).map(chunk=>chunk.startsWith('<')?chunk:chunk.replace(/\b[BF]\d{2,}\b/g,id=>topics[id]?refLink(id):id)).join('')+'</p>').join('')
 const related=[]
 lessons.forEach((l,i)=>l.parts.forEach((s,j)=>{
 if(s.refs.includes(t.id))related.push('<a href="#'+(i+1)+'-'+j+'">'+(i+1)+'.'+(j+1)+' '+s.name+'</a>')
 }))
 return '<article id="'+t.id+'"><div class="row"><small>'+t.id+'　'+(x?t.title:'基础知识')+'</small>'+back+'</div><h3>'+(t.label||t.title)+'</h3>'+
 (x?eq(x,true)+'<h4>推导过程</h4>':'')+steps+
 (x?walkthrough(t.id):'')+
 (x?background(lessons[t.lecture-1].parts[t.part]):'<div class="references"><strong>应用小节</strong>'+related.join('')+'</div>')+
 '<div class="row endlinks">'+back+'<a href="#'+appendix+'">回到附录目录 ↑</a></div></article>'
}
function review(i){
 if(!i)return ''
 const [question,answer]=lessons[i-1].quiz
 return '<div id="q'+i+'"><h3>第 '+i+' 讲自测</h3><details><summary>'+question+'</summary><p>'+answer+'</p></details></div>'
}
function renderAppendix(id){
 if(!reader.hidden){
  resumeReader={lecture:Number(mounted.split('-')[0]),page}
  closeReader()
 }
 document.title='背景知识与推导 · '+meta.code
 const groups=['背景知识',...lessons.map(l=>l.title)]
 const entries=groups.map((_,i)=>Object.values(topics).filter(t=>(t.lecture||0)===i))
 const titles=groups.map((name,i)=>(i?'第 '+i+' 讲 · ':'')+name)
 const toc=titles.map((title,i)=>'<details '+(i===0?'open':'')+'><summary>'+title+'</summary><div class="refindex">'+entries[i].map(t=>refLink(t.id)).join('')+(i?'<a href="#'+appendix+'-q'+i+'">第 '+i+' 讲自测</a>':'')+'</div></details>').join('')
 $('main').innerHTML='<span class="eyebrow">'+pad(appendix)+'　/　APPENDIX</span><h1>背景知识与推导</h1><p class="lead">按正文编号查阅背景知识、推导和算例。各讲自测位于对应分组末尾。</p><div class="toc">'+toc+'</div>'+
 titles.map((title,i)=>'<section id="g'+i+'"><h2>'+title+'</h2>'+entries[i].map(appendixEntry).join('')+review(i)+'</section>').join('')+
 '<div class="row endlinks"><a href="#'+last+'">← 第 '+last+' 讲</a><a href="#1">回到第一讲 →</a></div>'
 $('nav').innerHTML='<b>附录索引</b>'+groups.map((title,i)=>'<a href="#'+appendix+'-g'+i+'">'+title+'</a>').join('')
 if((/^[BF]\d{2,}$/.test(id)&&topics[id])||(/^[gq]\d+$/.test(id)&&$("#"+id)))$('#'+id).scrollIntoView()
 else scrollTo(0,0)
 highlight()
}

function prose(text){
 const marker=text.match(/^〔回放 (\d+)〕/)
 if(marker&&typeof lectureIds!=='undefined'){
  const t=+marker[1]
  return '<p>'+text.slice(marker[0].length)+' <a class="replay" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+lectureIds[n-1]+'&t='+t+'s">▶ 课堂回放 '+pairedReader.format(t)+'</a></p>'
 }
 return '<p>'+text.replace(/（([A-Za-z][^）]*)）/g,'<span class="english" lang="en">（$1）</span>')+'</p>'
}
function walkthrough(id){
 const w=worked[id]
 const lines=w.steps.map(step=>step.display?
  '<div class="expr">'+step.display+'</div>':'<p>'+step.text+'</p>').join('')
 return '<details class="worked" open><summary>算例 · '+w.title+'</summary>'+lines+'</details>'
}
function eq(x,inAppendix=false){
 return '<div class="eq" id="'+(inAppendix===true?'result':inAppendix==='table'?'table':'formula')+x.id+'"><div class="row"><strong>'+x.id+' · '+x.label+'</strong><button onclick="source(this)">LaTeX 〈〉</button><pre hidden></pre></div><div class="expr">'+x.formula+'</div><p class="why">'+x.why+'</p>'+(inAppendix===true?'':'<a class="derive" href="#'+appendix+'-'+x.id+'" onclick="if(modal.open)modal.close()">推导与算例 · '+x.id+' →</a>')+'</div>'
}
function source(b){let pre=b.nextElementSibling;pre.hidden=!pre.hidden;pre.textContent=b.closest('.eq').querySelector('.expr annotation').textContent}
function slide(p){return '<button class="pill" onclick="view('+p+')">▧　对照课件 · P.'+p+'　◧</button>'}
function render(){
 const [ch,j]=location.hash.slice(1).split('-')
 n=+ch>=1&&+ch<=appendix&&Number.isInteger(+ch)?+ch:1;d=lessons[n-1]
 document.body.classList.remove('open');showSide();sidebar()
 $('header button:last-child').hidden=!Object.keys(worked).length
 if(n===appendix)return renderAppendix(j)
 if(j==='q'){location.replace('#'+appendix+'-q'+n);return}
 const target=/^F\d{2,}$/.test(j)&&topics[j]?.lecture===n?topics[j]:null
 document.title=d.title+' · '+meta.code
 $('main').innerHTML='<div class="row"><span class="eyebrow">LECTURE '+pad(n)+'　/　'+d.en+'</span><button onclick="view(1)"><small>'+counts[n-1]+' 页课件 ◧</small></button></div><h1>'+d.title+'</h1><p class="lead">'+d.intro+'</p>'+material()+
 d.parts.map((s,i)=>'<section id="s'+i+'"><h2><small>'+n+'.'+(i+1)+'</small>'+s.name+'</h2>'+s.body.map(x=>x.formula?eq(x)+lab(x.id):prose(x)).join('')+(i===0?'<figure><button onclick="view('+s.page+')"><img src="pages/'+n+'-'+s.page+'.jpg" width="1400" height="'+decks[n-1].heights[s.page-1]+'" style="height:auto" alt="'+s.name+' 原课件"></button></figure>':'')+'<div class="tools">'+slide(s.page)+'</div>'+background(s)+'</section>').join('')+
 '<div class="row endlinks"><button id="done" class="primary" onclick="toggle()">'+label()+'</button><a href="#'+(n+1)+'">'+(n===last?'附录 · 背景知识与推导':'下一讲 · '+lessons[n].title)+' →</a></div><footer>'+meta.credit+'　／　中文学习笔记</footer>'
 $('nav').innerHTML='<b>本讲目录</b>'+d.parts.map((s,i)=>'<a href="#'+n+'-'+i+'">'+s.name+'</a>').join('')+'<button onclick="view(1)">▤　浏览全部课件</button>'
 if(resumeReader?.lecture===n)view(resumeReader.page)
 else if(!reader.hidden)view(d.parts[target?target.part:j]?.page||1)
 resumeReader=null
 draw()
 if(target)$('#formula'+j).scrollIntoView()
 else if(j&&/^(\d+|q)$/.test(j)&&$('#s'+j))$('#s'+j).scrollIntoView();else scrollTo(0,0)
 highlight()
}
function label(){return done.includes(n)?'已学完 ✓ · 撤销':'标记本讲已学完'}
function toggle(){done=done.includes(n)?done.filter(x=>x!==n):done.concat(n);try{localStorage.setItem(storage,JSON.stringify(done))}catch{};sidebar();$('#done').textContent=label()}
function highlight(){let i=Math.max(0,[...document.querySelectorAll('section')].filter(x=>x.getBoundingClientRect().top<160).length-1);if(innerHeight+scrollY>=document.body.scrollHeight-2)i=n===appendix?last:d.parts.length-1;document.querySelectorAll('nav a').forEach((x,k)=>x.classList.toggle('active',k===i))}
const reader=$('#reader')
const splitter=$('#splitter')
const narrow=()=>matchMedia('(max-width:760px)').matches
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const sideGrip=$('#sideGrip'), menu=$('#menu')
let sideWidth=0,sideChoice=null,sideOffset=0
try{
 sideWidth=Number(localStorage.getItem(storage+'-sidebar-width'))||0
 sideChoice=localStorage.getItem(storage+'-sidebar-visible')??null
}catch{}
function floatingSide(){
 return innerWidth<=850||(!reader.hidden&&innerWidth<=1150)
}
function showSide(){
 const floating=floatingSide()
 const visible=floating?document.body.classList.contains('open'):
  sideChoice===null?(reader.hidden||innerWidth>=1500):sideChoice==='yes'
 const max=Math.min(460,Math.floor(innerWidth*.4),reader.hidden||floating?460:Math.floor(innerWidth*.94-690))
 const width=clamp(sideWidth||(innerWidth<=1150?242:270),200,max)
 sideOffset=visible&&!floating?width:0
 document.body.style.setProperty('--side',width+'px')
 document.body.classList.toggle('sideVisible',visible)
 document.body.classList.toggle('sideDocked',sideOffset>0)
 menu.title=visible?'收起课程目录':'展开课程目录'
 menu.setAttribute('aria-label',menu.title)
 menu.setAttribute('aria-expanded',String(visible))
 sideGrip.setAttribute('aria-valuemax',max)
 sideGrip.setAttribute('aria-valuenow',width)
 if(!reader.hidden)splitSize()
}
menu.onclick=()=>{
 keepPosition(()=>{
  if(floatingSide())document.body.classList.toggle('open')
  else{
   sideChoice=sideOffset?'no':'yes'
   try{localStorage.setItem(storage+'-sidebar-visible',sideChoice)}catch{}
  }
  showSide()
 })
}
function resizeSide(width){
 sideWidth=width===0?0:clamp(Math.round(width),200,+sideGrip.getAttribute('aria-valuemax'))
 keepPosition(showSide)
}
function saveSide(){
 try{localStorage.setItem(storage+'-sidebar-width',sideWidth)}catch{}
}
let gripDelta=0
sideGrip.onpointerdown=e=>{
 if(e.button!==0)return
 e.preventDefault()
 gripDelta=e.clientX-sideOffset
 sideGrip.setPointerCapture(e.pointerId)
 document.body.classList.add('dragging')
}
sideGrip.onpointermove=e=>{
 if(sideGrip.hasPointerCapture(e.pointerId))resizeSide(e.clientX-gripDelta)
}
sideGrip.onlostpointercapture=()=>{
 document.body.classList.remove('dragging')
 saveSide()
}
sideGrip.ondblclick=()=>{resizeSide(0);saveSide()}
sideGrip.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 e.stopPropagation()
 resizeSide(e.key==='Home'?200:e.key==='End'?460:sideOffset+(e.key==='ArrowLeft'?-10:10))
 saveSide()
}
let mode='连续',mounted='',zoom=1
const shares={wide:48,tall:46}
try{
 for(const key in shares){
  const saved=Number(localStorage.getItem(storage+'-'+key))
  if(saved>=20&&saved<=80)shares[key]=saved
 }
}catch{}
function splitSize(value){
 const vertical=narrow(),key=vertical?'tall':'wide'
 const size=vertical?innerHeight:innerWidth
 const min=vertical?Math.max(30,Math.min(50,22500/size),mode==='单页'?Math.min(72,59000/size):0):Math.max(25,35000/size)
 const max=vertical?Math.max(min,Math.min(72,100-19000/size)):Math.min(75,100-(sideOffset+Math.max(365,340+size*.06))*100/size)
 const pct=clamp(value??shares[key],min,max)
 if(value!=null)shares[key]=pct
 document.body.style.setProperty(vertical?'--stack':'--split',pct+(vertical?'dvh':'vw'))
 splitter.setAttribute('aria-orientation',vertical?'horizontal':'vertical')
 splitter.setAttribute('aria-valuenow',Math.round(pct))
 splitter.setAttribute('aria-valuemin',Math.round(min))
 splitter.setAttribute('aria-valuemax',Math.round(max))
}
function rememberSize(){
 try{for(const key in shares)localStorage.setItem(storage+'-'+key,shares[key])}catch{}
}
function keepPosition(change){
 const anchor=[...document.querySelectorAll('main h2,main p,main .eq,main figure')].find(el=>el.getBoundingClientRect().bottom>90)
 const before=anchor?.getBoundingClientRect().top
 const sheet=$('.sheet'),item=sheet?.children[mode==='连续'?page-1:0]
 const fraction=item?(sheet.scrollTop-item.offsetTop)/item.offsetHeight:0
 change()
 if(item?.isConnected)sheet.scrollTop=item.offsetTop+fraction*item.offsetHeight
 draw()
 if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-before)
}
splitter.onpointerdown=e=>{
 if(e.button!==0)return
 e.preventDefault()
 splitter.setPointerCapture(e.pointerId)
 document.body.classList.add('dragging')
}
splitter.onpointermove=e=>{
 if(!splitter.hasPointerCapture(e.pointerId))return
 const size=100*(1-(narrow()?e.clientY/innerHeight:e.clientX/innerWidth))
 keepPosition(()=>splitSize(size))
}
splitter.onlostpointercapture=()=>{
 document.body.classList.remove('dragging')
 rememberSize()
}
splitter.ondblclick=()=>{
 keepPosition(()=>splitSize(narrow()?46:48))
 rememberSize()
}
splitter.onkeydown=e=>{
 const keys=narrow()?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight']
 if(!keys.includes(e.key))return
 e.preventDefault()
 e.stopPropagation()
 keepPosition(()=>splitSize(+splitter.getAttribute('aria-valuenow')+(keys[0]===e.key?2:-2)))
 rememberSize()
}
function closeReader(){
 pairedReader.close()
 keepPosition(()=>{
 reader.hidden=true
 reader.innerHTML=''
 mounted=''
 document.body.classList.remove('reading','open');showSide()
 })
}
function syncPage(p){
 page=p
 $('#prev').disabled=p===1
 $('#next').disabled=p===counts[n-1]
 $('#num').value=p
 $('#sectionPicker').selectedIndex=0
 pairedReader.sync()
}
function setZoom(z){
 zoom=clamp(z,.5,3)
 keepPosition(()=>{
  $('.sheet').style.setProperty('--zoom',zoom*100+'%')
  $('.sheet').style.setProperty('--zoom-factor',zoom)
 })
 $('#zoomValue').textContent=zoom*100+'%'
}
function view(p){
 const target=clamp(Math.round(p)||1,1,counts[n-1])
 if(reader.hidden)keepPosition(()=>{
 reader.hidden=false
 document.body.classList.add('reading');document.body.classList.remove('open');showSide()
 })
 const key=n+'-'+mode
 if(mounted!==key){
 mounted=key
 splitSize()
 reader.innerHTML='<div class="row"><strong>第 '+n+' 讲 · '+d.title+'</strong><button aria-label="关闭课件" onclick="closeReader()">关闭 ×</button></div>'+
 '<div class="row controls"><div class="modes">'+['连续','单页','原 PDF'].map(m=>'<button data-mode="'+m+'" aria-pressed="'+(mode===m)+'" onclick="mode=this.dataset.mode;view(page)">'+(isCode()&&m==='原 PDF'?'排版 PDF':m)+'</button>').join('')+'</div>'+
 (mode==='原 PDF'?'':'<div class="row"><button aria-label="缩小" onclick="setZoom(zoom-.25)">−</button><button id="zoomValue" title="恢复原始比例" onclick="setZoom(1)">'+zoom*100+'%</button><button aria-label="放大" onclick="setZoom(zoom+.25)">＋</button></div>')+'</div>'+
 (mode==='原 PDF'?'<iframe title="第 '+n+' 讲原 PDF"></iframe>':'<div class="sheet" style="--zoom-factor:'+zoom+';--zoom:'+zoom*100+'%" tabindex="0" aria-label="课件页面"></div>')+
 '<div class="row pager"><button id="prev" onclick="view(page-1)">← 上页</button><form onsubmit="event.preventDefault();this.elements.num.blur();view(this.elements.num.value)"><input id="num" name="num" aria-label="页码" type="number" min="1" max="'+counts[n-1]+'"> / '+counts[n-1]+' <button>跳转</button></form><button id="next" onclick="view(page+1)">下页 →</button></div>'+
 '<select id="sectionPicker" aria-label="按知识点跳转" onchange="view(this.value)"><option disabled selected>按知识点跳转</option>'+d.parts.map(s=>'<option value="'+s.page+'">P.'+s.page+'　'+s.name+'</option>').join('')+'</select>'
 pairedReader.mount()
 if(mode==='连续'){
 const list=$('.sheet')
 list.classList.add('continuous')
 list.innerHTML=Array.from({length:counts[n-1]},(_,i)=>pageImage(i+1)).join('')
 list.onscroll=()=>{
 if(!list.isConnected)return
 const pages=list.children
 const y=list.scrollTop+Math.min(pages[0].offsetHeight*.4,list.clientHeight*.35)
 let current=1,end=pages.length
 while(current<end){
 const mid=Math.floor((current+end+1)/2)
 if(pages[mid-1].offsetTop<=y)current=mid
 else end=mid-1
 }
 if(current!==page)syncPage(current)
 }
 }
 }
 syncPage(target)
 if(mode==='原 PDF'){
 $('#reader iframe').src='slides/lecture'+n+'.pdf#page='+page+'&view=FitH'
 }else{
 const sheet=$('.sheet')
 if(mode==='单页'){
  sheet.style.setProperty('--paper-height',decks[n-1].heights[page-1])
  sheet.innerHTML=pageImage(page)
 }
 const item=sheet.children[mode==='连续'?page-1:0]
 item.querySelector('img').loading='eager'
 sheet.scrollTop=item.offsetTop
 }
}
function pageImage(i){
 return '<div class="paper"><img loading="lazy" decoding="async" width="1400" height="'+decks[n-1].heights[i-1]+'" src="pages/'+n+'-'+i+'.jpg" alt="第 '+n+' 讲第 '+i+' 页"><small>'+i+' / '+counts[n-1]+'</small></div>'
}
function lookup(math=false){
 modal.className=''
 modal.innerHTML='<div class="row"><input aria-label="搜索" placeholder="'+(math?'公式表 · 搜索知识点或 LaTeX':'搜索章节、术语或公式')+'"><button onclick="modal.close()">✕</button></div><div id="results"></div>'
 const input=$('dialog input')
 input.oninput=()=>{let out=''
 lessons.forEach((l,i)=>l.parts.forEach((s,j)=>{
 if(!(l.title+l.en+l.intro+s.name+s.terms+s.body.map(x=>x.formula?x.id+x.label+x.why+x.formula:x).join('')).toLowerCase().includes(input.value.trim().toLowerCase()))return
 let f=s.body.filter(x=>x.formula)
 if(math&&!f.length)return
 out+='<a href="#'+(i+1)+'-'+j+'" onclick="modal.close()"><small>'+l.title+' / '+(i+1)+'.'+(j+1)+'</small>　'+s.name+'</a>'+(math?f.map(x=>eq(x,'table')).join(''):'')
 }))
 if(!math)for(const t of Object.values(topics)){
  const key=input.value.trim().toLowerCase()
  if((t.id+t.title+(t.label||'')+t.steps.map(x=>x.text||x.display).join('')+(worked[t.id]?.search||'')).toLowerCase().includes(key))out+=refLink(t.id)
 }
 $('#results').innerHTML=out||'<p>没有匹配的小节</p>'}
 input.oninput();modal.showModal();input.focus()
}
onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();lookup()}
 if(!reader.hidden&&!modal.open&&!['INPUT','SELECT'].includes(e.target.tagName)){if(e.key==='Escape')closeReader();if(e.key==='ArrowLeft')view(page-1);if(e.key==='ArrowRight')view(page+1)}
}
function draw(){}
onhashchange=render;onscroll=highlight;onresize=()=>{document.body.classList.remove("open");showSide();if(!reader.hidden){view(page)}draw()}
document.addEventListener('click',e=>{if(e.target.closest('aside a')){document.body.classList.remove('open');showSide()}})
render()

function isCode(){return [1,2,6,7,10,12,13,14,17].includes(n)}
function material(){
 const py=isCode()
 const file='lectures/lecture_'+pad(n)+(py?'.py':'.pdf')
 return '<div class="material">'+(py?'Python 讲义 · 静态排版页':'原版幻灯片')+'　<a href="'+file+'">'+(py?'查看源码':'打开 PDF')+'</a>　<a href="https://cs336.stanford.edu/'+(py?'lectures/?trace=lecture_'+pad(n):'')+'" target="_blank" rel="noopener">课程官网 ↗</a></div>'
}
function lab(id){
 const spec={
  F03:['训练词元（亿）',1,100,20,'固定一亿参数，持续算力 100 TFLOP/s'],
  F13:['上下文长度（词元）',256,16384,2048,'单请求 · 12 层 · 4 个键值头 · 头宽 64 · BF16'],
  F19:['相似度（%）',0,100,50,'固定 2 带，每带 2 行，假设各行独立']
 }[id]
 if(!spec)return ''
 const [label,min,max,value,caption]=spec
 return '<div class="lab"><b>动手试算</b><label>'+label+'<input type="range" min="'+min+'" max="'+max+'" step="'+(id==='F13'?256:1)+'" value="'+value+'" oninput="this.parentNode.nextElementSibling.textContent=estimate(\''+id+'\',+this.value)"></label><output>'+estimate(id,value)+'</output><small>'+caption+'</small></div>'
}
function estimate(id,v){
 if(id==='F03')return v+' 亿词元 → 约 '+(v/6).toFixed(2)+' 小时'
 if(id==='F13')return v+' 个词元 → '+(v*3/256)+' MiB'
 return v+'% 相似度 → '+((1-(1-(v/100)**2)**2)*100).toFixed(2)+'% 入选概率'
}
if(typeof window!=='undefined'){
 const key=storage+'-position'
 window.addEventListener('pagehide',()=>{
  try{localStorage.setItem(key,JSON.stringify({hash:location.hash,y:scrollY,p:reader.hidden?0:page}))}catch{}
 })
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved && saved.hash===location.hash){
   if(saved.p&&n<=last)view(saved.p)
   requestAnimationFrame(()=>scrollTo(0,saved.y))
  }
 }catch{}
}
