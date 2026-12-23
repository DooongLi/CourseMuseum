// Times are in seconds. Imported captions stay in this tab, keyed by lecture.
const subtitles = new Map()
for(const source of transcripts){
 source.cues=source.file.endsWith('.srt')?parseCaptions(source.raw):source.raw.trim().split('\n').map(line=>{
  const [h,m,s]=line.slice(0,8).split(':').map(Number)
  return [h*3600+m*60+s,line.slice(9)]
 })
}
let captionsOpen = false
function timestamp(t){
 return [Math.floor(t/3600), Math.floor(t/60)%60, Math.floor(t)%60].map(pad).join(':')
}
function parseCaptions(raw){
 const cues=[]
 for(const block of raw.replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/)){
  const match=block.match(/^\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d+)\s+-->[^\n]*\n([\s\S]+)/m)
  if(!match)continue
  const [,h,m,s,f,body]=match
  const time=Number(h||0)*3600+Number(m)*60+Number(s)+Number('0.'+f)
  const lines=body.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim().split('\n')
  if(raw.startsWith('WEBVTT')&&lines[0]===cues.at(-1)?.[1])lines.shift()
  if(lines.length)cues.push([time,lines.join(' ')])
 }
 return cues.sort((a,b)=>a[0]-b[0])
}
function mountCaptions(){
 const lecture=n
 const panel=document.createElement('details')
 panel.id='captions'
 panel.open=captionsOpen
 panel.innerHTML='<summary>视频与字幕 · <span></span></summary>'+
  '<div class="row"><select aria-label="按视频章节跳转"></select><a target="_blank" rel="noopener">YouTube ↗</a></div>'+
  '<div class="row"><small role="status"></small><a class="save" download></a><button>导入字幕</button><input hidden type="file" accept=".srt,.vtt"></div>'+
  '<div class="cues" tabindex="0"></div>'
 reader.append(panel)
 const save=panel.querySelector('.save')
 const source=transcripts[lecture-1]
 save.href='subs/'+source.file
 save.download=source.file
 // Chrome may ignore the download attribute across file:// origins.
 if(location.protocol==='file:')save.onclick=e=>{
  e.preventDefault()
  const link=document.createElement('a')
  link.download=source.file
  link.href=URL.createObjectURL(new Blob([source.raw],{type:'text/plain;charset=utf-8'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 save.textContent=save.href.endsWith('.srt')?'下载英文 SRT':'下载英文 TXT'
 const picker=panel.querySelector('select')
 for(const [p,t,title] of recordings[lecture-1].chapters){
  picker.add(new Option(timestamp(t)+' · '+title+' · 约 P.'+p,p))
 }
 picker.onchange=()=>view(picker.value)
 panel.ontoggle=()=>{
  if(!panel.isConnected)return
  captionsOpen=panel.open
  if(narrow())keepPosition(()=>splitSize())
 }
 const input=panel.querySelector('input')
 const button=panel.querySelector('button')
 button.onclick=()=>{
  if(!subtitles.has(lecture))return input.click()
  subtitles.delete(lecture)
  syncChapter(true)
 }
 input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  input.value=''
  try{
   const cues=parseCaptions(await file.text())
   if(!cues.length)throw Error()
   subtitles.set(lecture,cues)
   if(panel.isConnected)syncChapter(true)
  }catch{panel.querySelector('small').textContent='读取失败，请选择带时间码的 VTT 或 SRT'}
 }
}
function syncChapter(force=false){
 const panel=$('#captions')
 const {id,chapters}=recordings[n-1]
 const i=chapters.findLastIndex(([p])=>p<=page)
 if(!force&&panel.dataset.chapter===String(i))return
 panel.dataset.chapter=i
 const [,start,title]=chapters[i]
 const end=chapters[i+1]?.[1]??Infinity
 const url='https://www.youtube.com/watch?v='+id+'&t='
 panel.querySelector('span').textContent=timestamp(start)+' '+title
 panel.querySelector('select').selectedIndex=i
 panel.querySelector('a').href=url+start+'s&cc_load_policy=1'
 const list=panel.querySelector('.cues')
 list.replaceChildren()
 const source=transcripts[n-1]
 const cues=subtitles.get(n)||source.cues
 const status=panel.querySelector('small')
 panel.querySelector('button').textContent=subtitles.has(n)?'恢复英文':'导入字幕'
 for(const [t,line] of cues){
  if(t<start||t>=end)continue
  const row=document.createElement('div')
  const link=document.createElement('a')
  link.href=url+Math.floor(t)+'s'
  link.target='_blank'
  link.rel='noopener'
  link.textContent=timestamp(t)
  row.append(link,line)
  list.append(row)
 }
 status.textContent=(subtitles.has(n)?'本地导入':source.file.endsWith('.srt')?'英文字幕':'英文文字稿')+' · 本章 '+list.childElementCount+' 条'
 list.scrollTop=0
}

// Keep the slide and the translation in separate scroll regions.
function showPageCaptions(sheet){
 let block=$('#pageCaptions')
 if(!block){
  block=document.createElement('section')
  block.id='pageCaptions'
  block.setAttribute('aria-label','本页中英字幕')
  block.innerHTML='<div class="row"><strong>中英字幕</strong><small>机器翻译 · 按主题估算页码</small></div><div class="lines" tabindex="0"></div>'
  sheet.after(block)
 }
 const lines=block.querySelector('.lines')
 lines.replaceChildren()
 for(const [t,en,zh] of bilingual[n-1][page-1]){
  const pair=document.createElement('div')
  const link=document.createElement('a')
  link.href='https://www.youtube.com/watch?v='+recordings[n-1].id+'&t='+Math.floor(t)+'s'
  link.target='_blank'
  link.rel='noopener'
  link.textContent=timestamp(t)
  link.title='从这里播放讲解'
  const translation=document.createElement('p')
  translation.textContent=zh
  const original=document.createElement('p')
  original.lang='en'
  original.textContent=en
  pair.append(link,translation,original)
  lines.append(pair)
 }
 lines.scrollTop=0
}
